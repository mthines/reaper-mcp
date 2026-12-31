# The job file

One JSON file describes one set. Everything built goes next to it (`project/`, `source/`, `midi/`,
`notes/`, `renders/`, `out/`), and relative paths are read from its folder. Unknown keys are refused.

```json
{
  "bpm": 120,
  "subtitle": "two takes, same sounds · 120 BPM",
  "project": { "source": "/path/to/template.rpp", "tracks": ["DRUMS", "Bass"] },
  "parts": [
    {
      "name": "guitar", "tracks": ["Guitar L", "Guitar R"],
      "transpose": 12, "sounds": -12,
      "articulations": {
        "plain": "picked",
        "markersBelow": 26,
        "markers": {
          "24": { "name": "palm mute", "keyswitch": 27 },
          "25": { "name": "slide in", "keyswitch": 18, "leadIn": { "semitones": -2, "beats": 0.08 } }
        }
      }
    },
    { "name": "bass", "tracks": ["Bass"] },
    {
      "name": "drums", "type": "drums", "tracks": ["Kit"],
      "map": { "36": 24, "38": 26, "42": 43 },
      "alternate": [{ "note": 36, "with": 23, "withinBeats": 0.26 }]
    }
  ],
  "clips": [
    { "name": "take-a", "title": "Take A", "parts": { "guitar": "a-guitar.mid", "bass": "a-bass.mid", "drums": "a-drums.mid" } },
    { "name": "take-b", "title": "Take B", "parts": { "bass": { "track": "Bass take 2", "startBar": 9 }, "drums": "a-drums.mid" } }
  ],
  "setup": [{ "tool": "set_fx_preset", "args": { "track": "Bass", "fxIndex": 0, "presetName": "Clean DI" } }]
}
```

Numbers in the example are illustrations: take maps, keyswitches and offsets from the plugin's record.

## Top level

| Key | Meaning |
| --- | --- |
| `bpm` | One constant tempo. A clip can give its own `bpm` (clips compared at different tempos) |
| `beatsPerBar` | Default 4 |
| `bars` | Length; default: up to the last note |
| `tailSeconds` | Ring-out after the last bar, default 3 |
| `subtitle` | Line under every title; `{bpm}` is replaced by the clip's tempo |
| `output` | Folder for the audio (and videos), default `out` |
| `gainDb` | The one gain for all clips. Default: the loudest clip reaches `targetLufs` (-16, gentle on the limiter) before the limiter (-2 dBFS) |
| `sampleRate` | Default 44100 |
| `font`, `fontBold` | Font files, when the system fonts lack a script the titles use |
| `setup` | MCP calls run before rendering (presets, parameters, faders). `"track": name` is passed on as the track's index. They run on every `render`: after adding an FX here, restart the instance before rendering again |

## Naming tracks

Wherever the job names a track (`project.tracks`, `backing`, a part's `tracks`, a clip's `track`,
`setup`): its name, `"Folder/Track"` when the name repeats (`"Bass/DI"`), or `"#3"`, its number as
`project` lists the working copy (`"#12"` in `project.tracks` is the number in the source).
An ambiguous name is refused and the choices are listed.

## `project`

`source` is a `.rpp` project or track-layout template: it is only read. `tracks` names what to keep
(with folder contents, parent folders and every track that receives from them). `backing` names
tracks whose own items play in every clip (the items of all other tracks are removed).
`keepOffline` lists plugin name parts that must stay offline (unused alternative instruments).
Without `source` the project is blank, and each part needs `fx`.

## `parts`

One row group in the strip, top to bottom. `tracks` are the instrument tracks that receive the
notes (two for a doubled guitar); `fx` creates a missing track with those plugins.

**Pitched** (default). The strip labels the pitch you hear, `note + transpose + sounds`:

- `transpose`: added to each source note before the instrument gets it.
- `sounds`: semitones the instrument sounds from the note it gets (-12: an octave lower).
- Source already written for the instrument (an existing track): `transpose` 0, `sounds` -12.
  Source written as heard (generated parts): `transpose` 12, `sounds` -12.
- `articulations.markers`: source notes that are not music but mark the next note (or every note
  under a long one). `keyswitch` is held through the marked notes. `slide: true` (default for a
  name with "slide") draws a slide line, others get their own colour. `leadIn` adds a short note
  before a marked note that follows a rest.
- `markersBelow`: notes under this are markers only; one that no marker names is an error.

**Drums** (`type: "drums"`). Source notes are read as General MIDI for the row names.

- `map`: source note to the kit's note. Without it notes go unchanged. A source note the map
  lacks is an error until it is mapped or listed in `drop`.
- `alternate`: a fast repeat of `note` goes to `with` (the other foot), every second one.
- `rows`: your own rows when the source is not General MIDI:
  `[{"label": "Kick", "notes": [24, 23]}, {"label": "Hat", "notes": [46], "shapes": {"46": "open"}}]`
  (shapes: `bar`, `diamond`, `open`, `pedal`).

## `clips`

`name` (letters, digits, `-`, `_`) names the files; `title` is drawn in the video. Each part's source is a
`.mid` path or `{"track": "name", "startBar": n}` (read by `extract` from the open copy; bar `n`
of the project becomes bar 1). A clip may leave a part out. All clips have as many bars as the
longest, and the same pixels per second, so at different tempos they differ in duration and beat spacing.
`subtitle`, `font` and `fontBold`, and the layout, only matter to videos.
