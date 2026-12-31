"""Audio through ffmpeg: decode, measure, the one gain and limiter every clip of a set gets, and MP3."""
from __future__ import annotations

import os
import re
import shutil
import subprocess

import numpy as np

from .job import Job, JobError

LEAD = 0.5  # seconds of silence before bar 1, in the delivered audio and video
CEILING_DB = -2.0  # AAC and MP3 encoding overshoot the limiter by a dB or so; this keeps true peaks under 0


def ffmpeg() -> str:
    found = shutil.which(os.environ.get("CLIPVIDEO_FFMPEG") or "ffmpeg")
    if not found:
        raise JobError("ffmpeg is not on PATH (run `clips.py check`)")
    return found


def _run(args: list, **kwargs):
    result = subprocess.run([ffmpeg(), "-hide_banner", "-nostdin", *args], capture_output=True, **kwargs)
    if result.returncode:
        raise JobError(f"ffmpeg failed: {result.stderr.decode('utf-8', 'replace').strip()[-600:]}")
    return result


def decode(path: str, rate: int = 44100) -> np.ndarray:
    """Mono float32 samples of any audio or video file."""
    if not os.path.isfile(path):
        raise JobError(f"No file at {path}")
    raw = _run(["-loglevel", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"]).stdout
    return np.frombuffer(raw, dtype=np.float32)


def loudness(path: str):
    """(integrated LUFS, true peak dBFS) by ffmpeg's EBU R128 meter; None for a silent file."""
    text = _run(["-nostats", "-i", path, "-vn", "-af", "ebur128=peak=true:framelog=verbose", "-f", "null", "-"]).stderr.decode("utf-8", "replace")
    summary = text[text.rfind("Summary:") :]
    lufs = re.search(r"I:\s+(-?[\d.]+|-inf|nan) LUFS", summary)
    peak = re.search(r"Peak:\s+(-?[\d.]+|-inf|nan) dBFS", summary)

    def value(match):
        if not match or match.group(1) in ("-inf", "nan") or float(match.group(1)) <= -70:
            return None
        return float(match.group(1))

    return value(lufs), value(peak)


def level(path: str, out: str, gain_db: float, seconds: float, rate: int) -> None:
    """Lead-in silence, the set's gain, a peak limiter, and exactly `seconds` of audio."""
    chain = (f"adelay={int(LEAD * 1000)}:all=1,volume={gain_db:.2f}dB,"
             f"alimiter=limit={10 ** (CEILING_DB / 20):.3f}:attack=1:release=60:level=false,apad,atrim=0:{seconds:.3f}")
    _run(["-loglevel", "error", "-y", "-i", path, "-af", chain, "-ar", str(rate), "-ac", "2", out])


def mp3(path: str, out: str) -> None:
    """256 kbit/s, without any tags (a blind comparison must not name its source)."""
    _run(["-loglevel", "error", "-y", "-i", path, "-map_metadata", "-1", "-codec:a", "libmp3lame", "-b:a", "256k", out])


def set_gain(job: Job, renders: list):
    """One gain for the whole set: the loudest clip reaches the target, the others keep their difference."""
    levels = {}
    for name, path in renders:
        if not os.path.isfile(path):
            raise JobError(f"No render for clip {name} at {path}: run `render` first")
        levels[name] = loudness(path)
        if levels[name][0] is None:
            raise JobError(f"The render of clip {name} is silent")
    gain = job.gain_db if job.gain_db is not None else round(job.target_lufs - max(v[0] for v in levels.values()), 2)
    return gain, levels


def warn_limited(clips: list, say) -> None:
    heavy = [c["name"] for c in clips if c["limitedDb"] > 6]
    if heavy:
        say(f"Heads-up: the limiter takes more than 6 dB off the peaks of {', '.join(heavy)}; set a lower targetLufs or gainDb")
