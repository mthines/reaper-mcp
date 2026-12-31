"""A stand-in for `reaper-mcp serve` with a tiny REAPER behind it, for the clip skill tests.

Speaks MCP over stdio and implements only the tools the skill's scripts call. Rendering synthesises each
track's MIDI item (a sine with a sharp attack; FAKE_SOUNDS shifts a track's pitch like an instrument that
sounds an octave off). State comes from the JSON file in FAKE_STATE; every call is appended to FAKE_LOG.
"""
import json
import os
import sys

import numpy as np

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../../../.claude/skills/clip/scripts"))
from clipvideo import smf  # noqa: E402

with open(os.environ["FAKE_STATE"], encoding="utf-8") as handle:
    state = json.load(handle)
render_settings = {}


def track(index):
    return state["tracks"][index]


def wave_of(t, rate, length_s):
    out = np.zeros(int(length_s * rate))
    beat = 60 / state["tempo"]
    if t.get("mute") or t.get("quirk") == "dead" or (t.get("quirk") == "unloaded" and not t.get("loaded")):
        return out
    quirk = t.get("quirk")
    if quirk in ("once", "quits", "loading", "gone", "fades") and t["items"]:
        t["renders"] = t.get("renders", 0) + 1
        if quirk == "loading" and t["renders"] <= 3:  # samples still loading: silent, whatever is reloaded
            return out
        if quirk == "once":  # sounds in the first render after it (re)loads, and not in the next
            if not t.get("loaded", True):
                return out
            t["loaded"] = False
        if quirk == "quits" and t["renders"] > 2 and not t.get("loaded"):  # fine twice, then mute until reloaded
            return out
        if quirk == "gone" and t["renders"] > 2:  # fine twice, then mute whatever is reloaded
            return out
    if t.get("slow") and t["items"]:  # silent for this many more renders
        t["slow"] -= 1
        return out
    for item in t["items"]:
        for n in item["notes"]:
            # played by breath: no sound unless controller 2 is up when the note starts
            if quirk == "breath" and not ([0] + [e["value"] for e in item["cc"]
                                                 if e["ccNumber"] == 2 and e["position"] <= n["startPosition"]])[-1]:
                continue
            start = item["position"] + n["startPosition"] * beat
            length = min(max(n["duration"] * beat, 0.05), 0.6, t.get("gate", 0.6))
            first = int(start * rate)
            count = min(int(length * rate), len(out) - first)
            if count <= 0:
                continue
            pitch = n["pitch"] + t.get("sounds", 0)
            time = np.arange(count) / rate
            out[first : first + count] += 0.2 * np.sin(2 * np.pi * 440 * 2 ** ((pitch - 69) / 12) * time) * np.exp(-time * 4)
    if t.get("echo"):  # repeats that fill the gaps between notes, each half as loud
        dry, delay = out.copy(), int(0.25 * rate)
        for repeat in range(1, 6):
            out[repeat * delay :] += 0.5**repeat * dry[: -repeat * delay]
    if t.get("quirk") == "mutes" and t["items"]:  # a plugin that goes mute a second into a render, until reloaded
        if not t.get("loaded"):
            out[rate:] = 0
        t["loaded"] = False
    if quirk == "stuck":  # this track stays mute a moment into every render, whatever is reloaded
        out[int(0.02 * rate) :] = 0
    if "cut" in t:  # goes mute this many seconds into every render, whatever is reloaded
        out[int(t["cut"] * rate) :] = 0
    faded = 0.1 if quirk == "fades" and t.get("renders", 0) > 2 else 1.0  # fine twice, then 20 dB down
    return out * t.get("gain", 1.0) * faded


def write(path, out, rate):
    data = out.astype("<f4").tobytes()
    with open(path, "wb") as handle:  # a float WAV
        handle.write(b"RIFF" + (36 + len(data)).to_bytes(4, "little") + b"WAVEfmt " + (16).to_bytes(4, "little")
                     + (3).to_bytes(2, "little") + (1).to_bytes(2, "little") + rate.to_bytes(4, "little")
                     + (rate * 4).to_bytes(4, "little") + (4).to_bytes(2, "little") + (32).to_bytes(2, "little")
                     + b"data" + len(data).to_bytes(4, "little") + data)
    peak = float(np.abs(out).max())
    return {"file": path, "silent": True} if peak == 0 else {"file": path, "samplePeak": 20 * np.log10(peak), "lufsIntegrated": -20.0}


def render(args):
    if render_settings["filePattern"].split(".$")[0] == os.environ.get("FAKE_FAIL_RENDER"):
        raise ValueError("Render failed")
    rate, length = render_settings["sampleRate"], render_settings["endTime"]
    waves = [wave_of(t, rate, length) for t in state["tracks"]]
    stems = render_settings["source"] == "master_and_stems"
    pattern = os.path.join(render_settings["outputDirectory"], render_settings["filePattern"] + ".wav")
    analysis = [write(pattern.replace("$tracknumber", "00"), sum(waves, np.zeros(int(length * rate))), rate)]
    if stems:
        # a folder's stem holds the tracks inside it
        inside = lambda i, top: i == top or (i >= 0 and inside(state["tracks"][i].get("parent", -1), top))
        analysis += [write(pattern.replace("$tracknumber", f"{top + 1:02d}"),
                           sum(w for i, w in enumerate(waves) if inside(i, top)), rate) for top in args["tracks"]]
    warnings = [state["warning"]] if state.get("warning") else []
    return {"files": [a["file"] for a in analysis], "analysis": analysis, "warnings": warnings}


def import_midi(args):
    source = smf.read(args["path"])
    notes = [{"pitch": p, "velocity": v, "channel": c, "startPosition": s / source.division,
              "duration": (e - s) / source.division, "muted": False} for s, e, p, v, c in source.notes]
    length = max(n["startPosition"] + n["duration"] for n in notes) * 60 / state["tempo"]
    cc = [{"position": tick / source.division, "channel": c, "ccNumber": n, "value": v} for tick, c, n, v in source.cc]
    track(args["trackIndex"])["items"].append({"position": args["position"], "length": length, "notes": notes, "cc": cc})
    return {"items": 1}


def call(name, args):
    data = run_tool(name, args)
    if name in os.environ.get("FAKE_SLOW", "").split(","):  # the server gives up after 10 s, REAPER carries on
        raise ValueError("Timeout: no response from REAPER Lua bridge after 10000ms. Is the bridge script running in REAPER?")
    return data


def run_tool(name, args):
    if name == "get_project_info":
        if state.get("opensAfter", 0) > 0:  # the bridge answers before the project is open
            state["opensAfter"] -= 1
            return {"name": "", "path": "", "tempo": state["tempo"]}
        # REAPER 7 reports the project's full path as its name
        return {"name": os.path.join(state["path"], state["project"]), "path": state["path"], "tempo": state["tempo"]}
    if name == "get_tempo_map":
        return {"markers": [{"bpm": state["tempo"]}]}
    if name == "set_project_tempo":
        state["tempo"] = args["bpm"]
        return {}
    if name == "list_tracks":
        return [{"index": i, "name": t["name"], "volume": t.get("volume", 0.0), "pan": t.get("pan", 0),
                 "parentIndex": t.get("parent", -1), "mute": bool(t.get("mute")), "fxCount": len(t["fx"])}
                for i, t in enumerate(state["tracks"])]
    if name == "add_track":
        state["tracks"].append({"name": args["name"], "fx": [], "items": []})
        return {"index": len(state["tracks"]) - 1}
    if name == "add_fx":
        track(args["trackIndex"])["fx"].append(args["fxName"])
        return {}
    if name == "get_track_properties":
        return {"fxList": [{"index": i, "name": f, "enabled": True, "preset": ""} for i, f in enumerate(track(args["trackIndex"])["fx"])]}
    if name == "set_track_info" or name == "add_send":
        return {}
    if name == "copy_fx":
        source, target = track(args["trackIndex"]), track(args["toTrackIndex"])
        target["fx"].insert(args["toIndex"], source["fx"][args["fxIndex"]])
        if source["fx"][args["fxIndex"]].startswith("VST3i"):  # the instrument's own sound comes along
            target["sounds"] = source.get("sounds", 0)
            target["gate"] = source.get("gate", 0.6)
            if source.get("quirk") == "dead":
                target["quirk"] = "dead"
        return {}
    if name == "set_fx_offline":
        t = track(args["trackIndex"])  # only offline and back reloads; "online" on an online plugin does nothing
        if args["offline"]:
            t["offline"] = True
        elif t.pop("offline", False):
            t["loaded"] = True
        return {}
    if name == "unfreeze_tracks":
        raise ValueError("Not frozen: track")
    if name == "get_track_lanes":
        return {"fixedLanes": False, "lanes": []}
    if name == "set_track_property":
        track(args["trackIndex"])[args["property"]] = args["value"]
        return "ok"
    if name == "list_media_items":
        return {"total": len(track(args["trackIndex"])["items"])}
    if name == "delete_media_item":
        del track(args["trackIndex"])["items"][args["itemIndex"]]
        return {}
    if name == "list_midi_items":
        return {"items": [{"itemIndex": i, "position": it["position"], "length": it["length"], "muted": False}
                          for i, it in enumerate(track(args["trackIndex"])["items"])]}
    if name == "get_midi_notes":
        notes = track(args["trackIndex"])["items"][args["itemIndex"]]["notes"]
        offset, limit = args.get("offset", 0), args.get("limit", len(notes))
        return {"notes": notes[offset : offset + limit], "hasMore": offset + limit < len(notes)}
    if name == "get_midi_cc":
        return {"events": track(args["trackIndex"])["items"][args["itemIndex"]]["cc"]}
    if name == "import_midi_file":
        return import_midi(args)
    if name == "set_render_settings":
        render_settings.update(args)
        return {}
    if name == "render_project":
        return render(args)
    raise ValueError(f"unknown tool {name}")


for line in sys.stdin:
    message = json.loads(line)
    if "id" not in message:
        continue
    if message["method"] == "initialize":
        result = {"protocolVersion": "2025-06-18", "capabilities": {}, "serverInfo": {"name": "fake", "version": "0"}}
    else:
        name, args = message["params"]["name"], message["params"]["arguments"]
        with open(os.environ["FAKE_LOG"], "a", encoding="utf-8") as log:
            log.write(json.dumps([name, args]) + "\n")
        try:
            data = call(name, args)
            text = data if isinstance(data, str) else json.dumps(data)
            result = {"content": [{"type": "text", "text": text}, {"type": "text", "text": "Bridge page: http://localhost"}]}
        except (ValueError, IndexError, KeyError) as error:
            result = {"content": [{"type": "text", "text": f"Error: {error}"}], "isError": True}
    print(json.dumps({"jsonrpc": "2.0", "id": message["id"], "result": result}), flush=True)
