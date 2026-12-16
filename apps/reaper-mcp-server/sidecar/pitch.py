"""Vocal pitch contour, notes and scale-snapping offsets for pitch correction.

The contour comes from SwiftF0 (MIT, ONNX, installed by `setup-sidecar --with-pitch`) when it is
available, else from the YIN tracker `voice_sketch` already ships. Correction is per note, not per
frame: one offset per sung note keeps vibrato and slides inside it, which is what makes the result
sound natural. Nothing here edits audio; it only says how far each note sits from its target.
"""
from __future__ import annotations

import math
from typing import Any

import numpy as np

SCALES: dict[str, list[int]] = {
    "major": [0, 2, 4, 5, 7, 9, 11],
    "minor": [0, 2, 3, 5, 7, 8, 10],
    "harmonic_minor": [0, 2, 3, 5, 7, 8, 11],
    "major_pentatonic": [0, 2, 4, 7, 9],
    "minor_pentatonic": [0, 3, 5, 7, 10],
    "chromatic": list(range(12)),
}
NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
# Krumhansl-Kessler key profiles, as in the server's key detection.
_KK_MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
_KK_MINOR = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]

MIN_VOICED_CONFIDENCE = 0.5
MAX_SECONDS = 180


def engine_available() -> bool:
    try:
        import swift_f0  # type: ignore  # noqa: F401
        return True
    except ImportError:
        return False


def _midi(hz: np.ndarray) -> np.ndarray:
    return 69 + 12 * np.log2(np.maximum(hz, 1e-6) / 440)


def contour(mono: np.ndarray, sr: int, fmin: float, fmax: float, engine: str = "auto"):
    """(times s, midi pitch, voiced flag, confidence, engine name); unvoiced pitch is NaN."""
    use_neural = engine == "swiftf0" or (engine == "auto" and engine_available())
    if use_neural:
        from swift_f0 import SwiftF0  # type: ignore

        result = SwiftF0().detect(mono.astype(np.float32), float(sr), fmin=fmin, fmax=fmax)
        hz = np.asarray(result.pitch_hz, dtype=float)
        conf = np.asarray(result.confidence, dtype=float)
        voiced = (conf >= MIN_VOICED_CONFIDENCE) & (hz >= fmin) & (hz <= fmax)
        return np.asarray(result.timestamps, dtype=float), np.where(voiced, _midi(hz), np.nan), voiced, conf, "swiftf0"
    if engine not in ("auto", "yin"):
        raise ValueError(f"Unknown engine '{engine}': use auto, swiftf0 or yin")
    import voice_sketch

    low = int(math.floor(69 + 12 * math.log2(fmin / 440)))
    high = int(math.ceil(69 + 12 * math.log2(fmax / 440)))
    times, pitches, clarity, _levels, _silent = voice_sketch._pitch_frames(mono, sr, low, high)
    voiced = pitches >= 0
    return times, np.where(voiced, pitches, np.nan), voiced, clarity, "yin"


def segment_notes(times: np.ndarray, midi: np.ndarray, voiced: np.ndarray, *, split_cents: float = 80,
                  min_note: float = 0.08, max_gap: float = 0.06) -> list[dict[str, Any]]:
    """Voiced runs cut where the pitch leaves the note's running median for three frames in a row."""
    hop = float(np.median(np.diff(times))) if times.size > 1 else 0.016
    gap_frames = max(1, int(round(max_gap / hop)))
    persist = 3
    runs: list[tuple[int, int]] = []
    i, n = 0, len(times)
    while i < n:
        if not voiced[i]:
            i += 1
            continue
        j, last = i, i
        while j < n and (voiced[j] or j - last <= gap_frames):
            if voiced[j]:
                last = j
            j += 1
        runs.append((i, last + 1))
        i = last + 1
    notes: list[dict[str, Any]] = []
    for a, b in runs:
        cut, start = [], a
        idx = [k for k in range(a, b) if voiced[k]]
        members: list[int] = []
        k = 0
        while k < len(idx):
            frame = idx[k]
            if members and abs(midi[frame] - np.median(midi[members])) * 100 > split_cents:
                ahead = idx[k:k + persist]
                if len(ahead) == persist and all(abs(midi[f] - np.median(midi[members])) * 100 > split_cents for f in ahead):
                    cut.append((start, members))
                    start, members = frame, []
            members.append(frame)
            k += 1
        cut.append((start, members))
        for first, frames in cut:
            end_frame = frames[-1]
            t0, t1 = float(times[first]), float(times[end_frame] + hop)
            if t1 - t0 >= min_note:
                notes.append({"start": t0, "end": t1, "frames": frames})
    return notes


def key_scores(notes: list[dict[str, Any]], midi: np.ndarray) -> list[tuple[float, int, str]]:
    """(correlation, tonic pitch class, 'major' or 'minor') of every key, best first; empty without notes."""
    hist = np.zeros(12)
    for note in notes:
        hist[int(round(float(np.median(midi[note["frames"]])))) % 12] += len(note["frames"])
    if hist.std() == 0:
        return []
    scores = [(float(np.corrcoef(hist, np.roll(profile, tonic))[0, 1]), tonic, name)
              for tonic in range(12) for name, profile in (("major", _KK_MAJOR), ("minor", _KK_MINOR))]
    return sorted(scores, key=lambda s: -s[0])


def detect_key(notes: list[dict[str, Any]], midi: np.ndarray) -> tuple[int, str, float]:
    """Tonic pitch class, 'major' or 'minor', and the correlation of the winner."""
    scores = key_scores(notes, midi)
    return (scores[0][1], scores[0][2], scores[0][0]) if scores else (0, "major", 0.0)


# A key this close behind the winner (correlation) fits the notes about as well
KEY_MARGIN = 0.1


def key_warning(notes: list[dict[str, Any]], midi: np.ndarray) -> str | None:
    """Why the detected key is only a guess: one that fits nearly as well sends notes elsewhere."""
    scores = key_scores(notes, midi)
    medians = [float(np.median(midi[n["frames"]])) for n in notes]
    for r, tonic, scale in scores[1:]:
        if scores[0][0] - r > KEY_MARGIN:
            break
        mine, other = _allowed(scores[0][1], scores[0][2]), _allowed(tonic, scale)
        moved = sum(_nearest(m, mine) != _nearest(m, other) for m in medians)
        if moved:
            return (f"{NOTE_NAMES[scores[0][1]]} {scores[0][2]} is a guess from {len(notes)} notes: {NOTE_NAMES[tonic]} {scale} "
                    f"fits nearly as well ({r:.2f} against {scores[0][0]:.2f}) and would aim {moved} of them at another note. "
                    "Pass key and scale if you know them, or detect over more of the song")
    return None


def parse_key(key: str) -> tuple[int, str | None]:
    """'A', 'F#', 'Bb' (tonic, scale from the call) or 'auto'."""
    if key.lower() == "auto":
        return -1, None
    letter = key.strip()[:1].upper()
    if letter not in "ABCDEFG" or not letter:
        raise ValueError(f"Unknown key '{key}': use a note name such as C, F# or Bb, or auto")
    base = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[letter]
    shift = key.strip()[1:].replace("♯", "#").replace("♭", "b")
    if shift not in ("", "#", "b"):
        raise ValueError(f"Unknown key '{key}': use a note name such as C, F# or Bb, or auto")
    return (base + (1 if shift == "#" else -1 if shift == "b" else 0)) % 12, None


def _allowed(tonic: int, scale: str) -> list[int]:
    if scale not in SCALES:
        raise ValueError(f"Unknown scale '{scale}': use one of {', '.join(SCALES)}")
    return [(tonic + step) % 12 for step in SCALES[scale]]


def _nearest(value: float, allowed: list[int]) -> int:
    candidates = [m for m in range(int(value) - 7, int(value) + 8) if m % 12 in allowed]
    return min(candidates, key=lambda m: (abs(m - value), m))


def analyze(mono: np.ndarray, sr: int, *, key: str = "auto", scale: str = "major", strength: float = 1.0,
            max_shift_cents: float = 200, fmin: float = 65, fmax: float = 1100, engine: str = "auto",
            split_cents: float = 80, min_note: float = 0.08, dead_zone_cents: float = 8,
            with_contour: bool = False) -> dict[str, Any]:
    """Notes with their target and the shift (cents) that moves each onto it.

    `strength` scales every shift (1 = all the way onto the note); a shift past `max_shift_cents`
    is left alone, because a note that far from its target was probably sung on purpose; shifts
    under `dead_zone_cents` are not worth an edit.
    """
    if mono.size < int(0.2 * sr):
        raise ValueError("Audio too short: need at least 0.2 s")
    if not 0 <= strength <= 1:
        raise ValueError("strength must be between 0 and 1")
    times, midi, voiced, conf, used = contour(mono, sr, fmin, fmax, engine)
    notes = segment_notes(times, midi, voiced, split_cents=split_cents, min_note=min_note)
    tonic, forced = parse_key(key)
    key_confidence = warning = None
    if tonic < 0:
        warning = key_warning(notes, midi)
        tonic, scale, key_confidence = detect_key(notes, midi)
        key_confidence = round(key_confidence, 3)
    allowed = _allowed(tonic, scale)
    out = []
    for note in notes:
        frames = note["frames"]
        median = float(np.median(midi[frames]))
        target = _nearest(median, allowed)
        raw = (target - median) * 100
        shift = raw * strength
        skipped = None
        if abs(raw) > max_shift_cents:
            shift, skipped = 0.0, "too_far"
        elif abs(shift) < dead_zone_cents:
            shift, skipped = 0.0, "in_tune"
        out.append({"start": round(note["start"], 4), "end": round(note["end"], 4),
                    "medianMidi": round(median, 3), "name": f"{NOTE_NAMES[target % 12]}{target // 12 - 1}",
                    "targetMidi": target, "offsetCents": round(raw, 1), "shiftCents": round(shift, 1),
                    "confidence": round(float(np.mean(conf[frames])), 3), **({"skipped": skipped} if skipped else {})})
    offsets = [n["offsetCents"] for n in out]
    extra: dict[str, Any] = {"keyWarning": warning} if warning else {}
    if with_contour:
        # The voiced frames themselves (time s, fractional MIDI), thinned to one per 24 ms: what a pitch lane
        # needs to follow a slide the note grouping cannot hold as a note.
        frames, last = [], -1.0
        for t, m, v in zip(times, midi, voiced):
            if v and np.isfinite(m) and float(t) - last >= 0.024:
                frames.append([round(float(t), 3), round(float(m), 2)])
                last = float(t)
        extra["contour"] = frames
    return {"engine": used, **extra, "key": NOTE_NAMES[tonic], "scale": scale, "keyConfidence": key_confidence,
            "notes": out,
            # A singer who is flat or sharp on average, as opposed to a few wrong notes.
            "averageOffsetCents": round(float(np.mean(offsets)), 1) if offsets else 0.0,
            "voicedShare": round(float(np.mean(voiced)), 3)}
