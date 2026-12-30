#!/usr/bin/env python3
"""
REAPER MCP Python Sidecar — Audiobox Aesthetics JSON-RPC Server

Long-lived process. Reads newline-delimited JSON-RPC 2.0 requests from stdin,
writes responses to stdout. Never crashes — all errors are surfaced as
JSON-RPC error responses.

Model: Meta Audiobox Aesthetics (CC-BY 4.0)
https://huggingface.co/facebook/audiobox-aesthetics

JSON-RPC request format:
    {"jsonrpc":"2.0","id":1,"method":"analyze","params":{"path":"/tmp/foo.wav","startTime":0,"endTime":5}}

JSON-RPC response format (success):
    {"jsonrpc":"2.0","id":1,"result":{"CE":5.15,"CU":5.78,"PC":2.15,"PQ":7.22,"durationSeconds":5.0,"modelVersion":"facebook/audiobox-aesthetics"}}

JSON-RPC error response:
    {"jsonrpc":"2.0","id":1,"error":{"code":-32000,"message":"Audio too short: 0.3s (minimum 0.5s)"}}
"""

from __future__ import annotations

import json
import sys
import os
from typing import Any

import numpy as np

# analysis.py is installed next to this file
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Minimum audio duration the model can process
MIN_DURATION_SECONDS = 0.5
MODEL_ID = "facebook/audiobox-aesthetics"

# ---------------------------------------------------------------------------
# Predictor singleton — loaded once at first request
# ---------------------------------------------------------------------------

_predictor = None
_predictor_error: str | None = None


def _ensure_predictor() -> None:
    """Load the predictor on first use. Caches result (success or failure)."""
    global _predictor, _predictor_error

    if _predictor is not None or _predictor_error is not None:
        return

    try:
        from audiobox_aesthetics.infer import initialize_predictor  # type: ignore
        _predictor = initialize_predictor()
    except ImportError as exc:
        _predictor_error = (
            f"audiobox-aesthetics not installed: {exc}. "
            "Run in a terminal: reaper-mcp setup-sidecar"
        )
    except Exception as exc:  # noqa: BLE001
        _predictor_error = f"Failed to initialize predictor: {exc}"


# ---------------------------------------------------------------------------
# Duration check helper
# ---------------------------------------------------------------------------

def _load_clip(path: str, start_time: float, end_time: float) -> tuple[Any, int]:
    """Decode [start_time, end_time) of a file as a (channels, frames) float32 array.

    Uses soundfile, not torchaudio: torchaudio 2.9+ dropped info() and moved
    load() to torchcodec, which audiobox-aesthetics' own reader still calls.
    """
    import analysis

    return analysis.load_audio(path, start_time, end_time)


def _get_audio_duration(path: str) -> float:
    """Return audio duration in seconds. Raises RuntimeError, with soundfile's reason, if file unreadable."""
    import soundfile as sf  # type: ignore
    try:
        return sf.info(path).duration
    except RuntimeError as exc:
        raise RuntimeError(f"Audio file unreadable: {path}: {exc}") from exc


# ---------------------------------------------------------------------------
# JSON-RPC helpers
# ---------------------------------------------------------------------------

def _json_default(value: Any) -> Any:
    # numpy scalars (float32 survives arithmetic with Python floats in NumPy 2)
    if isinstance(value, np.generic):
        return value.item()
    raise TypeError(f"Object of type {type(value).__name__} is not JSON serializable")


def _ok(request_id: Any, result: dict) -> str:
    return json.dumps({"jsonrpc": "2.0", "id": request_id, "result": result}, default=_json_default)


def _err(request_id: Any, code: int, message: str) -> str:
    return json.dumps({"jsonrpc": "2.0", "id": request_id, "error": {"code": code, "message": message}})


# ---------------------------------------------------------------------------
# Method dispatch
# ---------------------------------------------------------------------------

def handle_analyze(request_id: Any, params: dict) -> str:
    """
    Analyze a WAV file with Audiobox Aesthetics.

    params:
        path      — absolute path to WAV file (required)
        startTime — float seconds, start of region to analyze (default 0)
        endTime   — float seconds, end of region (default = file duration)

    Returns JSON-RPC response string.
    """
    path = params.get("path")
    if not path:
        return _err(request_id, -32602, "Missing required param: path")

    if not os.path.exists(path):
        return _err(request_id, -32000, f"Audio file not found: {path}")

    # Check duration
    try:
        duration = _get_audio_duration(path)
    except RuntimeError as exc:
        return _err(request_id, -32000, str(exc))

    start_time = float(params.get("startTime", 0))
    end_time = float(params.get("endTime", duration))
    normalize_lufs = params.get("normalizeLufs")
    normalize_lufs = None if normalize_lufs is None else float(normalize_lufs)

    clip_duration = end_time - start_time
    if clip_duration < MIN_DURATION_SECONDS:
        return _err(
            request_id,
            -32000,
            f"Audio too short: {clip_duration:.2f}s (minimum {MIN_DURATION_SECONDS}s)",
        )

    # Ensure predictor is loaded
    _ensure_predictor()
    if _predictor_error:
        return _err(request_id, -32000, _predictor_error)

    try:
        wav, sample_rate = _load_clip(path, start_time, end_time)
        input_lufs = None
        gain_db = 0.0
        if normalize_lufs is not None:
            import analysis

            wav, input_lufs, gain_db = analysis.normalize_to_lufs(wav, sample_rate, normalize_lufs)
        if isinstance(wav, np.ndarray):
            import torch  # type: ignore

            wav = torch.from_numpy(wav)
        # A tensor under "path" skips audiobox's own torchaudio.load
        results = _predictor.forward([{"path": wav, "sample_rate": sample_rate}])
        # audiobox-aesthetics returns a list of dicts with keys CE, CU, PC, PQ
        scores = results[0]
        return _ok(request_id, {
            "CE": float(scores.get("CE", 0)),
            "CU": float(scores.get("CU", 0)),
            "PC": float(scores.get("PC", 0)),
            "PQ": float(scores.get("PQ", 0)),
            "durationSeconds": clip_duration,
            "modelVersion": MODEL_ID,
            "normalizeLufs": normalize_lufs,
            "inputLufs": None if input_lufs is None else round(input_lufs, 2),
            "gainDb": round(gain_db, 2),
        })
    except Exception as exc:  # noqa: BLE001
        return _err(request_id, -32000, f"Inference failed: {exc}")


def _check_file(request_id: Any, params: dict, key: str, readable: bool = True) -> str | None:
    """Return an error response when params[key] is missing, not a file, or (readable) not audio soundfile opens."""
    path = params.get(key)
    if not path:
        return _err(request_id, -32602, f"Missing required param: {key}")
    if not os.path.exists(path):
        return _err(request_id, -32000, f"Audio file not found: {path}")
    if not readable:
        return None
    import soundfile as sf  # type: ignore
    try:
        sf.info(path)
    except RuntimeError as exc:
        # The handler reads through soundfile (analysis.load_audio), so this file would fail there too, as a
        # crash-looking "… failed: Error opening …"; say it is the input (an .m4a, a text file) instead.
        return _err(request_id, -32000, f"Audio file unreadable: {path}: {exc}")
    return None


def handle_analyze_audio(request_id: Any, params: dict) -> str:
    """
    Loudness (BS.1770 / EBU R128) and spectral analysis of a file, with an
    optional reference file comparison. No model is loaded.

    params: path, startTime?, endTime?, sectionSeconds?, referencePath?,
            referenceStartTime?, referenceEndTime?
    """
    import analysis

    for key in ("path", *(("referencePath",) if params.get("referencePath") else ())):
        error = _check_file(request_id, params, key)
        if error:
            return error
    try:
        audio, sr = analysis.load_audio(params["path"], float(params.get("startTime", 0)),
                                        params.get("endTime"))
        if audio.shape[1] < int(0.4 * sr):
            return _err(request_id, -32000, "Audio too short: need at least 0.4 s")
        ref = None
        if params.get("referencePath"):
            ref = analysis.load_audio(params["referencePath"], float(params.get("referenceStartTime", 0)),
                                      params.get("referenceEndTime"))
        section = params.get("sectionSeconds")
        result = analysis.analyze(audio, sr, float(section) if section else None, ref)
        result["sampleRate"] = sr
        result["channels"] = int(audio.shape[0])
        return _ok(request_id, result)
    except Exception as exc:  # noqa: BLE001
        return _err(request_id, -32000, f"Analysis failed: {exc}")


def handle_align(request_id: Any, params: dict) -> str:
    """
    Delay and polarity of `path` relative to `referencePath` (same length and
    sample rate, e.g. two renders of the same time range).

    params: referencePath, path, maxLagMs? (default 20)
    """
    import analysis

    for key in ("referencePath", "path"):
        error = _check_file(request_id, params, key)
        if error:
            return error
    try:
        ref, ref_sr = analysis.load_audio(params["referencePath"])
        target, sr = analysis.load_audio(params["path"])
        if ref_sr != sr:
            return _err(request_id, -32000, f"Sample rates differ: {ref_sr} vs {sr}")
        return _ok(request_id, analysis.alignment(ref, target, sr, float(params.get("maxLagMs", 20))))
    except Exception as exc:  # noqa: BLE001
        return _err(request_id, -32000, f"Alignment failed: {exc}")


def handle_verify_edit(request_id: Any, params: dict) -> str:
    """
    Checks on the result of an edit: `path` (after) against `referencePath` (before).
    Compensated null (delay, gain, polarity, residual) and a discontinuity check.

    params: referencePath, path, expect? ("identical" | "changed"), timeScale? (1 = timing kept),
            maxLagMs? (default 20)
    """
    import verify

    for key in ("referencePath", "path"):
        error = _check_file(request_id, params, key)
        if error:
            return error
    try:
        import analysis

        ref, ref_sr = analysis.load_audio(params["referencePath"])
        edited, sr = analysis.load_audio(params["path"])
        if ref_sr != sr:
            return _err(request_id, -32000, f"Sample rates differ: {ref_sr} vs {sr}")
        result = verify.verify_edit(ref, edited, sr, expect=str(params.get("expect", "identical")),
                                    time_scale=float(params.get("timeScale", 1.0)),
                                    max_lag_ms=float(params.get("maxLagMs", 20)))
        return _ok(request_id, result)
    except Exception as exc:  # noqa: BLE001 - a JSON-RPC handler reports any failure to the caller instead of crashing the sidecar
        return _err(request_id, -32000, f"Verification failed: {exc}")


def handle_transients(request_id: Any, params: dict) -> str:
    """
    Transient (onset) times of a file with strength, dominant band and tempo.

    params: path, startTime?, endTime?, band? (full|low|mid|high), sensitivity? (0..1),
            minGapMs? (default 50)
    """
    import analysis

    error = _check_file(request_id, params, "path")
    if error:
        return error
    try:
        start = float(params.get("startTime", 0))
        audio, sr = analysis.load_audio(params["path"], start, params.get("endTime"))
        if audio.shape[1] < int(0.1 * sr):
            return _err(request_id, -32000, "Audio too short: need at least 0.1 s")
        result = analysis.transients(audio, sr, str(params.get("band", "full")),
                                     float(params.get("sensitivity", 0.5)), float(params.get("minGapMs", 50)))
        if start:
            for item in result["transients"]:
                item["time"] = round(item["time"] + start, 4)
        result["sampleRate"] = sr
        return _ok(request_id, result)
    except ValueError as exc:
        return _err(request_id, -32602, str(exc))
    except Exception as exc:  # noqa: BLE001
        return _err(request_id, -32000, f"Transient detection failed: {exc}")


def _load_window(request_id: Any, params: dict, min_seconds: float) -> tuple[Any, int, float] | str:
    """Read params.path over [startTime, endTime), or an error response."""
    import analysis

    error = _check_file(request_id, params, "path")
    if error:
        return error
    start = float(params.get("startTime", 0))
    audio, sr = analysis.load_audio(params["path"], start, params.get("endTime"))
    if audio.shape[1] < int(min_seconds * sr):
        return _err(request_id, -32000, f"Audio too short: need at least {min_seconds:g} s")
    return audio, sr, start


def _shift(span: dict | None, offset: float) -> None:
    if span and offset:
        for key in ("start", "end"):
            if key in span:
                span[key] = round(span[key] + offset, 1)


def handle_loudness_curve(request_id: Any, params: dict) -> str:
    """
    Short-term and momentary loudness over time (bucketed), loudest/quietest
    windows and spans over a target. Times are in the file's own seconds plus
    startTime.

    params: path, startTime?, endTime?, targetLufs?, toleranceLu? (default 1)
    """
    import mixcheck

    try:
        loaded = _load_window(request_id, params, 0.4)
        if isinstance(loaded, str):
            return loaded
        audio, sr, start = loaded
        target = params.get("targetLufs")
        result = mixcheck.loudness_curve(audio, sr, None if target is None else float(target),
                                         float(params.get("toleranceLu", 1.0)))
        for key in ("loudest", "quietest"):
            _shift(result.get(key), start)
        for span in result.get("overTarget", []):
            _shift(span, start)
        result["startTime"] = start
        return _ok(request_id, result)
    except Exception as exc:  # noqa: BLE001
        return _err(request_id, -32000, f"Loudness curve failed: {exc}")


def handle_stereo_bands(request_id: Any, params: dict) -> str:
    """
    Stereo correlation, width and phase problems per frequency band.

    params: path, startTime?, endTime?
    """
    import mixcheck

    try:
        loaded = _load_window(request_id, params, 0.5)
        if isinstance(loaded, str):
            return loaded
        audio, sr, start = loaded
        result = mixcheck.band_correlation(audio, sr)
        result["startTime"] = start
        return _ok(request_id, result)
    except ValueError as exc:
        return _err(request_id, -32602, str(exc))
    except Exception as exc:  # noqa: BLE001
        return _err(request_id, -32000, f"Stereo band analysis failed: {exc}")


def handle_masking(request_id: Any, params: dict) -> str:
    """
    Where 2-8 tracks (renders of the same time range) compete for the same
    third-octave bands, with which one to cut.

    params: tracks: [{name, path}]
    """
    import analysis
    import mixcheck

    tracks = params.get("tracks")
    if not isinstance(tracks, list) or not 2 <= len(tracks) <= 8:
        return _err(request_id, -32602, "tracks must list 2 to 8 {name, path}")
    loaded = []
    rate = None
    try:
        for t in tracks:
            error = _check_file(request_id, t, "path")
            if error:
                return error
            audio, sr = analysis.load_audio(t["path"])
            if rate is not None and sr != rate:
                return _err(request_id, -32000, f"Sample rates differ: {rate} vs {sr}")
            rate = sr
            loaded.append((str(t.get("name") or os.path.basename(t["path"])), audio))
        return _ok(request_id, mixcheck.masking(loaded, rate))
    except ValueError as exc:
        return _err(request_id, -32602, str(exc))
    except Exception as exc:  # noqa: BLE001
        return _err(request_id, -32000, f"Masking analysis failed: {exc}")


def handle_separate(request_id: Any, params: dict) -> str:
    """
    Split a file into stems with Demucs (opt-in install), written as WAVs to outDir.

    params: path, outDir, model? (htdemucs|htdemucs_6s), stems? [names], startTime?, endTime?, maxSeconds?
    """
    import separation

    error = _check_file(request_id, params, "path")
    if error:
        return error
    if not params.get("outDir"):
        return _err(request_id, -32602, "Missing required param: outDir")
    try:
        return _ok(request_id, separation.separate(
            params["path"], params["outDir"], str(params.get("model", "htdemucs")), params.get("stems"),
            float(params.get("startTime", 0)), params.get("endTime"), params.get("maxSeconds")))
    except ValueError as exc:
        return _err(request_id, -32602, str(exc))
    except RuntimeError as exc:
        return _err(request_id, -32000, str(exc))
    except Exception as exc:  # noqa: BLE001
        return _err(request_id, -32000, f"Separation failed: {exc}")


def handle_measure_reference(request_id: Any, params: dict) -> str:
    """
    Numbers about a recording the user supplied; every audio file made from it is deleted before answering.

    params: path (full mix) or bassPath/drumsPath/guitarPath (their stems), bpm?, startTime?, endTime?
    """
    import reference

    try:
        return _ok(request_id, reference.measure(
            params.get("path"), params.get("bassPath"), params.get("drumsPath"), params.get("guitarPath"),
            params.get("bpm"), float(params.get("startTime", 0)), params.get("endTime")))
    except ValueError as exc:
        return _err(request_id, -32602, str(exc))
    except RuntimeError as exc:
        return _err(request_id, -32000, str(exc))
    except Exception as exc:  # noqa: BLE001
        return _err(request_id, -32000, f"Measuring failed: {exc}")


def handle_separation_status(request_id: Any, params: dict) -> str:
    """Whether Demucs is installed, so a caller can refuse before rendering anything."""
    import separation

    return _ok(request_id, {"installed": separation.is_installed(), "message": separation.NOT_INSTALLED})


def handle_chords(request_id: Any, params: dict) -> str:
    """
    Chord segments of a file with lv-chordia (opt-in install), Harte labels.

    params: path, startTime?, endTime? (seconds into the file), vocabulary? (submission|ismir2017|full)
    """
    import chords

    # The chord model loads a whole file itself (librosa, so an .m4a works); a cut range is read through soundfile
    # (the same test as chords.recognize). A startTime that is not a number is refused below, after the file check.
    try:
        ranged = float(params.get("startTime", 0)) > 0 or params.get("endTime") is not None
    except (TypeError, ValueError):
        ranged = True
    error = _check_file(request_id, params, "path", readable=ranged)
    if error:
        return error
    try:
        end = params.get("endTime")
        return _ok(request_id, chords.recognize(
            params["path"], float(params.get("startTime", 0)), None if end is None else float(end),
            str(params.get("vocabulary", "submission"))))
    except ValueError as exc:
        return _err(request_id, -32602, str(exc))
    except RuntimeError as exc:
        return _err(request_id, -32000, str(exc))
    except Exception as exc:  # noqa: BLE001
        return _err(request_id, -32000, f"Chord recognition failed: {exc}")


def handle_chords_status(request_id: Any, params: dict) -> str:
    """Whether the chord model is installed, so a caller can pick the template engine instead."""
    import chords

    return _ok(request_id, chords.status())


def handle_chroma(request_id: Any, params: dict) -> str:
    """
    Pitch-class energy of a file (C first, largest = 1), for key detection.

    params: path, startTime?, endTime? (seconds into the file), segments? ([start, end] pairs in
    seconds from startTime: each segment's chroma too, for chord detection)
    """
    import analysis

    error = _check_file(request_id, params, "path")
    if error:
        return error
    try:
        audio, sr = analysis.load_audio(params["path"], float(params.get("startTime", 0)), params.get("endTime"))
        if audio.shape[1] < int(0.5 * sr):
            return _err(request_id, -32000, "Audio too short: need at least 0.5 s")
        segments = params.get("segments")
        if segments is not None and (not isinstance(segments, list) or len(segments) > 4000 or not all(
                isinstance(x, list) and len(x) == 2 and all(isinstance(v, (int, float)) for v in x) for x in segments)):
            return _err(request_id, -32602, "segments must be a list of at most 4000 [start, end] pairs")
        return _ok(request_id, analysis.chroma(audio, sr, segments=segments))
    except Exception as exc:  # noqa: BLE001
        return _err(request_id, -32000, f"Chroma failed: {exc}")


def handle_voice_sketch(request_id: Any, params: dict) -> str:
    """Transcribe a bounded file range. Never writes files or changes REAPER."""
    import math
    import soundfile as sf
    import analysis
    import voice_sketch

    error = _check_file(request_id, params, "path")
    if error:
        return error
    try:
        info = sf.info(params["path"])
        start = float(params.get("startTime", 0))
        end = float(params.get("endTime", info.duration))
        if not math.isfinite(start) or not math.isfinite(end) or start < 0 or end <= start:
            raise ValueError("Require finite 0 <= startTime < endTime")
        if end - start > voice_sketch.MAX_SECONDS:
            raise ValueError(f"Select at most {voice_sketch.MAX_SECONDS} seconds per call")
        if end > info.duration + 1 / info.samplerate:
            raise ValueError("endTime is beyond the end of the audio file")
        audio, sr = analysis.load_audio(params["path"], start, end)
        result = voice_sketch.transcribe(
            audio, sr, mode=str(params.get("mode", "auto")),
            bpm=None if params.get("bpm") is None else float(params["bpm"]),
            grid=float(params.get("grid", 0.25)), pitch_min=int(params.get("pitchMin", 36)),
            pitch_max=int(params.get("pitchMax", 84)), min_note_ms=float(params.get("minNoteMs", 80)),
            tempo_change_threshold=float(params.get("tempoChangeThreshold", 0.2)))
        result["startTime"] = start
        result["tempo"]["originSeconds"] += start
        for segment in result["tempo"]["segments"]:
            segment["time"] = round(segment["time"] + start, 4)
        for note in result["melody"] + result["drums"]:
            note["time"] = round(note["time"] + start, 4)
        return _ok(request_id, result)
    except ValueError as exc:
        return _err(request_id, -32602, str(exc))
    except Exception as exc:  # noqa: BLE001 - decoder/DSP failures must fail only this RPC
        return _err(request_id, -32000, f"Voice transcription failed: {exc}")


def handle_voice_render(request_id: Any, params: dict) -> str:
    """Render generated MIDI parts, never mutate a REAPER project."""
    try:
        import voice_render
        return _ok(request_id, voice_render.render(params))
    except ValueError as exc:
        return _err(request_id, -32602, str(exc))
    except Exception as exc:  # noqa: BLE001 - native-library failures must not stop the sidecar
        return _err(request_id, -32000, f"Voice arrangement preview failed: {exc}")


# JSON-RPC method names must stay in sync with the TypeScript client.
# When adding a method here, also reference it from apps/reaper-mcp-server/src/sidecar.ts.
def handle_detect_pitch(request_id: Any, params: dict) -> str:
    """
    Sung notes in a file range with the shift (cents) that puts each in key. Never edits audio.

    params: path, startTime?, endTime?, key? (C, F#, Bb or auto), scale?, strength? (0..1),
            maxShiftCents?, engine? (auto|swiftf0|yin), minNoteMs?, splitCents?, withContour? (also the voiced pitch frames)
    """
    import analysis
    import pitch

    error = _check_file(request_id, params, "path")
    if error:
        return error
    try:
        start = float(params.get("startTime", 0))
        end = params.get("endTime")
        if end is not None and float(end) - start > pitch.MAX_SECONDS:
            raise ValueError(f"Select at most {pitch.MAX_SECONDS} seconds per call")
        audio, sr = analysis.load_audio(params["path"], start, None if end is None else float(end))
        if audio.shape[1] > pitch.MAX_SECONDS * sr:
            raise ValueError(f"Select at most {pitch.MAX_SECONDS} seconds per call")
        result = pitch.analyze(
            audio.mean(axis=0), sr, key=str(params.get("key", "auto")), scale=str(params.get("scale", "major")),
            strength=float(params.get("strength", 1.0)), max_shift_cents=float(params.get("maxShiftCents", 200)),
            engine=str(params.get("engine", "auto")), min_note=float(params.get("minNoteMs", 80)) / 1000,
            split_cents=float(params.get("splitCents", 80)), with_contour=bool(params.get("withContour", False)))
        for frame in result.get("contour", []):
            frame[0] = round(frame[0] + start, 3)
        for note in result["notes"]:
            note["start"] = round(note["start"] + start, 4)
            note["end"] = round(note["end"] + start, 4)
        result["startTime"] = start
        return _ok(request_id, result)
    except ValueError as exc:
        return _err(request_id, -32602, str(exc))
    except Exception as exc:  # noqa: BLE001 - a tracker failure must fail only this RPC
        return _err(request_id, -32000, f"Pitch detection failed: {exc}")


METHODS = {
    "analyze": handle_analyze,
    "analyze_audio": handle_analyze_audio,
    "align": handle_align,
    "verify_edit": handle_verify_edit,
    "transients": handle_transients,
    "chroma": handle_chroma,
    "loudness_curve": handle_loudness_curve,
    "stereo_bands": handle_stereo_bands,
    "masking": handle_masking,
    "separate": handle_separate,
    "measure_reference": handle_measure_reference,
    "separation_status": handle_separation_status,
    "chords": handle_chords,
    "chords_status": handle_chords_status,
    "detect_pitch": handle_detect_pitch,
    "transcribe_voice_sketch": handle_voice_sketch,
    "render_voice_arrangement": handle_voice_render,
}


def dispatch(raw: str) -> str:
    """Parse a JSON-RPC request string and dispatch to the appropriate method."""
    request_id = None
    try:
        req = json.loads(raw)
        request_id = req.get("id")
        method = req.get("method")
        params = req.get("params", {})

        if method not in METHODS:
            return _err(request_id, -32601, f"Method not found: {method}")

        return METHODS[method](request_id, params)

    except json.JSONDecodeError as exc:
        return _err(request_id, -32700, f"Parse error: {exc}")
    except Exception as exc:  # noqa: BLE001
        return _err(request_id, -32603, f"Internal error: {exc}")


# ---------------------------------------------------------------------------
# Main loop
# ---------------------------------------------------------------------------

def configure_stdio() -> None:
    """Speak UTF-8 on stdin/stdout whatever the locale says.

    The Node side writes and reads UTF-8. On Windows Python defaults to the locale
    encoding (cp1252), which turns a path like "å" into two wrong characters.
    stdout is line-buffered so responses are delivered immediately.
    """
    sys.stdin.reconfigure(encoding="utf-8")
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)


def main() -> None:
    configure_stdio()

    # Log startup to stderr (visible in MCP server logs)
    print(f"[reaper-mcp-sidecar] Starting — Python {sys.version}", file=sys.stderr, flush=True)

    try:
        import reference

        reference.sweep()  # audio a killed measurement left behind
    except Exception as exc:  # noqa: BLE001 - never stops the sidecar from starting
        print(f"[reaper-mcp-sidecar] could not sweep working folders: {exc}", file=sys.stderr, flush=True)

    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue

        response = dispatch(line)
        print(response, flush=True)

    print("[reaper-mcp-sidecar] stdin closed, exiting", file=sys.stderr, flush=True)


if __name__ == "__main__":
    main()
