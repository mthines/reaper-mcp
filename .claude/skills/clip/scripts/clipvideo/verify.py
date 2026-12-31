"""Measurements on what was made: do the notes sound, at the written octave, in time with the strip?"""
from __future__ import annotations

import json
import os

import numpy as np

from . import audio, deliver, notes as notes_mod
from .job import Job, JobError

RATE = 44100
SILENT_DB = -60.0


def _db(x: float) -> float:
    return 20 * np.log10(max(float(x), 1e-9))


def _envelope(wave: np.ndarray) -> np.ndarray:
    """The level of the attacks (the sample-to-sample difference), one value per millisecond."""
    edges = np.abs(np.diff(wave, prepend=0.0))
    starts = (np.arange(len(wave) * 1000 // RATE) * RATE) // 1000
    return np.maximum.reduceat(edges, starts) if len(starts) else edges[:0]


def _gross_lag(envelope: np.ndarray, onsets: list, search: int = 600):
    """(lag in ms, confidence): the shift at which the note starts best meet rises in level. Coarse: a steady
    groove matches several shifts almost equally, so of the near-equal ones the closest to zero is taken."""
    level = np.log10(envelope + 1e-4)
    before = np.convolve(np.concatenate([np.full(20, level[0]), level]), np.ones(20) / 20, mode="full")[19 : 19 + len(level)]
    rises = np.maximum(level - before, 0.0)
    lags = np.arange(-search, search + 1)
    score = np.zeros(len(lags))
    for ms, weight in onsets:
        index = ms + lags
        inside = (index >= 0) & (index < len(rises))
        score[inside] += weight * rises[index[inside]]
    if not score.max() > 0:
        return None, 0.0
    good = lags[score >= 0.96 * score.max()]
    lag = int(good[np.argmin(np.abs(good))])
    near = lags[np.abs(lags - lag) <= 8]
    lag = int(near[np.argmax(score[near + search])])
    return lag, float(score[lag + search] / (np.median(score) + 1e-9))


def _attack_offsets(envelope: np.ndarray, onsets: list) -> list:
    """(onset ms, ms from it to the attack) for notes with no other start in the 80 ms before them."""
    out, previous = [], -1000
    for ms, _ in onsets:
        alone, previous = ms - previous > 80, ms
        window = envelope[max(0, ms - 50) : ms + 100]
        if not alone or ms < 50 or len(window) < 150:
            continue
        floor = window[:30].max()
        if window.max() <= 2 * floor or window.max() < 1e-3:
            continue  # still ringing, or too soft an attack to time
        out.append((ms, int(np.argmax(window > floor + 0.35 * (window.max() - floor))) - 50))
    return out


def check_sync(wave: np.ndarray, starts: list, backing: bool = False) -> dict:
    """`starts`: (seconds in the video, velocity) of every note. The audio must follow them. `backing`: other
    tracks play along and may be heard before the first note."""
    envelope = _envelope(wave)
    onsets = {}
    for when, velocity in starts:
        ms = int(round(when * 1000))
        onsets[ms] = max(onsets.get(ms, 0), velocity / 127)
    ordered = sorted(onsets.items())
    gross, confidence = _gross_lag(envelope, ordered)
    loud = np.flatnonzero(np.abs(wave) > 10 ** (-50 / 20))
    first_sound = None if not len(loud) else round(loud[0] * 1000 / RATE - ordered[0][0])
    attacks = _attack_offsets(envelope, ordered)
    result = {"firstSoundMs": first_sound, "attacksTimed": len(attacks), "firstThirdMs": None, "lastThirdMs": None}
    lag = gross
    if len(attacks) >= 8:
        third = len(attacks) // 3
        offsets = [offset for _, offset in attacks]
        lag = int(round(float(np.median(offsets))))
        result["firstThirdMs"] = int(round(float(np.median(offsets[:third]))))
        result["lastThirdMs"] = int(round(float(np.median(offsets[-third:]))))
    result["lagMs"] = lag
    problems = []
    if gross is None or first_sound is None:
        problems.append("the audio is silent")
    else:
        if (first_sound < -40 and not backing) or first_sound > 150:
            problems.append(f"the sound starts {first_sound:+d} ms from the first note")
        if not -30 <= lag <= 60:
            problems.append(f"the audio runs {lag:+d} ms from the strip")
        elif len(attacks) >= 8 and abs(gross) > 150 and confidence >= 1.5:
            problems.append(f"the audio runs {gross:+d} ms from the strip")
        elif result["lastThirdMs"] is not None and abs(result["lastThirdMs"] - result["firstThirdMs"]) > 30:
            problems.append(f"the offset drifts from {result['firstThirdMs']:+d} to {result['lastThirdMs']:+d} ms")
    result["unsure"] = len(attacks) < 8 and confidence < 1.5
    result["problems"] = problems
    return result


def _pitch(piece: np.ndarray):
    """MIDI pitch of a monophonic piece (McLeod's normalised autocorrelation), or None."""
    x = piece - piece.mean()
    n = len(x)
    size = 1 << int(np.ceil(np.log2(2 * n)))
    correlation = np.fft.irfft(np.abs(np.fft.rfft(x, size)) ** 2)[:n]
    power = np.concatenate([[0.0], np.cumsum(x**2)])
    lags = np.arange(n)
    energy = power[n - lags] + power[n] - power[lags]
    nsdf = np.where(energy > 0, 2 * correlation / np.maximum(energy, 1e-12), 0)
    low, high = int(RATE / 2000), min(int(RATE / 20), n * 2 // 3)
    negative = np.flatnonzero(nsdf[:high] < 0)
    if not len(negative):
        return None
    start = max(low, negative[0])
    segment = nsdf[start:high]
    peaks = np.flatnonzero((segment[1:-1] >= segment[:-2]) & (segment[1:-1] > segment[2:])) + 1
    if not len(peaks):
        return None
    best = segment[peaks].max()
    if best < 0.4:
        return None
    index = int(peaks[segment[peaks] >= 0.9 * best][0])
    a, b, c = segment[index - 1], segment[index], segment[index + 1]
    shift = 0.5 * (a - c) / (a - 2 * b + c) if a - 2 * b + c else 0.0
    period = start + index + shift
    return float(69 + 12 * np.log2(RATE / period / 440))


def _holds(piece: np.ndarray, pitch: float) -> bool:
    """Is `pitch` really what `piece` sounds, when the estimate landed whole octaves away (a strong second
    harmonic, or two periods matching as well as one)? Its own odd harmonics must be there, which a note an octave
    up lacks, and next to nothing halfway between its harmonics, where a note an octave down would be."""
    x = piece - piece.mean()
    spectrum = np.abs(np.fft.rfft(x * np.hanning(len(x)), 1 << 18)) ** 2
    per_bin = RATE / (1 << 18)
    base = 440 * 2 ** ((pitch - 69) / 12)
    at = lambda f: spectrum[int(f * 0.975 / per_bin) : int(f * 1.025 / per_bin) + 2].max(initial=0.0)
    harmonics = sum(at(base * k) for k in range(1, 9))
    odd = sum(at(base * k) for k in (1, 3, 5))
    between = sum(at(base * (k - 0.5)) for k in range(1, 6))
    return odd > 0.001 * harmonics and between < 0.15 * harmonics


def check_pitch(wave: np.ndarray, strip_notes: list) -> dict:
    """`wave` is the part alone, `strip_notes` its notes with times in that render and the pitch each should sound."""
    offsets, lowest = [], None
    for note in strip_notes:
        start, end = note["s"], note["e"]
        if any(o is not note and o["s"] < end - 0.01 and o["e"] > start + 0.03 for o in strip_notes) or note.get("marks"):
            continue  # only notes sounding alone and unarticulated have one pitch to measure
        piece = wave[int((start + 0.03) * RATE) : int(min(end, start + 0.45) * RATE)]
        if len(piece) < RATE * 0.08 or _db(np.abs(piece).max(initial=0)) < SILENT_DB:
            continue
        heard = _pitch(piece)
        if heard is None:
            continue
        # a picked attack reads sharp by up to about half a semitone: still the written note
        offset = 0 if abs(heard - note["p"]) <= 0.7 else int(round(heard - note["p"]))
        if offset and offset % 12 == 0 and _holds(piece, note["p"]):
            offset = 0
        offsets.append(offset)
        if lowest is None or note["p"] < lowest[0]:
            lowest = (note["p"], offset)
    result = {"measured": len(offsets), "onPitch": offsets.count(0), "problems": []}
    if lowest:
        result["lowestNote"] = {"expected": lowest[0], "offBy": lowest[1]}
    if len(offsets) >= 3:
        common = max(set(offsets), key=offsets.count)
        if common != 0 and offsets.count(common) >= 0.6 * len(offsets):
            result["soundsOffBy"] = common
            result["problems"].append(f"sounds {common:+d} semitones from the strip on {offsets.count(common)} of {len(offsets)} notes")
    return result


def check_silent(wave: np.ndarray, strip_notes: list, label) -> dict:
    silent = []
    for note in strip_notes:
        piece = wave[int(note["s"] * RATE) : int((note["s"] + 0.2) * RATE)]
        if _db(np.abs(piece).max(initial=0)) < SILENT_DB:
            silent.append(label(note))
    result = {"silentNotes": len(silent), "problems": []}
    if _db(np.abs(wave).max(initial=0)) < SILENT_DB:
        result["problems"].append("the part is silent")
    elif silent:
        result["problems"].append(f"{len(silent)} of {len(strip_notes)} notes make no sound, first: {', '.join(silent[:5])}")
    return result


def _delivered(job: Job, clip: str) -> str:
    """The video when it was made from this render, else the audio."""
    mp3, mp4 = deliver.audio_file(job, clip), os.path.join(job.output, f"{clip}.mp4")
    if os.path.isfile(mp4) and (not os.path.isfile(mp3) or os.path.getmtime(mp4) >= os.path.getmtime(mp3)):
        return mp4
    if os.path.isfile(mp3):
        return mp3
    raise JobError(f"Nothing was delivered for clip {clip}: run `render` first")


def verify(job: Job, say) -> bool:
    data = notes_mod.load_notes(job)
    ok, unchecked = True, 0
    report = {}
    for clip in data:
        name = clip["clip"]
        starts = [(n["s"] + audio.LEAD, n["v"]) for part in clip["parts"].values() for n in part["notes"]]
        sync = check_sync(audio.decode(_delivered(job, name), RATE), starts, backing=bool(job.backing))
        report[name] = {"sync": sync, "parts": {}}
        if sync["lagMs"] is not None and sync["firstSoundMs"] is not None:
            thirds = "" if sync["firstThirdMs"] is None else f", first/last third {sync['firstThirdMs']:+d}/{sync['lastThirdMs']:+d} ms"
            say(f"{name}: audio vs notes {sync['lagMs']:+d} ms (first sound {sync['firstSoundMs']:+d} ms{thirds})")
        problems = list(sync["problems"])
        if sync.get("unsure"):
            say("  timing: the attacks are too soft or dense to be sure; watch and listen")
        for part in job.parts:
            notes = clip["parts"].get(part.name, {}).get("notes")
            if not notes:
                continue
            solo = job.path("renders", f"{name}.{part.name}.wav")
            if not os.path.isfile(solo):
                unchecked += 1
                report[name]["parts"][part.name] = {"checked": False}
                say(f"  {part.name}: notes and octave not checked (no render of it alone: `render --parts`)")
                continue
            wave = audio.decode(solo, RATE)
            where = lambda n: (f"bar {int(n['s'] * clip['bpm'] / 60 // job.beats_per_bar) + 1} "
                               f"{'note ' + str(n['k']) if 'k' in n else 'pitch ' + str(n['p'])}")
            result = check_silent(wave, notes, where)
            if not part.drums:
                pitch = check_pitch(wave, notes)
                offset = pitch.get("soundsOffBy")
                if offset:
                    pitch["problems"][-1] += (f"; to keep the written part, set \"transpose\": {part.transpose - offset} and "
                                              f"\"sounds\": {part.sounds + offset}")
                result = {**result, **pitch, "problems": result["problems"] + pitch["problems"]}
                detail = f"{pitch['onPitch']}/{pitch['measured']} pitches right" if pitch["measured"] else "pitch not measurable"
            else:
                detail = f"{len(notes)} hits"
            report[name]["parts"][part.name] = result
            say(f"  {part.name}: {detail}, {result['silentNotes']} silent")
            problems += [f"{part.name}: {p}" for p in result["problems"]]
        for problem in problems:
            say(f"  FAIL {problem}")
        ok = ok and not problems
    try:  # what `render` found and could not put right stays a failure
        with open(job.path("renders", "report.json"), encoding="utf-8") as handle:
            for problem in json.load(handle).get("problems", []):
                say(f"FAIL render: {problem}")
                ok = False
    except OSError:
        pass
    report["ok"] = ok
    with open(os.path.join(job.output, "verify.json"), "w", encoding="utf-8") as handle:
        json.dump(report, handle, indent=2)
    if ok and unchecked:
        say(f"Timing checked; notes and octave of {unchecked} part(s) not checked (`render --parts`)")
    else:
        say("All checks passed" if ok else "Checks failed")
    return ok
