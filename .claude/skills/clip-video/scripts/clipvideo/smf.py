"""Standard MIDI File reader and writer for note parts (types 0 and 1, ticks per beat)."""
from __future__ import annotations

import struct
from collections import Counter
from dataclasses import dataclass, field


@dataclass
class Smf:
    division: int
    notes: list = field(default_factory=list)  # [start, end, pitch, velocity, channel], in ticks
    cc: list = field(default_factory=list)  # [tick, channel, number, value]
    tempos: list = field(default_factory=list)  # [(tick, bpm)]
    skipped: Counter = field(default_factory=Counter)  # events a REAPER import leaves out


def _varlen(data: bytes, i: int):
    value = 0
    while True:
        byte = data[i]
        i += 1
        value = (value << 7) | (byte & 0x7F)
        if byte < 0x80:
            return value, i


def _encode(value: int) -> bytes:
    out = [value & 0x7F]
    value >>= 7
    while value:
        out.insert(0, 0x80 | (value & 0x7F))
        value >>= 7
    return bytes(out)


def read(path: str) -> Smf:
    with open(path, "rb") as handle:
        data = handle.read()
    if data[:4] != b"MThd":
        raise ValueError(f"{path}: not a MIDI file")
    _, tracks, division = struct.unpack(">HHH", data[8:14])
    if division & 0x8000:
        raise ValueError(f"{path}: SMPTE time code MIDI is not supported")
    smf = Smf(division)
    pos = 8 + struct.unpack(">I", data[4:8])[0]
    for _ in range(tracks):
        length = struct.unpack(">I", data[pos + 4 : pos + 8])[0]
        i, end, tick, running, held = pos + 8, pos + 8 + length, 0, 0, {}
        while i < end:
            delta, i = _varlen(data, i)
            tick += delta
            status = running
            if data[i] & 0x80:
                status = data[i]
                i += 1
            if status == 0xFF:
                kind = data[i]
                size, i = _varlen(data, i + 1)
                if kind == 0x51:
                    smf.tempos.append((tick, 60_000_000 / int.from_bytes(data[i : i + size], "big")))
                i += size
            elif status in (0xF0, 0xF7):
                size, i = _varlen(data, i)
                i += size
                smf.skipped["sysex"] += 1
            else:
                running = status
                high, channel = status & 0xF0, status & 0x0F
                if high in (0xC0, 0xD0):
                    smf.skipped["program change" if high == 0xC0 else "aftertouch"] += 1
                    i += 1
                    continue
                a, b = data[i], data[i + 1]
                i += 2
                if high == 0x90 and b:
                    held.setdefault((channel, a), []).append((tick, b))
                elif high in (0x80, 0x90):
                    if held.get((channel, a)):
                        start, velocity = held[(channel, a)].pop(0)
                        smf.notes.append([start, tick, a, velocity, channel])
                elif high == 0xB0:
                    smf.cc.append([tick, channel, a, b])
                else:
                    smf.skipped["pitch bend" if high == 0xE0 else "aftertouch"] += 1
        if any(held.values()):
            raise ValueError(f"{path}: a note has no end")
        pos = end
    smf.notes.sort()
    smf.cc.sort()
    smf.tempos.sort()
    return smf


def write(path: str, division: int, notes, cc=(), bpm: float = 120.0, beats_per_bar: int = 4) -> None:
    # order at one tick: note-offs, then controllers, then note-ons
    events = [(start, 2, bytes((0x90 | channel, pitch, velocity))) for start, _, pitch, velocity, channel in notes]
    events += [(end, 0, bytes((0x80 | channel, pitch, 0))) for _, end, pitch, _, channel in notes]
    events += [(tick, 1, bytes((0xB0 | channel, number, value))) for tick, channel, number, value in cc]
    events.sort()
    body = b"\x00\xff\x51\x03" + round(60_000_000 / bpm).to_bytes(3, "big")
    body += b"\x00\xff\x58\x04" + bytes((beats_per_bar, 2, 24, 8))
    last = 0
    for tick, _, message in events:
        body += _encode(tick - last) + message
        last = tick
    body += b"\x00\xff\x2f\x00"
    with open(path, "wb") as handle:
        handle.write(b"MThd" + struct.pack(">IHHH", 6, 0, 1, division) + b"MTrk" + struct.pack(">I", len(body)) + body)
