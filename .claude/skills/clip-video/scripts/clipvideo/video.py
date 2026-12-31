"""The video: title, waveform and a scrolling MIDI strip with a fixed playhead, 1080x1440 for a phone screen.

Every clip of a set gets the same rows, zoom, length, gain and limiter, so only the parts differ.
All text is at least MIN_TEXT pixels high: a phone shows the frame at about a third of its size.
"""
from __future__ import annotations

import json
import math
import os
import subprocess
import tempfile

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from . import audio, notes as notes_mod
from .job import Job, JobError

W, H, FPS = 1080, 1440, 30
MIN_TEXT = 30
LABEL_W = 190
PLAYHEAD = LABEL_W + 200
PX_PER_S = 230
TOP, RULER, HEAD = 236, 52, 48
MAX_ROW = 56
NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
BG, PANEL, LINE, BAR, TEXT, DIM, BLACK_KEY = (13, 15, 19), (22, 25, 31), (44, 49, 59), (120, 128, 144), (236, 238, 242), (150, 158, 172), (18, 20, 26)
PART_COLOURS = [(105, 175, 255), (90, 215, 200), (200, 150, 255), (240, 210, 80), (150, 220, 120), (255, 140, 190)]
MARK_COLOURS = [(255, 190, 80), (255, 120, 160), (170, 230, 120), (220, 220, 110)]
# Rows of a General MIDI drum part, top to bottom: (label, colour, {note: shape})
GM_ROWS = [
    ("China", (120, 170, 255), {52: "bar"}),
    ("Splash", (120, 200, 255), {55: "bar"}),
    ("Crash R", (150, 150, 255), {57: "bar"}),
    ("Crash L", (170, 140, 255), {49: "bar"}),
    ("Ride", (90, 215, 215), {51: "bar", 59: "bar", 53: "diamond"}),
    ("Hi-hat", (240, 210, 80), {42: "bar", 44: "pedal", 46: "open"}),
    ("Perc", (200, 200, 200), {39: "bar", 54: "bar", 56: "diamond"}),
    ("High tom", (130, 220, 120), {48: "bar", 50: "bar"}),
    ("Mid tom", (105, 205, 120), {45: "bar", 47: "bar"}),
    ("Low tom", (70, 170, 125), {41: "bar", 43: "bar"}),
    ("Snare", (255, 105, 130), {38: "bar", 40: "bar", 37: "diamond"}),
    ("Kick", (255, 160, 70), {35: "bar", 36: "bar"}),
]
REGULAR = ["/System/Library/Fonts/Helvetica.ttc", "C:/Windows/Fonts/arial.ttf",
           "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/TTF/DejaVuSans.ttf",
           "/usr/share/fonts/dejavu-sans-fonts/DejaVuSans.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"]
BOLD = [("/System/Library/Fonts/Helvetica.ttc", 1), "C:/Windows/Fonts/arialbd.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/dejavu-sans-fonts/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"]


def note_name(pitch: int) -> str:
    return f"{NAMES[pitch % 12]}{pitch // 12 - 1}"


def mix(a, b, t):
    return tuple(int(x + (y - x) * t) for x, y in zip(a, b))


class Fonts:
    def __init__(self, job: Job):
        self.paths = {False: [job.font] if job.font else REGULAR, True: [job.font_bold] if job.font_bold else BOLD}
        self.cache = {}

    def __call__(self, size: int, bold: bool = False):
        size = max(MIN_TEXT, int(size))
        if (size, bold) not in self.cache:
            for entry in self.paths[bold]:
                path, index = entry if isinstance(entry, tuple) else (entry, 0)
                if os.path.isfile(path):
                    self.cache[size, bold] = ImageFont.truetype(path, size, index=index)
                    break
            else:
                self.cache[size, bold] = ImageFont.load_default(size)  # Pillow's built-in font
        return self.cache[size, bold]


def fit(draw, text: str, font, width: int) -> str:
    if draw.textlength(text, font=font) <= width:
        return text
    while text and draw.textlength(text + "…", font=font) > width:
        text = text[:-1]
    return text.rstrip() + "…"


class Row:
    def __init__(self, label, colour, key, black=False, shapes=None):
        self.label, self.colour, self.key, self.black, self.shapes = label, colour, key, black, shapes or {}
        self.y = self.height = 0.0
        self.uses = 0
        self.label_y = None  # where its name is written, when there is room


class Block:
    def __init__(self, part, colour):
        self.part, self.colour = part, colour
        self.rows, self.by_note = [], {}
        self.top = 0.0


class Layout:
    """Rows of every part, computed over all clips of the set."""

    def __init__(self, job: Job, data: list):
        self.job = job
        self.blocks = []
        marks = []
        pitched_index = 0
        for part in job.parts:
            notes = [n for clip in data for n in clip["parts"].get(part.name, {}).get("notes", [])]
            if not notes:
                continue
            block = Block(part, (236, 238, 242) if part.drums else PART_COLOURS[pitched_index % len(PART_COLOURS)])
            if part.drums:
                self._drum_rows(block, part, notes)
            else:
                pitched_index += 1
                for pitch in sorted({n["p"] for n in notes}, reverse=True):
                    row = Row(note_name(pitch), block.colour, pitch, black="#" in NAMES[pitch % 12])
                    block.rows.append(row)
                    block.by_note[pitch] = row
                for note in notes:
                    block.by_note[note["p"]].uses += 1
                    marks += [m for m in note["marks"] if m not in marks]
            self.blocks.append(block)
        specs = {m.name: m for part in job.parts for m in part.markers.values()}
        self.slides = {name for name in marks if specs.get(name) and specs[name].slide}
        self.mark_colours = {name: MARK_COLOURS[i % len(MARK_COLOURS)] for i, name in enumerate(n for n in marks if n not in self.slides)}
        self.marks = marks
        self._place()

    def _drum_rows(self, block, part, notes):
        if part.rows is not None:
            table = [(label, PART_COLOURS[i % len(PART_COLOURS)], shapes) for i, (label, shapes) in enumerate(part.rows)]
        else:
            table = GM_ROWS
        used = {n["n"] for n in notes}
        extra = sorted(used - {n for _, _, shapes in table for n in shapes}, reverse=True)
        for label, colour, shapes in [*table, *((f"Note {n}", (200, 200, 200), {n: "bar"}) for n in extra)]:
            if used & set(shapes):
                row = Row(label, colour, label, shapes=shapes)
                block.rows.append(row)
                for note in shapes:
                    block.by_note[note] = row
        for note in notes:
            block.by_note[note["n"]].uses += 1

    def _place(self):
        available = H - TOP - RULER - HEAD * len(self.blocks) - 8
        drum = sum(len(b.rows) for b in self.blocks if b.part.drums)
        pitched = sum(len(b.rows) for b in self.blocks if not b.part.drums)
        unit = min(MAX_ROW, available / (drum + pitched))
        drum_height = unit
        if drum and unit < MIN_TEXT + 2:  # drum rows carry names: give each room for one
            drum_height = min(MIN_TEXT + 2, available * (1.0 if not pitched else 0.55) / drum)
        pitched_height = min(MAX_ROW, (available - drum_height * drum) / pitched) if pitched else 0
        y = TOP + RULER
        for block in self.blocks:
            block.top = y + HEAD
            y = block.top
            for row in block.rows:
                row.y, row.height = y, drum_height if block.part.drums else pitched_height
                y += row.height
            block.bottom = y
            # label as many rows as have room, the most played first
            taken = []
            low = block.top + MIN_TEXT / 2
            high = max(block.bottom - MIN_TEXT / 2, low)
            for row in sorted(block.rows, key=lambda r: (-r.uses, not r.label.startswith("C"), r.y)):
                label_y = min(max(row.y + row.height / 2, low), high)  # kept inside its part
                if all(abs(label_y - other) >= MIN_TEXT - 2 for other in taken):
                    row.label_y = label_y
                    taken.append(label_y)
        self.min_row = min(r.height for b in self.blocks for r in b.rows)


class Strip:
    """Draws the frames of one clip."""

    def __init__(self, job: Job, layout: Layout, data: dict, wave: np.ndarray, rate: int, fonts: Fonts):
        self.job, self.layout, self.data, self.fonts = job, layout, data, fonts
        self.beat = 60 / data["bpm"]
        self.seconds = len(wave) / rate
        self.beats = data["bars"] * data["beatsPerBar"]
        self.notes = {b.part.name: [{**n, "s": n["s"] + audio.LEAD, "e": n["e"] + audio.LEAD}
                                    for n in data["parts"].get(b.part.name, {}).get("notes", [])] for b in layout.blocks}
        self.base = self._static(wave)

    def _static(self, wave):
        job, layout, font = self.job, self.layout, self.fonts
        image = Image.new("RGB", (W, H), BG)
        d = ImageDraw.Draw(image)
        d.text((28, 16), fit(d, self.data["title"], font(52, True), W - 330), font=font(52, True), fill=TEXT)
        bpm = f"{self.data['bpm']:g}"
        subtitle = job.subtitle.replace("{bpm}", bpm) if job.subtitle else f"{bpm} BPM"
        d.text((30, 80), fit(d, subtitle, font(30), W - 60), font=font(30), fill=DIM)
        x = 30
        legend = []
        if layout.marks:
            plain = next((p.plain for p in job.parts if p.markers), "plain")
            legend.append((plain, PART_COLOURS[0], False))
        for name in layout.marks:
            slide = name in layout.slides
            added = slide and any(c.get("leadIns") for c in self.data["parts"].values())
            legend.append((name + (" (lead-in note added)" if added else ""), layout.mark_colours.get(name, TEXT), slide))
        for label, colour, slide in legend:
            width = 40 + int(d.textlength(label, font=font(30))) + 36
            if x + width > W:
                break
            if slide:
                d.line([(x, 148), (x + 30, 126)], fill=TEXT, width=5)
            else:
                d.rounded_rectangle([x, 126, x + 30, 148], radius=4, fill=colour)
            d.text((x + 40, 137), label, font=font(30), fill=TEXT, anchor="lm")
            x += width
        self.wave_top, self.wave_height = 164, 62
        chunks = np.array_split(wave, W - 56)
        for i, chunk in enumerate(chunks):
            half = max(1, (np.abs(chunk).max() if len(chunk) else 0) * self.wave_height / 2)
            middle = self.wave_top + self.wave_height / 2
            d.line([(28 + i, middle - half), (28 + i, middle + half)], fill=(74, 96, 120))
        d.rectangle([0, TOP, W, H], fill=PANEL)
        for block in layout.blocks:
            for row in block.rows:
                if row.black:
                    d.rectangle([0, row.y, W, row.y + row.height], fill=BLACK_KEY)
                d.line([(0, row.y), (W, row.y)], fill=LINE)
        return image

    def frame(self, now: float) -> Image.Image:
        layout, font = self.layout, self.fonts
        image = self.base.copy()
        d = ImageDraw.Draw(image)
        px = 28 + (W - 56) * min(now / self.seconds, 1)
        d.line([(px, self.wave_top), (px, self.wave_top + self.wave_height)], fill=TEXT, width=3)
        x_of = lambda when: PLAYHEAD + (when - now) * PX_PER_S
        per_bar = self.data["beatsPerBar"]
        for n in range(self.beats + 1):
            x = x_of(audio.LEAD + n * self.beat)
            if not LABEL_W <= x <= W:
                continue
            bar_line = n % per_bar == 0
            d.line([(x, TOP + (4 if bar_line else RULER - 10)), (x, H - 8)], fill=BAR if bar_line else LINE, width=3 if bar_line else 1)
            if n < self.beats:
                if bar_line:
                    d.text((x + 8, TOP + 24), f"{n // per_bar + 1}", font=font(36, True), fill=TEXT, anchor="lm")
                elif self.beat * PX_PER_S >= 44:
                    d.text((x, TOP + 28), f"{n % per_bar + 1}", font=font(30), fill=DIM, anchor="mm")

        lit, playing_names = {}, {}
        for block in layout.blocks:
            drums = block.part.drums
            for note in self.notes[block.part.name]:
                x = x_of(note["s"])
                x_end = x + 12 if drums else max(x + 8, x_of(note["e"]) - 2)
                if x_end + 40 < LABEL_W or x - 30 > W:
                    continue
                row = block.by_note[note["n"] if drums else note["p"]]
                playing = note["s"] <= now < (note["s"] + 0.14 if drums else max(note["e"], note["s"] + 0.1))
                marks = [] if drums else note["marks"]
                colour = next((layout.mark_colours[m] for m in marks if m in layout.mark_colours), row.colour)
                strength = note["v"] / 127
                fill = mix(PANEL, colour, min(1.0, 0.2 + 0.9 * strength**2))
                cy = row.y + row.height / 2
                height = max(8.0, (row.height - 2) * (0.55 + 0.45 * strength**1.5))
                if playing:
                    d.rounded_rectangle([x - 5, row.y - 3, x_end + 5, row.y + row.height + 3], radius=8, fill=mix(PANEL, colour, 0.55))
                    fill = mix(colour, (255, 255, 255), 0.65)
                    lit[row.y] = (colour, row.height)
                    name = row.label
                    if name not in playing_names.setdefault(block.part.name, []):
                        playing_names[block.part.name].append(name)
                radius = height / 2
                shape = row.shapes.get(note["n"], "bar") if drums else "bar"
                if shape == "diamond":
                    d.polygon([(x + 6, cy - radius), (x + 6 + radius, cy), (x + 6, cy + radius), (x + 6 - radius, cy)], fill=fill)
                elif shape == "open":
                    d.ellipse([x - 3, cy - radius, x + height - 3, cy + radius], outline=fill, width=4)
                elif shape == "pedal":
                    d.line([(x, cy - radius), (x + height, cy + radius)], fill=fill, width=4)
                    d.line([(x, cy + radius), (x + height, cy - radius)], fill=fill, width=4)
                else:
                    d.rounded_rectangle([x, cy - radius, x_end, cy + radius], radius=min(4, radius), fill=fill)
                if any(m in layout.slides for m in marks):
                    d.line([(x - 28, cy + max(row.height, 18)), (x + 1, cy)], fill=TEXT, width=4)

        d.rectangle([0, TOP + RULER, LABEL_W - 1, H], fill=PANEL)
        for block in layout.blocks:
            for row in block.rows:
                cy = row.y + row.height / 2
                if row.label_y is None:
                    continue
                d.line([(LABEL_W - 14, cy), (LABEL_W - 2, cy)], fill=mix(PANEL, row.colour, 0.8), width=3)
                d.text((18, row.label_y), fit(d, row.label, font(30, True), LABEL_W - 36), font=font(30, True), fill=mix(row.colour, TEXT, 0.35), anchor="lm")
        for y, (colour, height) in lit.items():
            d.rectangle([0, y + 1, 10, y + height - 1], fill=mix(colour, (255, 255, 255), 0.4))
        d.line([(PLAYHEAD, TOP + 2), (PLAYHEAD, H - 4)], fill=(255, 255, 255), width=3)
        for block in layout.blocks:  # over the playhead, so it never cuts through a name
            top = block.top - HEAD
            d.rectangle([0, top, W, block.top - 1], fill=BG)
            d.line([(0, top), (W, top)], fill=BAR, width=2)
            label = block.part.label.upper()
            d.text((18, top + HEAD / 2), label, font=font(34, True), fill=block.colour, anchor="lm")
            names = playing_names.get(block.part.name)
            if names:  # what sounds now, large enough to read on a phone
                x = 18 + d.textlength(label, font=font(34, True)) + 28
                d.text((x, top + HEAD / 2), fit(d, "  ".join(names), font(40, True), W - int(x) - 20), font=font(40, True), fill=TEXT, anchor="lm")
        beats = (now - audio.LEAD) / self.beat
        if 0 <= beats < self.beats:
            d.text((W - 28, 44), f"bar {int(beats // per_bar) + 1} · {int(beats % per_bar) + 1}", font=font(36, True), fill=TEXT, anchor="rm")
        return image


def _encode(strip: Strip, audio_file: str, out: str) -> None:
    command = [audio.ffmpeg(), "-hide_banner", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
               "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", audio_file, "-c:v", "libx264", "-preset", "veryfast",
               "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out]
    with tempfile.TemporaryFile() as errors:
        process = subprocess.Popen(command, stdin=subprocess.PIPE, stderr=errors)
        try:
            for i in range(int(math.ceil(strip.seconds * FPS - 1e-6))):
                process.stdin.write(strip.frame(i / FPS).tobytes())
            process.stdin.close()
        except (BrokenPipeError, OSError):
            pass
        if process.wait():
            errors.seek(0)
            raise JobError(f"ffmpeg could not write {out}: {errors.read().decode('utf-8', 'replace')[-600:]}")


def set_gain(job: Job, renders: list):
    """One gain for the whole set: the loudest clip reaches the target, the others keep their difference."""
    levels = {}
    for name, path in renders:
        if not os.path.isfile(path):
            raise JobError(f"No render for clip {name} at {path}: run `render` first")
        levels[name] = audio.loudness(path)
        if levels[name][0] is None:
            raise JobError(f"The render of clip {name} is silent")
    gain = job.gain_db if job.gain_db is not None else round(job.target_lufs - max(v[0] for v in levels.values()), 2)
    return gain, levels


def make(job: Job, say, *, only=None, still: float | None = None) -> dict:
    data = notes_mod.load_notes(job)
    fonts = Fonts(job)
    layout = Layout(job, data)
    renders = [(c.name, job.path("renders", f"{c.name}.wav")) for c in job.clips]
    gain, levels = set_gain(job, renders)
    os.makedirs(job.output, exist_ok=True)
    if layout.min_row < 10:
        say(f"Note: the parts span so many pitches that rows are {layout.min_row:.0f} px high; fewer parts per video reads better")
    clips = []
    for clip, (_, path) in zip(data, renders):
        name = clip["clip"]
        seconds = audio.LEAD + notes_mod.render_seconds(job, clip["bars"], clip["bpm"])
        if only and name not in only:
            continue
        with tempfile.TemporaryDirectory() as folder:
            leveled = os.path.join(folder, "audio.wav")
            audio.level(path, leveled, gain, seconds, job.sample_rate)
            wave = audio.decode(leveled, job.sample_rate)
            strip = Strip(job, layout, clip, wave, job.sample_rate, fonts)
            if still is not None:
                out = os.path.join(job.output, f"{name}.png")
                strip.frame(still).save(out)
                say(out)
                continue
            out = os.path.join(job.output, f"{name}.mp4")
            _encode(strip, leveled, out)
        lufs, peak = levels[name]
        after, after_peak = audio.loudness(out)
        entry = {"name": name, "title": clip["title"], "file": out, "seconds": round(seconds, 3), "lufsBefore": lufs,
                 "lufs": after, "truePeak": after_peak, "limitedDb": round(max(0.0, (peak or -99) + gain - audio.CEILING_DB), 1),
                 "size": os.path.getsize(out)}
        clips.append(entry)
        say(f"{out}: {after} LUFS, true peak {after_peak} dBFS, up to {entry['limitedDb']} dB limited, {entry['size'] / 1e6:.1f} MB")
    report = {"gainDb": gain, "targetLufs": job.target_lufs, "rows": {b.part.name: [r.label for r in b.rows] for b in layout.blocks}, "clips": clips}
    if still is None:
        with open(os.path.join(job.output, "clips.json"), "w", encoding="utf-8") as handle:
            json.dump(report, handle, indent=2)
        say(f"Same gain for every clip: {gain:+.2f} dB")
        heavy = [c["name"] for c in clips if c["limitedDb"] > 6]
        if heavy:
            say(f"Heads-up: the limiter takes more than 6 dB off the peaks of {', '.join(heavy)}; set a lower targetLufs or gainDb")
    return report
