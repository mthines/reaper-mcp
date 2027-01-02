"""
Measure a recording the user supplied, and keep only numbers.

The user's files are only ever read. A full mix is split into stems in a private working folder that is
deleted before the call returns, also when a step fails; a folder left by a killed process is removed the
next time. The answer holds totals and shares, never notes or audio.
"""

from __future__ import annotations

import os
import shutil
import signal
import sys
import tempfile
import threading
from contextlib import contextmanager
from typing import Any

import numpy as np

import analysis
import pitch
import separation

WORK_ROOT = os.path.join(os.path.expanduser("~"), ".reaper-mcp", "reference-work")
MAX_SECONDS = 600
#: Two onsets this close were played together
TOGETHER_S = 0.05
BASS_FMIN, BASS_FMAX = 24.0, 400.0  # a low G# (MIDI 20) is 26 Hz
#: SwiftF0 cannot go below 47 Hz, which loses a low B and E; YIN can
ENGINE = "yin"
LOW_E = 28


def _alive(pid: int) -> bool:
    if os.name == "nt":
        # os.kill(pid, 0) is Ctrl+C on Windows, not a probe
        import ctypes

        kernel = ctypes.windll.kernel32
        handle = kernel.OpenProcess(0x1000, False, pid)  # query limited information
        if not handle:
            return kernel.GetLastError() == 5  # access denied: it exists
        code = ctypes.c_ulong()
        kernel.GetExitCodeProcess(handle, ctypes.byref(code))
        kernel.CloseHandle(handle)
        return code.value == 259  # still active
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    except OSError:
        return True
    return True


def sweep(root: str = WORK_ROOT) -> None:
    """Remove working folders whose process is gone (killed before it could clean up)."""
    if not os.path.isdir(root):
        return
    for name in os.listdir(root):
        pid = name.split("-", 1)[0]
        if pid.isdigit() and (int(pid) == os.getpid() or not _alive(int(pid))):
            shutil.rmtree(os.path.join(root, name), ignore_errors=True)


@contextmanager
def working_folder(root: str = WORK_ROOT):
    """A private folder that does not outlive the block, whether it ends, raises or is told to stop."""
    sweep(root)
    os.makedirs(root, mode=0o700, exist_ok=True)
    path = tempfile.mkdtemp(prefix=f"{os.getpid()}-", dir=root)
    previous = None
    on_main = threading.current_thread() is threading.main_thread()
    if on_main:
        # The default action for SIGTERM kills without running `finally`
        previous = signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))
    try:
        yield path
    finally:
        shutil.rmtree(path, ignore_errors=True)
        if on_main:
            signal.signal(signal.SIGTERM, previous)
        if os.path.exists(path):
            raise RuntimeError(f"Could not delete the working folder {path}: delete it by hand")


def _onsets(audio: np.ndarray, sr: int, band: str = "full") -> list[dict[str, Any]]:
    # A hit on the very first sample has nothing before it to rise from: put silence there
    pad = int(0.2 * sr)
    hits = analysis.transients(np.pad(audio, ((0, 0), (pad, 0))), sr, band)["transients"]
    return [{**h, "time": max(0.0, h["time"] - pad / sr)} for h in hits]


def together(times: list[float], others: list[float], duration: float) -> dict[str, float]:
    """Share of `times` that coincide with one of `others`, and the share a random instant would."""
    if not times or not others:
        return {"share": 0.0, "chance": 0.0}
    hit = sum(1 for t in times if min(abs(t - o) for o in others) <= TOGETHER_S)
    covered, end = 0.0, 0.0
    for o in sorted(others):
        start = max(o - TOGETHER_S, end, 0.0)
        end = max(end, min(o + TOGETHER_S, duration))
        covered += max(0.0, end - start)
    return {"share": round(hit / len(times), 3), "chance": round(covered / duration, 3) if duration else 0.0}


def bass_register(audio: np.ndarray, sr: int) -> dict[str, Any]:
    """Register as shares of sounding time: what still holds in a stem separated from a mix."""
    _times, midi, voiced, _conf, _engine = pitch.contour(audio.mean(axis=0), sr, BASS_FMIN, BASS_FMAX, ENGINE)
    sung = np.round(midi[voiced])
    if not sung.size:  # a band can have no bass player: the drums still count
        return {"notMeasured": "no pitched notes found in the bass part: the recording may have no bass"}
    return {
        "timeBelowLowE": round(float(np.mean(sung < LOW_E)), 3),
        "lowestMidi": int(np.percentile(sung, 2)),
        "medianMidi": int(np.median(sung)),
        "notMeasured": "notes, lengths and locking with kick or guitar: bass attacks can't be told apart in a "
                       "separated stem. Give the bass as its own recorded stem for those",
    }


def bass_measures(audio: np.ndarray, sr: int, bpm: float) -> tuple[dict[str, Any], list[float]]:
    """Totals and shares of the notes in a bass stem, and their onset times."""
    mono = audio.mean(axis=0)
    duration = mono.size / sr
    times, midi, voiced, _conf, _engine = pitch.contour(mono, sr, BASS_FMIN, BASS_FMAX, ENGINE)
    # A note's release is a transient too: an onset is where the level does not fall
    def level(a: float, b: float) -> float:
        seg = mono[max(0, int(a * sr)):int(b * sr)]
        return float(np.sqrt(np.mean(seg * seg))) if seg.size else 0.0

    onsets = [t["time"] for t in _onsets(audio, sr)
              if level(t["time"] + 0.02, t["time"] + 0.05) >= 0.7 * level(t["time"] - 0.03, t["time"])]
    eighth = 30.0 / bpm
    played: list[tuple[float, float, int]] = []  # onset, length, midi note
    for i, start in enumerate(onsets):
        end = onsets[i + 1] if i + 1 < len(onsets) else duration
        span = (times >= start) & (times < end)
        frames = np.flatnonzero(span & voiced)
        if frames.size < 3:
            continue  # bleed or a click, not a pitched note
        # Sounding until the pitch is gone for more than 30 ms
        breaks = np.flatnonzero(np.diff(times[frames]) > 0.03)
        last = frames[breaks[0]] if breaks.size else frames[-1]
        played.append((start, float(times[last] - start) + 0.01, int(round(float(np.median(midi[frames]))))))
    if not played:
        raise ValueError("No pitched notes found in the bass part")
    bars = duration / (240.0 / bpm)
    notes = [n for _, _, n in played]
    jumps = sum(1 for a, b in zip(notes, notes[1:]) if abs(b - a) >= 12)
    return {
        "notes": len(played),
        "notesPerBar": round(len(played) / bars, 2),
        "shorterThanAnEighth": round(sum(1 for _, length, _ in played if length < 0.9 * eighth) / len(played), 3),
        "belowLowE": round(sum(1 for n in notes if n < LOW_E) / len(notes), 3),
        "lowestMidi": int(np.percentile(notes, 2)),
        "medianMidi": int(np.median(notes)),
        "octaveJumpsPer8Bars": round(jumps * 8 / bars, 2),
    }, [start for start, _, _ in played]


def drum_measures(audio: np.ndarray, sr: int, bpm: float, separated: bool = False) -> dict[str, Any]:
    """Hits per bar by band, and how many sit on triplets rather than straight 16ths."""
    duration = audio.shape[1] / sr
    hits = _onsets(audio, sr)
    if not hits and separated:  # a section can have no drums: the bass still counts
        return {"notMeasured": "no hits found in the drum part: the recording may have no drums"}
    if not hits:
        raise ValueError("No hits found in the drum part")
    bars = duration / (240.0 / bpm)
    beats = np.array([h["time"] for h in hits]) * bpm / 60.0

    def off(positions: np.ndarray, step: float) -> np.ndarray:
        return np.abs(positions / step - np.round(positions / step)) * step

    # The grid's phase: the shift that puts the most hits on 8th notes, and closest to them
    def fit(p: float) -> tuple[int, float]:
        d = off(beats - p, 0.5)
        return int(np.sum(d < 1 / 24)), -float(np.sum(d[d < 1 / 24]))

    phase = max(np.linspace(0, 0.5, 100, endpoint=False), key=fit)
    shifted = beats - phase
    on8 = off(shifted, 0.5) < 1 / 24
    triplet = ~on8 & (off(shifted, 1 / 6) < 1 / 32) & ~(off(shifted, 0.25) < 1 / 32)
    return {
        "hitsPerBar": {band: round(sum(1 for h in hits if h["band"] == band) / bars, 2) for band in ("low", "mid", "high")},
        "accentedHighPerBar": round(sum(1 for h in hits if h["band"] == "high" and h["strength"] >= 0.7) / bars, 2),
        "tripletShare": round(float(np.mean(triplet)), 3),
    }


def measure(path: str | None = None, bass_path: str | None = None, drums_path: str | None = None,
            guitar_path: str | None = None, bpm: float | None = None, start: float = 0.0,
            end: float | None = None, root: str = WORK_ROOT) -> dict[str, Any]:
    """Give a full mix as `path`, or the user's own stems; what is missing is left out of the answer."""
    given = {k: v for k, v in (("mix", path), ("bass", bass_path), ("drums", drums_path), ("guitar", guitar_path)) if v}
    if not given:
        raise ValueError("Give path (a full mix) or bassPath / drumsPath / guitarPath (your stems)")
    if path and len(given) > 1:
        raise ValueError("Give either path or stems, not both")
    for name, file in given.items():
        if not os.path.isfile(file):
            raise ValueError(f"No file at {file}")
        if os.path.realpath(file).startswith(os.path.realpath(root) + os.sep):
            raise ValueError("That file is inside the working folder, which is deleted")

    with working_folder(root) as folder:
        stems = {name: (file, start, end) for name, file in given.items() if name != "mix"}
        if path:
            split = separation.separate(path, folder, "htdemucs", ["bass", "drums", "other"], start, end, MAX_SECONDS)
            stems = {{"other": "guitar"}.get(s["stem"], s["stem"]): (s["path"], 0.0, None) for s in split["stems"]}
        audio = {}
        for name, (file, s, e) in stems.items():
            audio[name] = analysis.load_audio(file, s, e)
            if audio[name][0].shape[1] > MAX_SECONDS * audio[name][1]:
                raise ValueError(f"Select at most {MAX_SECONDS} seconds per call")
        if not bpm:
            source = audio.get("drums") or next(iter(audio.values()))
            tempo = analysis.transients(*source)["tempo"]
            estimate = tempo.get("bpm") if isinstance(tempo, dict) else tempo
            if not estimate:
                raise ValueError("No steady tempo found: pass bpm")
            bpm, estimated = float(estimate), True
        else:
            estimated = False
        result: dict[str, Any] = {
            "bpm": round(bpm, 1), "tempoEstimated": estimated,
            "seconds": round(max(a.shape[1] / sr for a, sr in audio.values()), 1),
            "separated": bool(path),
        }
        if "drums" in audio:
            result["drums"] = drum_measures(*audio["drums"], bpm, separated=bool(path))
        if "bass" in audio and path:
            result["bass"] = bass_register(*audio["bass"])
        elif "bass" in audio:
            result["bass"], bass_onsets = bass_measures(*audio["bass"], bpm)
            duration = audio["bass"][0].shape[1] / audio["bass"][1]
            if "drums" in audio:
                kicks = [t["time"] for t in _onsets(*audio["drums"], "low")]
                result["bass"]["withKick"] = together(bass_onsets, kicks, duration)
            if "guitar" in audio:
                chugs = [t["time"] for t in _onsets(*audio["guitar"])]
                result["bass"]["withGuitar"] = together(bass_onsets, chugs, duration)
    return result
