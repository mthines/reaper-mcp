"""Synthetic sung notes with known detuning, independent of the tracker used."""
import sys
from pathlib import Path

import numpy as np
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pitch

SR = 22050


def voice(midi, seconds, cents=0.0, vibrato_cents=0.0, vibrato_hz=5.5):
    """A harmonic tone at `midi` detuned by `cents`, optionally with vibrato."""
    t = np.arange(int(seconds * SR)) / SR
    detune = cents + vibrato_cents * np.sin(2 * np.pi * vibrato_hz * t)
    freq = 440 * 2 ** ((midi + detune / 100 - 69) / 12)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return (0.25 * np.sin(phase) + 0.2 * np.sin(2 * phase) + 0.1 * np.sin(3 * phase)).astype(np.float32)


def phrase(parts):
    """parts: (midi, cents, vibrato) notes of 0.5 s separated by 0.15 s of silence."""
    pieces = []
    for midi, cents, vibrato in parts:
        pieces += [voice(midi, 0.5, cents, vibrato), np.zeros(int(0.15 * SR), dtype=np.float32)]
    return np.concatenate(pieces)


ENGINES = ["yin"] + (["swiftf0"] if pitch.engine_available() else [])


@pytest.mark.parametrize("engine", ENGINES)
def test_each_note_gets_the_shift_that_puts_it_in_key(engine):
    audio = phrase([(57, -35, 0), (60, 30, 0), (64, -25, 0), (67, 0, 0)])  # A3 C4 E4 G4 in C major
    result = pitch.analyze(audio, SR, key="C", scale="major", engine=engine)
    assert [n["targetMidi"] for n in result["notes"]] == [57, 60, 64, 67]
    shifts = [n["offsetCents"] for n in result["notes"]]
    assert shifts[:3] == pytest.approx([35, -30, 25], abs=12)
    assert abs(shifts[3]) < 12


@pytest.mark.parametrize("engine", ENGINES)
def test_a_note_outside_the_key_snaps_to_the_nearest_scale_note(engine):
    audio = phrase([(61, 30, 0), (66, -30, 0)])  # C#4 +30 and F#4 -30 against C major
    result = pitch.analyze(audio, SR, key="C", scale="major", engine=engine)
    assert [n["targetMidi"] for n in result["notes"]] == [62, 65]


@pytest.mark.parametrize("engine", ENGINES)
def test_vibrato_stays_one_note_with_one_shift(engine):
    audio = phrase([(60, -30, 40)])
    result = pitch.analyze(audio, SR, key="C", scale="major", engine=engine)
    assert len(result["notes"]) == 1
    assert result["notes"][0]["shiftCents"] == pytest.approx(30, abs=15)


@pytest.mark.parametrize("engine", ENGINES)
def test_a_pitch_step_inside_a_voiced_run_makes_two_notes(engine):
    audio = np.concatenate([voice(60, 0.4), voice(64, 0.4)])
    result = pitch.analyze(audio, SR, key="C", scale="major", engine=engine)
    assert [n["targetMidi"] for n in result["notes"]] == [60, 64]


def test_strength_scales_the_shift_and_a_far_note_is_left_alone():
    audio = phrase([(60, -40, 0)])
    half = pitch.analyze(audio, SR, key="C", scale="major", strength=0.5, engine="yin")
    assert half["notes"][0]["shiftCents"] == pytest.approx(20, abs=10)
    far = pitch.analyze(phrase([(61, -45, 0)]), SR, key="C", scale="major", max_shift_cents=30, engine="yin")
    assert far["notes"][0]["shiftCents"] == 0 and far["notes"][0]["skipped"] == "too_far"


def test_an_in_tune_note_is_not_worth_an_edit():
    result = pitch.analyze(phrase([(62, 3, 0)]), SR, key="C", scale="major", engine="yin")
    assert result["notes"][0]["shiftCents"] == 0 and result["notes"][0]["skipped"] == "in_tune"


def test_key_is_found_from_the_notes_when_not_given():
    melody = [(60, 0, 0), (62, 0, 0), (64, 0, 0), (65, 0, 0), (67, 0, 0), (64, 0, 0), (60, 0, 0), (67, 0, 0)]
    result = pitch.analyze(phrase(melody), SR, key="auto", engine="yin")
    assert (result["key"], result["scale"]) == ("C", "major")
    assert result["keyConfidence"] > 0.6


def test_a_key_that_is_nearly_a_tie_is_called_a_guess():
    # A trial vocal: over the whole song G major won, over these four seconds D major, which moves C4 to B3
    notes = [(60, 0, 0), (62, 0, 0), (64, 0, 0), (62, 0, 0), (55, 0, 0), (57, 0, 0), (59, 0, 0), (57, 0, 0)]
    result = pitch.analyze(phrase(notes), SR, key="auto", engine="yin")
    assert result["key"] == "D" and result["notes"][0]["name"] != "C4"
    assert "D major is a guess" in result["keyWarning"] and "G major" in result["keyWarning"]
    assert "keyWarning" not in pitch.analyze(phrase(notes), SR, key="G", scale="major", engine="yin")


def test_a_close_key_with_the_same_targets_is_no_reason_to_warn():
    melody = [(60, 0, 0), (64, 0, 0), (67, 0, 0), (60, 0, 0), (64, 0, 0), (67, 0, 0), (62, 0, 0), (60, 0, 0)]
    assert "keyWarning" not in pitch.analyze(phrase(melody), SR, key="auto", engine="yin")


def test_silence_has_no_notes_and_a_bad_key_is_refused():
    result = pitch.analyze(np.zeros(SR * 2, dtype=np.float32), SR, key="C", engine="yin")
    assert result["notes"] == [] and result["voicedShare"] == 0
    with pytest.raises(ValueError, match="Unknown key"):
        pitch.analyze(phrase([(60, 0, 0)]), SR, key="H", engine="yin")
    with pytest.raises(ValueError, match="Unknown scale"):
        pitch.analyze(phrase([(60, 0, 0)]), SR, key="C", scale="lydian", engine="yin")


def test_the_sidecar_method_reads_a_file_and_reports_notes_in_file_time(tmp_path):
    import json
    import soundfile as sf
    from server import dispatch

    path = tmp_path / "vocal.wav"
    sf.write(path, phrase([(60, -30, 0), (64, 25, 0)]), SR)
    reply = json.loads(dispatch(json.dumps({"jsonrpc": "2.0", "id": 1, "method": "detect_pitch",
                                            "params": {"path": str(path), "key": "C", "startTime": 0.0, "engine": "yin"}})))
    notes = reply["result"]["notes"]
    assert [n["targetMidi"] for n in notes] == [60, 64]
    assert notes[1]["start"] > notes[0]["end"]
    bad = json.loads(dispatch(json.dumps({"jsonrpc": "2.0", "id": 2, "method": "detect_pitch",
                                          "params": {"path": str(path), "key": "H"}})))
    assert "Unknown key" in bad["error"]["message"]


@pytest.mark.parametrize("engine", ENGINES)
def test_the_contour_is_only_returned_when_asked_and_covers_the_sung_stretches(engine):
    audio = phrase([(60, 0, 0), (64, 0, 0)])
    assert "contour" not in pitch.analyze(audio, SR, key="C", engine=engine)
    frames = pitch.analyze(audio, SR, key="C", engine=engine, with_contour=True)["contour"]
    assert len(frames) > 20
    assert all(b[0] - a[0] >= 0.023 for a, b in zip(frames, frames[1:]))
    first = [m for t, m in frames if t < 0.5]
    second = [m for t, m in frames if 0.65 < t < 1.15]
    assert np.median(first) == pytest.approx(60, abs=0.5) and np.median(second) == pytest.approx(64, abs=0.5)
    assert not [t for t, _ in frames if 0.53 < t < 0.60], "no frames in the silence between the notes"
