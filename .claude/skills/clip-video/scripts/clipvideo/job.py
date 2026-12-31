"""The job file: one comparison set (parts, clips, project, level). Format: ../../reference/job.md."""
from __future__ import annotations

import json
import os
import re
from dataclasses import dataclass, field

NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]{0,59}$")
PROJECT_FILE = "clips.rpp"


class JobError(Exception):
    """Something the person can fix: a bad job file, a missing input, a note the kit can't play."""


@dataclass
class Marker:
    name: str
    keyswitch: int | None = None
    lead_in: dict | None = None  # {"semitones": -2, "beats": 0.08}
    slide: bool = False  # drawn as a slide line instead of a colour


@dataclass
class Part:
    name: str
    label: str
    drums: bool
    tracks: list
    fx: list = field(default_factory=list)
    transpose: int = 0
    sounds: int = 0
    markers: dict = field(default_factory=dict)
    markers_below: int | None = None
    plain: str = "plain"
    drum_map: dict | None = None
    alternate: list = field(default_factory=list)
    drop: set = field(default_factory=set)
    rows: list | None = None


@dataclass
class Clip:
    name: str
    title: str
    sources: dict  # part name -> absolute .mid path, or {"track": name, "startBar": n}
    bpm: float


@dataclass
class Job:
    dir: str
    beats_per_bar: int
    parts: list
    clips: list
    bars: int | None
    tail: float
    subtitle: str
    output: str
    project_source: str | None
    project_tracks: list | None
    backing: list
    keep_offline: list
    setup: list
    gain_db: float | None
    target_lufs: float
    sample_rate: int
    font: str | None
    font_bold: str | None

    def path(self, *parts: str) -> str:
        return os.path.join(self.dir, *parts)

    @property
    def project_file(self) -> str:
        return self.path("project", PROJECT_FILE)

    @property
    def track_sources(self) -> bool:
        return any(isinstance(s, dict) for c in self.clips for s in c.sources.values())


def _check_keys(data: dict, allowed: set, where: str) -> None:
    if not isinstance(data, dict):
        raise JobError(f"{where}: expected an object")
    unknown = sorted(set(data) - allowed)
    if unknown:
        raise JobError(f"{where}: unknown key(s) {', '.join(unknown)} (known: {', '.join(sorted(allowed))})")


def _note(value, where: str) -> int:
    try:
        number = int(value)
    except (TypeError, ValueError):
        raise JobError(f"{where}: {value!r} is not a MIDI note number") from None
    if not 0 <= number <= 127:
        raise JobError(f"{where}: MIDI note {number} is outside 0-127")
    return number


def _part(data: dict, index: int) -> Part:
    where = f"parts[{index}]"
    _check_keys(data, {"name", "label", "type", "tracks", "fx", "transpose", "sounds", "articulations", "map", "alternate", "drop", "rows"}, where)
    name = data.get("name", "")
    if not NAME.match(name):
        raise JobError(f"{where}: name must be letters, digits, - or _ (got {name!r})")
    kind = data.get("type", "pitched")
    if kind not in ("pitched", "drums"):
        raise JobError(f"{where}: type must be pitched or drums")
    drums = kind == "drums"
    tracks = data.get("tracks") or [data.get("label") or name]
    part = Part(name=name, label=data.get("label") or name.title(), drums=drums, tracks=list(tracks), fx=list(data.get("fx", [])))
    part.transpose = int(data.get("transpose", 0))
    part.sounds = int(data.get("sounds", 0))
    if drums:
        if "articulations" in data or part.transpose or part.sounds:
            raise JobError(f"{where}: a drum part takes map/alternate/drop/rows, not transpose/sounds/articulations")
        if "map" in data:
            part.drum_map = {_note(k, f"{where}.map"): _note(v, f"{where}.map") for k, v in data["map"].items()}
        for alt in data.get("alternate", []):
            _check_keys(alt, {"note", "with", "withinBeats"}, f"{where}.alternate")
            part.alternate.append({"note": _note(alt.get("note"), where), "with": _note(alt.get("with"), where),
                                   "within": float(alt.get("withinBeats", 0.26))})
        part.drop = {_note(n, f"{where}.drop") for n in data.get("drop", [])}
        if "rows" in data:
            part.rows = []
            for row in data["rows"]:
                _check_keys(row, {"label", "notes", "shapes"}, f"{where}.rows")
                shapes = {_note(k, where): v for k, v in row.get("shapes", {}).items()}
                part.rows.append((row["label"], {_note(n, where): shapes.get(int(n), "bar") for n in row["notes"]}))
    else:
        if any(k in data for k in ("map", "alternate", "drop", "rows")):
            raise JobError(f"{where}: map/alternate/drop/rows belong to a drum part (type: drums)")
        art = data.get("articulations", {})
        _check_keys(art, {"markers", "markersBelow", "plain"}, f"{where}.articulations")
        part.plain = art.get("plain", "plain")
        for key, spec in art.get("markers", {}).items():
            _check_keys(spec, {"name", "keyswitch", "leadIn", "slide"}, f"{where}.articulations.markers.{key}")
            lead = spec.get("leadIn")
            if lead is not None:
                _check_keys(lead, {"semitones", "beats"}, f"{where}.leadIn")
                lead = {"semitones": int(lead.get("semitones", -2)), "beats": float(lead.get("beats", 0.08))}
            keyswitch = spec.get("keyswitch")
            mark = spec.get("name") or f"note {key}"
            part.markers[_note(key, where)] = Marker(
                name=mark, keyswitch=None if keyswitch is None else _note(keyswitch, where), lead_in=lead,
                slide=bool(spec.get("slide", "slide" in mark.lower())))
        below = art.get("markersBelow")
        part.markers_below = None if below is None else _note(below, f"{where}.markersBelow")
        if part.markers_below is None and part.markers:
            part.markers_below = max(part.markers) + 1
    return part


def load(path: str) -> Job:
    path = os.path.abspath(os.path.expanduser(path))
    try:
        with open(path, encoding="utf-8") as handle:
            data = json.load(handle)
    except OSError as error:
        raise JobError(f"Cannot read {path}: {error.strerror}") from None
    except json.JSONDecodeError as error:
        raise JobError(f"{path} is not valid JSON: {error}") from None
    _check_keys(data, {"bpm", "beatsPerBar", "bars", "tailSeconds", "subtitle", "output", "project", "parts", "clips",
                       "setup", "gainDb", "targetLufs", "sampleRate", "font", "fontBold"}, "job")
    base = os.path.dirname(path)
    absolute = lambda p: os.path.normpath(os.path.join(base, os.path.expanduser(p)))

    parts = [_part(p, i) for i, p in enumerate(data.get("parts", []))]
    if not parts:
        raise JobError("job: at least one part is required")
    names = [p.name for p in parts]
    if len(set(names)) != len(names):
        raise JobError("job: part names must be unique")

    clips = []
    for index, clip in enumerate(data.get("clips", [])):
        where = f"clips[{index}]"
        _check_keys(clip, {"name", "title", "bpm", "parts"}, where)
        name = clip.get("name", "")
        if not NAME.match(name):
            raise JobError(f"{where}: name must be letters, digits, - or _ (got {name!r}); it names the files")
        sources = {}
        for part, source in clip.get("parts", {}).items():
            if part not in names:
                raise JobError(f"{where}: no part called {part!r} (parts: {', '.join(names)})")
            if isinstance(source, str):
                sources[part] = absolute(source)
            else:
                _check_keys(source, {"track", "startBar"}, f"{where}.parts.{part}")
                if not source.get("track"):
                    raise JobError(f"{where}.parts.{part}: give a .mid path or {{\"track\": name}}")
                sources[part] = {"track": source["track"], "startBar": int(source.get("startBar", 1))}
        if not sources:
            raise JobError(f"{where}: give at least one part (\"parts\": {{\"{names[0]}\": \"file.mid\"}})")
        bpm = float(clip.get("bpm") or data.get("bpm") or 0)
        if bpm <= 0:
            raise JobError(f"{where}: no tempo: give \"bpm\" for the set, or for this clip")
        clips.append(Clip(name=name, title=clip.get("title") or name, sources=sources, bpm=bpm))
    if not clips:
        raise JobError("job: at least one clip is required")
    if len({c.name.lower() for c in clips}) != len(clips):
        raise JobError("job: clip names must be unique")

    project = data.get("project", {})
    _check_keys(project, {"source", "tracks", "backing", "keepOffline"}, "job.project")
    source = project.get("source")
    for step in data.get("setup", []):
        _check_keys(step, {"tool", "args"}, "job.setup")
    gain = data.get("gainDb")
    return Job(
        dir=base, beats_per_bar=int(data.get("beatsPerBar", 4)), parts=parts, clips=clips,
        bars=int(data["bars"]) if data.get("bars") else None, tail=float(data.get("tailSeconds", 3.0)),
        subtitle=data.get("subtitle", ""), output=absolute(data.get("output", "out")),
        project_source=absolute(source) if source else None, project_tracks=project.get("tracks"),
        backing=list(project.get("backing", [])), keep_offline=list(project.get("keepOffline", [])),
        setup=list(data.get("setup", [])), gain_db=None if gain is None else float(gain),
        target_lufs=float(data.get("targetLufs", -16)), sample_rate=int(data.get("sampleRate", 44100)),
        font=data.get("font"), font_bold=data.get("fontBold"))
