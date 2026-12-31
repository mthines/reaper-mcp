"""The clip skill's scripts, without REAPER. Needs pytest, numpy, Pillow and ffmpeg."""
import json
import os
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
SCRIPTS = HERE.parents[2] / ".claude" / "skills" / "clip" / "scripts"
CLI = SCRIPTS / "clips.py"
sys.path.insert(0, str(SCRIPTS))

from clipvideo import job as job_mod, notes, rpp, smf  # noqa: E402

needs_ffmpeg = pytest.mark.skipif(not shutil.which("ffmpeg"), reason="ffmpeg is not installed")


def run(*args, env=None, python_flags=()):
    return subprocess.run([sys.executable, *python_flags, str(CLI), *map(str, args)], capture_output=True, text=True,
                          env={**os.environ, **(env or {})})


def midi(path, notes_in_beats, bpm=120):
    """notes: (start beat, length beats, pitch, velocity)"""
    smf.write(str(path), 960, [[round(s * 960), round((s + d) * 960), p, v, 0] for s, d, p, v in notes_in_beats], bpm=bpm)


def make_job(folder, parts, clips, **extra):
    path = folder / "job.json"
    path.write_text(json.dumps({"bpm": 120, "parts": parts, "clips": clips, **extra}))
    return job_mod.load(str(path))


def sent_notes(job, clip, part):
    return [(s / 960, e / 960, p) for s, e, p, _, _ in smf.read(notes.midi_path(job, clip, part)).notes]


# -- notes: source notes to what the instrument gets ----------------------------------------------------------------

GUITAR = {"name": "guitar", "type": "pitched", "transpose": 12, "sounds": -12, "articulations": {"markers": {
    "24": {"name": "palm mute", "keyswitch": 27},
    "25": {"name": "slide", "keyswitch": 18, "leadIn": {"semitones": -2, "beats": 0.08}}}}}


def test_notes_markers_become_held_keyswitches_and_the_part_keeps_its_pitch(tmp_path):
    # marker 24 just before a muted note at beat 0; marker 25 before a note after a rest at beat 2
    midi(tmp_path / "g.mid", [(0, 0.02, 24, 100), (0, 0.5, 27, 110), (1.98, 0.02, 25, 100), (2, 0.5, 40, 100)])
    job = make_job(tmp_path, [GUITAR], [{"name": "a", "parts": {"guitar": "g.mid"}}])
    report = notes.prepare(job)["clips"]["a"]["guitar"]

    sent = sent_notes(job, "a", "guitar")
    music = [(s, p) for s, _, p in sent if p >= 36]
    assert (0.0, 39) in music and (2.0, 52) in music  # up an octave
    held = {p: (s, e) for s, e, p in sent if p in (27, 18)}
    assert held[27][0] <= 0 and held[27][1] == pytest.approx(0.5, abs=0.01)  # down for the whole muted note
    assert held[18][0] < 2 and held[18][1] == pytest.approx(2.5, abs=0.01)
    lead = [n for n in sent if n[2] == 50]
    assert len(lead) == 1 and lead[0][0] < 2 < lead[0][1]  # two below, overlapping its target
    assert report["leadInNotesAdded"] == 1 and report["marked"] == {"palm mute": 1, "slide": 1}
    drawn = json.loads(Path(notes.notes_path(job, "a")).read_text())["parts"]["guitar"]["notes"]
    assert [(n["p"], n["marks"]) for n in drawn] == [(27, ["palm mute"]), (40, ["slide"])]  # sounding pitch, no extras


def test_notes_no_lead_in_unless_asked(tmp_path):
    midi(tmp_path / "g.mid", [(1.98, 0.02, 25, 100), (2, 0.5, 40, 100)])
    part = {"name": "guitar", "articulations": {"markers": {"25": {"name": "slide", "keyswitch": 18}}}}
    job = make_job(tmp_path, [part], [{"name": "a", "parts": {"guitar": "g.mid"}}])
    assert notes.prepare(job)["clips"]["a"]["guitar"]["leadInNotesAdded"] == 0
    assert sorted(p for _, _, p in sent_notes(job, "a", "guitar")) == [18, 40]


def test_notes_a_lead_in_never_takes_a_pitch_a_chord_note_holds(tmp_path):
    # a slide into a chord two semitones apart: the upper note's lead-in would be the lower note's pitch
    midi(tmp_path / "g.mid", [(1.98, 0.02, 25, 100), (2, 1, 40, 100), (2, 1, 42, 100)])
    job = make_job(tmp_path, [GUITAR], [{"name": "a", "parts": {"guitar": "g.mid"}}])
    report = notes.prepare(job)["clips"]["a"]["guitar"]
    assert report["leadInNotesAdded"] == 1 and report["leadInsSkippedSamePitch"] == 1
    music = [(s, e, p) for s, e, p in sent_notes(job, "a", "guitar") if p >= 36]
    assert (2.0, 3.0, 52) in music and (2.0, 3.0, 54) in music  # both chord notes keep their length
    assert [p for s, _, p in music if s < 2] == [50]


def test_notes_a_low_note_no_marker_names_is_refused_not_dropped(tmp_path):
    midi(tmp_path / "g.mid", [(0, 0.5, 23, 100), (1, 0.5, 40, 100)])
    job = make_job(tmp_path, [GUITAR], [{"name": "a", "parts": {"guitar": "g.mid"}}])
    with pytest.raises(job_mod.JobError, match=r"23.*markersBelow"):
        notes.prepare(job)


def test_notes_drums_are_mapped_and_fast_kicks_alternate(tmp_path):
    midi(tmp_path / "d.mid", [(0, 0.1, 36, 100), (0.25, 0.1, 36, 100), (0.5, 0.1, 36, 100), (2, 0.1, 36, 100), (2, 0.1, 38, 90)])
    part = {"name": "drums", "type": "drums", "map": {"36": 24, "38": 26}, "alternate": [{"note": 36, "with": 23, "withinBeats": 0.26}]}
    job = make_job(tmp_path, [part], [{"name": "a", "parts": {"drums": "d.mid"}}])
    report = notes.prepare(job)["clips"]["a"]["drums"]
    assert [(s, p) for s, _, p in sent_notes(job, "a", "drums")] == [(0, 24), (0.25, 23), (0.5, 24), (2, 24), (2, 26)]
    assert report["alternated"] == 1


def test_notes_a_drum_the_kit_map_lacks_is_named(tmp_path):
    midi(tmp_path / "d.mid", [(0, 0.1, 36, 100), (1, 0.1, 52, 100)])
    job = make_job(tmp_path, [{"name": "drums", "type": "drums", "map": {"36": 24}}], [{"name": "a", "parts": {"drums": "d.mid"}}])
    with pytest.raises(job_mod.JobError, match=r"\[52\].*drop"):
        notes.prepare(job)


# -- video ------------------------------------------------------------------------------------------------------------

def wav(path, events, seconds, rate=44100, shift=0.0, pitch_shift=0):
    """events: (start s, midi pitch)"""
    import numpy as np
    import wave as wave_module

    out = np.zeros(int(seconds * rate))
    for start, pitch in events:
        first = int((start + shift) * rate)
        time = np.arange(int(0.3 * rate)) / rate
        tone = 0.3 * np.sin(2 * np.pi * 440 * 2 ** ((pitch + pitch_shift - 69) / 12) * time) * np.exp(-time * 6)
        out[first : first + len(tone)] += tone[: max(0, len(out) - first)]
    path.parent.mkdir(exist_ok=True)
    with wave_module.open(str(path), "wb") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(rate)
        handle.writeframes((out * 32767).astype("<i2").tobytes())


PARTS = [{"name": "bass"}, {"name": "drums", "type": "drums"}]
A = [(0, 0.5, 40, 100), (0.75, 0.25, 43, 90), (1.5, 0.5, 45, 100), (2.75, 0.5, 40, 80), (3.25, 0.25, 47, 100)]
B = [(0, 1, 35, 100), (2, 1, 52, 100)]
HITS = [(0.5, 0.1, 36, 100), (2.5, 0.1, 38, 100)]


def two_clips(tmp_path, render=True, **wav_args):
    midi(tmp_path / "a.mid", A), midi(tmp_path / "b.mid", B), midi(tmp_path / "d.mid", HITS)
    job = make_job(tmp_path, PARTS, [{"name": "a", "parts": {"bass": "a.mid", "drums": "d.mid"}},
                                    {"name": "b", "parts": {"bass": "b.mid"}}], bars=1)
    notes.prepare(job)
    if render:
        seconds = notes.render_seconds(job, 1, 120)
        for clip, bass in (("a", A), ("b", B)):
            events = [(n[0] * 0.5, n[2]) for n in bass]
            hits = [(n[0] * 0.5, 60 if n[2] == 36 else 72) for n in HITS] if clip == "a" else []
            wav(tmp_path / "renders" / f"{clip}.wav", events + hits, seconds, **wav_args)
            wav(tmp_path / "renders" / f"{clip}.bass.wav", events, seconds, **wav_args)
            if hits:
                wav(tmp_path / "renders" / f"{clip}.drums.wav", hits, seconds)
    return job


@needs_ffmpeg
def test_video_set_shares_size_length_gain_and_rows(tmp_path):
    from PIL import Image

    job = two_clips(tmp_path)
    result = run("video", tmp_path / "job.json")
    assert result.returncode == 0, result.stderr
    report = json.loads((tmp_path / "out" / "clips.json").read_text())
    assert report["rows"]["bass"] == ["E3", "B2", "A2", "G2", "E2", "B1"]  # the union of both clips
    assert report["rows"]["drums"] == ["Snare", "Kick"]
    probes = []
    for clip in report["clips"]:
        probe = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-of", "json", clip["file"]],
                                          capture_output=True, text=True, check=True).stdout)["streams"]
        video = next(s for s in probe if s["codec_type"] == "video")
        sound = next(s for s in probe if s["codec_type"] == "audio")
        probes.append((video["codec_name"], sound["codec_name"], video["width"], video["height"], video["nb_frames"]))
    assert probes[0] == probes[1] and probes[0][:4] == ("h264", "aac", 1080, 1440)
    # the same gain: the loudest clip reaches the target, the quieter one keeps its distance
    before = [c["lufsBefore"] for c in report["clips"]]
    after = [c["lufs"] for c in report["clips"]]
    assert max(after) == pytest.approx(-16, abs=1.0)
    assert after[0] - after[1] == pytest.approx(before[0] - before[1], abs=1.0)
    stills = []
    for clip in ("a", "b"):
        assert run("video", tmp_path / "job.json", "--clip", clip, "--still", "0").returncode == 0
        stills.append(Image.open(tmp_path / "out" / f"{clip}.png").crop((0, 340, 150, 1440)).tobytes())
    assert stills[0] == stills[1]  # one row layout for the set
    assert job.output


@needs_ffmpeg
def test_video_draws_no_text_smaller_than_30_px(tmp_path, monkeypatch):
    from PIL import ImageDraw
    from clipvideo import video

    job = two_clips(tmp_path)
    sizes = []
    original = ImageDraw.ImageDraw.text

    def record(self, position, text, *args, **kwargs):
        sizes.append(kwargs["font"].size)
        return original(self, position, text, *args, **kwargs)

    monkeypatch.setattr(ImageDraw.ImageDraw, "text", record)
    video.make(job, lambda line: None, still=0.6)
    assert sizes and min(sizes) >= 30


# -- verify -----------------------------------------------------------------------------------------------------------

@needs_ffmpeg
def test_verify_passes_a_backing_track_that_starts_before_the_first_note(tmp_path):
    late = [(beat, 0.5, 40, 100) for beat in range(4, 12)]
    midi(tmp_path / "a.mid", late)
    job = make_job(tmp_path, [{"name": "bass"}], [{"name": "a", "parts": {"bass": "a.mid"}}],
                   project={"source": "song.rpp", "backing": ["Loop"]})
    notes.prepare(job)
    seconds = notes.render_seconds(job, 3, 120)
    events = [(beat * 0.5, 40) for beat, *_ in late]
    wav(tmp_path / "renders" / "a.wav", [(0, 64), (0.5, 64), *events], seconds)
    wav(tmp_path / "renders" / "a.bass.wav", events, seconds)
    assert run("video", tmp_path / "job.json").returncode == 0
    result = run("verify", tmp_path / "job.json")
    assert result.returncode == 0, result.stdout


def made(tmp_path, **wav_args):
    two_clips(tmp_path, **wav_args)
    assert run("video", tmp_path / "job.json").returncode == 0
    return run("verify", tmp_path / "job.json")


@needs_ffmpeg
def test_verify_passes_audio_that_matches_the_strip(tmp_path):
    result = made(tmp_path)
    assert result.returncode == 0, result.stdout
    assert "All checks passed" in result.stdout


@needs_ffmpeg
def test_verify_fails_audio_shifted_against_the_strip(tmp_path):
    result = made(tmp_path, shift=0.2)
    assert result.returncode == 1
    assert "ms from" in result.stdout


def test_verify_hears_the_written_octave_when_the_odd_harmonics_are_weak():
    import numpy as np
    from clipvideo import verify

    t = np.arange(int(0.3 * verify.RATE)) / verify.RATE
    f = 440 * 2 ** ((30 - 69) / 12)  # F#1
    # a whisper an octave below (a second string ringing, a detuned double) must not move the reading down
    wave = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 6)) + 0.12 * np.sin(2 * np.pi * f / 2 * t)
    result = verify.check_pitch((0.3 * wave).astype(np.float32), [{"s": 0.0, "e": 0.3, "p": 30}])
    assert result["onPitch"] == 1


@pytest.mark.parametrize("partials, expected", [
    ({1: 0.08, 2: 1.0, 3: 0.08, 4: 0.3}, 1),  # the written note through an amp that favours its 2nd harmonic
    ({2: 1.0, 4: 0.5, 6: 0.3}, 0),  # really an octave up
    ({0.5: 0.6, 1: 1.0, 1.5: 0.5, 2: 0.3}, 0),  # really an octave down
])
def test_verify_octave_readings_are_settled_by_what_the_audio_holds(partials, expected):
    import numpy as np
    from clipvideo import verify

    t = np.arange(int(0.3 * verify.RATE)) / verify.RATE
    wave = sum(a * np.sin(2 * np.pi * 440 * k * t) for k, a in partials.items())  # written: A4
    assert verify.check_pitch((0.3 * wave).astype(np.float32), [{"s": 0.0, "e": 0.3, "p": 69}])["onPitch"] == expected


def test_verify_fails_audio_that_drifts_off_the_strip():
    import numpy as np
    from clipvideo import verify

    def clicks(times):
        out = np.zeros(int((max(times) + 1) * verify.RATE), dtype=np.float32)
        for t in times:
            first = int(t * verify.RATE)
            out[first : first + 2000] = 0.5 * np.sin(np.arange(2000) * 0.3) * np.exp(-np.arange(2000) / 300)
        return out

    drawn = [0.5 + 0.25 * i + (0.1 if i % 3 == 0 else 0) for i in range(48)]
    steady = verify.check_sync(clicks(drawn), [(t, 100) for t in drawn])
    assert steady["problems"] == [] and abs(steady["lagMs"]) <= 5
    slow = [0.5 + (t - 0.5) * 1.006 for t in drawn]  # 0.6 % slower than the strip says
    assert any("drifts" in p or "ms from" in p for p in verify.check_sync(clicks(slow), [(t, 100) for t in drawn])["problems"])


@needs_ffmpeg
def test_verify_fails_an_instrument_an_octave_off_and_says_what_to_set(tmp_path):
    result = made(tmp_path, pitch_shift=-12)
    assert result.returncode == 1
    assert 'sounds -12 semitones' in result.stdout and '"transpose": 12' in result.stdout


@needs_ffmpeg
def test_verify_fails_a_silent_part_and_silent_notes(tmp_path):
    two_clips(tmp_path)
    wav(tmp_path / "renders" / "a.drums.wav", [], 5)
    wav(tmp_path / "renders" / "b.bass.wav", [(0, 35)], 5)  # the second note never sounds
    assert run("video", tmp_path / "job.json").returncode == 0
    result = run("verify", tmp_path / "job.json")
    assert result.returncode == 1
    assert "drums: the part is silent" in result.stdout
    assert "1 of 2 notes make no sound" in result.stdout


# -- tools ------------------------------------------------------------------------------------------------------------

def test_tools_missing_python_packages_are_named():
    result = run("check", python_flags=("-S",))  # -S: no site-packages
    assert result.returncode == 1
    assert "Pillow is missing" in result.stdout and "numpy is missing" in result.stdout and "pip install" in result.stdout


def test_tools_missing_ffmpeg_is_named(tmp_path):
    result = run("check", env={"CLIPVIDEO_FFMPEG": str(tmp_path / "no-ffmpeg")})
    assert result.returncode == 1
    assert "ffmpeg is not on PATH" in result.stdout and "install" in result.stdout


# -- project ----------------------------------------------------------------------------------------------------------

def rpp_track(name, *lines, folder="0 0", items=1):
    out = ["  <TRACK", f'    NAME "{name}"', f"    ISBUS {folder}", "    FIXEDLANES 9 0 0", "    FREEMODE 2", *[f"    {x}" for x in lines]]
    for _ in range(items):
        out += ["    <ITEM", "      POSITION 0", "      <SOURCE MIDI", "      >", "    >"]
    return out + ["  >"]


def write_template(path):
    lines = ['<REAPER_PROJECT 0.1 "7.0" 0', "  RECORD_PATH \"/elsewhere\" \"\"", "  TEMPO 90 4 4", "  <TEMPOENVEX",
             "    PT 0 90 1", "    PT 4 140 1", "  >"]
    lines += rpp_track("Vocals")  # 0
    lines += rpp_track("DRUMS", folder="1 1")  # 1
    lines += rpp_track("Kit", "NCHAN 16")  # 2
    lines += rpp_track("Kick out", "AUXRECV 2 3 1", "AUXRECV 0 3 1", folder="2 -1")  # 3
    lines += rpp_track("Guitar")  # 4
    lines += rpp_track("Reverb", "AUXRECV 3 0 1", "AUXRECV 4 0 1")  # 5
    path.write_text("\n".join(lines + [">", ""]))


def test_project_copy_keeps_chosen_tracks_with_their_routing_and_leaves_the_source_alone(tmp_path):
    source = tmp_path / "template.rpp"
    write_template(source)
    before = source.read_bytes()
    result = rpp.copy_project(str(source), str(tmp_path / "project" / "clips.rpp"), tracks=["Kit"], keep_items=False, bpm=110, beats_per_bar=4)
    assert source.read_bytes() == before
    assert result["tracks"] == ["DRUMS", "DRUMS/Kit", "DRUMS/Kick out", "Reverb"]
    text = (tmp_path / "project" / "clips.rpp").read_text()
    assert "<ITEM" not in text and "PT " not in text and "TEMPO 110 4 4" in text and '/elsewhere' not in text
    assert "FIXEDLANES" not in text and "FREEMODE 2" not in text
    # receives point at the new positions, and the ones from left-out tracks are gone
    assert [l.strip() for l in text.splitlines() if "AUXRECV" in l] == ["AUXRECV 1 3 1", "AUXRECV 2 0 1"]
    assert [l.strip() for l in text.splitlines() if "ISBUS" in l] == ["ISBUS 1 1", "ISBUS 0 0", "ISBUS 2 -1", "ISBUS 0 0"]


def test_project_copy_can_keep_items_to_read_and_refuses_an_unknown_track(tmp_path):
    source = tmp_path / "song.rpp"
    write_template(source)
    rpp.copy_project(str(source), str(tmp_path / "p" / "clips.rpp"), tracks=["Guitar"], keep_items=True, bpm=110, beats_per_bar=4)
    text = (tmp_path / "p" / "clips.rpp").read_text()
    assert text.count("<ITEM") == 2 and "TEMPO 90 4 4" in text  # its notes are still to be read at its own tempo
    with pytest.raises(job_mod.JobError, match="No track called 'Gutar'"):
        rpp.copy_project(str(source), str(tmp_path / "q" / "clips.rpp"), tracks=["Gutar"], keep_items=False, bpm=110, beats_per_bar=4)


def test_project_tracks_with_one_name_are_told_apart_by_their_folder(tmp_path):
    source = tmp_path / "t.rpp"
    lines = ['<REAPER_PROJECT 0.1 "7.0" 0', "  TEMPO 120 4 4"]
    for folder in ("Bass", "Guitar"):
        lines += rpp_track(folder, folder="1 1") + rpp_track("DI", folder="2 -1")
    source.write_text("\n".join(lines + [">", ""]))
    copy = lambda tracks: rpp.copy_project(str(source), str(tmp_path / "p" / "clips.rpp"), tracks=tracks, keep_items=False, bpm=120, beats_per_bar=4)
    with pytest.raises(job_mod.JobError, match=r"2 tracks match 'DI'.*Bass/DI.*Guitar/DI"):
        copy(["DI"])
    assert copy(["Guitar/DI"])["tracks"] == ["Guitar", "Guitar/DI"]
    assert copy(["#2"])["tracks"] == ["Bass", "Bass/DI"]


def test_project_without_a_source_is_blank(tmp_path):
    midi(tmp_path / "a.mid", A)
    make_job(tmp_path, [{"name": "bass", "fx": ["ReaSynth"]}], [{"name": "a", "parts": {"bass": "a.mid"}}])
    result = run("project", tmp_path / "job.json")
    assert result.returncode == 0, result.stderr
    assert "<TRACK" not in (tmp_path / "project" / "clips.rpp").read_text()
    assert "TEMPO 120 4 4" in (tmp_path / "project" / "clips.rpp").read_text()


# -- render and extract, against the stand-in server -------------------------------------------------------------------

class Fake:
    def __init__(self, folder, tracks=(), project="clips.rpp", path=None, tempo=120):
        self.folder = folder
        instances = folder / "instances" / "clips"
        instances.mkdir(parents=True)
        (instances / "instance.json").write_text(json.dumps({"name": "clips", "resourcePath": str(instances / "REAPER"), "port": 8123}))
        state = {"project": project, "path": str(path or folder / "project"), "tempo": tempo, "tracks": list(tracks)}
        (folder / "state.json").write_text(json.dumps(state))
        self.env = {"REAPER_MCP_INSTANCES_DIR": str(folder / "instances"), "FAKE_STATE": str(folder / "state.json"),
                    "FAKE_LOG": str(folder / "calls.jsonl"), "CLIPVIDEO_PROBE_WAIT": "0"}

    def server(self):
        return " ".join(shlex.quote(p) for p in (sys.executable, str(HERE / "fake_reaper_server.py")))

    def run(self, command, *flags, job="job.json", env=None):
        job_args = [self.folder / job] if job else []
        return run(command, *job_args, "--instance", "clips", "--server", self.server(), *flags, env={**self.env, **(env or {})})

    def calls(self):
        log = self.folder / "calls.jsonl"
        return [json.loads(line) for line in log.read_text().splitlines()] if log.exists() else []


def blank_job(tmp_path):
    midi(tmp_path / "a.mid", A), midi(tmp_path / "b.mid", B), midi(tmp_path / "d.mid", HITS)
    parts = [{"name": "bass", "fx": ["ReaSynth"]}, {"name": "drums", "type": "drums", "fx": ["ReaSynDr"]}]
    job = make_job(tmp_path, parts, [{"name": "a", "parts": {"bass": "a.mid", "drums": "d.mid"}}, {"name": "b", "parts": {"bass": "b.mid"}}])
    (tmp_path / "project").mkdir()
    return job


@needs_ffmpeg
def test_render_makes_every_clip_with_one_setup_and_the_videos_verify(tmp_path):
    job = blank_job(tmp_path)
    notes.prepare(job)
    fake = Fake(tmp_path)
    result = fake.run("render", "--parts")
    assert result.returncode == 0, result.stdout + result.stderr
    assert sorted(p.name for p in (tmp_path / "renders").glob("*.wav")) == ["a.bass.wav", "a.drums.wav", "a.wav", "b.bass.wav", "b.wav"]
    calls = fake.calls()
    assert [c[1] for c in calls if c[0] == "add_fx"] == [{"trackIndex": 0, "fxName": "ReaSynth"}, {"trackIndex": 1, "fxName": "ReaSynDr"}]
    assert not any(c[0] == "save_project" for c in calls)
    assert run("video", tmp_path / "job.json").returncode == 0
    verified = run("verify", tmp_path / "job.json")
    assert verified.returncode == 0, verified.stdout


@needs_ffmpeg
def test_render_and_video_give_each_clip_its_own_tempo(tmp_path):
    midi(tmp_path / "a.mid", A), midi(tmp_path / "b.mid", B)
    job = make_job(tmp_path, [{"name": "bass", "fx": ["ReaSynth"]}],
                   [{"name": "a", "parts": {"bass": "a.mid"}}, {"name": "b", "bpm": 90, "parts": {"bass": "b.mid"}}])
    (tmp_path / "project").mkdir()
    notes.prepare(job)
    fake = Fake(tmp_path)
    assert fake.run("render").returncode == 0
    assert run("video", tmp_path / "job.json").returncode == 0
    verified = run("verify", tmp_path / "job.json")
    assert verified.returncode == 0, verified.stdout  # notes, audio and strip agree at both tempos
    lengths = {c["name"]: c["seconds"] for c in json.loads((tmp_path / "out" / "clips.json").read_text())["clips"]}
    bars = 1
    assert lengths["a"] == pytest.approx(0.5 + bars * 4 * 60 / 120 + 3, abs=0.01)
    assert lengths["b"] == pytest.approx(0.5 + bars * 4 * 60 / 90 + 3, abs=0.01)


@needs_ffmpeg
def test_render_setup_names_a_track_for_both_kinds_of_tool(tmp_path):
    job = blank_job(tmp_path)
    spec = json.loads((tmp_path / "job.json").read_text())
    spec["setup"] = [{"tool": "set_track_info", "args": {"track": "drums", "masterSend": False}}]
    (tmp_path / "job.json").write_text(json.dumps(spec))
    notes.prepare(job)
    fake = Fake(tmp_path)
    fake.run("render")
    sent = next(args for name, args in fake.calls() if name == "set_track_info")
    assert sent == {"track": 1, "trackIndex": 1, "masterSend": False}


def test_render_refuses_another_project_than_the_jobs_copy(tmp_path):
    job = blank_job(tmp_path)
    notes.prepare(job)
    fake = Fake(tmp_path, tracks=[{"name": "Song", "fx": [], "items": [{"position": 0, "length": 1, "notes": []}]}], project="my song.rpp")
    result = fake.run("render")
    assert result.returncode == 1 and "not this job's copy" in result.stderr
    assert [c[0] for c in fake.calls()] == ["get_project_info"]  # nothing was touched


def test_render_refuses_a_same_named_project_in_another_folder(tmp_path):
    job = blank_job(tmp_path)
    notes.prepare(job)
    fake = Fake(tmp_path, path=tmp_path / "elsewhere")
    result = fake.run("render")
    assert result.returncode == 1 and "not this job's copy" in result.stderr
    assert [c[0] for c in fake.calls()] == ["get_project_info"]


def test_render_says_ffmpeg_is_missing_before_it_renders(tmp_path):
    job = blank_job(tmp_path)
    notes.prepare(job)
    fake = Fake(tmp_path)
    result = fake.run("render", env={"CLIPVIDEO_FFMPEG": str(tmp_path / "no-ffmpeg")})
    assert result.returncode == 1 and "ffmpeg is not on PATH" in result.stderr
    assert "render_project" not in [c[0] for c in fake.calls()]


def test_render_needs_an_instance_that_exists(tmp_path):
    blank_job(tmp_path)
    result = run("render", tmp_path / "job.json", "--instance", "nope", env={"REAPER_MCP_INSTANCES_DIR": str(tmp_path)})
    assert result.returncode == 1 and "reaper-mcp instance create nope" in result.stderr


def doubled_job(tmp_path, quirk):
    midi(tmp_path / "a.mid", [(beat, 0.5, 40, 100) for beat in range(8)])  # four seconds of notes
    job = make_job(tmp_path, [{"name": "guitar", "tracks": ["L", "R"]}], [{"name": "a", "parts": {"guitar": "a.mid"}}])
    (tmp_path / "project").mkdir()
    notes.prepare(job)
    tracks = [{"name": "L", "fx": ["VST3: Amp"], "items": []},
              {"name": "R", "fx": ["VST3i: Synth", "VST3: Amp"], "items": [], "quirk": quirk, "sounds": 7}]
    return Fake(tmp_path, tracks=tracks)


@needs_ffmpeg
def test_render_revives_a_doubled_side_that_drops_out(tmp_path):
    import numpy as np
    from clipvideo import audio

    fake = doubled_job(tmp_path, "mutes")
    result = fake.run("render")
    assert result.returncode == 0, result.stdout + result.stderr
    assert "track 'R' is mute" in result.stdout
    wave = audio.decode(str(tmp_path / "renders" / "a.wav"))[3 * 44100 : 4 * 44100]  # late in the file
    spectrum = np.abs(np.fft.rfft(wave))
    at = lambda pitch: spectrum[int(440 * 2 ** ((pitch - 69) / 12) * len(wave) / 44100) + np.arange(-3, 4)].max()
    assert at(40 + 7) > 0.5 * at(40)  # the right side is in the mix throughout
    assert sorted(p.name for p in (tmp_path / "renders").glob("*.wav")) == ["a.guitar.wav", "a.wav"]
    offline = [c[1]["fxIndex"] for c in fake.calls() if c[0] == "set_fx_offline" and c[1]["offline"] == 1]
    assert set(offline) == {1}  # only the effect is reloaded, never the instrument


@needs_ffmpeg
def test_render_revives_a_part_alone_on_a_track_whose_effect_loads_mute(tmp_path):
    midi(tmp_path / "a.mid", [(beat, 0.5, 40, 100) for beat in range(8)])
    job = make_job(tmp_path, [{"name": "right", "tracks": ["R"]}], [{"name": "a", "parts": {"right": "a.mid"}}])
    (tmp_path / "project").mkdir()
    notes.prepare(job)
    fake = Fake(tmp_path, tracks=[{"name": "R", "fx": ["VST3i: Synth", "VST3: Amp"], "items": [], "quirk": "unloaded"}])
    result = fake.run("render")
    assert result.returncode == 0, result.stdout + result.stderr
    assert "probe right: it is silent (try 1)" in result.stdout


@needs_ffmpeg
def test_render_flags_a_doubled_side_that_is_far_louder_than_its_pair(tmp_path):
    fake = doubled_job(tmp_path, None)
    state = json.loads((tmp_path / "state.json").read_text())
    state["tracks"][1]["gain"] = 4.0  # +12 dB: what an amp that failed to load sounds like
    (tmp_path / "state.json").write_text(json.dumps(state))
    result = fake.run("render")
    assert result.returncode == 1
    assert "sides differ by 12 dB" in result.stdout


@needs_ffmpeg
def test_render_reports_a_doubled_side_that_never_sounds(tmp_path):
    fake = doubled_job(tmp_path, "dead")
    result = fake.run("render")
    assert result.returncode == 1
    assert "track 'R' stays mute" in result.stdout
    assert run("video", tmp_path / "job.json").returncode == 1  # there is nothing to draw it from


def test_render_side_extract_reads_the_notes_of_existing_tracks_in_beats(tmp_path):
    note = lambda start, pitch: {"pitch": pitch, "velocity": 90, "channel": 0, "startPosition": start, "duration": 0.5, "muted": False}
    # an item at bar 2 (2 s at 120 BPM), two beats long: the note at beat 3 of it is trimmed away
    item = {"position": 2.0, "length": 1.0, "notes": [note(0, 40), note(1, 43), note(3, 45)], "cc": []}
    make_job(tmp_path, [{"name": "bass"}], [{"name": "a", "parts": {"bass": {"track": "Bass take 2", "startBar": 2}}}])
    (tmp_path / "project").mkdir()
    fake = Fake(tmp_path, tracks=[{"name": "Bass take 2", "fx": [], "items": [item]}])
    result = fake.run("extract")
    assert result.returncode == 0, result.stderr
    got = [(s / 960, p) for s, _, p, _, _ in smf.read(str(tmp_path / "source" / "a-bass.mid")).notes]
    assert got == [(0, 40), (1, 43)]


@needs_ffmpeg
def test_render_lets_one_doubled_part_rest_while_another_plays(tmp_path):
    midi(tmp_path / "a.mid", [(beat, 0.5, 40, 100) for beat in range(8)])
    midi(tmp_path / "b.mid", [(0, 0.5, 52, 100)])  # then rests for three and a half seconds
    job = make_job(tmp_path, [{"name": "rhythm", "tracks": ["L", "R"]}, {"name": "lead", "tracks": ["A", "B"]}],
                   [{"name": "a", "parts": {"rhythm": "a.mid", "lead": "b.mid"}}])
    (tmp_path / "project").mkdir()
    notes.prepare(job)
    fake = Fake(tmp_path, tracks=[{"name": n, "fx": ["VST3: Amp"], "items": []} for n in "LRAB"])
    result = fake.run("render")
    assert result.returncode == 0, result.stdout + result.stderr
    assert "mute" not in result.stdout


@needs_ffmpeg
def test_render_hears_a_silent_part_that_a_backing_track_would_cover(tmp_path):
    midi(tmp_path / "a.mid", [(beat, 0.5, 40, 100) for beat in range(8)])
    job = make_job(tmp_path, [{"name": "bass"}], [{"name": "a", "parts": {"bass": "a.mid"}}],
                   project={"source": "song.rpp", "backing": ["Loop"]})
    (tmp_path / "project").mkdir()
    notes.prepare(job)
    loop = {"position": 0, "length": 4, "cc": [],
            "notes": [{"pitch": 64, "velocity": 90, "channel": 0, "startPosition": b, "duration": 0.5} for b in range(8)]}
    fake = Fake(tmp_path, tracks=[{"name": "bass", "fx": ["VST3i: Synth"], "items": [], "quirk": "dead"},
                                  {"name": "Loop", "fx": [], "items": [loop]}])
    result = fake.run("render")
    assert result.returncode == 1, result.stdout + result.stderr
    assert "bass: stays silent" in result.stdout


@needs_ffmpeg
def test_render_leaves_the_backing_unmuted_when_a_call_fails(tmp_path):
    blank_job(tmp_path)
    spec = json.loads((tmp_path / "job.json").read_text())
    spec["project"] = {"source": "song.rpp", "backing": ["Loop"]}
    (tmp_path / "job.json").write_text(json.dumps(spec))
    notes.prepare(job_mod.load(str(tmp_path / "job.json")))
    fake = Fake(tmp_path, tracks=[{"name": "Loop", "fx": [], "items": []}])
    result = fake.run("render", "--parts", env={"FAKE_FAIL_RENDER": "a.bass"})  # a part alone: the backing is muted for it
    assert result.returncode == 1 and "Render failed" in result.stderr
    assert [a["value"] for n, a in fake.calls() if n == "set_track_property" and a["trackIndex"] == 0][-1] == 0


@needs_ffmpeg
def test_render_waits_for_a_plugin_that_loads_slowly(tmp_path):
    job = blank_job(tmp_path)
    notes.prepare(job)
    fake = Fake(tmp_path)
    result = fake.run("render", env={"FAKE_SLOW": "add_fx,set_fx_offline"})
    assert result.returncode == 0, result.stdout + result.stderr


@needs_ffmpeg
def test_render_waits_for_an_effect_that_reloads_slowly(tmp_path):
    midi(tmp_path / "a.mid", [(beat, 0.5, 40, 100) for beat in range(8)])
    job = make_job(tmp_path, [{"name": "right", "tracks": ["R"]}], [{"name": "a", "parts": {"right": "a.mid"}}])
    (tmp_path / "project").mkdir()
    notes.prepare(job)
    fake = Fake(tmp_path, tracks=[{"name": "R", "fx": ["VST3i: Synth", "VST3: Amp"], "items": [], "quirk": "unloaded"}])
    result = fake.run("render", env={"FAKE_SLOW": "set_fx_offline"})
    assert result.returncode == 0, result.stdout + result.stderr
    assert "probe right: it is silent (try 1)" in result.stdout


# -- audio first: what is delivered, what is checked before it, and how long it takes ----------------------------------

def tagless(path):
    probe = subprocess.run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(path)],
                           capture_output=True, text=True, check=True).stdout
    data = json.loads(probe)
    return [s["codec_name"] for s in data["streams"]], set(data["format"].get("tags", {})) - {"encoder"}


def pitches_in(path, start, stop):
    """Strength of any pitch in a stretch of a file."""
    import numpy as np
    from clipvideo import audio

    wave = audio.decode(str(path))[int(start * 44100) : int(stop * 44100)]
    spectrum = np.abs(np.fft.rfft(wave))
    return lambda pitch: spectrum[int(440 * 2 ** ((pitch - 69) / 12) * len(wave) / 44100) + np.arange(-3, 4)].max()


@needs_ffmpeg
def test_deliver_one_mp3_per_clip_with_one_gain_and_no_video(tmp_path):
    job = blank_job(tmp_path)
    notes.prepare(job)
    (tmp_path / "no-pillow" / "PIL").mkdir(parents=True)  # audio must not need what only the video needs
    (tmp_path / "no-pillow" / "PIL" / "__init__.py").write_text("raise ImportError('no Pillow here')\n")
    result = Fake(tmp_path).run("render", env={"PYTHONPATH": str(tmp_path / "no-pillow")})
    assert result.returncode == 0, result.stdout + result.stderr
    assert sorted(p.name for p in (tmp_path / "out").iterdir()) == ["a.mp3", "audio.json", "b.mp3"]
    report = json.loads((tmp_path / "out" / "audio.json").read_text())
    before, after = [c["lufsBefore"] for c in report["clips"]], [c["lufs"] for c in report["clips"]]
    assert max(after) == pytest.approx(-16, abs=1.0)
    assert after[0] - after[1] == pytest.approx(before[0] - before[1], abs=1.0)
    assert tagless(tmp_path / "out" / "a.mp3") == (["mp3"], set())


@needs_ffmpeg
def test_deliver_nothing_while_a_side_is_mute_and_no_earlier_result_stays(tmp_path):
    fake = doubled_job(tmp_path, "dead")
    (tmp_path / "out").mkdir()
    (tmp_path / "out" / "a.mp3").write_bytes(b"from an earlier run")
    result = fake.run("render")
    assert result.returncode == 1
    assert not (tmp_path / "out" / "a.mp3").exists()


@needs_ffmpeg
def test_deliver_the_audio_and_still_report_what_reaper_warns_about(tmp_path):
    job = blank_job(tmp_path)
    notes.prepare(job)
    fake = Fake(tmp_path)
    state = json.loads((tmp_path / "state.json").read_text())
    (tmp_path / "state.json").write_text(json.dumps({**state, "warning": "offline media on track Loop"}))
    result = fake.run("render")
    assert result.returncode == 1 and "PROBLEM  a mix: offline media on track Loop" in result.stdout
    assert (tmp_path / "out" / "a.mp3").exists()


@needs_ffmpeg
def test_deliver_checks_each_single_part_inside_the_mix(tmp_path):
    midi(tmp_path / "a.mid", [(beat, 0.5, 40, 100) for beat in range(8)])
    midi(tmp_path / "c.mid", [(beat, 0.5, 64, 100) for beat in range(8)])
    job = make_job(tmp_path, [{"name": "bass"}, {"name": "keys"}], [{"name": "a", "parts": {"bass": "a.mid", "keys": "c.mid"}}])
    (tmp_path / "project").mkdir()
    notes.prepare(job)
    fake = Fake(tmp_path, tracks=[{"name": "bass", "fx": ["VST3: Amp"], "items": [], "quirk": "quits"},
                                  {"name": "keys", "fx": ["VST3i: Synth"], "items": []}])
    result = fake.run("render")  # the mix is not silent: the keys play
    assert result.returncode == 0, result.stdout + result.stderr
    assert "track 'bass' is mute" in result.stdout
    at = pitches_in(tmp_path / "renders" / "a.wav", 0, 4)
    assert at(40) > 0.5 * at(64)


@needs_ffmpeg
def test_probe_finds_a_plugin_that_sounds_only_once_before_any_full_render(tmp_path):
    fake = doubled_job(tmp_path, "once")
    result = fake.run("render")
    assert result.returncode == 0, result.stdout + result.stderr
    assert result.stdout.index("probe guitar: track 'R' is silent (try 1)") < result.stdout.index("rendered a mix")
    at = pitches_in(tmp_path / "renders" / "a.wav", 3, 4)
    assert at(40 + 7) > 0.5 * at(40)


@needs_ffmpeg
def test_probe_reloads_a_mute_amp_only_for_the_renders_it_plays_in(tmp_path):
    midi(tmp_path / "a.mid", [(beat, 0.5, 40, 100) for beat in range(8)])
    midi(tmp_path / "c.mid", [(beat, 0.5, 64, 100) for beat in range(8)])
    job = make_job(tmp_path, [{"name": "guitar", "tracks": ["R"]}, {"name": "keys"}], [{"name": "a", "parts": {"guitar": "a.mid", "keys": "c.mid"}}])
    (tmp_path / "project").mkdir()
    notes.prepare(job)
    fake = Fake(tmp_path, tracks=[{"name": "R", "fx": ["VST3i: Synth", "VST3: Amp"], "items": [], "quirk": "once"},
                                  {"name": "keys", "fx": ["VST3i: Synth"], "items": []}])
    result = fake.run("render")
    assert result.returncode == 0, result.stdout + result.stderr
    calls = fake.calls()
    keys = next(i for i, (name, args) in enumerate(calls) if name == "import_midi_file" and args["trackIndex"] == 1)
    until_next_render = [name for name, _ in calls[keys : next(i for i in range(keys, len(calls)) if calls[i][0] == "render_project")]]
    assert "set_fx_offline" not in until_next_render  # the amp on R is not in the keys' probe
    assert [name for name, _ in calls].count("set_fx_offline") > 0


@needs_ffmpeg
def test_probe_moves_a_side_that_no_reload_revives_to_a_new_track(tmp_path):
    midi(tmp_path / "a.mid", [(beat, 0.5, 40, 100) for beat in range(8)])
    job = make_job(tmp_path, [{"name": "guitar", "tracks": ["L", "R"]}], [{"name": "a", "parts": {"guitar": "a.mid"}}])
    (tmp_path / "project").mkdir()
    notes.prepare(job)
    fake = Fake(tmp_path, tracks=[{"name": "Bus", "fx": [], "items": []},
                                  {"name": "L", "fx": ["VST3i: Synth", "VST3: Amp"], "items": [], "parent": 0, "pan": -1},
                                  {"name": "R", "fx": ["VST3i: Synth", "VST3: Amp"], "items": [], "parent": 0, "pan": 1,
                                   "volume": -3, "quirk": "stuck", "sounds": 7}])
    result = fake.run("render")
    assert result.returncode == 0, result.stdout + result.stderr
    assert "track 'R' stays mute; moved it to a new track" in result.stdout
    calls = fake.calls()
    assert [a for n, a in calls if n == "add_send"] == [{"from": 3, "to": 0}]
    assert [(a["property"], a["value"]) for n, a in calls if n == "set_track_property" and a["trackIndex"] == 3] == [("volume", -3), ("pan", 1)]
    assert [a["toIndex"] for n, a in calls if n == "copy_fx"] == [0, 1]
    assert "save_project" not in [n for n, _ in calls]
    at = pitches_in(tmp_path / "renders" / "a.wav", 3, 4)
    assert at(40 + 7) > 0.5 * at(40)  # the right side is in the mix, late in the file


@needs_ffmpeg
def test_probe_leaves_a_side_that_is_only_quieter_on_its_track(tmp_path):
    fake = doubled_job(tmp_path, None)
    state = json.loads((tmp_path / "state.json").read_text())
    state["tracks"][1]["gain"] = 4.0  # so L sounds, 12 dB down
    (tmp_path / "state.json").write_text(json.dumps(state))
    result = fake.run("render")
    assert result.returncode == 1 and "guitar: the sides differ by 12 dB after 8 tries" in result.stdout, result.stdout
    assert "stays mute" not in result.stdout
    assert not {"add_track", "copy_fx"} & {name for name, _ in fake.calls()}


@needs_ffmpeg
def test_probe_plays_the_controllers_a_part_needs_to_sound(tmp_path):
    # controller 2 is raised at the start, eight beats before the first note, and raised again inside the probe
    smf.write(str(tmp_path / "a.mid"), 960, [[b * 960, b * 960 + 480, 64, 100, 0] for b in range(8, 12)],
              [[0, 0, 2, 0], [960, 0, 2, 90], [8 * 960 + 480, 0, 2, 100]], bpm=120)
    job = make_job(tmp_path, [{"name": "flute"}], [{"name": "a", "parts": {"flute": "a.mid"}}])
    (tmp_path / "project").mkdir()
    notes.prepare(job)
    fake = Fake(tmp_path, tracks=[{"name": "flute", "fx": ["VST3i: Breath"], "items": [], "quirk": "breath"}])
    result = fake.run("render")
    assert result.returncode == 0, result.stdout + result.stderr
    assert "silent" not in result.stdout


@needs_ffmpeg
def test_probe_moves_the_instrument_inside_the_side_along_with_its_amp(tmp_path):
    midi(tmp_path / "a.mid", [(beat, 0.5, 40, 100) for beat in range(8)])
    job = make_job(tmp_path, [{"name": "guitar", "tracks": ["L/DI", "R/DI"]}], [{"name": "a", "parts": {"guitar": "a.mid"}}])
    (tmp_path / "project").mkdir()
    notes.prepare(job)
    di = {"name": "DI", "fx": ["VST3i: Synth"], "items": []}
    fake = Fake(tmp_path, tracks=[{"name": "L", "fx": ["VST3: Amp"], "items": []}, {**di, "parent": 0},
                                  {"name": "R", "fx": ["VST3: Amp"], "items": []}, {**di, "parent": 2, "quirk": "stuck"}])
    result = fake.run("render")
    assert result.returncode == 0, result.stdout + result.stderr
    assert "moved it to a new track" in result.stdout
    assert [(a["trackIndex"], a["toIndex"]) for n, a in fake.calls() if n == "copy_fx"] == [(3, 0), (2, 1)]


def edit_tracks(tmp_path, *changes):
    """Set fields on the stand-in's tracks: (index, {field: value})."""
    state = json.loads((tmp_path / "state.json").read_text())
    for index, fields in changes:
        state["tracks"][index].update(fields)
    (tmp_path / "state.json").write_text(json.dumps(state))


@needs_ffmpeg
def test_probe_moves_a_side_that_cuts_out_after_a_moment(tmp_path):
    fake = doubled_job(tmp_path, None)
    edit_tracks(tmp_path, (1, {"cut": 0.1}))  # long enough to stay within 9 dB of the other side in the probe
    result = fake.run("render")
    assert result.returncode == 0, result.stdout + result.stderr
    assert result.stdout.index("moved it to a new track") < result.stdout.index("rendered a mix")


@needs_ffmpeg
def test_probe_still_moves_a_mute_side_when_the_third_try_could_not(tmp_path):
    fake = doubled_job(tmp_path, "stuck")
    edit_tracks(tmp_path, (0, {"slow": 3}), (1, {"slow": 3}))  # both load late: the first three tries are silent
    result = fake.run("render")
    assert result.returncode == 0, result.stdout + result.stderr
    assert "moved it to a new track" in result.stdout


@needs_ffmpeg
def test_probe_passes_a_gated_side_beside_an_echoing_one(tmp_path):
    fake = doubled_job(tmp_path, None)
    # both play every note; R is silent between them while L's echoes are still heard
    edit_tracks(tmp_path, (0, {"echo": True}), (1, {"gate": 0.1}))
    result = fake.run("render")
    assert result.returncode == 0, result.stdout + result.stderr
    assert "mute" not in result.stdout and "add_track" not in [name for name, _ in fake.calls()]
    assert (tmp_path / "out" / "a.mp3").exists()


@needs_ffmpeg
def test_probe_waits_for_samples_that_are_still_loading(tmp_path):
    midi(tmp_path / "a.mid", [(beat, 0.5, 40, 100) for beat in range(8)])
    job = make_job(tmp_path, [{"name": "bass"}], [{"name": "a", "parts": {"bass": "a.mid"}}])
    (tmp_path / "project").mkdir()
    notes.prepare(job)
    fake = Fake(tmp_path, tracks=[{"name": "bass", "fx": ["VST3i: Sampler"], "items": [], "quirk": "loading"}])
    result = fake.run("render")
    assert "probe bass: it is silent (try 1)" in result.stdout
    assert "rendered a mix: -" in result.stdout, result.stdout + result.stderr
    assert "set_fx_offline" not in [c[0] for c in fake.calls() if c[1].get("offline") == 1]  # an instrument is waited for


@needs_ffmpeg
def test_probe_stops_a_part_that_stays_silent_before_any_full_render(tmp_path):
    job = blank_job(tmp_path)
    notes.prepare(job)
    fake = Fake(tmp_path, tracks=[{"name": "bass", "fx": ["VST3i: Synth"], "items": [], "quirk": "dead"}])
    result = fake.run("render")
    assert result.returncode == 1 and "bass: stays silent after 8 tries" in result.stdout
    full = notes.render_seconds(job, 1, 120)
    assert full not in [c[1].get("endTime") for c in fake.calls() if c[0] == "set_render_settings"]
    assert not (tmp_path / "renders" / "a.wav").exists()


@needs_ffmpeg
def test_probe_waits_for_the_project_to_open(tmp_path):
    job = blank_job(tmp_path)
    notes.prepare(job)
    fake = Fake(tmp_path)
    state = json.loads((tmp_path / "state.json").read_text())
    (tmp_path / "state.json").write_text(json.dumps({**state, "opensAfter": 2}))
    result = fake.run("render")
    assert "not this job's copy" not in result.stderr
    assert "rendered a mix" in result.stdout, result.stdout + result.stderr


def doubled_beside_another_part(tmp_path, quirk):
    midi(tmp_path / "a.mid", [(beat, 0.5, 40, 100) for beat in range(8)])
    midi(tmp_path / "c.mid", [(beat, 0.5, 64, 100) for beat in range(8)])
    job = make_job(tmp_path, [{"name": "guitar", "tracks": ["L", "R"]}, {"name": "keys"}],
                   [{"name": "a", "parts": {"guitar": "a.mid", "keys": "c.mid"}}])
    (tmp_path / "project").mkdir()
    notes.prepare(job)
    return Fake(tmp_path, tracks=[{"name": "L", "fx": ["VST3: Amp"], "items": [], "quirk": quirk},
                                  {"name": "R", "fx": ["VST3: Amp"], "items": [], "quirk": quirk},
                                  {"name": "keys", "fx": ["VST3i: Synth"], "items": []}])


@needs_ffmpeg
def test_deliver_only_after_both_sides_that_went_mute_in_the_mix_are_back(tmp_path):
    fake = doubled_beside_another_part(tmp_path, "quits")
    result = fake.run("render")  # the mix is not silent: the keys play
    assert result.returncode == 0, result.stdout + result.stderr
    assert "track 'L' is mute" in result.stdout and "track 'R' is mute" in result.stdout
    at = pitches_in(tmp_path / "renders" / "a.wav", 0, 4)
    assert at(40) > 0.5 * at(64)


@needs_ffmpeg
def test_deliver_nothing_while_both_sides_stay_mute_beside_another_part(tmp_path):
    fake = doubled_beside_another_part(tmp_path, "gone")
    result = fake.run("render")
    assert result.returncode == 1, result.stdout + result.stderr
    assert "track 'L' stays mute" in result.stdout and "track 'R' stays mute" in result.stdout
    assert not (tmp_path / "out" / "a.mp3").exists()


@needs_ffmpeg
def test_deliver_nothing_when_one_side_is_far_down_in_the_mix_only(tmp_path):
    fake = doubled_job(tmp_path, "fades")  # level in the probe, 20 dB down in the mix
    result = fake.run("render")
    assert result.returncode == 1, result.stdout + result.stderr
    assert "a mix: the sides differ by 20 dB" in result.stdout
    assert not (tmp_path / "out" / "a.mp3").exists()


@needs_ffmpeg
def test_deliver_removes_the_earlier_video_so_verify_cannot_pass_it(tmp_path):
    job = blank_job(tmp_path)
    notes.prepare(job)
    fake = Fake(tmp_path)
    assert fake.run("render").returncode == 0
    assert run("video", tmp_path / "job.json").returncode == 0
    assert fake.run("render", env={"FAKE_FAIL_RENDER": "a"}).returncode == 1
    assert not list((tmp_path / "out").glob("*.mp4"))
    assert run("verify", tmp_path / "job.json").returncode == 1


def bass_beside_keys(tmp_path, bass, bass_notes=range(8), drums=None):
    midi(tmp_path / "a.mid", [(beat, 0.5, 40, 100) for beat in bass_notes])
    midi(tmp_path / "c.mid", [(beat, 0.5, 64, 100) for beat in range(8)])
    parts, sources = [{"name": "bass"}, {"name": "keys"}], {"bass": "a.mid", "keys": "c.mid"}
    tracks = [{"name": "bass", "fx": ["VST3: Amp"], "items": [], **bass}, {"name": "keys", "fx": ["VST3i: Synth"], "items": []}]
    if drums is not None:
        midi(tmp_path / "d.mid", [(beat, 0.5, 72, 100) for beat in range(8)])
        parts, sources = [*parts, {"name": "drums", "type": "drums"}], {**sources, "drums": "d.mid"}
        tracks.append({"name": "drums", "fx": ["VST3i: Kit"], "items": [], **drums})
    job = make_job(tmp_path, parts, [{"name": "a", "parts": sources}])
    (tmp_path / "project").mkdir()
    notes.prepare(job)
    return Fake(tmp_path, tracks=tracks)


@needs_ffmpeg
def test_deliver_only_after_a_part_that_went_mute_mid_mix_is_back(tmp_path):
    fake = bass_beside_keys(tmp_path, {"quirk": "mutes"})  # a second into a render, until reloaded
    result = fake.run("render")
    assert result.returncode == 0, result.stdout + result.stderr
    assert "a: track 'bass' goes silent" in result.stdout
    at = pitches_in(tmp_path / "renders" / "a.wav", 3, 4)
    assert at(40) > 0.5 * at(64)


@needs_ffmpeg
def test_deliver_nothing_while_a_part_stays_mute_from_mid_mix(tmp_path):
    fake = bass_beside_keys(tmp_path, {"cut": 1.2})
    result = fake.run("render")
    assert result.returncode == 1, result.stdout + result.stderr
    assert "PROBLEM  a mix: track 'bass' goes silent at 1.5 s while its notes go on" in result.stdout
    assert not (tmp_path / "out" / "a.mp3").exists()


@needs_ffmpeg
def test_deliver_nothing_while_both_sides_of_a_part_drop_out_together(tmp_path):
    fake = doubled_beside_another_part(tmp_path, None)
    edit_tracks(tmp_path, (0, {"cut": 1.2}), (1, {"cut": 1.2}))  # neither side shows it against the other
    result = fake.run("render")
    assert result.returncode == 1, result.stdout + result.stderr
    assert "track 'L' goes silent" in result.stdout and "track 'R' goes silent" in result.stdout
    assert not (tmp_path / "out" / "a.mp3").exists()


@needs_ffmpeg
def test_deliver_a_part_that_rests_and_drums_whose_own_stem_stops(tmp_path):
    # the bass is done after bar 1; the kit plays its later pieces on other tracks, so its own stem stops
    fake = bass_beside_keys(tmp_path, {}, bass_notes=[0, 1], drums={"cut": 1.2})
    result = fake.run("render")
    assert result.returncode == 0, result.stdout + result.stderr
    assert "goes silent" not in result.stdout


@needs_ffmpeg
def test_mixonly_by_default_and_each_part_alone_with_parts(tmp_path):
    job = blank_job(tmp_path)
    notes.prepare(job)
    fake = Fake(tmp_path)
    assert fake.run("render").returncode == 0
    assert not (tmp_path / "renders" / "a.drums.wav").exists()
    renders = [c for c in fake.calls() if c[0] == "render_project"]
    assert len(renders) == 2 * 2 + 2  # each of the two parts twice in the probe, then each clip's mix
    verified = run("verify", tmp_path / "job.json")
    assert verified.returncode == 0, verified.stdout + verified.stderr
    assert "drums: notes and octave not checked" in verified.stdout and "All checks passed" not in verified.stdout


@needs_ffmpeg
def test_timing_of_each_step_is_printed_and_kept(tmp_path):
    job = blank_job(tmp_path)
    notes.prepare(job)
    result = Fake(tmp_path).run("render", "--parts")
    assert result.returncode == 0, result.stdout + result.stderr
    steps = ["load", "tracks and setup", "probe", "mix renders", "audio", "part renders"]
    for step in [*steps, "render"]:
        assert f"time  {step}: " in result.stdout, step
    assert result.stdout.index("time  audio: ") < result.stdout.index("time  part renders: ")  # audio does not wait
    assert list(json.loads((tmp_path / "renders" / "report.json").read_text())["times"]) == steps


# -- close ------------------------------------------------------------------------------------------------------------

@pytest.fixture
def running(tmp_path):
    """A process that looks like the instance's REAPER to `ps`."""
    started = []

    def start():
        program = tmp_path / "reaper"
        program.write_text("#!/bin/sh\nwhile :; do sleep 0.2; done\n")
        program.chmod(0o755)
        ini = tmp_path / "instances" / "clips" / "REAPER" / "reaper.ini"
        started.append(subprocess.Popen([str(program), "-cfgfile", str(ini)]))
        return started[0]

    yield start
    for process in started:
        process.kill()
        process.wait()


posix = pytest.mark.skipif(sys.platform == "win32", reason="the stand-in process is a shell script")


@posix
@pytest.mark.parametrize("opened, slow", [("my song.rpp", ""), ("", ""), ("clips.rpp", "get_project_info")])
def test_close_leaves_an_instance_it_cannot_tell_is_the_jobs(tmp_path, running, opened, slow):
    blank_job(tmp_path)
    fake = Fake(tmp_path, project=opened)
    process = running()
    result = fake.run("close", env={"FAKE_SLOW": slow})
    assert result.returncode == 1 and "left running" in result.stderr and "--force" in result.stderr
    no_job = fake.run("close", job=None)
    assert no_job.returncode == 1 and "job file" in no_job.stderr
    assert process.poll() is None


@posix
def test_close_ends_an_instance_with_the_jobs_copy_open(tmp_path, running):
    blank_job(tmp_path)
    fake = Fake(tmp_path)
    process = running()
    result = fake.run("close")
    assert result.returncode == 0, result.stdout + result.stderr
    assert process.wait(timeout=5) is not None


@posix
def test_close_force_ends_whatever_is_open(tmp_path, running):
    fake = Fake(tmp_path, project="my song.rpp")
    process = running()
    result = fake.run("close", "--force", job=None)
    assert result.returncode == 0, result.stdout + result.stderr
    assert process.wait(timeout=5) is not None
    assert fake.calls() == []
