"""The working project: a copy of the user's project or template cut down to the chosen tracks, or a blank one.

The source file is only ever read. A .rpp is a tree of `<NAME ... >` blocks, one line each, so it is cut by
line: whole tracks, items, folder depth (ISBUS) and receives (AUXRECV, which names its source by index).
"""
from __future__ import annotations

import hashlib
import os
import re

from .job import JobError


def checksum(path: str) -> str:
    with open(path, "rb") as handle:
        return hashlib.sha256(handle.read()).hexdigest()


def blank(bpm: float, beats_per_bar: int, sample_rate: int) -> str:
    return (f'<REAPER_PROJECT 0.1 "7.0" 0\n  TEMPO {bpm:g} {beats_per_bar} 4\n'
            f"  SAMPLERATE {sample_rate} 1 0\n>\n")


def _split(lines):
    """(header lines, [track blocks], trailing lines) of a project."""
    header, tracks, tail = [], [], []
    depth, block = 0, None
    for line in lines:
        text = line.strip()
        if block is None and depth == 1 and (text == "<TRACK" or text.startswith("<TRACK ")):
            block = []
        (block if block is not None else tail if tracks else header).append(line)
        if text.startswith("<"):
            depth += 1
        elif text == ">":
            depth -= 1
            if block is not None and depth == 1:
                tracks.append(block)
                block = None
    if depth != 0:
        raise JobError("The project file is cut off or not a REAPER project")
    return header, tracks, tail


def _own_lines(track):
    """(index, stripped line) of the lines that belong to the track itself, not to a block inside it."""
    depth = 0
    for index, line in enumerate(track):
        text = line.strip()
        if depth == 1 and not text.startswith("<") and text != ">":
            yield index, text
        if text.startswith("<"):
            depth += 1
        elif text == ">":
            depth -= 1


def _unquote(value: str) -> str:
    value = value.strip()
    if len(value) >= 2 and value[0] in "\"'`" and value[-1] == value[0]:
        return value[1:-1]
    return value


def track_name(track) -> str:
    return next((_unquote(text[5:]) for _, text in _own_lines(track) if text.startswith("NAME ")), "")


def _folder_delta(track) -> int:
    for _, text in _own_lines(track):
        if text.startswith("ISBUS "):
            return int(text.split()[2])
    return 0


def _receives(track):
    return [int(text.split()[1]) for _, text in _own_lines(track) if text.startswith("AUXRECV ")]


def _ancestors(tracks):
    stack, out = [], []
    for index, track in enumerate(tracks):
        out.append(list(stack))
        delta = _folder_delta(track)
        if delta > 0:
            stack.append(index)
        elif delta < 0:
            del stack[delta:]
    return out


def path_of(index, names, parents) -> str:
    return "/".join(names[i] or "(unnamed)" for i in [*parents[index], index])


def find_track(spec: str, names: list, parents: list, what: str):
    """The one track `spec` means, or None: a name, "Folder/Track" (the last folders are enough), or "#3"."""
    if spec[1:].isdigit() and spec.startswith("#"):
        return int(spec[1:]) - 1 if 0 < int(spec[1:]) <= len(names) else None
    found = [i for i, n in enumerate(names) if n == spec] or [i for i, n in enumerate(names) if n.lower() == spec.lower()]
    if not found and "/" in spec:
        wanted = spec.lower().split("/")
        found = [i for i in range(len(names)) if [names[j].lower() for j in [*parents[i], i]][-len(wanted):] == wanted]
    if len(found) > 1:
        choices = ", ".join(f'"#{i + 1}" ({path_of(i, names, parents)})' for i in found)
        raise JobError(f"{what}: {len(found)} tracks match {spec!r}. Say which: {choices}")
    return found[0] if found else None


def _choose(tracks, names):
    """The named tracks, what is inside them, the folders around them, and everything they feed."""
    all_names = [track_name(t) for t in tracks]
    parents = _ancestors(tracks)
    chosen = set()
    for name in names:
        found = find_track(name, all_names, parents, "project.tracks")
        if found is None:
            listing = ", ".join(path_of(i, all_names, parents) for i in range(len(all_names)))
            raise JobError(f"No track called {name!r} in the project. Tracks: {listing}")
        chosen.add(found)
    chosen.update(i for i in range(len(tracks)) if chosen.intersection(parents[i]))
    while True:
        more = {p for i in chosen for p in parents[i]}
        more |= {i for i, t in enumerate(tracks) if chosen.intersection(_receives(t))}
        if more <= chosen:
            return sorted(chosen), parents
        chosen |= more


def _strip_items(track):
    if any(line.strip().startswith("<FREEZE") for line in track):
        return list(track), 0  # unfreezing in REAPER needs the frozen item; `render` unfreezes, then clears
    out, depth, skipping, removed = [], 0, 0, 0
    for line in track:
        text = line.strip()
        if not skipping and depth == 1 and (text == "<ITEM" or text.startswith("<ITEM ")):
            skipping, removed = 1, removed + 1
            continue
        if skipping:
            skipping += text.startswith("<") - (text == ">")
            continue
        out.append(line)
        if text.startswith("<"):
            depth += 1
        elif text == ">":
            depth -= 1
    # fixed lanes off: with the items gone, a new item can land on a lane that does not play
    lanes = {i for i, text in _own_lines(out) if text.split()[:1] in (["FIXEDLANES"], ["LANESOLO"], ["LANENAME"]) or text == "FREEMODE 2"}
    return [line for i, line in enumerate(out) if i not in lanes], removed


def _absolute_media(lines, source_dir):
    def fix(match):
        path = match.group(2)
        full = os.path.join(source_dir, path)
        return f'{match.group(1)}"{full}"' if not os.path.isabs(path) and os.path.isfile(full) else match.group(0)

    return [re.sub(r'^(\s*FILE )"([^"]*)"', fix, line) for line in lines]


def copy_project(source: str, dest: str, *, tracks=None, keep_items: bool, bpm: float, beats_per_bar: int) -> dict:
    """Write `dest` from `source`. With keep_items the tempo and items stay (their notes are still to be read)."""
    if os.path.abspath(source) == os.path.abspath(dest) or (os.path.exists(dest) and os.path.samefile(source, dest)):
        raise JobError("The working copy would overwrite the source project: put the job file in its own folder")
    if not os.path.isfile(source):
        raise JobError(f"No project or template at {source}")
    before = checksum(source)
    with open(source, encoding="utf-8", errors="surrogateescape", newline="") as handle:
        text = handle.read()
    if not text.lstrip().startswith("<REAPER_PROJECT"):
        raise JobError(f"{source} is not a REAPER project file (.rpp)")
    header, blocks, tail = _split(text.replace("\r\n", "\n").split("\n"))

    keep, parents = _choose(blocks, tracks) if tracks else (list(range(len(blocks))), _ancestors(blocks))
    new_index = {old: new for new, old in enumerate(keep)}
    out_tracks, removed = [], 0
    for position, old in enumerate(keep):
        block = list(blocks[old])
        here = len(parents[old])
        following = len(parents[keep[position + 1]]) if position + 1 < len(keep) else 0
        delta = following - here
        folder = "ISBUS 1 1" if delta > 0 else f"ISBUS 2 {delta}" if delta < 0 else "ISBUS 0 0"
        drop = set()
        for index, line in _own_lines(block):
            indent = block[index][: len(block[index]) - len(block[index].lstrip())]
            if line.startswith("ISBUS "):
                block[index] = indent + folder
            elif line.startswith("AUXRECV "):
                fields = line.split(" ")
                if int(fields[1]) in new_index:
                    fields[1] = str(new_index[int(fields[1])])
                    block[index] = indent + " ".join(fields)
                else:
                    drop.add(index)
        block = [line for i, line in enumerate(block) if i not in drop]
        if not keep_items:
            block, count = _strip_items(block)
            removed += count
        out_tracks.append(block)

    head = "\n".join(header)
    head = re.sub(r"(?m)^  RECORD_PATH .*$", '  RECORD_PATH "" ""', head)
    if not keep_items:
        head, found = re.subn(r"(?m)^  TEMPO [^\n]*$", f"  TEMPO {bpm:g} {beats_per_bar} 4", head, count=1)
        if not found:
            raise JobError(f"{source}: no TEMPO line to set")
        head = re.sub(r"(?ms)^  <TEMPOENVEX\n.*?^  >", lambda m: re.sub(r"(?m)^    PT [^\n]*\n", "", m.group(0)), head)
    lines = head.split("\n") + [line for block in out_tracks for line in block] + tail
    lines = _absolute_media(lines, os.path.dirname(os.path.abspath(source)))

    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, "w", encoding="utf-8", errors="surrogateescape", newline="") as handle:
        handle.write("\n".join(lines))
    if checksum(source) != before:
        raise JobError(f"{source} changed while it was being copied; try again")
    names = [track_name(block) for block in blocks]
    return {"tracks": [path_of(i, names, parents) for i in keep], "tracksLeftOut": len(blocks) - len(keep),
            "itemsRemoved": removed, "sourceSha256": before}
