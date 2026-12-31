"""What the scripts need, checked with the standard library only, so it runs before anything is installed."""
from __future__ import annotations

import importlib.util
import os
import shutil
import subprocess
import sys

PIP = "python -m pip install pillow numpy   (in a virtual environment if your system asks for one)"
FFMPEG_HELP = "macOS: brew install ffmpeg · Windows: winget install Gyan.FFmpeg · Linux: your package manager"


def _pillow_problem():
    if importlib.util.find_spec("PIL") is None:
        return "the Python package Pillow is missing"
    try:
        from PIL import Image, features  # noqa: F401
    except ImportError as error:
        return f"Pillow does not import: {error}"
    version = tuple(int(x) for x in Image.__version__.split(".")[:2])
    if version < (10, 1):
        return f"Pillow {Image.__version__} is too old (10.1 or newer)"
    if not features.check("freetype2"):
        return "Pillow was built without FreeType, so it cannot draw text"
    return None


def check(say) -> bool:
    missing, video = [], []  # without the first nothing works; without the second there is no --video
    if sys.version_info < (3, 9):
        missing.append(f"Python 3.9 or newer (this is {sys.version.split()[0]})")
    pillow = _pillow_problem()
    if pillow:
        video.append(f"{pillow}: {PIP}")
    if importlib.util.find_spec("numpy") is None:
        missing.append(f"the Python package numpy is missing: {PIP}")
    ffmpeg = shutil.which(os.environ.get("CLIPVIDEO_FFMPEG") or "ffmpeg")
    if not ffmpeg:
        missing.append(f"ffmpeg is not on PATH ({FFMPEG_HELP})")
    else:
        listing = lambda flag: {line.split()[1] for line in subprocess.run(
            [ffmpeg, "-hide_banner", flag], capture_output=True, text=True).stdout.splitlines() if len(line.split()) > 1}
        encoders, filters = listing("-encoders"), listing("-filters")
        if "libmp3lame" not in encoders:
            missing.append(f"this ffmpeg has no libmp3lame encoder: install a full build ({FFMPEG_HELP})")
        for name in ("libx264", "aac"):
            if name not in encoders:
                video.append(f"this ffmpeg has no {name} encoder: install a full build ({FFMPEG_HELP})")
        for name in ("alimiter", "ebur128", "adelay"):
            if name not in filters:
                missing.append(f"this ffmpeg has no {name} filter: install a full build ({FFMPEG_HELP})")
    for line in missing:
        say(f"MISSING  {line}")
    for line in video:
        say(f"MISSING for --video  {line}")
    if not (shutil.which("reaper-mcp") or shutil.which("npx") or os.environ.get("REAPER_MCP_SERVER")):
        say("NOTE     no reaper-mcp or npx on PATH: pass --server \"<command> serve\" to extract, render and call")
    if not missing:
        say("All tools found" if not video else "Audio clips can be made")
    return not missing
