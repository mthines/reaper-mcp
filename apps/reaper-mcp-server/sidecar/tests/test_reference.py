"""Measuring a user's recording: numbers only, originals untouched, working audio deleted."""

from __future__ import annotations

import hashlib
import os
import sys
from pathlib import Path

import numpy as np
import pytest

sys.path.insert(0, str(Path(__file__).parent.parent))

import reference  # noqa: E402

sf = pytest.importorskip("soundfile")
SR = 22050
BPM = 120.0  # a beat is 0.5 s, an 8th 0.25 s


def _tone(midi: int, seconds: float) -> np.ndarray:
    t = np.arange(int(seconds * SR)) / SR
    hz = 440 * 2 ** ((midi - 69) / 12)
    env = np.minimum(1, t / 0.004) * np.minimum(1, (seconds - t) / 0.01)
    return (0.5 * env * (np.sin(2 * np.pi * hz * t) + 0.3 * np.sin(4 * np.pi * hz * t))).astype(np.float32)


def _kick() -> np.ndarray:
    t = np.arange(int(0.08 * SR)) / SR
    return (0.9 * np.exp(-t * 45) * np.sin(2 * np.pi * 60 * t)).astype(np.float32)


def _write(path: Path, parts: list[tuple[float, np.ndarray]], seconds: float = 8.0) -> str:
    out = np.zeros(int(seconds * SR), dtype=np.float32)
    for at, sound in parts:
        start = int(at * SR)
        out[start:start + sound.size] += sound[: out.size - start]
    sf.write(path, out, SR)
    return str(path)


@pytest.fixture
def stems(tmp_path: Path) -> tuple[str, str]:
    # One short low B per beat (MIDI 23 would be under the tracker's floor margin, so E1 and C#1), 4 bars;
    # the kick lands with every other note
    bass = _write(tmp_path / "bass.wav", [(i * 0.5, _tone(26 if i % 4 == 0 else 33, 0.15)) for i in range(16)])
    drums = _write(tmp_path / "drums.wav", [(i * 1.0, _kick()) for i in range(8)])
    return bass, drums


def _digest(path: str) -> str:
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def test_measures_stems_and_keeps_originals_and_no_working_audio(stems, tmp_path: Path) -> None:
    bass, drums = stems
    before = _digest(bass), _digest(drums)
    root = tmp_path / "work"
    result = reference.measure(bass_path=bass, drums_path=drums, bpm=BPM, root=str(root))
    measured = result["bass"]
    assert measured["notes"] == 16
    assert measured["shorterThanAnEighth"] == 1.0
    assert measured["lowestMidi"] == 26 and measured["medianMidi"] == 33
    assert measured["belowLowE"] == 0.25
    # Every other note has a kick under it; a random instant would in 8 windows of 0.1 s out of 8 s
    assert measured["withKick"]["share"] == 0.5
    assert measured["withKick"]["chance"] == pytest.approx(0.094, abs=0.01)
    assert (_digest(bass), _digest(drums)) == before
    assert os.listdir(root) == []


def test_a_failed_analysis_still_deletes_the_separated_audio(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    mix = _write(tmp_path / "mix.wav", [(0.0, _tone(33, 1.0))], 2.0)
    root = tmp_path / "work"
    made: list[str] = []

    def fake_separate(path, folder, *args):
        stem = os.path.join(folder, "drums.wav")
        sf.write(stem, np.zeros(SR, dtype=np.float32), SR)  # silent: no tempo to estimate, which raises
        made.append(stem)
        return {"stems": [{"stem": "drums", "path": stem}]}

    monkeypatch.setattr(reference.separation, "separate", fake_separate)
    with pytest.raises(ValueError, match="No steady tempo"):
        reference.measure(path=mix, root=str(root))
    assert made and not os.path.exists(made[0])
    assert os.listdir(root) == []
    assert os.path.isfile(mix)


def test_sweeps_what_a_killed_process_left_and_refuses_files_in_the_working_folder(stems, tmp_path: Path) -> None:
    root = tmp_path / "work"
    stale = root / "999999999-abc"
    stale.mkdir(parents=True)
    (stale / "bass.wav").write_bytes(b"audio")
    running = root / "1-abc"  # pid 1 is alive: another server's
    running.mkdir()
    reference.sweep(str(root))
    assert sorted(os.listdir(root)) == ["1-abc"]
    inside = _write(running / "x.wav", [], 1.0)
    with pytest.raises(ValueError, match="inside the working folder"):
        reference.measure(bass_path=inside, bpm=BPM, root=str(root))
    assert os.path.isfile(inside)


def test_reads_a_bass_tuned_down_to_g_sharp(tmp_path: Path) -> None:
    bass = _write(tmp_path / "bass.wav", [(i * 0.5, _tone(20 if i % 2 == 0 else 32, 0.3)) for i in range(16)])
    measured = reference.measure(bass_path=bass, bpm=BPM, root=str(tmp_path / "work"))["bass"]
    assert (measured["notes"], measured["lowestMidi"], measured["belowLowE"]) == (16, 20, 0.5)


def test_a_full_mix_gives_the_bass_register_only(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    mix = _write(tmp_path / "mix.wav", [(i * 0.5, _tone(26 if i % 4 == 0 else 33, 0.3)) for i in range(16)])

    def fake_separate(path, folder, *args):
        stem = os.path.join(folder, "bass.wav")
        sf.write(stem, sf.read(path)[0], SR)
        return {"stems": [{"stem": "bass", "path": stem}]}

    monkeypatch.setattr(reference.separation, "separate", fake_separate)
    measured = reference.measure(path=mix, bpm=BPM, root=str(tmp_path / "work"))["bass"]
    assert measured["timeBelowLowE"] == pytest.approx(0.25, abs=0.03)
    assert (measured["lowestMidi"], measured["medianMidi"]) == (26, 33)
    assert "notes" not in measured and "withKick" not in measured


def test_a_full_mix_without_bass_still_gives_the_drums(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    mix = _write(tmp_path / "mix.wav", [(i * 1.0, _kick()) for i in range(8)])

    def fake_separate(path, folder, *args):
        drums, bass = os.path.join(folder, "drums.wav"), os.path.join(folder, "bass.wav")
        sf.write(drums, sf.read(path)[0], SR)
        sf.write(bass, np.zeros(8 * SR, dtype=np.float32), SR)  # a band with no bass player
        return {"stems": [{"stem": "drums", "path": drums}, {"stem": "bass", "path": bass}]}

    monkeypatch.setattr(reference.separation, "separate", fake_separate)
    measured = reference.measure(path=mix, bpm=BPM, root=str(tmp_path / "work"))
    assert measured["drums"]["hitsPerBar"]["low"] == 2
    assert list(measured["bass"]) == ["notMeasured"]


def test_a_full_mix_without_drums_still_gives_the_bass(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    mix = _write(tmp_path / "mix.wav", [(i * 0.5, _tone(33, 0.3)) for i in range(16)])

    def fake_separate(path, folder, *args):
        drums, bass = os.path.join(folder, "drums.wav"), os.path.join(folder, "bass.wav")
        sf.write(drums, np.zeros(8 * SR, dtype=np.float32), SR)  # a quiet intro
        sf.write(bass, sf.read(path)[0], SR)
        return {"stems": [{"stem": "drums", "path": drums}, {"stem": "bass", "path": bass}]}

    monkeypatch.setattr(reference.separation, "separate", fake_separate)
    measured = reference.measure(path=mix, bpm=BPM, root=str(tmp_path / "work"))
    assert list(measured["drums"]) == ["notMeasured"]
    assert measured["bass"]["medianMidi"] == 33


@pytest.mark.parametrize(("stem", "message"), [("bass_path", "No pitched notes"), ("drums_path", "No hits")])
def test_a_supplied_stem_with_nothing_in_it_is_refused(tmp_path: Path, stem: str, message: str) -> None:
    silent = _write(tmp_path / "silent.wav", [])
    with pytest.raises(ValueError, match=message):
        reference.measure(**{stem: silent}, bpm=BPM, root=str(tmp_path / "work"))


@pytest.mark.parametrize("late", [0.0, 0.03, 0.08])
def test_triplet_share_does_not_depend_on_where_the_recording_starts(tmp_path: Path, late: float) -> None:
    # Three of every nine hits are 16th triplets
    beats = [bar * 4 + b for bar in range(4) for b in (0, 0.5, 1, 2, 2.5, 3, 3 + 1 / 6, 3 + 1 / 3, 3.5 + 1 / 6)]
    # A short click: the kick tone's tail registers as a second hit
    n = int(0.012 * SR)
    click = (0.8 * np.random.default_rng(1).uniform(-1, 1, n) * np.exp(-np.arange(n) / (0.002 * SR))).astype(np.float32)
    drums = _write(tmp_path / "drums.wav", [(late + b * 0.5, click) for b in beats], 8.5)
    measured = reference.measure(drums_path=drums, bpm=BPM, root=str(tmp_path / "work"))["drums"]
    assert measured["tripletShare"] == pytest.approx(3 / 9, abs=0.01)
