"""Source parts -> what the instrument is sent (midi/) and what the strip draws (notes/). One step, so they agree.

Only the note numbers change (octave offset or kit map), plus keyswitches for articulation markers and,
when a marker asks for them, short lead-in notes. Everything changed or added is counted in the report.
"""
from __future__ import annotations

import json
import math
import os

from . import smf
from .job import Job, JobError, Part

PPQ = 960
EARLY = 19  # ticks a keyswitch goes down before its note (about 0.02 beat)
LEAD_OVERLAP = 30  # ticks a lead-in note overlaps its target, so the instrument plays them legato
TOLERANCE = 2  # ticks


def source_path(job: Job, clip, part: Part) -> str:
    source = clip.sources[part.name]
    return job.path("source", f"{clip.name}-{part.name}.mid") if isinstance(source, dict) else source


def midi_path(job: Job, clip_name: str, part_name: str) -> str:
    return job.path("midi", f"{clip_name}-{part_name}.mid")


def notes_path(job: Job, clip_name: str) -> str:
    return job.path("notes", f"{clip_name}.json")


def _merge(spans):
    merged = []
    for start, end in sorted(spans):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged


def _overlaps(start: int, end: int, pitch: int, notes) -> bool:
    return any(p == pitch and s < end and start < e for s, e, p, *_ in notes)


def _one_per_pitch(notes):
    """MIDI cannot hold two notes of one pitch at once (REAPER cuts one short): end the earlier at the later's start."""
    out, last, trimmed, doubled = [], {}, 0, 0
    for note in sorted(notes):
        held = last.get((note[4], note[2]))
        if held and note[0] < held[1]:
            if note[0] == held[0]:
                held[1] = max(held[1], note[1])
                doubled += 1
                continue
            held[1] = note[0]
            trimmed += 1
        last[note[4], note[2]] = note = list(note)
        out.append(note)
    return out, trimmed + doubled


def _pitched(part: Part, notes, where: str):
    """(sent notes, strip notes, report). `notes` are [start, end, pitch, velocity, channel] at PPQ."""
    below = part.markers_below or 0
    real, overlapping = _one_per_pitch([n for n in notes if n[2] >= below and n[2] not in part.markers])
    markers = [n for n in notes if n[2] in part.markers]
    stray = sorted({n[2] for n in notes if n[2] < below and n[2] not in part.markers})
    if stray:
        raise JobError(f"{where}: notes {stray} are below markersBelow {below} but no marker names them. "
                       "Add them under articulations.markers, or lower markersBelow if they are real notes.")
    outside = sorted({n[2] + part.transpose for n in real if not 0 <= n[2] + part.transpose <= 127})
    if outside:
        raise JobError(f"{where}: transpose {part.transpose} puts notes outside 0-127: {outside}")
    onsets = sorted({n[0] for n in real})
    marks = {}  # onset -> set of marker pitches
    counts = {m.name: 0 for m in part.markers.values()}
    held = {}  # keyswitch -> spans
    lead_targets = {}  # onset -> lead-in spec
    for start, end, pitch, *_ in markers:
        spec = part.markers[pitch]
        first = next((o for o in onsets if o >= start - TOLERANCE), None)
        if first is None or first - start > PPQ:
            raise JobError(f"{where}: the {spec.name!r} marker at beat {start / PPQ + 1:.2f} has no note within a beat after it")
        targets = [o for o in onsets if start - TOLERANCE <= o < max(end, first + 1)]
        for onset in targets:
            marks.setdefault(onset, set()).add(pitch)
        counts[spec.name] += len(targets)
        last = max(n[1] for n in real if n[0] in targets)
        if spec.keyswitch is not None:
            held.setdefault(spec.keyswitch, []).append([max(0, first - EARLY), last])
        if spec.lead_in:
            lead_targets[first] = spec.lead_in

    written = {n[2] + part.transpose for n in real}
    clash = sorted(set(held) & written)
    if clash:
        raise JobError(f"{where}: keyswitch(es) {clash} are also notes of the part after transposing; check the plugin's range")
    switches = []
    for key, spans in held.items():
        other = sorted(s for k, v in held.items() if k != key for s, _ in v)
        for start, end in _merge(spans):
            stop = min([end] + [s for s in other if start < s < end])  # release before another switch is pressed
            switches.append([start, max(start + 1, stop - 1), key, 100, 0])

    leads, skipped = [], 0
    for onset, lead in sorted(lead_targets.items()):
        previous = max((n[1] for n in real if n[0] < onset), default=0)
        if previous >= onset:  # already connected to a note: nothing to add
            continue
        start = max(previous, onset - round(lead["beats"] * PPQ))
        if onset - start < 10:
            continue
        for n in real:
            if n[0] != onset:
                continue
            added = [start, onset + LEAD_OVERLAP, n[2] + part.transpose + lead["semitones"], n[3], n[4]]
            sounding = [[s, e, p + part.transpose] for s, e, p, *_ in real]
            if _overlaps(start, added[1], added[2], sounding):  # a chord note already holds that pitch
                skipped += 1
            else:
                leads.append(added)

    sent = sorted([[s, e, p + part.transpose, v, c] for s, e, p, v, c in real] + switches + leads)
    strip = [{"s": s, "e": e, "p": p + part.transpose + part.sounds, "v": v,
              "marks": sorted(part.markers[m].name for m in marks.get(s, ()))} for s, e, p, v, _ in real]
    report = {"notes": len(real), "transpose": part.transpose, "marked": {k: v for k, v in counts.items() if v},
              "keyswitchPresses": len(switches), "leadInNotesAdded": len(leads)}
    if skipped:
        report["leadInsSkippedSamePitch"] = skipped
    if overlapping:
        report["overlappingSamePitch"] = overlapping
    return sent, strip, report


def _drums(part: Part, notes, where: str):
    mapping = part.drum_map
    missing = sorted({n[2] for n in notes if mapping is not None and n[2] not in mapping and n[2] not in part.drop})
    if missing:
        raise JobError(f"{where}: the kit map has no note for source note(s) {missing}. Map them in this part's \"map\" "
                       "(from the plugin record), or list them in \"drop\" and tell the user the kit cannot play them.")
    feet = {a["note"]: {"last": None, "other": False, **a} for a in part.alternate}
    sent, strip, alternated, dropped = [], [], 0, 0
    used = {}
    for start, end, pitch, velocity, channel in notes:
        if pitch in part.drop:
            dropped += 1
            continue
        target = pitch if mapping is None else mapping[pitch]
        foot = feet.get(pitch)
        if foot:
            close = foot["last"] is not None and (start - foot["last"]) / PPQ <= foot["within"]
            foot["other"] = close and not foot["other"]
            foot["last"] = start
            if foot["other"]:
                target = foot["with"]
                alternated += 1
        used.setdefault(pitch, target)
        sent.append([start, end, target, velocity, channel])
        strip.append({"s": start, "e": end, "n": pitch, "k": target, "v": velocity})
    shared = {k: sorted(s for s, t in used.items() if t == k) for k in set(used.values())}
    report = {"notes": len(sent), "map": {str(k): v for k, v in sorted(used.items())}, "alternated": alternated,
              "dropped": dropped, "samePiece": [v for v in shared.values() if len(v) > 1]}
    sent, overlapping = _one_per_pitch(sent)
    if overlapping:
        report["overlappingSamePitch"] = overlapping
    return sorted(sent), strip, report


def prepare(job: Job) -> dict:
    """Write midi/ and notes/ for every clip. Returns {bars, clips: {name: {part: report}}, warnings}."""
    warnings, loaded, last_beat = [], [], 0.0
    for clip in job.clips:
        parts = {}
        for part in job.parts:
            if part.name not in clip.sources:
                continue
            path = source_path(job, clip, part)
            where = f"clip {clip.name}, part {part.name}"
            if not os.path.isfile(path):
                hint = " (run `extract` first)" if isinstance(clip.sources[part.name], dict) else ""
                raise JobError(f"{where}: no MIDI file at {path}{hint}")
            try:
                source = smf.read(path)
            except ValueError as error:
                raise JobError(f"{where}: {error}") from None
            if len({round(b, 2) for _, b in source.tempos}) > 1:
                raise JobError(f"{where}: {path} changes tempo; a clip has one constant tempo")
            if source.tempos and abs(source.tempos[0][1] - clip.bpm) > 0.05:
                warnings.append(f"{where}: the file says {source.tempos[0][1]:.1f} BPM; it plays at the job's {clip.bpm:g} BPM (same beats)")
            if source.skipped:
                warnings.append(f"{where}: not played (REAPER's MIDI import leaves them out): {dict(source.skipped)}")
            scale = lambda t: round(t * PPQ / source.division)
            notes = [[scale(s), max(scale(s) + 1, scale(e)), p, v, c] for s, e, p, v, c in source.notes]
            if not notes:
                raise JobError(f"{where}: {path} holds no notes")
            cc = [[scale(t), c, n, v] for t, c, n, v in source.cc]
            sent, strip, report = (_drums if part.drums else _pitched)(part, notes, where)
            last_beat = max([last_beat] + [n["e"] / PPQ for n in strip])
            parts[part.name] = (sent, cc, strip, report)
        loaded.append((clip, parts))

    bars = job.bars or max(1, math.ceil((last_beat - 0.05) / job.beats_per_bar))
    if last_beat > bars * job.beats_per_bar + 0.05:
        warnings.append(f"Notes run past bar {bars}; what comes after {job.tail:g} s of tail is cut off")
    os.makedirs(job.path("midi"), exist_ok=True)
    os.makedirs(job.path("notes"), exist_ok=True)
    reports = {}
    for clip, parts in loaded:
        seconds = lambda tick: round(tick / PPQ * 60 / clip.bpm, 6)
        data = {"clip": clip.name, "title": clip.title, "bpm": clip.bpm, "beatsPerBar": job.beats_per_bar, "bars": bars, "parts": {}}
        reports[clip.name] = {}
        for name, (sent, cc, strip, report) in parts.items():
            smf.write(midi_path(job, clip.name, name), PPQ, sent, cc, clip.bpm, job.beats_per_bar)
            data["parts"][name] = {"leadIns": report.get("leadInNotesAdded", 0),
                                   "notes": [{**n, "s": seconds(n["s"]), "e": seconds(n["e"])} for n in strip]}
            reports[clip.name][name] = report
        with open(notes_path(job, clip.name), "w", encoding="utf-8") as handle:
            json.dump(data, handle)
    return {"bars": bars, "clips": reports, "warnings": warnings}


def load_notes(job: Job) -> list:
    out = []
    for clip in job.clips:
        try:
            with open(notes_path(job, clip.name), encoding="utf-8") as handle:
                out.append(json.load(handle))
        except OSError:
            raise JobError(f"No notes for clip {clip.name}: run `prepare` first") from None
    if len({d["bars"] for d in out}) > 1 or any(d["bpm"] != c.bpm for d, c in zip(out, job.clips)):
        raise JobError("The notes files are from an earlier version of the job: run `prepare` again")
    return out


def render_seconds(job: Job, bars: int, bpm: float) -> float:
    return round(bars * job.beats_per_bar * 60 / bpm + job.tail, 3)
