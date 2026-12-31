"""Drive a second REAPER (`reaper-mcp instance`) through the reaper MCP server over stdio.

There is no way to point these commands at the person's own REAPER: they take an instance name, and read its
resource folder and port from the file `reaper-mcp instance create` wrote. Nothing here saves a project.
"""
from __future__ import annotations

import json
import os
import queue
import shlex
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time

import numpy as np

from . import audio, deliver, rpp, smf
from . import notes as notes_mod
from .clock import Clock
from .job import PROJECT_FILE, Job, JobError

NOTE_PAGE = 500
ATTEMPTS = 3  # renders of one file while a side of a doubled part is mute
SIDE_GAP_DB = 9
CUT_SPAN = 1.0  # seconds from the first to the last note a dead stem must miss before it counts
PROBE_BEATS = 2  # of each part, from its first note
PROBE_PASSES = 2  # renders in a row: a plugin can sound in the first one after it loads and not in the next
PROBE_TRIES = 8  # with a longer pause after each, about 50 s in all, for samples that are still loading
MOVE_AFTER = 3  # from this try on, a mute side of a doubled part goes to a new track: reloading does not cure it
MAX_TRACKS = 64  # more means the whole template was copied: its plugins would all load
RENDER_TIMEOUT = 900
SILENT_DB = -60.0


class ToolError(JobError):
    pass


def instances_root() -> str:
    return os.environ.get("REAPER_MCP_INSTANCES_DIR") or os.path.join(os.path.expanduser("~"), ".reaper-mcp", "instances")


def instance_info(name: str) -> dict:
    path = os.path.join(instances_root(), name, "instance.json")
    try:
        with open(path, encoding="utf-8") as handle:
            return json.load(handle)
    except OSError:
        raise JobError(f'No REAPER instance called "{name}" ({path} is missing). Create it with: reaper-mcp instance create {name}') from None


def server_command(override: str | None) -> list:
    given = override or os.environ.get("REAPER_MCP_SERVER")
    if given:
        parts = shlex.split(given, posix=os.name != "nt")
        parts = [p.strip('"') for p in parts]
    elif shutil.which("reaper-mcp"):
        parts = ["reaper-mcp", "serve"]
    elif shutil.which("npx"):
        parts = ["npx", "-y", "@mthines/reaper-mcp", "serve"]
    else:
        raise JobError("No reaper-mcp server found: install it (npm i -g @mthines/reaper-mcp) or pass --server \"<command> serve\"")
    found = shutil.which(parts[0])  # on Windows npx and reaper-mcp are .cmd files
    if not found:
        raise JobError(f"Server command not found: {parts[0]}")
    return [found, *parts[1:]]


class Client:
    """Just enough of MCP over stdio: initialize, then tools/call."""

    def __init__(self, command: list, env: dict, log_path: str):
        self._log = open(log_path, "ab")
        self._process = subprocess.Popen(command, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=self._log, env=env)
        self._messages: queue.Queue = queue.Queue()
        self._id = 0
        threading.Thread(target=self._read, daemon=True).start()
        self._request("initialize", {"protocolVersion": "2025-06-18", "capabilities": {},
                                     "clientInfo": {"name": "clip", "version": "2"}}, 180)
        self._send({"jsonrpc": "2.0", "method": "notifications/initialized"})

    def _read(self):
        for raw in self._process.stdout:
            try:
                self._messages.put(json.loads(raw.decode("utf-8")))
            except ValueError:
                continue
        self._messages.put(None)

    def _send(self, message: dict):
        self._process.stdin.write((json.dumps(message) + "\n").encode("utf-8"))
        self._process.stdin.flush()

    def _request(self, method: str, params: dict, timeout: float) -> dict:
        self._id += 1
        self._send({"jsonrpc": "2.0", "id": self._id, "method": method, "params": params})
        deadline = time.monotonic() + timeout
        while True:
            try:
                message = self._messages.get(timeout=max(0.01, deadline - time.monotonic()))
            except queue.Empty:
                raise ToolError(f"The reaper-mcp server did not answer {params.get('name', method)} in {timeout:.0f} s") from None
            if message is None:
                raise ToolError("The reaper-mcp server stopped (see server.log next to the job file)")
            if "method" in message:  # a request or notification from the server
                if "id" in message:
                    reply = {"result": {}} if message["method"] == "ping" else {"error": {"code": -32601, "message": "not supported"}}
                    self._send({"jsonrpc": "2.0", "id": message["id"], **reply})
                continue
            if message.get("id") != self._id:
                continue
            if "error" in message:
                raise ToolError(f"{params.get('name', method)}: {message['error'].get('message')}")
            return message["result"]

    def call(self, tool: str, args: dict | None = None, timeout: float = 120):
        result = self._request("tools/call", {"name": tool, "arguments": args or {}}, timeout)
        blocks = [b.get("text", "") for b in result.get("content", []) if b.get("type") == "text"]
        text = blocks[0] if blocks else ""  # later blocks are notices and the bridge page link
        if result.get("isError"):
            raise ToolError(f"{tool}: {text}")
        try:
            return json.loads(text)
        except ValueError:
            return text

    def close(self):
        try:
            self._process.stdin.close()
            self._process.wait(timeout=10)
        except (OSError, subprocess.TimeoutExpired):
            self._process.kill()
        self._log.close()


def connect(instance: str, server: str | None, log_dir: str) -> Client:
    info = instance_info(instance)
    env = {**os.environ, "REAPER_RESOURCE_PATH": info["resourcePath"], "REAPER_WEB_PORT": str(info["port"]),
           "REAPER_MCP_INSTANCE": instance}
    return Client(server_command(server), env, os.path.join(log_dir, "server.log"))


def _load(client: Client, tool: str, args: dict):
    """A call that loads a plugin. The server stops waiting for REAPER after 10 s while REAPER carries on,
    so a timeout is not a failure: wait until REAPER answers again."""
    try:
        client.call(tool, args, timeout=300)
    except ToolError as error:
        if not any(text in str(error) for text in ("did not answer", "Timeout: no response")):
            raise
    wait_ready(client, 600)


def wait_ready(client: Client, seconds: float = 180):
    """The project, once the bridge answers: a REAPER that is loading plugins or samples misses calls for a while."""
    deadline = time.monotonic() + seconds
    while True:
        try:
            return client.call("get_project_info", timeout=30)
        except ToolError as error:
            if time.monotonic() > deadline:
                raise ToolError(f"The instance's REAPER does not answer: {error}. Is it running, and is no dialog open in it?") from None
            time.sleep(3)


def check_project(job: Job, info: dict):
    """Refuse to touch anything but the job's own copy. REAPER names the open project by its file path."""
    same = lambda p: os.path.normcase(os.path.realpath(p))
    name = info.get("name") or ""
    if os.path.isabs(name):
        ours = same(name) == same(job.project_file)
    else:  # a bare file name: the project's folder has to be the job's
        ours = name.lower() == PROJECT_FILE and same(info.get("path") or ".") == same(os.path.dirname(job.project_file))
    if not ours:
        raise JobError(f"The instance has {name or 'an unsaved project'} open, not this job's copy. "
                       f"Run `project`, then: reaper-mcp instance start <name> \"{job.project_file}\"")


def wait_project(job: Job, client: Client, seconds: float = 60) -> dict:
    """The job's copy, open and answering. The bridge can answer before REAPER has opened the project."""
    info = wait_ready(client)
    deadline = time.monotonic() + seconds
    while not info.get("name") and time.monotonic() < deadline:
        time.sleep(1)
        info = client.call("get_project_info", timeout=30)
    check_project(job, info)
    return info


def _find_track(tracks: list, spec: str, what: str):
    def ancestors(index):
        parent = tracks[index].get("parentIndex", -1)
        return [] if parent < 0 else [*ancestors(parent), parent]

    return rpp.find_track(spec, [t["name"] for t in tracks], [ancestors(i) for i in range(len(tracks))], what)


def _playing_items(client: Client, index: int):
    """Item indexes on playing fixed lanes, or None when the track has no fixed lanes."""
    lanes = client.call("get_track_lanes", {"track": index})
    if not lanes.get("fixedLanes"):
        return None
    return {item["index"] for lane in lanes["lanes"] if lane["plays"] != "off" for item in lane["items"]}


def _paged(client: Client, tool: str, args: dict, key: str) -> list:
    out, offset = [], 0
    while True:
        page = client.call(tool, {**args, "offset": offset, "limit": NOTE_PAGE} if tool == "get_midi_notes" else args)
        out += page[key]
        if not page.get("hasMore"):
            return out
        offset += len(page[key])


def extract(job: Job, client: Client, say) -> None:
    """Write source/<clip>-<part>.mid from the MIDI on existing tracks of the open copy."""
    info = wait_ready(client)
    check_project(job, info)
    for clip in job.clips:
        if any(isinstance(s, dict) for s in clip.sources.values()) and abs(info["tempo"] - clip.bpm) > 0.05:
            raise JobError(f"The project plays at {info['tempo']:g} BPM; set \"bpm\" of clip {clip.name} to that")
    tempo_map = client.call("get_tempo_map")
    if len({round(m["bpm"], 2) for m in tempo_map.get("markers", [])}) > 1:
        raise JobError("The project changes tempo; clips are supported at one constant tempo only")
    tracks = client.call("list_tracks")
    pending = []
    for clip in job.clips:
        for part, source in clip.sources.items():
            if not isinstance(source, dict):
                continue
            where = f"clip {clip.name}, part {part}"
            index = _find_track(tracks, source["track"], where)
            if index is None:
                raise JobError(f"{where}: no track called {source['track']!r} in the working project")
            start_beat = (source["startBar"] - 1) * job.beats_per_bar
            playing = _playing_items(client, index)
            found, cc = [], []
            for item in client.call("list_midi_items", {"trackIndex": index})["items"]:
                if item.get("muted") or (playing is not None and item["itemIndex"] not in playing):
                    continue
                at = item["position"] * info["tempo"] / 60 - start_beat
                length = item["length"] * info["tempo"] / 60
                ref = {"trackIndex": index, "itemIndex": item["itemIndex"]}
                for note in _paged(client, "get_midi_notes", ref, "notes"):
                    begin = note["startPosition"]
                    if note.get("muted") or not -0.01 <= begin < length - 0.01 or at + begin < -0.01:
                        continue
                    end = min(begin + note["duration"], length)
                    found.append([round((at + begin) * 960), round((at + end) * 960), note["pitch"], note["velocity"], note["channel"]])
                for event in client.call("get_midi_cc", ref)["events"]:
                    if 0 <= event["position"] < length and at + event["position"] >= 0:
                        cc.append([round((at + event["position"]) * 960), event["channel"], event["ccNumber"], event["value"]])
            if not found:
                raise JobError(f"{where}: track {source['track']!r} has no MIDI notes to play. "
                               "If `render` already ran, restart the instance so it reopens the copy.")
            pending.append((job.path("source", f"{clip.name}-{part}.mid"), sorted(found), sorted(cc), where, clip.bpm))
    os.makedirs(job.path("source"), exist_ok=True)
    for path, found, cc, where, bpm in pending:  # written only when every source was readable
        smf.write(path, 960, found, cc, bpm, job.beats_per_bar)
        say(f"{where}: {len(found)} notes read")


def _clear(client: Client, index: int):
    for item in range(client.call("list_media_items", {"trackIndex": index})["total"] - 1, -1, -1):
        client.call("delete_media_item", {"trackIndex": index, "itemIndex": item})


def _import(client: Client, index: int, path: str):
    """Import and read back note for note: what is drawn must be what REAPER plays."""
    client.call("import_midi_file", {"path": path, "trackIndex": index, "position": 0})
    items = client.call("list_midi_items", {"trackIndex": index})["items"]
    if len(items) != 1:
        raise JobError(f"Expected one imported item on track {index + 1}, found {len(items)}")
    notes = _paged(client, "get_midi_notes", {"trackIndex": index, "itemIndex": items[0]["itemIndex"]}, "notes")
    got = sorted((n["pitch"], round(n["startPosition"] * 960), n["velocity"], round((n["startPosition"] + n["duration"]) * 960)) for n in notes)
    file = smf.read(path)
    want = sorted((p, round(s * 960 / file.division), v, round(e * 960 / file.division)) for s, e, p, v, _ in file.notes)
    same = len(got) == len(want) and all(g[0] == w[0] and g[2] == w[2] and abs(g[1] - w[1]) <= 2 and abs(g[3] - w[3]) <= 2
                                         for g, w in zip(got, want))
    if not same:
        raise JobError(f"REAPER holds different notes from {os.path.basename(path)} ({len(got)} vs {len(want)})")


def _prepare_tracks(job: Job, client: Client, say) -> dict:
    """{part name: [track indexes]}: find the tracks, or make them with their instruments."""
    tracks = client.call("list_tracks")
    if len(tracks) > MAX_TRACKS:
        raise JobError(f"The working project has {len(tracks)} tracks. Keep only what the clips need (project.tracks in the job) "
                       "so plugins and samples of the rest are not loaded")
    out = {}
    for part in job.parts:
        out[part.name] = []
        for name in part.tracks:
            index = _find_track(client.call("list_tracks"), name, f"part {part.name}")
            if index is None:
                if not part.fx:
                    raise JobError(f"Part {part.name}: no track called {name!r} and no \"fx\" to make one with. "
                                   f"Tracks: {', '.join(t['name'] for t in tracks) or 'none'}")
                index = client.call("add_track", {"name": name})["index"]
                for fx in part.fx:
                    _load(client, "add_fx", {"trackIndex": index, "fxName": fx})
                say(f"Added track {name!r} with {', '.join(part.fx)}")
            out[part.name].append(index)
    return out


def _bring_online(job: Job, client: Client):
    for track in client.call("list_tracks"):
        if not track["fxCount"]:
            continue
        for fx in client.call("get_track_properties", {"trackIndex": track["index"]})["fxList"]:
            if not any(skip.lower() in fx["name"].lower() for skip in job.keep_offline):
                _load(client, "set_fx_offline", {"trackIndex": track["index"], "fxIndex": fx["index"], "offline": 0})


def _setup(job: Job, client: Client, say):
    for step in job.setup:
        args = dict(step.get("args", {}))
        if "track" in args and "trackIndex" not in args:
            name = args["track"]
            index = -1 if name == "master" else _find_track(client.call("list_tracks"), name, "setup")
            if index is None:
                raise JobError(f"setup {step['tool']}: no track called {name!r}")
            # some tools call it `trackIndex`, others `track` (set_track_info): give both, the other is ignored
            args["track"] = args["trackIndex"] = index
        client.call(step["tool"], args, timeout=300)
        say(f"setup: {step['tool']} {json.dumps(step.get('args', {}))}")


INSTRUMENT = ("VSTi:", "VST3i:", "CLAPi:", "AUi:", "LV2i:")


def _reload_effects(job: Job, client: Client, tracks: set):
    """Take the effects (not the instruments: their samples stay) offline and back, which revives a mute one.
    In track order, so folders reload before what is inside them: an amp sim reloaded alone stayed mute, the
    same one reloaded after its folders' effects kept playing."""
    for index in sorted(tracks):
        for fx in client.call("get_track_properties", {"trackIndex": index})["fxList"]:
            if fx["name"].startswith(INSTRUMENT) or any(skip.lower() in fx["name"].lower() for skip in job.keep_offline):
                continue
            for offline in (1, 0):
                _load(client, "set_fx_offline", {"trackIndex": index, "fxIndex": fx["index"], "offline": offline})


def _chain(tracks: list, index: int) -> list:
    """The track and the folders above it."""
    out = []
    while index >= 0:
        out.append(index)
        index = tracks[index].get("parentIndex", -1)
    return out


def _sides(client: Client, indexes: list) -> list:
    """For a part on several tracks: per track, (its whole signal chain up through its folders, the outermost
    track that only this side runs through: its stem is the side)."""
    tracks = client.call("list_tracks")
    chains = [_chain(tracks, i) for i in indexes]
    shared = set(chains[0]).intersection(*chains[1:])
    own = [[i for i in c if i not in shared] or c[:1] for c in chains]
    return [(set(c), o[-1]) for c, o in zip(chains, own)]


def _level(path: str) -> float:
    return float(20 * np.log10(max(float(np.sqrt(np.mean(audio.decode(path, 8000) ** 2))), 1e-9)))


def _side_gap(stems: dict) -> float:
    """How far apart the sides' levels are (dB). The sides play the same notes, so a big gap means one of them
    is not going through its amp (a plugin that failed to load passes the raw signal)."""
    levels = [_level(path) for path in stems.values()]
    return float(max(levels) - min(levels))


def _peaks(stems: dict, block: int) -> dict:
    """{side: the peak of every `block` samples of its stem, read at 8 kHz}."""
    out = {}
    for side, path in stems.items():
        wave = audio.decode(path, 8000)
        out[side] = np.array([np.abs(wave[i : i + block]).max(initial=0) for i in range(0, len(wave), block)])
    return out


def _muted(stems: dict) -> set:
    """The sides that are digitally silent most of the time another side sounds: mute, also when a moment got
    through first, and not merely quieter."""
    peaks = _peaks(stems, 400)  # 50 ms
    out = set()
    for side, mine in peaks.items():
        heard = np.max([p for s, p in peaks.items() if s != side], axis=0) > 10 ** (-40 / 20)
        if heard.any() and np.mean(mine[heard] < 10 ** (-80 / 20)) > 0.5:
            out.add(side)
    return out


def _dropped(stems: dict) -> list:
    """The sides that are digitally silent, for all or part of the file, while another side plays."""
    peaks = _peaks(stems, 8000)
    out = []
    for side, mine in peaks.items():
        others = np.max([p for s, p in peaks.items() if s != side], axis=0)
        if int(np.sum((mine < 10 ** (-80 / 20)) & (others > 10 ** (-30 / 20)))) >= 2:
            out.append(side)
    return out


def _cut_out(path: str, onsets: list, span: float = CUT_SPAN):
    """When a stem goes digitally silent for good while its part's notes go on: the first note it misses, else
    None. An amp that goes mute stays mute, so a rest, or a silence with sound after it, is not this. The notes
    missed must lie `span` seconds apart."""
    wave = audio.decode(path, 8000)
    heard = np.flatnonzero(np.abs(wave) >= 10 ** (-80 / 20))
    last = heard[-1] / 8000 if len(heard) else 0.0
    missed = [s for s in onsets if last < s < len(wave) / 8000 - 0.5]  # a note at the very end may not have begun
    return min(missed) if missed and max(missed) - min(missed) >= span else None


def _render_one(client: Client, name: str, folder: str, doubled: list, singles: list = (), onsets: dict | None = None,
                span: float = CUT_SPAN) -> dict:
    """One file, renders/<name>.wav. The same pass also writes a stem per side of each doubled part (`doubled`)
    and per single part (`singles`), so a silent one is seen although the others cover it in the mix. `onsets`
    ({stem track: seconds of its notes}) finds a stem that stops partway."""
    sides = [side for part in doubled for side in part] + list(singles)
    client.call("set_render_settings", {"filePattern": f"{name}.$tracknumber" if sides else name,
                                        "source": "master_and_stems" if sides else "master"})
    args = {"overwrite": True, **({"tracks": sorted({top for _, top in sides})} if sides else {})}
    reply = client.call("render_project", args, timeout=RENDER_TIMEOUT)
    path = os.path.join(folder, f"{name}.wav")
    silent = lambda a: bool(a.get("silent")) or (a.get("samplePeak") is not None and a["samplePeak"] < SILENT_DB)
    stems, quiet, analysis = {}, set(), (reply.get("analysis") or [{}])[0]
    if sides:
        by_number = {}
        for file, measured in zip(reply.get("files", []), reply.get("analysis") or []):
            number = file[: -len(".wav")].rsplit(".", 1)[-1]
            if number.isdigit():
                by_number[int(number)] = (file, measured)
        if 0 not in by_number or any(top + 1 not in by_number for _, top in sides):
            raise JobError(f"REAPER did not write the mix and stems of {name} (got {reply.get('files')})")
        os.replace(by_number[0][0], path)
        analysis = by_number[0][1]
        stems = {top: by_number[top + 1][0] for _, top in sides}
        quiet = {top for _, top in sides if silent(by_number[top + 1][1])}
    if not os.path.isfile(path):
        raise JobError(f"REAPER did not write {path} (got {reply.get('files')})")
    by_part = [{top: stems[top] for _, top in part} for part in doubled]
    levels = {top: _level(path_of) for part in by_part for top, path_of in part.items()}
    dropped = {top for part in by_part for top in _dropped(part)}
    dropped |= {top for part in by_part for top in part if top in quiet}  # both sides too: the others cover them
    dropped |= {top for _, top in singles if top in quiet}
    gap = max((_side_gap(part) for part in by_part), default=0.0) if not dropped else 0.0
    mute = set().union(*(_muted(part) | (set(part) & quiet) for part in by_part))
    cut = {top: at for top, stem in stems.items() if top in (onsets or {}) and top not in quiet
           and (at := _cut_out(stem, onsets[top], span)) is not None}
    for stem in stems.values():
        os.remove(stem)
    return {"file": path, "lufs": analysis.get("lufsIntegrated"), "peak": analysis.get("samplePeak"),
            "silent": silent(analysis), "warnings": reply.get("warnings", []), "dropped": sorted(dropped), "cut": cut,
            "quietStems": sorted(quiet), "muteSides": sorted(mute), "sideGapDb": round(gap, 1), "sideLevels": levels}


def _mute(result: dict, alone: set) -> bool:
    """A side or part dropped out, or a part heard alone (on the tracks `alone`) made no sound."""
    return bool(result["dropped"] or result["cut"] or (alone and result["silent"]))


def _render_checked(job: Job, client: Client, name: str, folder: str, doubled: list, singles: list, alone: set,
                    reload: set, say, onsets: dict) -> dict:
    """Render until every side and part that has a stem, or a part heard alone, is there. A plugin can load mute
    or go mute after a render (seen with a second amp sim); reloading its effects brings it back. What was
    reloaded stays on the list, so it is reloaded before every later render too."""
    for attempt in range(ATTEMPTS):
        _reload_effects(job, client, reload & alone if alone else reload)  # a part alone: only what it plays through
        result = _render_one(client, name, folder, doubled, singles, onsets)
        if not _mute(result, alone):
            return result
        if not (result["dropped"] or result["cut"]):
            reload |= alone
            say(f"{name}: silent (attempt {attempt + 1}); reloading its effects")
            continue
        names = client.call("list_tracks")
        for tracks, top in [side for part in doubled for side in part] + list(singles):
            if top in result["dropped"] or top in result["cut"]:
                reload |= tracks
                what = "is mute" if top in result["dropped"] else f"goes silent at {result['cut'][top]:.1f} s"
                say(f"{name}: track {names[top]['name']!r} {what} (attempt {attempt + 1}); reloading its effects")
    return result


def _move_side(client: Client, tracks: list, side: tuple, others: list) -> tuple:
    """A new track that does what one side of a doubled part did: the effects of its own tracks (instrument
    first, then its folders'), their faders and pan, into the same parent. Seen to sound where the side's own
    track stayed mute. Returns the new side and the new track's index. Automation and other sends stay behind."""
    chain, top = side
    shared = set().union(*(c for c, _ in others))
    own = sorted((i for i in chain if i not in shared), key=lambda i: -len(_chain(tracks, i))) or [top]
    parent = tracks[top].get("parentIndex", -1)
    new = client.call("add_track", {"name": f"{tracks[top]['name']} (clip)"})["index"]
    slot = 0
    for index in own:
        for fx in client.call("get_track_properties", {"trackIndex": index})["fxList"]:
            _load(client, "copy_fx", {"trackIndex": index, "fxIndex": fx["index"], "toTrackIndex": new, "toIndex": slot})
            slot += 1
    for prop, value in (("volume", sum(tracks[i]["volume"] for i in own)), ("pan", tracks[top]["pan"])):
        client.call("set_track_property", {"trackIndex": new, "property": prop, "value": value})
    if parent >= 0:
        client.call("add_send", {"from": new, "to": parent})
        client.call("set_track_info", {"track": new, "trackIndex": new, "masterSend": False})
    return (shared | {new}, new), new


def _probe_midi(source: str, out: str, bpm: float, beats_per_bar: int) -> tuple:
    """The first moment of a part, moved to the start: what begins within two beats of its first note, with every
    controller where it stands by then (an instrument played by breath or expression is silent without it).
    Returns how many seconds to render, and the second of the part that the probe starts at."""
    file = smf.read(source)
    start = min(note[0] for note in file.notes)
    window = PROBE_BEATS * file.division
    notes = [[s - start, min(e - start, window), p, v, c] for s, e, p, v, c in file.notes if s - start < window]
    held = {(c, number): value for tick, c, number, value in file.cc if tick <= start}  # the last value of each
    cc = [[0, c, number, value] for (c, number), value in held.items()]
    cc += [[tick - start, c, number, value] for tick, c, number, value in file.cc if 0 < tick - start < window]
    smf.write(out, file.division, notes, cc, bpm, beats_per_bar)
    return round(PROBE_BEATS * 60 / bpm + 1, 3), start / file.division * 60 / bpm  # and a second for a slow attack


def _probe(job: Job, client: Client, data: list, parts: dict, doubled: dict, part_tracks: list, tempo: float,
           reload: set, say):
    """Before anything long: a moment of every part alone, until it sounds in two renders in a row. This is also
    what waits for plugins and samples to load. A side of a doubled part that stays mute is moved to a new track,
    which changes `parts`, `doubled` and `part_tracks`. Returns ({part: stems it is heard in}, problems, tempo)."""
    folder = job.path("probe")
    os.makedirs(folder, exist_ok=True)
    client.call("set_render_settings", {"outputDirectory": folder})
    pause = float(os.environ.get("CLIPVIDEO_PROBE_WAIT", 2))
    heard, problems = {}, []
    for part in job.parts:
        clip = next((c for c in job.clips if part.name in c.sources), None)
        if clip is None:
            continue
        midi = os.path.join(folder, f"{part.name}.mid")
        seconds, zero = _probe_midi(notes_mod.midi_path(job, clip.name, part.name), midi, clip.bpm, job.beats_per_bar)
        notes = next(d["parts"] for d in data if d["clip"] == clip.name)[part.name]["notes"]  # without keyswitches
        onsets = [n["s"] - zero for n in notes if n["s"] - zero < PROBE_BEATS * 60 / clip.bpm - 0.001]
        if abs(tempo - clip.bpm) > 0.005:
            client.call("set_project_tempo", {"bpm": clip.bpm})
            tempo = clip.bpm
        client.call("set_render_settings", {"endTime": seconds})
        for index in part_tracks:
            _clear(client, index)
        for index in parts[part.name]:
            _import(client, index, midi)
        tracks = client.call("list_tracks")
        chain = {i for track in parts[part.name] for i in _chain(tracks, track)}
        pair = doubled.get(part.name)
        sides = pair or [(chain, parts[part.name][0])]
        passes = tries = 0
        moved = False
        while passes < PROBE_PASSES:
            _reload_effects(job, client, reload & chain)  # another part's amp need not reload for this one
            result = _render_one(client, part.name, folder, [pair] if pair else [], [] if pair else sides,
                                 {top: onsets for _, top in pair} if pair else None, span=0)
            # Mute: silent throughout, or also after a moment of sound. Silence between notes beside a side with
            # echo looks the same as the latter, but it does not miss a later note.
            quiet = [(c, top) for c, top in sides if pair and (
                top in result["quietStems"] or (top in result["muteSides"] and top in result["cut"]))]
            uneven = result["sideGapDb"] > SIDE_GAP_DB
            if not (result["silent"] or quiet or uneven):
                passes += 1
                continue
            passes, tries = 0, tries + 1
            if quiet and not result["silent"] and tries >= MOVE_AFTER and not moved:
                levels = result["sideLevels"]
                bad = min(quiet, key=lambda side: levels[side[1]])
                slot = sides.index(bad)
                new_side, new = _move_side(client, tracks, bad, [s for s in sides if s != bad])
                track = parts[part.name][slot]  # the sides are in the order of the part's tracks
                _clear(client, track)
                parts[part.name][slot] = new
                part_tracks[part_tracks.index(track)] = new
                sides = doubled[part.name] = pair = [*sides[:slot], new_side, *sides[slot + 1 :]]
                chain = set().union(*(c for c, _ in sides))
                reload -= bad[0] - new_side[0]
                say(f"probe {part.name}: track {tracks[bad[1]]['name']!r} stays mute; moved it to a new track with its effects")
                tracks = client.call("list_tracks")
                _import(client, new, midi)
                tries, moved = 0, True
                continue
            reload |= set().union(*(c for c, _ in quiet)) if quiet else chain
            who = ", ".join(f"track {tracks[top]['name']!r}" for _, top in quiet) or "it"
            what = f"the sides differ by {result['sideGapDb']:.0f} dB" if uneven and not quiet else f"{who} is silent"
            if tries == PROBE_TRIES:
                problems.append(f"{part.name}: {who} stays mute after {tries} tries" if quiet else
                                f"{part.name}: {what} after {tries} tries" if uneven else
                                f"{part.name}: stays silent after {tries} tries")
                break
            say(f"probe {part.name}: {what} (try {tries}); reloading its effects")
            time.sleep(min(pause * tries, 10))
        # a part whose instrument feeds other tracks has a silent stem of its own: the mix cannot be asked about it
        heard[part.name] = sides if pair or parts[part.name][0] not in result["quietStems"] else []
    shutil.rmtree(folder, ignore_errors=True)
    return heard, problems, tempo


def render(job: Job, client: Client, say, parts_too: bool = False) -> dict:
    """renders/<clip>.wav (everything) and out/<clip>.mp3, after a probe of every part. With `parts_too`, also
    renders/<clip>.<part>.wav (one part alone), with identical settings."""
    clock = Clock(say)
    data = notes_mod.load_notes(job)
    with clock.step("load"):
        info = wait_project(job, client)
        audio.ffmpeg()  # missing: say so before minutes of rendering, not after
    folder = job.path("renders")
    for clip in job.clips:  # a failed run must not leave an earlier result looking new
        for stale in [deliver.audio_file(job, clip.name), os.path.join(job.output, f"{clip.name}.mp4"),
                      os.path.join(folder, f"{clip.name}.wav"),
                      *(os.path.join(folder, f"{clip.name}.{p.name}.wav") for p in job.parts)]:
            if os.path.isfile(stale):
                os.remove(stale)
    seconds = {clip.name: notes_mod.render_seconds(job, data[0]["bars"], clip.bpm) for clip in job.clips}
    tempo = info["tempo"]
    with clock.step("tracks and setup"):
        parts = _prepare_tracks(job, client, say)
        part_tracks = sorted({i for indexes in parts.values() for i in indexes})
        tracks = client.call("list_tracks")
        backing = [i for i in (_find_track(tracks, name, "project.backing") for name in job.backing) if i is not None]
        if len(backing) != len(job.backing):
            raise JobError(f"project.backing names a track that is not in the project: {job.backing}")

        _bring_online(job, client)
        wait_ready(client, 600)
        for index in part_tracks:
            for _ in range(4):  # one freeze layer per call
                try:
                    client.call("unfreeze_tracks", {"tracks": [index]}, timeout=300)
                except ToolError as error:
                    if "frozen" not in str(error).lower():
                        raise
                    break
        for track in client.call("list_tracks"):
            if track["index"] not in backing:
                _clear(client, track["index"])
        for index in part_tracks:
            if client.call("get_track_lanes", {"track": index}).get("fixedLanes"):
                client.call("set_track_lanes", {"track": index, "fixedLanes": False})
        _setup(job, client, say)

        os.makedirs(folder, exist_ok=True)
        client.call("set_render_settings", {
            "outputDirectory": folder, "format": "wav", "secondaryFormat": "none", "bitDepth": "32f", "source": "master",
            "bounds": "custom", "startTime": 0, "normalize": "off", "limit": False, "channels": 2,
            "sampleRate": job.sample_rate})
        muted = {t["index"]: t["mute"] for t in client.call("list_tracks")}
        doubled = {p.name: _sides(client, parts[p.name]) for p in job.parts if len(parts[p.name]) > 1}

    # `problems` hold the audio back (something makes no sound); what REAPER warns about does not, it is only reported
    reload, problems, warnings, results = set(), [], [], {clip.name: {} for clip in job.clips}

    def mute_backing(alone: bool):
        for index in backing:
            client.call("set_track_property", {"trackIndex": index, "property": "mute", "value": 1 if alone else int(muted[index])})

    def make(clip, only):
        """One file of the set: the clip's mix, or with `only` that part alone."""
        nonlocal tempo
        played = [p for p in job.parts if p.name in clip.sources]
        if abs(tempo - clip.bpm) > 0.005:  # before the import: notes land on the project's beats
            client.call("set_project_tempo", {"bpm": clip.bpm})
            tempo = clip.bpm
        client.call("set_render_settings", {"endTime": seconds[clip.name]})
        for index in part_tracks:
            _clear(client, index)
        for part in [only] if only else played:
            for index in parts[part.name]:
                _import(client, index, notes_mod.midi_path(job, clip.name, part.name))
        mute_backing(bool(only))
        key = only.name if only else "mix"
        name = f"{clip.name}.{only.name}" if only else clip.name
        pairs = [doubled[p.name] for p in ([only] if only else played) if p.name in doubled]
        singles = [] if only else [side for p in played if p.name not in doubled for side in heard[p.name]]
        single = only or (played[0] if len(played) == 1 and not job.backing else None)
        chains = client.call("list_tracks")
        alone = {i for track in parts[single.name] for i in _chain(chains, track)} if single else set()
        notes = next(d["parts"] for d in data if d["clip"] == clip.name)
        onsets = {top: [n["s"] for n in notes[p.name]["notes"]]  # not drums: a kit may play pieces on other tracks
                  for p in ([only] if only else played) if not p.drums for _, top in heard[p.name]}
        result = _render_checked(job, client, name, folder, pairs, singles, alone, reload, say, onsets)
        results[clip.name][key] = result
        level = "SILENT" if result["silent"] else f"{result['lufs']} LUFS, peak {result['peak']} dBFS"
        say(f"rendered {clip.name} {key}: {level}")
        if len(played) == 1 and not job.backing:
            shutil.copyfile(result["file"], os.path.join(folder, f"{clip.name}.{played[0].name}.wav"))
        if result["silent"]:
            problems.append(f"{clip.name} {key} is silent")
        for _, top in [side for part in pairs for side in part] + singles:
            if top in result["dropped"]:
                problems.append(f"{clip.name} {key}: track {client.call('list_tracks')[top]['name']!r} stays mute"
                                f"{'' if result['silent'] else ' while the rest plays'} "
                                "(an amp or instrument that loads mute, or an empty preset)")
            elif top in result["cut"]:
                problems.append(f"{clip.name} {key}: track {client.call('list_tracks')[top]['name']!r} goes silent at "
                                f"{result['cut'][top]:.1f} s while its notes go on (an amp or instrument that went mute, "
                                "or notes it cannot play)")
        warnings.extend(f"{clip.name} {key}: {w}" for w in result["warnings"])
        if result["sideGapDb"] > SIDE_GAP_DB:
            problems.append(f"{clip.name} {key}: the sides differ by {result['sideGapDb']:.0f} dB (an amp that did not load?)")

    try:
        with clock.step("probe"):
            mute_backing(True)
            heard, problems_found, tempo = _probe(job, client, data, parts, doubled, part_tracks, tempo, reload, say)
            problems.extend(problems_found)
        client.call("set_render_settings", {"outputDirectory": folder})
        if not problems:  # nothing long is rendered around a part that makes no sound
            with clock.step("mix renders"):
                for clip in job.clips:
                    make(clip, None)
        if not problems:
            with clock.step("audio"):
                deliver.deliver(job, data, say)
        if not problems and parts_too:
            with clock.step("part renders"):
                for clip in job.clips:
                    played = [p for p in job.parts if p.name in clip.sources]
                    for part in played if len(played) > 1 or job.backing else []:
                        make(clip, part)
    finally:  # the next `render` takes the mutes it finds as the project's own
        for index in backing:
            try:
                client.call("set_track_property", {"trackIndex": index, "property": "mute", "value": int(muted[index])})
            except (ToolError, OSError) as error:  # OSError: the server is gone; say so without hiding what stopped the render
                say(f"Could not restore a backing track's mute ({error}): restart the instance before rendering again")
    for index in part_tracks:
        _clear(client, index)
    problems += warnings

    sound = []
    for track in client.call("list_tracks"):
        entry = {"name": track["name"], "volumeDb": track["volume"], "pan": track["pan"], "mute": track["mute"], "fx": []}
        if track["fxCount"]:
            entry["fx"] = [{"name": f["name"], "preset": f.get("preset", ""), "enabled": f["enabled"]}
                           for f in client.call("get_track_properties", {"trackIndex": track["index"]})["fxList"]]
        sound.append(entry)
    report = {"seconds": seconds, "renders": results, "tracks": sound, "problems": problems,
              "reloadedBeforeEachRender": sorted(sound[i]["name"] for i in reload if sound[i]["fx"]), "times": clock.times}
    with open(os.path.join(folder, "report.json"), "w", encoding="utf-8") as handle:
        json.dump(report, handle, indent=2)
    return report


def instance_processes(resource_path: str) -> list:
    """PIDs of the REAPER processes started with this instance's reaper.ini."""
    ini = os.path.join(resource_path, "reaper.ini")
    if sys.platform == "win32":
        script = "Get-CimInstance Win32_Process -Filter \"name='reaper.exe'\" | ForEach-Object { \"$($_.ProcessId) $($_.CommandLine)\" }"
        lines = subprocess.run(["powershell", "-NoProfile", "-Command", script], capture_output=True, text=True).stdout.splitlines()
        ini = ini.lower()
        lines = [line.lower() for line in lines]
    else:
        lines = subprocess.run(["ps", "-axo", "pid=,args="], capture_output=True, text=True).stdout.splitlines()
    out = []
    for line in lines:
        pid, _, command = line.strip().partition(" ")
        program = command.split(" -", 1)[0].lower()
        if pid.isdigit() and ini in command and "-cfgfile" in command.lower() and "reaper" in program:
            out.append(int(pid))
    return out


def _check_closable(job: Job | None, instance: str, server: str | None):
    """An instance may be somebody's own, with unsaved work: only one with the job's copy open is thrown away."""
    try:
        if job is None:
            raise JobError("close needs the job file (close JOB --instance NAME), to see that only its copy is open")
        client = connect(instance, server, tempfile.gettempdir())
        try:
            check_project(job, client.call("get_project_info", timeout=30))
        finally:
            client.close()
    except JobError as error:
        raise JobError(f"{instance} is left running: {error} (`--force` ends it anyway, without saving)") from None


def close(instance: str, say, job: Job | None = None, server: str | None = None, force: bool = False) -> None:
    """End the instance's REAPER without its save question: everything in the job's copy is a throwaway."""
    info = instance_info(instance)
    if not instance_processes(info["resourcePath"]):
        say(f"{instance} is not running")
        return
    if not force:
        _check_closable(job, instance, server)
    for number in (signal.SIGTERM, getattr(signal, "SIGKILL", signal.SIGTERM)):
        for pid in instance_processes(info["resourcePath"]):
            try:
                os.kill(pid, number)
            except OSError:
                pass
        for _ in range(20):
            if not instance_processes(info["resourcePath"]):
                say(f"Closed {instance} (nothing was saved)")
                return
            time.sleep(0.5)
    raise JobError(f"{instance} is still running (pid {instance_processes(info['resourcePath'])}); quit it from its window")
