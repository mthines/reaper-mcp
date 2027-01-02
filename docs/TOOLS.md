# MCP Tools

The main tools reaper-mcp gives Claude, by area. For the complete list, see the MCP Tools section of [CLAUDE.md](../CLAUDE.md). Back to the [README](../README.md) · [Reference](REFERENCE.md).

Every tool that takes a `trackIndex` (except media item, MIDI, item/take, track-template and `analyze_track_aesthetics` tools) accepts `-1` for the **master track**.

### Project & Tracks

| Tool | Description |
|------|-------------|
| `get_project_info` | Project name, tempo, time sig, sample rate, transport state |
| `list_tracks` | All tracks with volume, pan, mute/solo, arm, phase, FX count, routing |
| `get_track_properties` | Detailed track info (volume, pan, mute/solo, arm, phase, input) + full FX chain list |
| `set_track_property` | Set volume (dB), pan, mute, solo, recordArm, phase, input |

### FX Management

| Tool | Description |
|------|-------------|
| `add_fx` | Add FX by name (partial match: "ReaEQ", "Pro-Q 3") |
| `remove_fx` | Remove FX from chain by index |
| `get_fx_parameters` | List FX params with values and ranges (200 at a time), filtered by name or to the changed ones; `includeOptions` adds the choices of stepped ones |
| `set_fx_parameter` | Set FX parameter by index or name, to a value (normalized 0.0-1.0) or a named choice ("On", "Low Shelf") |
| `set_fx_enabled` | Enable or disable (bypass) an FX plugin |
| `set_fx_offline` | Set FX online/offline (offline = no CPU, preserves settings) |
| `list_available_fx` | Discover all installed plugins (VST, VST3, JS, CLAP, AU), filtered by format or by the FX browser's category (EQ, Dynamics, Reverb…) |
| `search_fx` | Fuzzy search installed plugins by name |
| `get_fx_preset_list` | List available presets for an FX |
| `set_fx_preset` | Load a preset by name |

### Transport

| Tool | Description |
|------|-------------|
| `play` | Start playback |
| `stop` | Stop playback/recording |
| `record` | Start recording |
| `get_transport_state` | Play/record/pause, cursor positions, tempo, time sig |
| `set_cursor_position` | Move edit cursor to position (seconds) |
| `open_phone_remote` | Open the phone remote (preview, flag `phone-remote`) and return its link and pairing code |

### Selection & Navigation

| Tool | Description |
|------|-------------|
| `get_selected_tracks` | Currently selected tracks with indices and names (master as -1) |
| `get_time_selection` | Time/loop selection start, end, length |
| `set_time_selection` | Set the time selection range |
| `set_selected_tracks` / `set_selected_items` | Select tracks (index, name, GUID, master) or items, replacing or adding to the selection |
| `get_selected_items` | The items selected now: track and item index, track name, position, length, mute (paged) |

### Markers & Regions

| Tool | Description |
|------|-------------|
| `list_markers` | All project markers (index, name, position, color) |
| `list_regions` | All regions (index, name, start/end, color) |
| `add_marker` | Add marker at position with optional name/color |
| `add_region` | Add region with start/end, optional name/color |
| `delete_marker` | Delete a marker by index |
| `delete_region` | Delete a region by index |
| `edit_marker` | Rename, move or recolor a marker |
| `edit_region` | Rename, move/resize or recolor a region |

### Tempo Map

| Tool | Description |
|------|-------------|
| `get_tempo_map` | All tempo/time sig changes (position, BPM, time sig, linear) |
| `add_tempo_marker` / `edit_tempo_marker` / `delete_tempo_marker` | Edit the tempo map |
| `set_project_tempo` | Set the project BPM |

### Project Operations

| Tool | Description |
|------|-------------|
| `undo_project` / `redo_project` | Undo / redo, reporting the undo label |
| `save_project` | Save in place, or write a copy to a `.rpp` path — never opens a dialog |
| `get_render_settings` / `set_render_settings` | Output dir, pattern, format, bit depth / MP3 bitrate, dither, source (master, stems, selected items, region matrix), bounds, normalize to LUFS / limit, metadata (title, artist, ISRC, BWF), sample rate, channels |
| `render_project` | Render with the current settings, optionally for given tracks; returns each file's length, LUFS-I and true peak (refuses to overwrite unless asked) |
| `render_versions` | Several versions in one call (full, instrumental, TV mix): mute a set of tracks per version, render, restore |
| `get_project_settings` / `set_project_settings` | Sample rate, title, author, notes, repeat, metronome |

### Envelopes / Automation

| Tool | Description |
|------|-------------|
| `create_track_envelope` | Create or show an envelope: Volume, Pan, Mute, Width, Trim Volume, an FX parameter, or a send's Volume/Pan/Mute (`sendIndex`) |
| `get_track_envelopes` | List envelopes on a track (name, point and automation item counts, active/visible/armed; which send a send envelope belongs to) |
| `get_envelope_points` | Get automation points with pagination (`db` on volume envelopes) |
| `insert_envelope_point` / `insert_envelope_points` | Insert one or many points (time, `value` or `db`, shape, tension) |
| `edit_envelope_points` | Move points or change their level, shape or tension by index |
| `delete_envelope_point` | Delete an automation point by index |
| `remove_envelope_points` / `clear_envelope` | Delete the points in a time range, or all of them |
| `set_envelope_properties` | Active, visible, armed |
| `list_automation_items` | Automation items on an envelope: pool, name, position, length, loop |
| `insert_automation_item` | A new pool from points, or another instance of an existing pool (on any track) |
| `set_automation_item` / `delete_automation_item` | Move, resize, rename or delete an automation item |

Every point tool takes `automationItemIndex` to edit the points inside an automation item.
Instances of one pool share their points, so changing one chorus changes every chorus.
Give `db` on volume envelopes: REAPER stores 0 dB as 716.2 on its own Volume envelope.

### Metering & Analysis

| Tool | Description |
|------|-------------|
| `read_track_meters` | Peak/RMS L/R in dB |
| `read_track_spectrum` | FFT frequency bins (auto-inserts analyzer) |
| `read_track_lufs` | Integrated/short-term/momentary LUFS + true peak |
| `read_track_correlation` | Stereo correlation, width, mid/side levels |
| `read_track_crest` | Crest factor (peak-to-RMS ratio) |

### Transients & Lighting (Python sidecar)

| Tool | Description |
|------|-------------|
| `detect_transients` | The hits in a track (its own audio before track FX and fader, rendered when that can't be read) or an audio file: time, strength, band (kick/snare/hats), tempo guess, hits per section |
| `create_transient_automation` | Turn the hits into flash pulses on an envelope, e.g. a lighting plugin's brightness that follows the kick and snare |

A file is read as-is; for a song warped onto the click with stretch markers, analyze its track.
Workflow: [knowledge/workflows/transient-lighting.md](../knowledge/workflows/transient-lighting.md).

### Mix Checks (Python sidecar)

| Tool | Description |
|------|-------------|
| `analyze_loudness_curve` | Loudness over time of a track, the master or a file: the short-term curve, loudest and quietest moments, and where it goes over a target such as −14 LUFS |
| `analyze_stereo_bands` | Stereo correlation per frequency band: a wide or out-of-phase low end, a band that cancels in mono |
| `measure_masking` | Where 2–8 tracks fight for the same frequencies, and which one to cut where |
| `separate_stems` | Split a track or a file into drums, bass, other and vocals (or 6 stems) with Demucs, optionally as new tracks under a folder. Needs `reaper-mcp setup-sidecar --with-separation` |
| `measure_reference_audio` | Numbers about your own recording of a song (drum hits, bass register; with your stems also note length and kick/guitar lock), for `/add-influence`; every audio file made from it is deleted, yours are only read |

### MIDI Editing (14 tools)

| Tool | Description |
|------|-------------|
| `create_midi_item` | Create empty MIDI item on a track |
| `list_midi_items` | List MIDI items with position, length, note/CC counts |
| `get_midi_notes` | Get notes with pagination (offset/limit) |
| `analyze_midi` | Per-pitch velocity stats, histogram, machine gun detection |
| `insert_midi_note` / `insert_midi_notes` | Insert single or batch notes |
| `edit_midi_note` / `edit_midi_notes` | Edit single or batch notes |
| `delete_midi_note` | Delete a note by index |
| `get_midi_cc` / `insert_midi_cc` / `delete_midi_cc` | CC event management |
| `get_midi_item_properties` / `set_midi_item_properties` | MIDI item props |

### Composition (6 tools)

| Tool | Description |
|------|-------------|
| `quantize_midi` | Snap notes to the grid with strength, swing and a window; keep or quantize lengths |
| `transform_midi` | Transpose, velocity (set/scale/add/clamp), humanize (seeded), lengths (set/scale/legato) |
| `import_midi_file` | Import a .mid file as MIDI items, one call, no dialog |
| `drum_grid_to_midi` | A drum grid (meter, subdivision incl. triplets, lanes by drum name) → a .mid on the kit's note map; format in `knowledge/reference/drum-grid.md` |
| `note_grid_to_midi` | A bass note grid (chord degrees per step, articulations) over a chord progression → a .mid, with keyswitches; format in `knowledge/reference/note-grid.md` |
| `list_voice_sketches` | Navigator takes for this instance's active project, oldest first. Returns local WAV paths, positions in project seconds, durations and IDs. Use `offset` and `limit` to page, or `limit: 0` for a count. |
| `transcribe_voice_sketch` | Humming/beatboxing → quantized melody, tentative percussion, tempo/key, and a generated band arrangement. Optional MIDI, sampled mix, and separate instrument stems |
| `detect_key` | The key of a MIDI track, a track's audio (read before track FX, rendered when that can't be read), one media item or an audio file, with confidence and the chroma |
| `detect_chords` | The chords per bar or beat of a MIDI track, a track's audio (read before track FX, rendered when that can't be read), one media item or an audio file: progression, roman numerals, bass notes for a bass line. Audio uses the chord model when installed (`reaper-mcp setup-sidecar --with-chords`: sevenths and inversions from a full mix), else chroma templates |

#### Voice recording to an arrangement

In [Navigator](guides/phone-remote.md), open **Voice sketches** at the spot you want, record on the device you're using, listen back and save. Each save keeps a separate take, even at the same position. Any paired device can play the takes. The WAVs stay in `Voice Sketches` in that REAPER instance's resource folder until you remove them. Save the project first: sketches follow its file path. Unsaved tabs have a temporary identity and changing the path starts a new list.

Direct recording needs microphone permission and HTTPS on a phone. A private HTTPS reverse proxy such as Tailscale Serve can forward to the phone remote's port (usually `127.0.0.1:8098`); preserve the original Host header and open `/phone` on the HTTPS address. Pair again there. A Tailscale IP with plain HTTP doesn't enable the browser microphone. On the computer, `http://localhost:8098/phone` also works. On plain LAN links some phones can open their recorder instead; HTTP doesn't encrypt the upload.

For a single part, call `list_voice_sketches` on the correct instance. Use the chosen `path` with `transcribe_voice_sketch`, `arrange: false`, the project BPM and `mode: "drums"` or `"melody"`. Check the detected notes before importing the MIDI at the take's `position`. Saving alone never edits the arrangement.

Build the server, then restart your MCP connection to discover `transcribe_voice_sketch` in the MIDI category.
Install the core sidecar if it isn't installed:

```bash
reaper-mcp setup-sidecar --without-aesthetics
```

Ask your agent to compose from an absolute local audio path, or call the tool with:

```json
{
  "path": "/absolute/path/voice.mp3",
  "startTime": 0.8,
  "bars": 16,
  "outputPath": "/absolute/path/idea.mid",
  "limit": 0
}
```

The default output is a proposed 4/4 arrangement with drums, fingered electric bass, electric piano chords, and vibraphone melody.
Detected kick positions drive the groove and bass; generated backbeats, hats, ghost notes, and fills complete the drums.
Chord choices favor the detected melody's notes within the estimated key.
The intro, verse, chorus, and outro are proposals, not detected song sections.
Set `arrange: false` to export only the detected melody and tentative percussion.
No files are written without `outputPath`, and no REAPER project changes happen in this tool.
Existing MIDI files and stem folders are never overwritten.

| Control | Meaning |
|---------|---------|
| `bpm` | Authoritative fixed tempo, 40–240. Use this to resolve half/double-time ambiguity |
| `grid` | Detected-note grid in quarter notes: 0.25 sixteenths by default, 0.5 eighths, 1/3 triplets. Generated backing uses a straight eighth-note groove |
| `startTime` / `endTime` | Select music and exclude speech, up to 120 seconds |
| `mode` | `auto` detects both layers; `melody` or `drums` limits extraction. Arrangement still generates accompaniment |
| `pitchMin` / `pitchMax` | Vocal MIDI range, default 36–84. Lower `pitchMin` for bass-like humming |
| `minNoteMs` | Stable note minimum, default 80 ms. Lower to 40 for short syllables, at the cost of more false notes |
| `key` | Accompaniment override, e.g. `A minor`, `Eb major`. Never retunes detected notes |
| `bars` | Generated length, 4–64 bars, default 16 |
| `offset` / `limit` | Page each part's notes; `limit: 0` gives summaries. MIDI always contains the full score |

The detector rounds ordinary tempo drift to one BPM.
A change needs two consecutive four-second windows and at least 20% difference by default.
Timing is heuristic; short clips, syncopation, gradual accelerations, and exact half/double changes remain ambiguous.
The first onset is assumed to be beat zero, not a detected downbeat.
Review octaves, short notes, drum labels, and key confidence before arranging further.
When there is no melodic key, generated accompaniment uses C minor and reports that fallback.
This is an editable draft, not a faithful reconstruction of a mixed vocal performance.

For **sampled audio playback**, install the FluidSynth shared library separately:
`brew install fluid-synth` on macOS, or `sudo apt install libfluidsynth3` on Debian/Ubuntu.
Supply your own General MIDI `.sf2`, such as [GeneralUser GS](https://schristiancollins.com/generaluser.php), and add its absolute `soundfontPath` to the call above.
No SoundFont or native library is bundled or downloaded automatically.
On Windows, the renderer needs a FluidSynth DLL discoverable by Python; automatic native-library setup isn't provided.

This creates `idea-stems/mix.wav`, `drums.wav`, `bass.wav`, `harmony.wav`, and `melody.wav` beside the MIDI file.
The 22.05 kHz stereo, 32-bit float stems share one attenuation factor and sum back to the mix.
Previews are limited to 240 seconds, including a two-second release tail.
If playback dependencies are missing, the response reports `preview.error` and keeps the exported MIDI.
These are **resynthesized instrument stems**, not separated original voice audio.
The existing Demucs `separate_stems` tool targets recorded bands; its accuracy on simultaneous humming and beatboxing is unverified.

Import the WAV stems directly for immediate REAPER playback, or import the MIDI and assign your preferred instruments.
REAPER's native MIDI import can import the tempo map and GM programs.
The MCP `import_midi_file(newTracks: true)` imports notes/CC only: it reports but doesn't apply tempo and skips program changes.
With that importer, set project tempo/tempo markers separately before importing, and add instrument FX afterward.

### Media Item Editing (11 tools)

| Tool | Description |
|------|-------------|
| `list_media_items` | List items on a track (position, length, name, item volume, take volume, total gain, type) |
| `get_media_item_properties` | Detailed properties (fades, play rate, pitch, source, item and take gain, take pan and polarity, total gain) |
| `set_media_item_properties` / `set_media_items_properties` | Set single or batch (incl. take gain, take pan, polarity, pitch, lock, loop) |
| `split_media_item` | Split at position, returns left/right info |
| `delete_media_item` / `move_media_item` / `trim_media_item` | Edit operations |
| `add_stretch_marker` / `get_stretch_markers` / `delete_stretch_marker` | Time-stretching |

### Arrangement (5 tools)

Each is one bridge call and one undo point; a refused request changes nothing. Time edits move everything in the project (items, markers, regions, tempo, envelope points, automation items) without depending on REAPER's ripple settings.

| Tool | Description |
|------|-------------|
| `copy_media_items` | Copy or repeat items, keeping their spacing (`times`, `position`, `trackIndex`, `pooled`) |
| `insert_time` | Open time at a position; spanning items split, spanning regions grow |
| `remove_time` | Cut a range and close the gap; the tempo after the cut is kept |
| `copy_section` | Copy a region (or start/end) to a position, items trimmed to it plus automation (points and pooled automation items); `insert` opens time first |
| `process_items` | `normalize` (peak, true peak, LUFS, RMS target via item gain), `reverse`, `glue` |

### Snapshots (A/B Testing)

Snapshots capture your full mixer state: track volumes, pans, mute/solo, FX chains (all parameter values, enabled/offline states, presets), and send levels. Use them to A/B compare mix decisions or revert to a known-good state.

Pass `trackIndices` to `snapshot_save` to capture only some tracks; restoring that snapshot touches only those tracks. Pass `fullChunk` (on by default for a scoped snapshot) to store each track's exact state chunk. A chunk restore reproduces a plugin's complete internal state, including plugins whose sound lives in their own internal snapshots (such as Helix Native) that parameter values can't capture. Pass `stretchMarkers` to also keep the stretch markers of every audio item on the captured tracks (an alignment or a stretch edit). They are stored on their own and put back on restore, by item GUID, else by track, position and length, so they come back even where REAPER refuses to apply a track chunk (seen on tracks whose items carry Melodyne take FX). A `fullChunk` snapshot also holds each track's items (the whole chunk comes back on restore, edits made since included); without `fullChunk` a snapshot holds no items, only the stretch markers when asked for. Snapshots don't include the master track yet.

| Tool | Description |
|------|-------------|
| `snapshot_save` | Save current mixer state (volumes, pans, FX params, sends, mutes); `trackIndices` scopes it, `fullChunk` stores exact track chunks, `stretchMarkers` keeps the items' stretch markers |
| `snapshot_restore` | Restore a saved snapshot (chunk snapshots restore their tracks exactly; parameter snapshots only restore params if plugin names match; saved stretch markers are put back) |
| `snapshot_list` | List all saved snapshots with metadata |
| `snapshot_delete` | Delete a saved snapshot by name |

You can also list, restore and save snapshots on the bridge status page's **Snapshots** tab (click a snapshot or press 1–9 to switch while playing).

For quick A/B testing, bind these action scripts to keyboard shortcuts in REAPER:

| Script | Purpose | Suggested Key |
|--------|---------|---------------|
| `mcp_snapshot_quick_save.lua` | Save snapshot instantly (auto-named) | `Ctrl+Shift+S` |
| `mcp_snapshot_next.lua` | Restore next snapshot (wraps around) | `Ctrl+Right` |
| `mcp_snapshot_prev.lua` | Restore previous snapshot (wraps around) | `Ctrl+Left` |

### Track Structure

| Tool | Description |
|------|-------------|
| `add_track` | Insert a track (optional name, position) |
| `delete_track` | Delete a track (never the master) |
| `move_track` | Move a track to a new position; keeps the user's selection |
| `set_track_folder` | Folder parent / last-in-folder / normal; collapse state |
| `set_track_info` | Name, color (`#RRGGBB`/`none`), channel count, master/parent send |
| `set_track_group` | Group (1-64) membership roles, incl. VCA lead/follow |

### Routing

| Tool | Description |
|------|-------------|
| `get_track_routing` | Sends, receives (index, mode, channels), hardware outputs, master send, parent/folder info |
| `add_send` | Track → track send: level, pan, mute, mode, channels (sidechain into 3/4 widens the destination) |
| `set_send` | Edit a send, receive or hardware output by index |
| `remove_send` | Remove a send, receive or hardware output by index |
| `add_hardware_output` | Route a track to an audio interface output (stereo or mono) |

### Recording & Comping

| Tool | Description |
|------|-------------|
| `get_record_setup` | Global record mode (normal / time-selection or item auto-punch) with punch range and record path; armed tracks (or `all`, max 64) with input label, monitoring, record mode; the audio and MIDI inputs |
| `set_track_record` | Arm, record input (`audio` channel/stereo, `midi` device/channel, `none`), monitoring (off/on/auto), record mode, monitor-items for up to 64 tracks; all checked first, one undo point |
| `set_record_mode` | Global record mode, punch range (time-selection mode) and record path |
| `get_track_lanes` | Fixed lanes: on/off, each lane's name, playing state (exclusive/layered/off) and items (100 per lane) |
| `set_track_lanes` | Fixed lanes on/off, lane count, names, which lane plays alone or which lanes play layered |
| `comp_lanes` | Comp from lanes: `{start, end, lane}` ranges (max 200, no overlaps) copied onto a new exclusive comp lane with crossfades; a range a lane has no audio for is refused with the gap |

### Mixing Depth

| Tool | Description |
|------|-------------|
| `set_automation_mode` | Set tracks' automation mode (trim, read, touch, write, latch, latch_preview) and/or the global override |
| `get_fx_param_modulation` | Read an FX parameter's modulation (LFO, audio follower, parameter link), or every modulated parameter |
| `set_fx_param_modulation` | Modulate an FX parameter with an LFO, an audio control signal (e.g. a sidechain on 3/4) and/or a link |
| `get_fx_pins` | An FX's pin-to-channel mappings and the track's channel count |
| `set_fx_pins` | Connect FX pins to track channels; widens the track when needed |
| `list_monitoring_fx` | The monitoring FX chain (heard in the monitors, never rendered) |
| `add_monitoring_fx` | Add a monitoring FX (room correction, a reference meter, a mono check) |
| `set_monitoring_fx` | Bypass, offline or set parameters of a monitoring FX |
| `remove_monitoring_fx` | Remove a monitoring FX |
| `freeze_tracks` | Freeze tracks (stereo, mono or multichannel) to free CPU |
| `unfreeze_tracks` | Restore one freeze layer |
| `apply_fx_to_items` | Render in place: apply track and take FX to items as a new active take |
| `add_stretch_markers` | Add many stretch markers to an audio item in one call |
| `edit_stretch_markers` | Edit existing stretch markers by index: position, source position, slope, all checked first |
| `align_audio_to_guide` | Vocal alignment: move the hits of one or more doubles onto a guide's with stretch markers (dry run, strength, protected consonants; Python sidecar) |
| `quantize_audio` | Quantize an audio item to the grid with stretch markers placed on detected hits (Python sidecar) |

### Plan Executor

| Tool | Description |
|------|-------------|
| `run_plan` | Execute an ordered list of ops in **one** bridge call and **one** undo block, all-or-nothing, with `$refs`, `dryRun`, `idempotencyKey`, and an optional `snapshotBefore` |

### Actions Proxy

| Tool | Description |
|------|-------------|
| `search_actions` | Search REAPER's ~6k actions (native, SWS, scripts, `Custom:` macros) inside REAPER; returns id, stable `namedId`, name, toggle state, shortcuts |
| `get_action` | One action's details; a `Custom:` macro's steps by name, or a script's path (from `reaper-kb.ini`) |
| `run_action` | Run an action by id, named id or exact name in an undo block; returns the toggle state after. Dialog actions need `allowDialog`; quit/close/open project are always refused |

### Items & Takes

| Tool | Description |
|------|-------------|
| `insert_audio_file` | Insert an audio file onto a track as a new item at a position (default: edit cursor); the item is the file's length |
| `list_takes` | An item's takes: name, active, MIDI/audio, source file, take FX count |
| `set_active_take` | Make one take the active (playing) take |
| `get_take_fx` | List a take's FX (default: active take); with `fxIndex`, that FX's parameters |
| `add_take_fx` | Add an FX to a take's FX chain by name |
| `remove_take_fx` | Remove one FX from a take's FX chain |
| `set_take_fx_parameter` | Set one take FX parameter and return the value REAPER reads back |
| `get_item_appearance` | Item color (`"#RRGGBB"` or `"none"`) and fade lengths, shapes (0-6) and curves |
| `set_item_color` | Set an item's color, or `"none"` for the track default |
| `set_item_fades` | Set fade-in/out lengths, shapes and curves (only the fields given change) |

### FX Housekeeping

| Tool | Description |
|------|-------------|
| `move_fx` | Move one FX within its chain or to another track |
| `copy_fx` | Copy one FX (with settings) within its chain or onto another track |
| `rename_fx` | Rename an FX instance (REAPER 6.37+); `""` restores the plugin name |
| `save_fx_chain` | Save a track's FX chain as `<resource>/FXChains/<name>.RfxChain` |
| `load_fx_chain` | Load an `.RfxChain` onto a track (`append` or `replace`), fresh FXIDs |
| `list_fx_chains` | List saved `.RfxChain` names (FXChains folder and subfolders) |
| `save_track_template` | Save a track as `<resource>/TrackTemplates/<name>.RTrackTemplate` (items only with `includeItems`) |
| `insert_track_template` | Insert the track(s) of a template at a position, fresh GUIDs |
| `list_track_templates` | List saved `.RTrackTemplate` names |
