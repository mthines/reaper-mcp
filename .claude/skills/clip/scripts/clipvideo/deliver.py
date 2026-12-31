"""The result: one MP3 per clip, all with the same gain and limiter."""
from __future__ import annotations

import json
import os
import tempfile

from . import audio, notes as notes_mod
from .job import Job


def audio_file(job: Job, clip: str) -> str:
    return os.path.join(job.output, f"{clip}.mp3")


def deliver(job: Job, data: list, say) -> None:
    """out/<clip>.mp3 from renders/<clip>.wav, and out/audio.json with what was measured."""
    renders = [(c.name, job.path("renders", f"{c.name}.wav")) for c in job.clips]
    gain, levels = audio.set_gain(job, renders)
    os.makedirs(job.output, exist_ok=True)
    clips = []
    for clip, (name, path) in zip(data, renders):
        out = audio_file(job, name)
        seconds = audio.LEAD + notes_mod.render_seconds(job, clip["bars"], clip["bpm"])
        with tempfile.TemporaryDirectory() as folder:
            leveled = os.path.join(folder, "audio.wav")
            audio.level(path, leveled, gain, seconds, job.sample_rate)
            audio.mp3(leveled, out)
        lufs, peak = levels[name]
        after, after_peak = audio.loudness(out)
        limited = round(max(0.0, (peak or -99) + gain - audio.CEILING_DB), 1)
        clips.append({"name": name, "file": out, "seconds": round(seconds, 3), "lufsBefore": lufs, "lufs": after,
                      "truePeak": after_peak, "limitedDb": limited, "size": os.path.getsize(out)})
        say(f"{out}: {after} LUFS, true peak {after_peak} dBFS, up to {limited} dB limited, {clips[-1]['size'] / 1e6:.1f} MB")
    with open(os.path.join(job.output, "audio.json"), "w", encoding="utf-8") as handle:
        json.dump({"gainDb": gain, "targetLufs": job.target_lufs, "clips": clips}, handle, indent=2)
    say(f"Same gain for every clip: {gain:+.2f} dB")
    audio.warn_limited(clips, say)
