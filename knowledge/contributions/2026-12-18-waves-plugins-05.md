<!-- reaper-mcp plugin contribution. Each record below becomes a built-in LoreKit record once the maintainer publishes it. -->

<!-- lorekit-record
key: plugins::waves/mondomod
tags: ["plugin-knowledge","plugin::waves/mondomod","category::modulation","vendor::Waves","fx::VST3: MondoMod Mono (Waves)","fx::MondoMod Mono","fx::MondoMod","fx::VST3: MondoMod Stereo (Waves)","fx::MondoMod Stereo","fx::VST3: MondoMod Mono/Stereo (Waves)","fx::MondoMod Mono/Stereo"]
-->
# MondoMod

**Category:** modulation · **Vendor:** Waves

## What it does

Combined amplitude modulation, frequency modulation, and stereo rotation driven by a common

## Usage

- Disable two sections to learn the remaining effect, then combine modest depths; use host sync for rhythmic movement.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** AM Depth, FM Depth, Rotation Range, Rate, Sync, Waveform, Mix

## Controls read in REAPER

150 automatable parameters; 17 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Rate Hz: 0.01 Hz to 60.0 Hz (default 0.20 Hz)
- Rate BPM: 0.50 BPM to 3600.0 BPM (default 12.0 BPM)
- Waveform: Square to Sine (default Sine)
- FM Depth: 0 % to 100 % (default 50 %)
- AM Depth: 0 % to 100 % (default 50 %)
- Pan Center: -180 deg to 180 deg (default 0 deg)
- Pan On/Off: Off to On (default On)
- Pan Range: 1 deg to 360 deg (default 90 deg)
- AM On/Off: Off to On (default On)
- FM On/Off: Off to On (default On)
- AM Phase: 0 to 270 (default 270)
- FM Phase: 0 to 270 (default 180)
- Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Mix: 0 % to 100 % (default 100 %)
- x Factor: x0.25 to x100 (default x1.00)
- Sync On/Off: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −2.1 dB on the quiet noise and −0.9 dB on the loud noise; so it turns loud input up by 1.1 dB more than quiet input (expansion or gating); tone, relative to its overall level: −3.7 dB above 8 kHz, −1.8 dB below 80 Hz, −1.8 dB 2.5–8 kHz, −1.4 dB 250–800 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +2.5 dB (peaks sharper or body reduced); output no longer lines up with the input (pitch, time or heavy processing); stereo side level +5.3 dB against the middle (wider); left/right balance moved −5.5 dB.

**One control at a time, lowest → highest, the rest at their defaults:**

- Rate Hz, 0.01 Hz → 60.0 Hz: level −6.4 → −2.9 dB; distortion 0.000 → 256 %; 2.5–8 kHz −0.1 → −1.8 dB; 250–800 Hz +0.3 → −1.2 dB; hits' peak-to-average +1.6 → +3.3 dB; stereo side +0.2 → +4.6 dB
- Rate BPM, 0.50 BPM → 3600.0 BPM: level −6.0 → −2.9 dB; distortion 0.000 → 256 %; above 8 kHz 0.0 → −3.1 dB; 2.5–8 kHz 0.0 → −1.8 dB; hits' peak-to-average 0.0 → +4.1 dB; stereo side 0.0 → +4.6 dB
- FM Depth, 0 % → 100 %: above 8 kHz −1.7 → −3.7 dB
- AM Depth, 0 % → 100 %: level −0.4 → −3.7 dB; loud-against-quiet gain −0.0 → +2.2 dB; hits' peak-to-average +2.4 → +6.2 dB
- Pan Range, 1 deg → 360 deg: hits' peak-to-average −0.1 → +2.1 dB; stereo side +0.1 → +6.1 dB
- Gain, -12.0 dB → 12.0 dB: level −14.1 → +9.9 dB
- Mix, 0 % → 100 %: level 0.0 → −2.1 dB; loud-against-quiet gain 0.0 → +1.1 dB; above 8 kHz 0.0 → −3.7 dB; below 80 Hz 0.0 → −1.8 dB; hits' peak-to-average 0.0 → +2.5 dB; stereo side 0.0 → +5.3 dB; left/right balance −0.1 → −5.6 dB
- Waveform, Square → Sine: stereo side +7.7 → +5.3 dB; left/right balance −7.4 → −5.6 dB
- Pan On/Off, Off → On: below 80 Hz +0.4 → −1.8 dB; 2.5–8 kHz +0.1 → −1.8 dB; hits' peak-to-average −0.1 → +2.5 dB; stereo side +0.1 → +5.3 dB; left/right balance −0.1 → −5.6 dB
- AM On/Off, Off → On: level −0.4 → −2.1 dB; loud-against-quiet gain −0.0 → +1.1 dB
- FM On/Off, Off → On: above 8 kHz −1.7 → −3.7 dB
- AM Phase, 0 → 270: level −1.0 → −2.1 dB; loud-against-quiet gain −3.7 → +1.1 dB
- x Factor, x0.25 → x100: level −5.8 → −2.6 dB; loud-against-quiet gain +1.1 → −0.0 dB; distortion 0.000 → 0.063 %; stereo side +2.9 → +4.7 dB; left/right balance −4.4 → +0.1 dB
- Sync On/Off, Off → On: loud-against-quiet gain +1.1 → −0.1 dB; below 80 Hz −1.8 → −0.3 dB; left/right balance −5.6 → −0.3 dB
- No measurable change on this signal: Pan Center, FM Phase

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MondoMod Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/morphoder
tags: ["plugin-knowledge","plugin::waves/morphoder","category::other","vendor::Waves","fx::VST3: Morphoder Mono (Waves)","fx::Morphoder Mono","fx::Morphoder","fx::VST3: Morphoder Stereo (Waves)","fx::Morphoder Stereo","fx::VST3: Morphoder Mono/Stereo (Waves)","fx::Morphoder Mono/Stereo"]
-->
# Morphoder

**Category:** other · **Vendor:** Waves

## What it does

Vocoder combining a modulator and carrier, with an internal eight-voice polyphonic synth and external-source options.

## Usage

- Route the vocal as modulator and audition a clear carrier first; balance intelligibility with the synthesized texture.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Carrier, Modulator, Output Mixer, Keyboard, MIDI

## Controls read in REAPER

187 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Mute Morph: Off to On (default Off)
- Solo Morph: Off to On (default Off)
- Mix Morph: -Inf dB to 6.0 dB (default 0.0 dB)
- Mute Modulator: Off to On (default Off)
- Solo Modulator: Off to On (default Off)
- Modulator Mix: -Inf dB to 0.0 dB (default -Inf dB)
- Mute Noise: Off to On (default Off)
- Solo Noise: Off to On (default Off)
- Noise Mix: -Inf dB to 0.0 dB (default -14.0 dB)
- Noise Filter: LPF to Bypass (default Bypass)
- Noise Freq: 50 Hz to 10000 Hz (default 200 Hz)
- Synth: Organic to Electric (default Organic)
- Tune: 220 Hz to 880 Hz (default 440 Hz)
- Formant: 0.50 to 2.00 (default 1.00)
- Smoothing: 50 mSec to 800 mSec (default 60 mSec)
- Release: 50 mSec to Inf mSec (default 100 mSec)
- Spread: 0.0 to 1.0 (default 0.0)
- Pressure: 0.0 dB to 50.0 dB (default 20.0 dB)
- Mute Carrier: Off to On (default Off)
- Solo Carrier: Off to On (default Off)
- Mix Carrier: -Inf dB to 0.0 dB (default -Inf dB)
- Voice 1 Pitch: Off to C6 (default Off)
- Voice 2 Pitch: Off to C6 (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −17.4 dB on the quiet noise and −26.7 dB on the loud noise; so it turns loud input down by 9.3 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −6.8 dB below 80 Hz, −2.1 dB 250–800 Hz, −2.1 dB 0.8–2.5 kHz, −1.9 dB 2.5–8 kHz; 0.11 % harmonic distortion on the 1 kHz sine; output no longer lines up with the input (pitch, time or heavy processing); stereo side level +7.1 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Modulator Mix, -Inf dB → 0.0 dB: level −17.4 → +0.0 dB; loud-against-quiet gain −9.3 → 0.0 dB; distortion 0.066 → 0.005 %; below 80 Hz −4.7 → +0.2 dB; 0.8–2.5 kHz −2.0 → +0.8 dB; stereo side +6.6 → −13.1 dB
- Noise Mix, -Inf dB → 0.0 dB: silent at its lowest setting
- Release, 50 mSec → Inf mSec: below 80 Hz −5.2 → −6.7 dB; tail 0 → over 1900 ms
- Pressure, 0.0 dB → 50.0 dB: level −29.8 → −14.2 dB; loud-against-quiet gain +0.7 → −12.1 dB; hits' peak-to-average +1.3 → +3.5 dB
- Mix Carrier, -Inf dB → 0.0 dB: distortion 0.066 → 0.14 %
- Voice 1 Pitch, Off → C6: level −17.5 → −14.5 dB; 250–800 Hz −1.8 → −4.6 dB; 80–250 Hz −1.6 → −4.1 dB; left/right balance −0.1 → −1.8 dB
- Voice 2 Pitch, Off → C6: level −17.4 → −14.4 dB; 250–800 Hz −1.8 → −5.0 dB; 0.8–2.5 kHz −2.1 → +0.4 dB; left/right balance −0.1 → −1.8 dB
- Voice 3 Pitch, Off → C6: level −17.4 → −14.4 dB; 80–250 Hz −1.5 → −4.4 dB; 250–800 Hz −2.0 → −4.7 dB; left/right balance +0.0 → −1.9 dB
- Voice 4 Pitch, Off → C6: level −17.4 → −14.5 dB; 250–800 Hz −1.8 → −5.1 dB; 80–250 Hz −1.7 → −4.3 dB; hits' peak-to-average +0.6 → +2.9 dB; left/right balance +0.1 → −1.7 dB
- Voice 5 Pitch, Off → C6: level −17.4 → −14.4 dB; 80–250 Hz −1.3 → −4.8 dB; 250–800 Hz −1.9 → −4.9 dB; left/right balance −0.2 → −1.8 dB
- Voice 6 Pitch, Off → C6: level −17.4 → −14.5 dB; distortion 0.066 → 0.15 %; 250–800 Hz −1.9 → −4.6 dB; 80–250 Hz −1.6 → −4.2 dB; left/right balance 0.0 → −1.8 dB
- Voice 7 Pitch, Off → C6: level −17.5 → −14.5 dB; 250–800 Hz −1.8 → −4.6 dB; 80–250 Hz −1.6 → −4.1 dB; left/right balance −0.1 → −1.8 dB
- Voice 8 Pitch, Off → C6: level −17.4 → −14.4 dB; 250–800 Hz −2.0 → −5.0 dB; 0.8–2.5 kHz −2.1 → +0.4 dB; left/right balance +0.0 → −1.8 dB
- Band1 Gain, -30.0 dB → 30.0 dB: level −19.2 → +5.4 dB; above 8 kHz +1.6 → −23.0 dB; 2.5–8 kHz −0.2 → −24.7 dB; hits' peak-to-average +1.8 → −2.8 dB; stereo side +6.3 → +7.9 dB
- No measurable change on this signal: Mix Morph, Noise Freq, Tune

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Morphoder Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/multimod-rack
tags: ["plugin-knowledge","plugin::waves/multimod-rack","category::saturator","vendor::Waves","fx::VST3: MultiMod Rack Mono (Waves)","fx::MultiMod Rack Mono","fx::MultiMod Rack","fx::VST3: MultiMod Rack Stereo (Waves)","fx::MultiMod Rack Stereo","fx::VST3: MultiMod Rack Mono/Stereo (Waves)","fx::MultiMod Rack Mono/Stereo"]
-->
# MultiMod Rack

**Category:** saturator · **Vendor:** Waves

## What it does

Rack hosting up to three Waves effects across adjustable frequency ranges, with EQ and modulators for complex distortion textures.

## Usage

- Start with one hosted effect, then set crossovers and add modulation; the rack's sound depends on its loaded processors.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Crossovers, EQ, Modulators, Plugin slots

## Controls read in REAPER

767 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Master Output: -30.0 dB to 6.0 dB (default -7.2 dB)
- Mod1 Warp: 0.01 to 100.00 (default 1.00)
- Mod1 Level: 0.00 to 1.00 (default 1.00)
- Mod1 Rate Synced: 32B to 1/64T (default 1B)
- Mod1 Rate: 0.060 Hz to 30.000 Hz (default 0.438 Hz)
- Mod1 Sync On/Off: Note to ms (default Note)
- Mod1 Trigger: Sync to Free (default Sync)
- Mod1 Phase: 0.000 to 1.000 (default 0.000)
- Mod1 Play Mode: OneShot to Pause (default Loop)
- Mod1 Type: LFO to Seq (default LFO)
- Mod1 Smooth: 1.0 to 1000.0 (default 1.0)
- Mod1 Steps: 2 to 16 (default 16)
- Mod2 Warp: 0.01 to 100.00 (default 1.00)
- Mod2 Level: 0.00 to 1.00 (default 1.00)
- Mod2 Rate Synced: 32B to 1/64T (default 1B)
- Mod2 Rate: 0.060 Hz to 30.000 Hz (default 0.438 Hz)
- Mod2 Sync On/Off: Note to ms (default Note)
- Mod2 Trigger: Sync to Free (default Sync)
- Mod2 Phase: 0.000 to 1.000 (default 0.000)
- Mod2 Play Mode: OneShot to Pause (default Loop)
- Mod2 Type: LFO to Seq (default LFO)
- Mod2 Smooth: 1.0 to 1000.0 (default 1.5)
- Mod2 Steps: 2 to 16 (default 16)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +7.7 dB on the quiet noise and −0.1 dB on the loud noise; so it turns loud input down by 7.8 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −6.9 dB 0.8–2.5 kHz, +5.0 dB 80–250 Hz, −4.9 dB 250–800 Hz, +4.5 dB below 80 Hz; 9.5 % harmonic distortion on the 1 kHz sine; output late by 211 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Master Output, -30.0 dB → 6.0 dB: level −15.1 → +20.9 dB
- Mod1 Level, 0.00 → 1.00: 250–800 Hz −9.5 → −4.9 dB; 80–250 Hz +2.5 → +5.0 dB
- Mod1 Rate Synced, 32B → 1/64T: level +6.5 → +7.8 dB; loud-against-quiet gain −6.3 → −8.4 dB; 80–250 Hz −0.2 → +2.8 dB; 250–800 Hz −10.2 → −7.4 dB; delay 233 → 211 samples
- Mod1 Play Mode, OneShot → Pause: 250–800 Hz −4.9 → −9.5 dB; 80–250 Hz +5.0 → +2.5 dB
- Mod1 Type, LFO → Seq: 250–800 Hz −4.9 → −9.5 dB; 80–250 Hz +5.0 → +2.5 dB
- No measurable change on this signal: Mod1 Rate, Mod2 Level, Mod2 Rate Synced, Mod2 Rate, Mod2 Play Mode, Mod2 Type, Mod3 Level, Mod3 Rate Synced, Mod3 Rate, Mod3 Play Mode, Mod3 Type, Mod4 Level

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MultiMod Rack Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/mv2
tags: ["plugin-knowledge","plugin::waves/mv2","category::dynamics","vendor::Waves","fx::VST3: MV2 Mono (Waves)","fx::MV2 Mono","fx::MV2","fx::VST3: MV2 Stereo (Waves)","fx::MV2 Stereo"]
-->
# MV2

**Category:** dynamics · **Vendor:** Waves

## What it does

Simple dual dynamics processor raising low-level details and compressing high-level signals.

## Usage

- Adjust the low-level control while checking noise and breaths, then use high-level compression only as needed.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Low Level, High Level, Output

## Controls read in REAPER

137 automatable parameters; 4 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Low Level: 0.0 dB to 48.0 dB (default 0.0 dB)
- High Level: -48.0 dB to 0.0 dB (default 0.0 dB)
- Output Gain: -48.0 dB to 0.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Low Level, 0.0 dB → 48.0 dB: level 0.0 → +34.7 dB; loud-against-quiet gain 0.0 → −9.8 dB; hits' peak-to-average 0.0 → −6.6 dB
- High Level, -48.0 dB → 0.0 dB: level +18.3 → 0.0 dB; loud-against-quiet gain −11.6 → 0.0 dB; hits' peak-to-average −9.2 → 0.0 dB
- Output Gain, -48.0 dB → 0.0 dB: level −48.0 → 0.0 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

## Earlier measurements

From offline renders in REAPER 7.83 on Windows (Waves 17.1 where it is a Waves plugin), mostly at 48 kHz, with synthetic tones, steps and bursts. Each figure is for the settings and signal named, not a general law.

- Active neutral (Low/High Level and Output Gain at 0 dB) matched host bypass within 0.001 dB on all tested tones.
- Steady 1 kHz equal-channel tones: Low Level +4.8 dB gave +4.585 dB at -54 dBFS and +0.276 dB at -3 dBFS; High Level -10.9 dB gave +10.856 dB at -54 dBFS and +2.033 dB at -3 dBFS (positive gain at every tested level even with Output Gain 0 dB). Both edits together gave less gain than the sum of the isolated dB gains (largest difference -3.006 dB at -54 dBFS).
- Rising level steps were followed within 0.004 dB by the first 5 ms window; after a falling step the gain recovered toward the quiet value over several seconds.
- Stereo behaviour: the stepped channel and the opposite quiet channel got the same gain (consistent with the louder channel governing), polarity inversion of one channel changed gain by at most 0.000007 dB, so an equal-weight signed stereo sum is ruled out as the sole detector input. A channel handoff left no dependence on which channel was previously louder.
- REAPER reported 64 samples of plug-in delay compensation; the active output started to diverge 58 samples (1.208 ms) earlier than the bypass render for a later event, i.e. anticipatory response on the compensated render timeline.
- The generic REAPER parameter view shows lowered controls as unsigned magnitudes; reopening saved projects gave the signed values from TrackFX_GetFormattedParamValue (e.g. Low Level 4.8 dB, High Level -10.9 dB).

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MV2 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/mv360
tags: ["plugin-knowledge","plugin::waves/mv360","category::surround","vendor::Waves","fx::VST3: MV360 5.0 (Waves) (5ch)","fx::MV360 5.0","fx::MV360","fx::VST3: MV360 5.1 (Waves) (6ch)","fx::MV360 5.1"]
-->
# MV360

**Category:** surround · **Vendor:** Waves

## What it does

Surround low-level and high-level compression with separate channel control and grouped sidechain link modes. Installed 5.0 channel configuration; confirm REAPER channel mapping. Surround low-level and high-level compression with separate channel control and grouped sidechain link modes. Installed 5.1 channel configuration; confirm REAPER channel mapping.

## Usage

- Choose linking that preserves the surround balance and inspect the LFE separately before adding upward gain.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Low Level, High Level, Master Fader, Link Mode

## Controls read in REAPER

157 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- High Level On Off: Off to On (default On)
- High Threshold Left: -30.0 dB to 0.0 dB (default 0.0 dB)
- High Threshold Center: -30.0 dB to 0.0 dB (default 0.0 dB)
- High Threshold Right: -30.0 dB to 0.0 dB (default 0.0 dB)
- High Threshold Ls: -30.0 dB to 0.0 dB (default 0.0 dB)
- High Threshold Rs: -30.0 dB to 0.0 dB (default 0.0 dB)
- Low Level On Off: Off to On (default On)
- Low Threshold Left: -72.0 dB to -36.0 dB (default -72.0 dB)
- Low Threshold Center: -72.0 dB to -36.0 dB (default -72.0 dB)
- Low Threshold Right: -72.0 dB to -36.0 dB (default -72.0 dB)
- Low Threshold Ls: -72.0 dB to -36.0 dB (default -72.0 dB)
- Low Threshold Rs: -72.0 dB to -36.0 dB (default -72.0 dB)
- Link Mode: All Linked to Center/Front/Rear (default All Linked)
- High Volume Left: -30.0 dB to 0.0 dB (default 0.0 dB)
- High Volume Center: -30.0 dB to 0.0 dB (default 0.0 dB)
- High Volume Right: -30.0 dB to 0.0 dB (default 0.0 dB)
- High Volume Ls: -30.0 dB to 0.0 dB (default 0.0 dB)
- High Volume Rs: -30.0 dB to 0.0 dB (default 0.0 dB)
- Low Volume Left: 0.0 dB to 30.0 dB (default 12.0 dB)
- Low Volume Center: 0.0 dB to 30.0 dB (default 12.0 dB)
- Low Volume Right: 0.0 dB to 30.0 dB (default 12.0 dB)
- Low Volume Ls: 0.0 dB to 30.0 dB (default 12.0 dB)
- Low Volume Rs: 0.0 dB to 30.0 dB (default 12.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- High Threshold Left, -30.0 dB → 0.0 dB: level +16.6 → +0.1 dB; loud-against-quiet gain −10.2 → −0.0 dB; hits' peak-to-average −7.0 → −0.0 dB
- High Threshold Center, -30.0 dB → 0.0 dB: level +16.6 → +0.1 dB; loud-against-quiet gain −10.2 → −0.0 dB; hits' peak-to-average −7.0 → −0.0 dB
- High Threshold Right, -30.0 dB → 0.0 dB: level +16.6 → +0.1 dB; loud-against-quiet gain −10.2 → −0.0 dB; hits' peak-to-average −7.0 → −0.0 dB
- High Threshold Ls, -30.0 dB → 0.0 dB: level +16.6 → +0.1 dB; loud-against-quiet gain −10.2 → −0.0 dB; hits' peak-to-average −7.0 → −0.0 dB
- High Threshold Rs, -30.0 dB → 0.0 dB: level +16.6 → +0.1 dB; loud-against-quiet gain −10.2 → −0.0 dB; hits' peak-to-average −7.0 → −0.0 dB
- Low Threshold Left, -72.0 dB → -36.0 dB: level +0.1 → +2.6 dB; loud-against-quiet gain −0.0 → −1.8 dB
- Low Threshold Center, -72.0 dB → -36.0 dB: level +0.1 → +2.6 dB; loud-against-quiet gain −0.0 → −1.8 dB
- Low Threshold Right, -72.0 dB → -36.0 dB: level +0.1 → +2.6 dB; loud-against-quiet gain −0.0 → −1.8 dB
- Low Threshold Ls, -72.0 dB → -36.0 dB: level +0.1 → +2.6 dB; loud-against-quiet gain −0.0 → −1.8 dB
- Low Threshold Rs, -72.0 dB → -36.0 dB: level +0.1 → +2.6 dB; loud-against-quiet gain −0.0 → −1.8 dB
- High Volume Left, -30.0 dB → 0.0 dB: level −29.9 → +0.1 dB
- High Volume Center, -30.0 dB → 0.0 dB: level −29.9 → +0.1 dB
- High Volume Right, -30.0 dB → 0.0 dB: level −29.9 → +0.1 dB
- High Volume Ls, -30.0 dB → 0.0 dB: level −29.9 → +0.1 dB
- No measurable change on this signal: High Level On Off, Low Level On Off

**With High Threshold Left at -24.0 dB, High Threshold Center at -24.0 dB, High Threshold Right at -24.0 dB, High Threshold Ls at -24.0 dB, High Threshold Rs at -24.0 dB, Low Threshold Left at -36.1 dB** (so it works on this signal): level +15.6 dB on the quiet noise and +6.5 dB on the loud noise; so it turns loud input down by 9.1 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −5.9 dB (peaks reduced or body raised).

- High Level On Off, Off → On: level +2.6 → +15.6 dB; loud-against-quiet gain −1.8 → −9.1 dB; hits' peak-to-average −0.9 → −5.9 dB
- Low Level On Off, Off → On: level +15.1 → +15.6 dB
- High Volume Left, -30.0 dB → 0.0 dB: level −14.4 → +15.6 dB
- High Volume Center, -30.0 dB → 0.0 dB: level −14.4 → +15.6 dB
- High Volume Right, -30.0 dB → 0.0 dB: level −14.4 → +15.6 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MV360 5.0 (Waves) (5ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/nls-buss
tags: ["plugin-knowledge","plugin::waves/nls-buss","category::saturator","vendor::Waves","fx::VST3: NLS Buss Mono (Waves)","fx::NLS Buss Mono","fx::NLS Buss","fx::VST3: NLS Buss Stereo (Waves)","fx::NLS Buss Stereo"]
-->
# NLS Buss

**Category:** saturator · **Vendor:** Waves

## What it does

Modeled console summing-bus coloration from the Spike, Mike, and

## Usage

- Use on the intended bus and level-match comparisons; avoid excessive bus drive when many channels are already colored.

## Controls read in REAPER

180 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- VCA 1 Bypass: Active to Bypass (default Active)
- VCA 1 Noise: Off to On (default Off)
- VCA 1 Drive: -12.0 to 12.0 (default 0.0)
- VCA 1 Trim: -12.0 to 12.0 (default 0.0)
- VCA 1 Studio: Individual to NEVO (default Individual)
- VCA 2 Bypass: Active to Bypass (default Active)
- VCA 2 Noise: Off to On (default Off)
- VCA 2 Drive: -12.0 to 12.0 (default 0.0)
- VCA 2 Trim: -12.0 to 12.0 (default 0.0)
- VCA 2 Studio: Individual to NEVO (default Individual)
- VCA 3 Bypass: Active to Bypass (default Active)
- VCA 3 Noise: Off to On (default Off)
- VCA 3 Drive: -12.0 to 12.0 (default 0.0)
- VCA 3 Trim: -12.0 to 12.0 (default 0.0)
- VCA 3 Studio: Individual to NEVO (default Individual)
- VCA 4 Bypass: Active to Bypass (default Active)
- VCA 4 Noise: Off to On (default Off)
- VCA 4 Drive: -12.0 to 12.0 (default 0.0)
- VCA 4 Trim: -12.0 to 12.0 (default 0.0)
- VCA 4 Studio: Individual to NEVO (default Individual)
- VCA 5 Bypass: Active to Bypass (default Active)
- VCA 5 Noise: Off to On (default Off)
- VCA 5 Drive: -12.0 to 12.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.1 dB on the quiet noise and +0.1 dB on the loud noise; tone flat within 1 dB in every band; 0.65 % harmonic distortion on the 1 kHz sine; rings on for about 100 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Drive, 0.0 → 12.0: level +0.1 → +6.6 dB; distortion 0.65 → 3.3 %
- No measurable change on this signal: VCA 1 Drive, VCA 2 Drive, VCA 3 Drive, VCA 4 Drive, VCA 5 Drive, VCA 6 Drive, VCA 7 Drive, VCA 8 Drive, VCA 1 Noise, VCA 1 Trim, VCA 1 Studio, VCA 2 Noise, VCA 2 Trim, VCA 2 Studio, VCA 3 Noise, VCA 3 Trim

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: NLS Buss Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/nls-channel
tags: ["plugin-knowledge","plugin::waves/nls-channel","category::saturator","vendor::Waves","fx::VST3: NLS Channel Mono (Waves)","fx::NLS Channel Mono","fx::NLS Channel","fx::VST3: NLS Channel Stereo (Waves)","fx::NLS Channel Stereo"]
-->
# NLS Channel

**Category:** saturator · **Vendor:** Waves

## What it does

Modeled console input-channel coloration from the Spike, Mike, and

## Usage

- Use on individual tracks and keep drive modest initially; listen for cumulative coloration across the session.

## Controls read in REAPER

182 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- VCA 1 Bypass: Active to Bypass (default Active)
- VCA 1 Noise: Off to On (default Off)
- VCA 1 Drive: -12.0 to 12.0 (default 0.0)
- VCA 1 Trim: -12.0 to 12.0 (default 0.0)
- VCA 1 Studio: Individual to NEVO (default Individual)
- VCA 2 Bypass: Active to Bypass (default Active)
- VCA 2 Noise: Off to On (default Off)
- VCA 2 Drive: -12.0 to 12.0 (default 0.0)
- VCA 2 Trim: -12.0 to 12.0 (default 0.0)
- VCA 2 Studio: Individual to NEVO (default Individual)
- VCA 3 Bypass: Active to Bypass (default Active)
- VCA 3 Noise: Off to On (default Off)
- VCA 3 Drive: -12.0 to 12.0 (default 0.0)
- VCA 3 Trim: -12.0 to 12.0 (default 0.0)
- VCA 3 Studio: Individual to NEVO (default Individual)
- VCA 4 Bypass: Active to Bypass (default Active)
- VCA 4 Noise: Off to On (default Off)
- VCA 4 Drive: -12.0 to 12.0 (default 0.0)
- VCA 4 Trim: -12.0 to 12.0 (default 0.0)
- VCA 4 Studio: Individual to NEVO (default Individual)
- VCA 5 Bypass: Active to Bypass (default Active)
- VCA 5 Noise: Off to On (default Off)
- VCA 5 Drive: -12.0 to 12.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.2 dB on the quiet noise and −0.2 dB on the loud noise; tone flat within 1 dB in every band; 0.014 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- Output, -12.0 → 12.0: level −12.2 → +11.8 dB
- Drive, 0.0 → 12.0: level −0.1 → +5.5 dB; distortion 0.041 → 3.0 %; hits' peak-to-average −0.2 → +1.4 dB
- No measurable change on this signal: VCA 1 Drive, VCA 2 Drive, VCA 3 Drive, VCA 4 Drive, VCA 5 Drive, VCA 6 Drive, VCA 7 Drive, VCA 8 Drive, VCA 1 Noise, VCA 1 Trim, VCA 1 Studio, VCA 2 Noise, VCA 2 Trim, VCA 2 Studio, VCA 3 Noise

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: NLS Channel Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ns1
tags: ["plugin-knowledge","plugin::waves/ns1","category::restoration","vendor::Waves","fx::VST3: NS1 Mono (Waves)","fx::NS1 Mono","fx::NS1","fx::VST3: NS1 Stereo (Waves)","fx::NS1 Stereo"]
-->
# NS1

**Category:** restoration · **Vendor:** Waves

## What it does

Single-fader adaptive noise suppressor separating unwanted background noise from the foreground signal.

## Usage

- Raise suppression only until the background is acceptable and listen for damaged consonants or room transitions.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Fader, Attenuation meter

## Controls read in REAPER

135 automatable parameters; 2 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- NS1: 0.0 % to 100.0 % (default 0.0 %)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +1.4 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- NS1, 0.0 % → 100.0 %: level −0.0 → −8.9 dB; loud-against-quiet gain +0.0 → +3.7 dB; below 80 Hz 0.0 → −12.2 dB; above 8 kHz 0.0 → −3.5 dB; hits' peak-to-average +1.4 → −1.9 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: NS1 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/nx
tags: ["plugin-knowledge","plugin::waves/nx","category::stereo-imager","vendor::Waves","fx::VST3: NX 5.0 (Waves) (5ch)","fx::NX 5.0","fx::NX","fx::VST3: NX 5.0/Stereo (Waves)","fx::NX 5.0/Stereo","fx::VST3: NX 5.1 (Waves) (6ch)","fx::NX 5.1","fx::VST3: NX 5.1/Stereo (Waves)","fx::NX 5.1/Stereo","fx::VST3: NX 7.1 (Waves) (8ch)","fx::NX 7.1","fx::VST3: NX 7.1/Stereo (Waves)","fx::NX 7.1/Stereo","fx::VST3: NX Mono/Stereo (Waves)","fx::NX Mono/Stereo","fx::VST3: NX Stereo (Waves)","fx::NX Stereo"]
-->
# NX

**Category:** stereo-imager · **Vendor:** Waves

## What it does

Nx virtual mix-room monitoring renders the incoming mix to binaural stereo headphones, with optional head tracking. Installed 5.0 component; audible output is binaural L/R. Nx virtual mix-room monitoring renders the incoming mix to binaural stereo headphones, with optional head tracking. Installed 5.0/Stereo component; audible output is binaural L/R. Nx virtual mix-room monitoring renders the incoming mix to binaural stereo headphones, with optional head tracking. Installed 5.1 component; audible output is binaural L/R. Nx virtual mix-room monitoring renders the incoming mix to binaural stereo headphones, with optional head tracking. Installed 5.1/Stereo component; audible output is binaural L/R. Nx virtual mix-room monitoring renders the incoming mix to binaural stereo headphones, with optional head tracking. Installed 7.1 component; audible output is binaural L/R. Nx virtual mix-room monitoring renders the incoming mix to binaural stereo headphones, with optional head tracking. Installed 7.1/Stereo component; audible output is binaural L/R. Nx virtual mix-room monitoring renders the incoming mix to binaural stereo headphones, with optional head tracking. Installed Mono/Stereo component; audible output is binaural L/R. Nx virtual mix-room monitoring renders the incoming mix to binaural stereo headphones, with optional head tracking. Installed Stereo component; audible output is binaural L/R.

## Usage

- Use in a dedicated headphone monitoring chain and bypass it for final mix exports; set head dimensions and channel mapping carefully.

## Controls read in REAPER

145 automatable parameters; 12 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Output Gain: -24.0 to 12.0 (default 0.0)
- Ambience Amount: 0 to 100 (default 25)
- Front Width: 0 to 180 (default 60)
- Center Ambience Trim: 0 % to 100 % (default 100 %)
- Rear Width: 0 to 180 (default 90)
- Rotate: -179.9 to 180.0 (default 0.0)
- Left Speaker Mute: On to Mute (default On)
- Right Speaker Mute: On to Mute (default On)
- Center Speaker Mute: On to Mute (default On)
- Left Surround Speaker Mute: On to Mute (default On)
- Right Surround Speaker Mute: On to Mute (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +1.4 dB on the quiet noise and +1.4 dB on the loud noise; tone, relative to its overall level: −1.4 dB 0.8–2.5 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); output late by 222 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Output Gain, -24.0 → 12.0: level −22.6 → +13.4 dB
- Ambience Amount, 0 → 100: level +1.5 → +0.3 dB; above 8 kHz −0.3 → −2.7 dB; 2.5–8 kHz +0.8 → −1.2 dB; stereo side −1.1 → +3.2 dB
- Front Width, 0 → 180: level +2.9 → +2.2 dB; 250–800 Hz 0.0 → −3.1 dB; stereo side −10.5 → +0.2 dB
- Left Speaker Mute, On → Mute: level +1.4 → −2.0 dB; 80–250 Hz +0.5 → −1.6 dB; 0.8–2.5 kHz −1.4 → −3.4 dB; hits' peak-to-average +1.0 → +5.2 dB; stereo side −0.6 → +6.8 dB; left/right balance −0.1 → −5.0 dB
- Right Speaker Mute, On → Mute: level +1.4 → −1.9 dB; below 80 Hz +0.5 → −1.6 dB; 2.5–8 kHz +0.6 → −1.5 dB; hits' peak-to-average +1.0 → +5.0 dB; stereo side −0.6 → +6.8 dB; left/right balance −0.1 → +4.9 dB
- No measurable change on this signal: Rear Width, Center Ambience Trim, Rotate, Center Speaker Mute, Left Surround Speaker Mute, Right Surround Speaker Mute

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: NX 5.0/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/nx-ambisonics
tags: ["plugin-knowledge","plugin::waves/nx-ambisonics","category::stereo-imager","vendor::Waves","fx::VST3: Nx Ambisonics Quad/Stereo (Waves)","fx::Nx Ambisonics Quad/Stereo","fx::Nx Ambisonics","fx::VST3: NX Ambisonics Quad (Waves) (4ch)","fx::NX Ambisonics Quad","fx::NX Ambisonics"]
-->
# Nx Ambisonics

**Category:** stereo-imager · **Vendor:** Waves

## What it does

Nx binaural headphone monitoring for first-order AmbiX B-format carried on four channels. Installed Quad/Stereo component; audible output is binaural L/R. Nx binaural headphone monitoring for first-order AmbiX B-format carried on four channels. Installed Quad component; audible output is binaural L/R.

## Usage

- Confirm AmbiX format and channel ordering, monitor the binaural L/R outputs, and bypass the monitor processing for exports.

## Controls read in REAPER

141 automatable parameters; 8 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Output Gain: -24.0 to 12.0 (default 0.0)
- Ambience Amount: 0 to 100 (default 0)
- Rotate: -179.9 to 180.0 (default 0.0)
- Left Speaker Mute: On to Mute (default On)
- Right Speaker Mute: On to Mute (default On)
- Left Surround Speaker Mute: On to Mute (default On)
- Right Surround Speaker Mute: On to Mute (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −1.3 dB on the quiet noise and −1.3 dB on the loud noise; tone, relative to its overall level: −5.2 dB 2.5–8 kHz, −4.2 dB above 8 kHz, −2.9 dB below 80 Hz, −1.5 dB 80–250 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +3.7 dB (peaks sharper or body reduced); stereo side level +7.3 dB against the middle (wider); left/right balance moved +3.7 dB; output late by 233 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Output Gain, -24.0 → 12.0: level −25.3 → +10.7 dB
- Ambience Amount, 0 → 100: level −1.3 → −0.6 dB; above 8 kHz −4.2 → −6.7 dB; 2.5–8 kHz −5.2 → −3.2 dB; left/right balance +3.6 → +1.4 dB
- No measurable change on this signal: Rotate, Left Speaker Mute, Right Speaker Mute, Left Surround Speaker Mute, Right Surround Speaker Mute

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Nx Ambisonics Quad/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/nx-germano-studios
tags: ["plugin-knowledge","plugin::waves/nx-germano-studios","category::stereo-imager","vendor::Waves","fx::VST3: Nx Germano Studios 5.1/Stereo (Waves)","fx::Nx Germano Studios 5.1/Stereo","fx::Nx Germano Studios","fx::VST3: Nx Germano Studios Stereo (Waves)","fx::Nx Germano Studios Stereo"]
-->
# Nx Germano Studios

**Category:** stereo-imager · **Vendor:** Waves

## What it does

Headphone monitoring that recreates Germano Studios Studio One's control-room listening environment. Installed 5.1/Stereo component; audible output is binaural L/R. Headphone monitoring that recreates Germano Studios Studio One's control-room listening environment. Installed Stereo component; audible output is binaural L/R.

## Usage

- Place on the headphone monitoring chain, select the appropriate virtual monitors, and bypass when exporting the mix.

## Controls read in REAPER

150 automatable parameters; 17 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Rotate: -180 deg to 180 deg (default 0 deg)
- L - Mute: Off to On (default Off)
- C - Mute: Off to On (default Off)
- R - Mute: Off to On (default Off)
- Ls - Mute: Off to On (default Off)
- Rs - Mute: Off to On (default Off)
- LFE - Mute: Off to On (default Off)
- L - Solo: Off to On (default Off)
- C - Solo: Off to On (default Off)
- R - Solo: Off to On (default Off)
- Ls - Solo: Off to On (default Off)
- Rs - Solo: Off to On (default Off)
- LFE - Solo: Off to On (default Off)
- Level: -24.0 dB to 6.0 dB (default 0.0 dB)
- Ambience: 60 % to 160 % (default 100 %)
- Headphone EQ On/Off: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.4 dB on the quiet noise and −0.4 dB on the loud noise; tone, relative to its overall level: −9.9 dB below 80 Hz, −2.2 dB 0.8–2.5 kHz, +2.0 dB 2.5–8 kHz, +1.0 dB above 8 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +6.3 dB (peaks sharper or body reduced); rings on for about 310 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Level, -24.0 dB → 6.0 dB: level −24.4 → +5.6 dB
- L - Mute, Off → On: level −0.4 → −3.7 dB; 80–250 Hz +0.7 → −1.5 dB; 0.8–2.5 kHz −2.2 → −4.4 dB; hits' peak-to-average +6.3 → +10.1 dB; stereo side +0.2 → +6.9 dB; left/right balance 0.0 → −4.6 dB
- R - Mute, Off → On: level −0.4 → −3.7 dB; below 80 Hz −9.9 → −12.4 dB; 250–800 Hz +0.6 → −1.6 dB; hits' peak-to-average +6.3 → +11.0 dB; stereo side +0.2 → +6.5 dB; left/right balance 0.0 → +4.8 dB
- Ambience, 60 % → 160 %: level −1.1 → +1.0 dB; below 80 Hz −8.4 → −11.3 dB; tail 150 → 410 ms
- Headphone EQ On/Off, Off → On: below 80 Hz −9.9 → −6.1 dB; 250–800 Hz +0.6 → −2.1 dB; hits' peak-to-average +6.3 → +3.3 dB
- No measurable change on this signal: Rotate, C - Mute, Ls - Mute, Rs - Mute, LFE - Mute

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Nx Germano Studios 5.1/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/nx-ocean-way-nashville
tags: ["plugin-knowledge","plugin::waves/nx-ocean-way-nashville","category::stereo-imager","vendor::Waves","fx::VST3: Nx Ocean Way Nashville Stereo (Waves)","fx::Nx Ocean Way Nashville Stereo","fx::Nx Ocean Way Nashville"]
-->
# Nx Ocean Way Nashville

**Category:** stereo-imager · **Vendor:** Waves

## What it does

Headphone monitoring using Ocean Way Nashville Studio B control-room responses and Nx spatial processing. Installed Stereo component; audible output is binaural L/R.

## Usage

- Choose virtual monitors and headphone settings deliberately and bypass this monitoring effect for mix exports.

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Rotate: -180 deg to 180 deg (default 0 deg)
- L - Mute: Off to On (default Off)
- R - Mute: Off to On (default Off)
- L - Solo: Off to On (default Off)
- R - Solo: Off to On (default Off)
- Level: -24.0 dB to 6.0 dB (default 0.0 dB)
- Ambience: 60 % to 160 % (default 100 %)
- Monitor: HR1 to HR5 (default HR5)
- Headphone EQ On/Off: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.2 dB on the quiet noise and +0.2 dB on the loud noise; tone, relative to its overall level: −2.9 dB 0.8–2.5 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −2.6 dB (peaks reduced or body raised).

**One control at a time, lowest → highest, the rest at their defaults:**

- Level, -24.0 dB → 6.0 dB: level −23.8 → +6.2 dB
- L - Mute, Off → On: level +0.2 → −3.2 dB; 0.8–2.5 kHz −2.9 → −4.7 dB; 250–800 Hz −0.1 → −1.9 dB; hits' peak-to-average −2.6 → +1.6 dB; stereo side −0.8 → +5.8 dB; left/right balance +0.0 → −4.1 dB
- R - Mute, Off → On: level +0.2 → −3.6 dB; below 80 Hz +0.5 → −1.4 dB; 80–250 Hz +0.8 → −0.9 dB; hits' peak-to-average −2.6 → +1.6 dB; stereo side −0.8 → +6.1 dB; left/right balance +0.0 → +4.7 dB
- Ambience, 60 % → 160 %: level −0.3 → +1.2 dB; hits' peak-to-average −1.8 → −3.6 dB
- Headphone EQ On/Off, Off → On: level +0.2 → +1.3 dB; 250–800 Hz −0.1 → −4.2 dB; below 80 Hz +0.5 → +4.4 dB; hits' peak-to-average −2.6 → −5.3 dB
- No measurable change on this signal: Rotate

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Nx Ocean Way Nashville Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/oneknob-brighter
tags: ["plugin-knowledge","plugin::waves/oneknob-brighter","category::eq","vendor::Waves","fx::VST3: OneKnob Brighter Mono (Waves)","fx::OneKnob Brighter Mono","fx::OneKnob Brighter","fx::VST3: OneKnob Brighter Stereo (Waves)","fx::OneKnob Brighter Stereo"]
-->
# OneKnob Brighter

**Category:** eq · **Vendor:** Waves

## What it does

Single-knob upper-frequency enhancement, with higher amounts shifting emphasis toward air.

## Usage

- Use as a track insert and add only enough brightness to fit the mix; check that sibilance remains controlled.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Amount

## Controls read in REAPER

135 automatable parameters; 2 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Brighter: 0.00 to 10.00 (default 0.00)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Brighter, 0.00 → 10.00: level 0.0 → +4.7 dB; 250–800 Hz 0.0 → −5.6 dB; 80–250 Hz 0.0 → −4.8 dB; hits' peak-to-average 0.0 → +6.8 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Brighter Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/oneknob-driver
tags: ["plugin-knowledge","plugin::waves/oneknob-driver","category::saturator","vendor::Waves","fx::VST3: OneKnob Driver Mono (Waves)","fx::OneKnob Driver Mono","fx::OneKnob Driver","fx::VST3: OneKnob Driver Stereo (Waves)","fx::OneKnob Driver Stereo"]
-->
# OneKnob Driver

**Category:** saturator · **Vendor:** Waves

## What it does

Single-knob drive effect ranging from mild overdrive to strong distortion.

## Usage

- Raise the amount gradually on a track insert and reduce downstream level if the result becomes too hot.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Amount

## Controls read in REAPER

135 automatable parameters; 2 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- OKDriver: 0.0 to 10.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.1 dB on the quiet noise and −0.1 dB on the loud noise; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- OKDriver, 0.0 → 10.0: level −0.1 → +7.6 dB; loud-against-quiet gain 0.0 → −11.8 dB; distortion 0.000 → 30 %; above 8 kHz 0.0 → −25.2 dB; below 80 Hz 0.0 → −16.9 dB; hits' peak-to-average 0.0 → −7.8 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Driver Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/oneknob-filter
tags: ["plugin-knowledge","plugin::waves/oneknob-filter","category::filter","vendor::Waves","fx::VST3: OneKnob Filter Mono (Waves)","fx::OneKnob Filter Mono","fx::OneKnob Filter","fx::VST3: OneKnob Filter Stereo (Waves)","fx::OneKnob Filter Stereo"]
-->
# OneKnob Filter

**Category:** filter · **Vendor:** Waves

## What it does

Single-knob lowpass filter for tonal filtering and performance sweeps.

## Usage

- Begin from its neutral open setting and automate modest sweeps before adding pronounced resonance.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Filter, Resonance

## Controls read in REAPER

136 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Filter: 0.0 to 10.0 (default 10.0)
- Resonance: None to Extreme (default Moderate)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Filter, 0.0 → 10.0: level −14.5 → 0.0 dB; loud-against-quiet gain −1.2 → −0.0 dB; distortion 0.34 → 0.007 %; 2.5–8 kHz −78.9 → 0.0 dB; above 8 kHz −78.9 → 0.0 dB; delay -59 → 0 samples; noise with no input -38 → -216 dBFS
- No measurable change on this signal: Resonance

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Filter Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/oneknob-louder
tags: ["plugin-knowledge","plugin::waves/oneknob-louder","category::dynamics","vendor::Waves","fx::VST3: OneKnob Louder Mono (Waves)","fx::OneKnob Louder Mono","fx::OneKnob Louder","fx::VST3: OneKnob Louder Stereo (Waves)","fx::OneKnob Louder Stereo"]
-->
# OneKnob Louder

**Category:** dynamics · **Vendor:** Waves

## What it does

Single-knob dynamics processing designed to raise perceived loudness and low-level detail.

## Usage

- Watch downstream peak levels and compare at matched loudness so extra level does not hide added distortion.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Amount

## Controls read in REAPER

135 automatable parameters; 2 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Louder: 0.0 to 10.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Louder, 0.0 → 10.0: level 0.0 → +15.3 dB; loud-against-quiet gain 0.0 → −7.8 dB; hits' peak-to-average 0.0 → −5.0 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Louder Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/oneknob-phatter
tags: ["plugin-knowledge","plugin::waves/oneknob-phatter","category::eq","vendor::Waves","fx::VST3: OneKnob Phatter Mono (Waves)","fx::OneKnob Phatter Mono","fx::OneKnob Phatter","fx::VST3: OneKnob Phatter Stereo (Waves)","fx::OneKnob Phatter Stereo"]
-->
# OneKnob Phatter

**Category:** eq · **Vendor:** Waves

## What it does

Single-knob analog-style low-shelf boost for adding weight to thin sources.

## Usage

- Increase gently on a track insert and check the combined bass and kick balance before keeping the boost.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Amount

## Controls read in REAPER

135 automatable parameters; 2 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- OKPhatter: 0.0 to 10.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); rings on for about 630 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- OKPhatter, 0.0 → 10.0: level +0.0 → +6.5 dB; above 8 kHz 0.0 → −6.5 dB; 2.5–8 kHz 0.0 → −6.4 dB; hits' peak-to-average −0.0 → −1.9 dB; tail 630 → 250 ms

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Phatter Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/oneknob-pressure
tags: ["plugin-knowledge","plugin::waves/oneknob-pressure","category::compressor","vendor::Waves","fx::VST3: OneKnob Pressure Mono (Waves)","fx::OneKnob Pressure Mono","fx::OneKnob Pressure","fx::VST3: OneKnob Pressure Stereo (Waves)","fx::OneKnob Pressure Stereo"]
-->
# OneKnob Pressure

**Category:** compressor · **Vendor:** Waves

## What it does

Single-knob compression for added density and pressure without separate compressor settings.

## Usage

- Use as a track insert and compare at matched level; stop before transients or natural dynamics are flattened.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Amount

## Controls read in REAPER

136 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: Unity to Pad (default Unity)
- Pressure: 0.0 to 10.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Pressure, 0.0 → 10.0: level 0.0 → +6.0 dB; loud-against-quiet gain 0.0 → −11.3 dB; distortion 0.000 → 0.38 %; below 80 Hz 0.0 → −2.1 dB; hits' peak-to-average 0.0 → +15.5 dB
- No measurable change on this signal: Input

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Pressure Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/oneknob-pumper
tags: ["plugin-knowledge","plugin::waves/oneknob-pumper","category::dynamics","vendor::Waves","fx::VST3: OneKnob Pumper Mono (Waves)","fx::OneKnob Pumper Mono","fx::OneKnob Pumper","fx::VST3: OneKnob Pumper Stereo (Waves)","fx::OneKnob Pumper Stereo"]
-->
# OneKnob Pumper

**Category:** dynamics · **Vendor:** Waves

## What it does

LFO-triggered gain reduction for pumping without routing a kick into a compressor sidechain.

## Usage

- Set Rate to suit the rhythm, then adjust Offset to align the dip with the groove and Amount for depth.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Amount, Rate, Offset

## Controls read in REAPER

137 automatable parameters; 4 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Pump: 0.0 to 10.0 (default 7.0)
- Offset: -180 to 180 (default 0)
- Rate: 1/1 to 1/32 (default 1/4)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −2.6 dB on the quiet noise and −2.6 dB on the loud noise; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +3.0 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Rate, 1/1 → 1/32: below 80 Hz +2.2 → −0.7 dB; 250–800 Hz +2.2 → −0.1 dB
- Pump, 0.0 → 10.0: level 0.0 → −2.9 dB; distortion 0.000 → 0.066 %; hits' peak-to-average 0.0 → +3.4 dB
- No measurable change on this signal: Offset

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Pumper Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/oneknob-wetter
tags: ["plugin-knowledge","plugin::waves/oneknob-wetter","category::reverb","vendor::Waves","fx::VST3: OneKnob Wetter Mono (Waves)","fx::OneKnob Wetter Mono","fx::OneKnob Wetter","fx::VST3: OneKnob Wetter Stereo (Waves)","fx::OneKnob Wetter Stereo","fx::VST3: OneKnob Wetter Mono/Stereo (Waves)","fx::OneKnob Wetter Mono/Stereo"]
-->
# OneKnob Wetter

**Category:** reverb · **Vendor:** Waves

## What it does

Single-knob reverb that increases wetness while changing its room character with the amount.

## Usage

- Use as a track insert; increase until the source sits in the desired space without losing articulation.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Amount

## Controls read in REAPER

135 automatable parameters; 2 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Wetter: 0.0 to 10.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Wetter, 0.0 → 10.0: level 0.0 → −2.5 dB; distortion 0.000 → 1.4 %; tail 0 → 1240 ms; stereo side 0.0 → +2.4 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Wetter Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ovox
tags: ["plugin-knowledge","plugin::waves/ovox","category::vocal","vendor::Waves","fx::VST3: OVox Stereo (Waves)","fx::OVox Stereo","fx::OVox","fx::VST3: OVox Mono/Stereo (Waves)","fx::OVox Mono/Stereo"]
-->
# OVox

**Category:** vocal · **Vendor:** Waves

## What it does

Voice-driven resynthesis suite combining two synth/vocoder engines, pitch processing, note mapping, modulation, and effects.

## Usage

- Begin with one engine and a clear solo vocal; confirm voice and synth routing before adding harmonies or modulation.

## Controls read in REAPER

346 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Global Mono On/Off: Poly to Mono (default Poly)
- Global Portamento: Off to Always (default Off)
- Global Follow Pitch: Off to Auto (default Auto)
- Arp Direction: Up to DnUp2 (default Up)
- Arp Mode: Off to 4 Oct (default Off)
- Arp Rate: 1/64T to 4B (default 1/8)
- Note Mapper On/Off: Off to On (default Off)
- Note Gen Low Range: C0 to C2 (default C0)
- Note Gen Sync On/Off: Off to On (default Off)
- Note Gen Cents: 50 Cents to Off Cents (default 50 Cents)
- Note Gen Time: 1 ms to 1000 ms (default 30 ms)
- Note Gen Time Synced: 1/64T to 4B (default 1/4)
- Note Input Source: MIDI to Auto (default Auto)
- Voice Input Source: Track to SideChain (default Track)
- Output: -30.0 dB to 6.0 dB (default 0.0 dB)
- Sibilance Exc On/Off: Off to On (default Off)
- Limiter On/Off: Off to On (default On)
- Voice Input Gate: -144.0 to 0.0 (default -60.0)
- Voice Input Gain: -30.0 dB to 18.0 dB (default 0.0 dB)
- Synth Input Gain: -30.0 dB to 6.0 dB (default 0.0 dB)
- Synth Input Drive: 0.0 dB to 100.0 dB (default 0.0 dB)
- Tone Level: -30.0 dB to 30.0 dB (default 0.0 dB)
- Modulators Master: 0 to 100 (default 100)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +6.6 dB on the quiet noise and −2.7 dB on the loud noise; so it turns loud input down by 9.3 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −14.2 dB above 8 kHz, −6.4 dB 2.5–8 kHz, +4.2 dB 0.8–2.5 kHz, +4.0 dB 250–800 Hz; 5.7 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +13.4 dB (peaks sharper or body reduced); output no longer lines up with the input (pitch, time or heavy processing); stereo side level −52.1 dB against the middle (narrower).

**One control at a time, lowest → highest, the rest at their defaults:**

- Arp Mode, Off → 4 Oct: level +6.6 → +4.3 dB; loud-against-quiet gain −9.3 → −7.6 dB; 2.5–8 kHz −6.4 → +0.2 dB; above 8 kHz −14.2 → −8.6 dB
- Note Gen Low Range, C0 → C2: level +6.6 → +1.9 dB; loud-against-quiet gain −9.3 → −6.1 dB; below 80 Hz −0.5 → −32.8 dB; 80–250 Hz +2.7 → −15.0 dB
- Note Input Source, MIDI → Auto: silent at its lowest setting
- Voice Input Source, Track → SideChain: silent at its highest setting
- Output, -30.0 dB → 6.0 dB: level −23.4 → +8.7 dB; loud-against-quiet gain −4.9 → −11.3 dB; above 8 kHz −14.2 → −10.3 dB; 2.5–8 kHz −6.4 → −4.5 dB
- Voice Input Gate, -144.0 → 0.0: silent at its highest setting
- Voice Input Gain, -30.0 dB → 18.0 dB: level −24.6 → +9.0 dB; loud-against-quiet gain +7.2 → −12.0 dB; below 80 Hz −32.2 → −1.6 dB; 80–250 Hz −14.2 → +1.9 dB; hits' peak-to-average +17.4 → −0.9 dB; stereo side −52.1 → −44.3 dB
- Tone Level, -30.0 dB → 30.0 dB: level +15.3 → +6.5 dB; distortion 3.4 → 9.7 %; above 8 kHz −37.6 → −1.5 dB; below 80 Hz +6.0 → −18.2 dB; hits' peak-to-average +1.0 → +17.1 dB; stereo side −52.1 → −48.7 dB
- OVox Level, -Inf dB → 6.0 dB: level −50.5 → +8.7 dB; loud-against-quiet gain +4.4 → −11.3 dB; below 80 Hz −24.8 → −1.3 dB; 80–250 Hz −9.0 → +2.0 dB; hits' peak-to-average +16.4 → +13.4 dB; stereo side +0.1 → −52.1 dB
- Sibilance Level, -Inf dB → 18.0 dB: hits' peak-to-average +13.4 → +16.2 dB; stereo side −52.1 → −24.6 dB
- Voice Level, -Inf dB → 6.0 dB: level +6.6 → +8.5 dB; loud-against-quiet gain −9.3 → −7.8 dB; distortion 5.7 → 1.7 %; above 8 kHz −14.2 → −2.4 dB; 2.5–8 kHz −6.4 → −1.6 dB
- No measurable change on this signal: Global Follow Pitch, Arp Rate, Note Gen Time, Note Gen Time Synced, Synth Input Gain, Synth Input Drive

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OVox Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ovox-instrument
tags: ["plugin-knowledge","plugin::waves/ovox-instrument","category::synth","vendor::Waves","fx::VST3i: OVox Instrument Stereo (Waves)","fx::OVox Instrument Stereo","fx::OVox Instrument"]
-->
# OVox Instrument

**Category:** synth · **Vendor:** Waves

## What it does

Instrument version of OVox receiving MIDI naturally; sidechain audio can supply the voice modulator for vocoding.

## Usage

- For vocal analysis, select Sidechain as Voice and route the vocal into it; without that input the formant analysis cannot follow the voice.

## Controls read in REAPER

346 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Global Mono On/Off: Poly to Mono (default Mono)
- Global Portamento: Off to Always (default Always)
- Global Follow Pitch: Off to Auto (default Auto)
- Arp Direction: Up to DnUp2 (default Up)
- Arp Mode: Off to 4 Oct (default Off)
- Arp Rate: 1/64T to 4B (default 1/16)
- Note Mapper On/Off: Off to On (default Off)
- Note Gen Low Range: C0 to C2 (default C0)
- Note Gen Sync On/Off: Off to On (default Off)
- Note Gen Cents: 50 Cents to Off Cents (default 50 Cents)
- Note Gen Time: 1 ms to 1000 ms (default 1 ms)
- Note Gen Time Synced: 1/64T to 4B (default 1/4)
- Note Input Source: MIDI to Auto (default Auto)
- Voice Input Source: Track to SideChain (default SideChain)
- Output: -30.0 dB to 6.0 dB (default -0.3 dB)
- Sibilance Exc On/Off: Off to On (default Off)
- Limiter On/Off: Off to On (default On)
- Voice Input Gate: -144.0 to 0.0 (default -60.0)
- Voice Input Gain: -30.0 dB to 18.0 dB (default 0.0 dB)
- Synth Input Gain: -30.0 dB to 6.0 dB (default 0.0 dB)
- Synth Input Drive: 0.0 dB to 100.0 dB (default 23.5 dB)
- Tone Level: -30.0 dB to 30.0 dB (default 0.0 dB)
- Modulators Master: 0 to 100 (default 100)

## Measured in REAPER

One instance playing a MIDI part (C4, C2, C6, then a C–G–E chord, one second each at velocity 100), rendered at 44.1 kHz.

**As loaded:** sounds on C2 (−13 dBFS RMS), C4 (−13 dBFS RMS), C6 (−16 dBFS RMS), the chord (−14 dBFS RMS); peak -1.2 dBFS; strongest partial is the played note; reaches full level about 30 ms after the note starts; holds its level while the note is held; still sounding 1.9 s after the notes end; stereo output (side −10 dB against the middle).

**Fed the audio test signal instead of notes:** changes the audio (level +16.3 dB).

**One control at a time, lowest → highest:**

- Arp Mode, Off → 4 Oct: level -13 → -10 dBFS; attack 30 → 50 ms; strongest partial 66 → 527 Hz
- Output, -30.0 dB → 6.0 dB: level -42 → -8 dBFS
- No measurable change on these notes: Global Follow Pitch, Arp Rate, Note Gen Low Range, Note Gen Time, Note Gen Time Synced, Note Input Source, Voice Input Source, Voice Input Gate, Voice Input Gain

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: OVox Instrument Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/paz-analyzer
tags: ["plugin-knowledge","plugin::waves/paz-analyzer","category::analyzer","vendor::Waves","fx::VST3: PAZ- Analyzer Stereo (Waves)","fx::PAZ- Analyzer Stereo","fx::PAZ- Analyzer"]
-->
# PAZ- Analyzer

**Category:** analyzer · **Vendor:** Waves

## What it does

Combined PAZ frequency analysis, stereo-position display, and level meters with transparent audio passage.

## Usage

- Use to inspect tonal balance and stereo distribution, then confirm judgments by listening on the intended playback system.

## Controls read in REAPER

142 automatable parameters; 9 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Response: 50 to 5000 (default 160)
- Lf res (freq): 40Hz to 10Hz (default 40Hz)
- Clear-MaxGraph: 0 to 1 (default 0)
- Hide-MaxGraph: Off to On (default Off)
- Freeze Graph: Freeze to UnFreeze (default Freeze)
- Weight: 0 to 3 (default 0)
- Stereo On/Off: Stereo to L/R (default Stereo)
- PEAK/RMS: Peak to RMS (default Peak)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: Response, Lf res (freq), Clear-MaxGraph, Hide-MaxGraph, Freeze Graph, Weight, Stereo On/Off, PEAK/RMS

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PAZ- Analyzer Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/paz-frequency
tags: ["plugin-knowledge","plugin::waves/paz-frequency","category::analyzer","vendor::Waves","fx::VST3: PAZ- Frequency Stereo (Waves)","fx::PAZ- Frequency Stereo","fx::PAZ- Frequency","fx::VST3: PAZ- Frequency Mono (Waves)","fx::PAZ- Frequency Mono"]
-->
# PAZ- Frequency

**Category:** analyzer · **Vendor:** Waves

## What it does

PAZ spectrum-analysis component for frequency energy inspection without the full combined display.

## Usage

- Choose peak or RMS response for the question being measured and compare equivalent sections of reference material.

## Controls read in REAPER

142 automatable parameters; 9 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Response: 50 to 5000 (default 160)
- Lf res (freq): 40Hz to 10Hz (default 40Hz)
- Clear-MaxGraph: 0 to 1 (default 0)
- Hide-MaxGraph: Off to On (default Off)
- Freeze Graph: Freeze to UnFreeze (default Freeze)
- Weight: 0 to 3 (default 0)
- Stereo On/Off: Stereo to L/R (default Stereo)
- PEAK/RMS: Peak to RMS (default Peak)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: Response, Lf res (freq), Clear-MaxGraph, Hide-MaxGraph, Freeze Graph, Weight, Stereo On/Off, PEAK/RMS

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PAZ- Frequency Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/paz-meters
tags: ["plugin-knowledge","plugin::waves/paz-meters","category::analyzer","vendor::Waves","fx::VST3: PAZ- Meters Mono (Waves)","fx::PAZ- Meters Mono","fx::PAZ- Meters","fx::VST3: PAZ- Meters Stereo (Waves)","fx::PAZ- Meters Stereo"]
-->
# PAZ- Meters

**Category:** analyzer · **Vendor:** Waves

## What it does

PAZ level-meter component providing level inspection without the spectrum and stereo-position displays.

## Usage

- Use its level readings together with REAPER peak meters when checking headroom.

## Controls read in REAPER

137 automatable parameters; 4 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Response: 50 to 5000 (default 160)
- Weight: 0 to 3 (default 0)
- PEAK/RMS: Peak to RMS (default Peak)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: Response, Weight, PEAK/RMS

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PAZ- Meters Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/paz-position
tags: ["plugin-knowledge","plugin::waves/paz-position","category::analyzer","vendor::Waves","fx::VST3: PAZ- Position Stereo (Waves)","fx::PAZ- Position Stereo","fx::PAZ- Position"]
-->
# PAZ- Position

**Category:** analyzer · **Vendor:** Waves

## What it does

PAZ stereo-position display for inspecting image distribution and out-of-phase energy.

## Usage

- Inspect broad stereo changes while also checking the mix in mono; a graph alone does not establish audibility.

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Response: 50 to 5000 (default 160)
- Clear-MaxGraph: 0 to 1 (default 0)
- Hide-MaxGraph: Off to On (default Off)
- Freeze Graph: Freeze to UnFreeze (default Freeze)
- Weight: 0 to 3 (default 0)
- PEAK/RMS: Peak to RMS (default Peak)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: Response, Clear-MaxGraph, Hide-MaxGraph, Freeze Graph, Weight, PEAK/RMS

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PAZ- Position Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/playlistrider
tags: ["plugin-knowledge","plugin::waves/playlistrider","category::dynamics","vendor::Waves","fx::VST3: PlaylistRider Mono (Waves)","fx::PlaylistRider Mono","fx::PlaylistRider","fx::VST3: PlaylistRider Stereo (Waves)","fx::PlaylistRider Stereo"]
-->
# PlaylistRider

**Category:** dynamics · **Vendor:** Waves

## What it does

Perceived-loudness rider for balancing changing program sources, with a target, detector threshold, attack choice, and optional tonal matching.

## Usage

- Set the target for the intended program and set detector threshold so fades and silence are not unnecessarily raised.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Target, Detector Threshold, Attack, Tonal Character

## Controls read in REAPER

138 automatable parameters; 5 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Tonal Character: Off to On (default On)
- Attack: Fast to Slow (default Slow)
- Detector Threshold: -80.0 dB to 0.0 dB (default -36.0 dB)
- Target LKFS: -48 to -14 (default -18)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +8.5 dB on the quiet noise and +3.5 dB on the loud noise; so it turns loud input down by 5.0 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −4.9 dB 2.5–8 kHz, −3.8 dB above 8 kHz, +2.6 dB below 80 Hz, +2.3 dB 80–250 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Tonal Character, Off → On: level +5.7 → +8.5 dB; loud-against-quiet gain −2.5 → −5.0 dB; 2.5–8 kHz +0.3 → −4.9 dB; above 8 kHz +0.3 → −3.8 dB
- Detector Threshold, -80.0 dB → 0.0 dB: level +12.4 → +2.1 dB; loud-against-quiet gain −8.5 → −1.5 dB; above 8 kHz −6.7 → −4.3 dB; 2.5–8 kHz −7.8 → −5.4 dB
- Target LKFS, -48 → -14: level −10.5 → +9.6 dB; loud-against-quiet gain −15.3 → −3.5 dB; 2.5–8 kHz −14.6 → −4.9 dB; above 8 kHz −13.5 → −3.8 dB; hits' peak-to-average +0.0 → −2.8 dB; stereo side +1.8 → +0.2 dB
- No measurable change on this signal: Attack

**With Detector Threshold at -24.1 dB** (so it works on this signal): level +6.1 dB on the quiet noise and +3.7 dB on the loud noise; so it turns loud input down by 2.4 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −5.0 dB 2.5–8 kHz, −3.9 dB above 8 kHz, +2.4 dB below 80 Hz, −2.4 dB 0.8–2.5 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %).

- Tonal Character, Off → On: level +4.3 → +6.1 dB; loud-against-quiet gain −1.2 → −2.4 dB; 2.5–8 kHz +0.1 → −5.0 dB; above 8 kHz +0.1 → −3.9 dB
- Target LKFS, -48 → -14: level −8.4 → +8.4 dB; loud-against-quiet gain −17.4 → −2.3 dB; 2.5–8 kHz −15.5 → −5.0 dB; above 8 kHz −14.4 → −4.0 dB; hits' peak-to-average +0.0 → −2.8 dB
- No measurable change on this signal: Attack

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PlaylistRider Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/prs-archon
tags: ["plugin-knowledge","plugin::waves/prs-archon","category::guitar","vendor::Waves","fx::VST3: PRS Archon Mono (Waves)","fx::PRS Archon Mono","fx::PRS Archon","fx::VST3: PRS Archon Mono/Stereo (Waves)","fx::PRS Archon Mono/Stereo"]
-->
# PRS Archon

**Category:** guitar · **Vendor:** Waves

## What it does

PRS Archon 50 amplifier model with separate clean and lead channels, cabinet IRs, and power-amp controls.

## Usage

- Calibrate input while playing normally, then choose the channel and cabinet before refining amp gain and EQ.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Auto Input, Lead/Clean, Boost, Bass, Middle, Treble, Master

## Controls read in REAPER

175 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Air: 0.0 to 100.0 (default 63.8)
- Amp On/Off: On to Off (default On)
- Input: -20.0 to 20.0 (default 0.0)
- Volume: 0 to 100 (default 32)
- Volume Lead: 0 to 100 (default 60)
- Treble: 0 to 100 (default 53)
- Treble Lead: 0 to 100 (default 58)
- Middle: 0 to 100 (default 76)
- Middle Lead: 0 to 100 (default 44)
- Bass: 0 to 100 (default 42)
- Bass Lead: 0 to 100 (default 50)
- Bright: Off to On (default On)
- Bright Lead: Off to On (default On)
- Presence: 0 to 100 (default 47)
- Depth: 0 to 100 (default 38)
- Master: 0 to 100 (default 92)
- Master Lead: 0 to 100 (default 44)
- Output: -24.0 to 24.0 (default 0.0)
- Bias: 0.0 to 100.0 (default 29.9)
- SAG: 0.0 to 100.0 (default 10.6)
- Speed: 0.0 to 100.0 (default 5.5)
- Gate: -60.0 to 0.0 (default -60.0)
- Pan1: -50.0 to 50.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +3.8 dB on the quiet noise and −0.0 dB on the loud noise; so it turns loud input down by 3.8 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −28.6 dB below 80 Hz, −23.3 dB above 8 kHz, +6.1 dB 2.5–8 kHz, −6.0 dB 80–250 Hz; 4.0 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +11.6 dB (peaks sharper or body reduced); stereo side level −6.5 dB against the middle (narrower); output late by 17 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Air, 0.0 → 100.0: stereo side −49.3 → −6.0 dB
- Input, -20.0 → 20.0: level −15.6 → +13.7 dB; loud-against-quiet gain +0.1 → −11.0 dB; distortion 0.19 → 50 %; below 80 Hz −28.6 → −26.7 dB; 80–250 Hz −6.0 → −4.2 dB; hits' peak-to-average +13.0 → +2.4 dB
- Volume, 0 → 100: level −51.8 → +13.7 dB; loud-against-quiet gain +0.2 → +10.3 dB; distortion 0.38 → 32 %; hits' peak-to-average +12.8 → +4.6 dB; clipped the test at one end (over +24 dBFS)
- Treble, 0 → 100: level +1.7 → +9.4 dB; loud-against-quiet gain −2.3 → −9.6 dB; distortion 4.1 → 1.7 %; 80–250 Hz −2.2 → −14.6 dB; below 80 Hz −25.0 → −35.6 dB; stereo side −5.4 → −7.3 dB
- Middle, 0 → 100: level −1.5 → +4.7 dB; loud-against-quiet gain −1.8 → −4.3 dB; below 80 Hz −25.8 → −29.0 dB; 80–250 Hz −3.4 → −6.3 dB
- Bass, 0 → 100: below 80 Hz −35.4 → −22.4 dB; 80–250 Hz −11.9 → −3.7 dB; hits' peak-to-average +13.0 → +9.1 dB
- Presence, 0 → 100: level +3.3 → +5.3 dB; loud-against-quiet gain −3.2 → −7.6 dB; 250–800 Hz −3.7 → −6.0 dB; 80–250 Hz −5.3 → −7.3 dB; hits' peak-to-average +11.6 → +19.7 dB
- Depth, 0 → 100: level +3.4 → +3.9 dB; below 80 Hz −29.6 → −25.3 dB; 80–250 Hz −7.0 → −3.2 dB; hits' peak-to-average +11.9 → +10.2 dB
- Output, -24.0 → 24.0: level −20.2 → +27.8 dB; noise with no input -139 → -88 dBFS
- Speed, 0.0 → 100.0: level +3.8 → −11.0 dB; loud-against-quiet gain −3.8 → +8.3 dB; above 8 kHz −23.3 → −27.1 dB; 2.5–8 kHz +6.1 → +2.7 dB
- No measurable change on this signal: Volume Lead, Treble Lead, Middle Lead, Bass Lead, Auto Input, Auto Input Timer, IR_Brows_Timer1

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PRS Archon Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/prs-dallas
tags: ["plugin-knowledge","plugin::waves/prs-dallas","category::guitar","vendor::Waves","fx::VST3: PRS Dallas Mono (Waves)","fx::PRS Dallas Mono","fx::PRS Dallas","fx::VST3: PRS Dallas Mono/Stereo (Waves)","fx::PRS Dallas Mono/Stereo"]
-->
# PRS Dallas

**Category:** guitar · **Vendor:** Waves

## What it does

Clean, balanced single-channel PRS Dallas amplifier model with organic overdrive, spring reverb, and cabinet

## Usage

- Use Auto Input with normal playing, then audition cabinet choices and adjust amp tone in the mix.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Auto Input, Cabinet Loader, Air, Reverb, Output

## Controls read in REAPER

165 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Air: 0.0 to 100.0 (default 86.0)
- Amp On/Off: On to Off (default On)
- Input: -20.0 to 20.0 (default 0.0)
- Volume: 0 to 100 (default 30)
- Treble: 0 to 100 (default 63)
- Middle: 0 to 100 (default 63)
- Bass: 0 to 100 (default 20)
- Bright: Off to On (default Off)
- Master: 0 to 100 (default 97)
- Output: -24.0 to 24.0 (default 0.0)
- Bias: 0.0 to 100.0 (default 29.9)
- SAG: 0.0 to 100.0 (default 0.0)
- Speed: 0.0 to 100.0 (default 5.5)
- Gate: -60.0 to 0.0 (default -60.0)
- Pan1: -50.0 to 50.0 (default 0.0)
- Pan2: -50.0 to 50.0 (default 0.0)
- Excursion: 0.0 to 100.0 (default 26.0)
- Auto Input: Off to On (default Off)
- Auto Input Timer: 2.5 to 10 (default 10)
- IR_Brows_Timer1: 2.5 to 10 (default 2.5)
- IR_Brows_Timer2: 2.5 to 10 (default 2.5)
- Tuner: On to Mute (default Off)
- Boost: On to Off (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −8.5 dB on the quiet noise and −9.8 dB on the loud noise; so it turns loud input down by 1.4 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −25.8 dB above 8 kHz, −18.8 dB below 80 Hz, +3.6 dB 0.8–2.5 kHz, +2.7 dB 2.5–8 kHz; 2.4 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +8.3 dB (peaks sharper or body reduced); rings on for about 750 ms after the input stops; stereo side level −4.8 dB against the middle (narrower); output late by 18 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Air, 0.0 → 100.0: level −9.0 → −8.5 dB; stereo side −49.3 → −4.8 dB
- Input, -20.0 → 20.0: level −28.4 → +4.8 dB; loud-against-quiet gain +0.1 → −11.0 dB; distortion 0.21 → 20 %; hits' peak-to-average +9.8 → +2.1 dB; tail 670 → 1520 ms
- Volume, 0 → 100: level −60.9 → +4.6 dB; loud-against-quiet gain +0.1 → −11.1 dB; distortion 0.99 → 22 %; hits' peak-to-average +9.8 → −0.6 dB; tail 0 → 1720 ms
- Treble, 0 → 100: level −9.9 → −0.7 dB; loud-against-quiet gain −0.6 → −7.5 dB; distortion 1.9 → 8.0 %; 80–250 Hz +3.0 → −8.7 dB; below 80 Hz −17.1 → −28.4 dB; tail 880 → 1190 ms; stereo side −4.1 → −6.4 dB; delay 37 → 17 samples
- Middle, 0 → 100: level −15.7 → −7.8 dB; loud-against-quiet gain −0.2 → −1.6 dB; above 8 kHz −24.1 → −26.0 dB
- Bass, 0 → 100: level −9.5 → −7.3 dB; below 80 Hz −22.0 → −11.1 dB; 80–250 Hz −1.7 → +4.6 dB; hits' peak-to-average +10.2 → +2.6 dB
- Output, -24.0 → 24.0: level −32.5 → +15.6 dB; noise with no input -130 → -80 dBFS
- Speed, 0.0 → 100.0: level −8.5 → −27.2 dB; loud-against-quiet gain −1.4 → +13.1 dB; 80–250 Hz +1.3 → −9.5 dB; 250–800 Hz +0.3 → −9.9 dB; noise with no input -98 → -216 dBFS
- Tuner, On → Mute: silent at its lowest setting
- Boost, On → Off: level −2.1 → −8.5 dB; loud-against-quiet gain −4.3 → −1.4 dB; distortion 18 → 2.4 %; above 8 kHz −49.5 → −25.8 dB; below 80 Hz −30.1 → −18.8 dB; hits' peak-to-average +11.5 → +8.3 dB
- No measurable change on this signal: Auto Input, Auto Input Timer, IR_Brows_Timer1, IR_Brows_Timer2, Shape, Level, Gain

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PRS Dallas Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/prs-v9
tags: ["plugin-knowledge","plugin::waves/prs-v9","category::guitar","vendor::Waves","fx::VST3: PRS V9 Mono (Waves)","fx::PRS V9 Mono","fx::PRS V9","fx::VST3: PRS V9 Mono/Stereo (Waves)","fx::PRS V9 Mono/Stereo"]
-->
# PRS V9

**Category:** guitar · **Vendor:** Waves

## What it does

Single-channel PRS Blue Sierra V9 prototype model for focused classic/vintage rock tones and deep low end, with cabinet

## Usage

- Recalibrate input when changing amp models and compare cabinet blends at consistent output level.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Auto Input, Cabinet Loader, Air, Gain Stage, Output

## Controls read in REAPER

169 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Air: 0.0 to 100.0 (default 86.6)
- Amp On/Off: On to Off (default On)
- Input: -20.0 to 20.0 (default 0.0)
- Volume: 0 to 100 (default 49)
- Treble: 0 to 100 (default 49)
- Middle: 0 to 100 (default 42)
- Bass: 0 to 100 (default 77)
- Bright: Off to On (default On)
- Presence: 0 to 100 (default 39)
- Master: 0 to 100 (default 100)
- Output: -24.0 to 24.0 (default 0.1)
- Bias: 0.0 to 100.0 (default 29.9)
- SAG: 0.0 to 100.0 (default 10.6)
- Speed: 0.0 to 100.0 (default 5.5)
- Gate: -60.0 to 0.0 (default -60.0)
- Pan1: -50.0 to 50.0 (default 0.0)
- Pan2: -50.0 to 50.0 (default 0.0)
- Excursion: 0.0 to 100.0 (default 25.0)
- Auto Input: Off to On (default Off)
- Auto Input Timer: 2.5 to 10 (default 5)
- IR_Brows_Timer1: 2.5 to 10 (default 2.5)
- IR_Brows_Timer2: 2.5 to 10 (default 2.5)
- Tuner: On to Mute (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +5.8 dB on the quiet noise and +1.8 dB on the loud noise; so it turns loud input down by 4.0 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −25.4 dB above 8 kHz, −19.4 dB below 80 Hz, −5.5 dB 250–800 Hz, +5.5 dB 0.8–2.5 kHz; 6.3 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +9.0 dB (peaks sharper or body reduced); stereo side level −5.9 dB against the middle (narrower); adds its own noise or signal with no input (−97 dBFS); output late by 19 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Air, 0.0 → 100.0: stereo side −49.2 → −5.4 dB; noise with no input -111 → -96 dBFS
- Input, -20.0 → 20.0: level −13.4 → +14.9 dB; loud-against-quiet gain +0.1 → −10.8 dB; distortion 0.49 → 67 %; hits' peak-to-average +11.8 → −4.3 dB
- Volume, 0 → 100: level −55.6 → +16.5 dB; loud-against-quiet gain +0.2 → −9.8 dB; distortion 5.9 → 56 %; above 8 kHz −19.2 → −33.7 dB; below 80 Hz −20.8 → −14.6 dB; hits' peak-to-average +12.7 → −0.3 dB; stereo side −6.2 → −4.7 dB
- Treble, 0 → 100: level +5.6 → +7.9 dB; loud-against-quiet gain −3.8 → −6.2 dB; below 80 Hz −18.9 → −23.5 dB; 80–250 Hz −2.6 → −7.2 dB
- Middle, 0 → 100: level +2.4 → +5.2 dB; loud-against-quiet gain −2.2 → −3.6 dB; 250–800 Hz −11.5 → −6.3 dB; below 80 Hz −14.8 → −18.1 dB
- Bass, 0 → 100: level −1.9 → +6.0 dB; loud-against-quiet gain −1.2 → −3.9 dB; below 80 Hz −25.7 → −16.3 dB; 80–250 Hz −6.6 → −0.1 dB; hits' peak-to-average +13.5 → +6.3 dB
- Presence, 0 → 100: level +4.4 → +10.0 dB; loud-against-quiet gain −3.4 → −6.9 dB; below 80 Hz −17.7 → −24.2 dB; 80–250 Hz −1.5 → −7.4 dB; hits' peak-to-average +8.0 → +9.9 dB
- Output, -24.0 → 24.0: level −18.3 → +29.7 dB; noise with no input -121 → -73 dBFS
- Speed, 0.0 → 100.0: level +5.8 → −12.9 dB; loud-against-quiet gain −4.1 → +11.5 dB; below 80 Hz −19.0 → −25.3 dB; 80–250 Hz −3.0 → −8.6 dB; noise with no input -88 → -216 dBFS
- Tuner, On → Mute: silent at its lowest setting
- Boost, On → Off: level +13.7 → +5.8 dB; loud-against-quiet gain −6.4 → −4.0 dB; distortion 73 → 6.3 %; above 8 kHz −45.6 → −25.4 dB; below 80 Hz −37.9 → −19.4 dB; hits' peak-to-average +12.7 → +9.0 dB
- No measurable change on this signal: Auto Input, Auto Input Timer, IR_Brows_Timer1, IR_Brows_Timer2, Boost Lead, Shape

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PRS V9 Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ps22-split
tags: ["plugin-knowledge","plugin::waves/ps22-split","category::stereo-imager","vendor::Waves","fx::VST3: PS22 Split Mono/Stereo (Waves)","fx::PS22 Split Mono/Stereo","fx::PS22 Split","fx::VST3: PS22 Split Stereo (Waves)","fx::PS22 Split Stereo"]
-->
# PS22 Split

**Category:** stereo-imager · **Vendor:** Waves

## What it does

PS22 component using a more pronounced left/right split distribution than the smooth

## Usage

- Audition the split in context and in mono; keep its left/right movement from distracting from central elements.

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -24.0 dB to 0.0 dB (default 0.0 dB)
- Rotation: -45.0 Deg to 45.0 Deg (default 0.0 Deg)
- Spread: 0.00 to 1.20 (default 0.60)
- Freq: 32 Hz to 16384 Hz (default 251 Hz)
- Shape: 0.00 to 1.25 (default 0.85)
- FCenter: 32 Hz to 16384 Hz (default 724 Hz)
- FDensity: -0.85 to 0.85 (default 0.00)
- Sweeps: 2 to 22 (default 10)
- Tweak: -1.000 to 1.000 (default 0.000)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −3.1 dB on the quiet noise and −3.0 dB on the loud noise; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); output no longer lines up with the input (pitch, time or heavy processing).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -24.0 dB → 0.0 dB: level −27.1 → −3.1 dB
- Freq, 32 Hz → 16384 Hz: stereo side +1.9 → −11.0 dB
- Shape, 0.00 → 1.25: stereo side −1.0 → +0.7 dB
- Rotation, -45.0 Deg → 45.0 Deg: 80–250 Hz −1.4 → −3.3 dB; left/right balance +7.9 → −7.9 dB
- Spread, 0.00 → 1.20: 0.8–2.5 kHz +0.8 → −1.5 dB; above 8 kHz +0.7 → −1.6 dB; hits' peak-to-average −1.6 → +0.4 dB; stereo side −52.1 → +3.7 dB
- Sweeps, 2 → 22: left/right balance +4.3 → +0.0 dB
- No measurable change on this signal: FCenter, FDensity, Tweak

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PS22 Split Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ps22-spread
tags: ["plugin-knowledge","plugin::waves/ps22-spread","category::stereo-imager","vendor::Waves","fx::VST3: PS22 Spread Mono/Stereo (Waves)","fx::PS22 Spread Mono/Stereo","fx::PS22 Spread","fx::VST3: PS22 Spread Stereo (Waves)","fx::PS22 Spread Stereo"]
-->
# PS22 Spread

**Category:** stereo-imager · **Vendor:** Waves

## What it does

PS22 StereoMaker component distributing sound smoothly across the stereo stage, with additional low-frequency spreading.

## Usage

- Use modest spread first and check mono compatibility and bass position before widening further.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Width, Rotation, Spread, Frequency, LFspread

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -24.0 dB to 0.0 dB (default 0.0 dB)
- Rotation: -45.0 Deg to 45.0 Deg (default 0.0 Deg)
- Spread: 0.00 to 1.20 (default 0.60)
- Freq: 32 Hz to 16384 Hz (default 251 Hz)
- LFSpread: x 0.00 to x 3.00 (default x 1.50)
- FCenter: 32 Hz to 16384 Hz (default 724 Hz)
- FDensity: -0.85 to 0.85 (default 0.00)
- Sweeps: 2 to 22 (default 16)
- Tweak: -1.000 to 1.000 (default 0.000)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −3.1 dB on the quiet noise and −3.0 dB on the loud noise; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); output no longer lines up with the input (pitch, time or heavy processing).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -24.0 dB → 0.0 dB: level −27.1 → −3.1 dB
- Freq, 32 Hz → 16384 Hz: stereo side +0.1 → +2.8 dB
- Rotation, -45.0 Deg → 45.0 Deg: below 80 Hz −1.3 → −5.2 dB; 250–800 Hz −3.2 → −1.6 dB; left/right balance +6.9 → −6.9 dB
- Spread, 0.00 → 1.20: 80–250 Hz +0.8 → −2.2 dB; 250–800 Hz +0.7 → −1.7 dB; stereo side −52.1 → +6.0 dB
- LFSpread, x 0.00 → x 3.00: 80–250 Hz +0.7 → −1.8 dB; below 80 Hz +0.2 → −1.4 dB; stereo side −2.5 → +3.3 dB
- Sweeps, 2 → 22: hits' peak-to-average +1.4 → −0.5 dB; stereo side +3.8 → +1.5 dB; left/right balance +7.9 → −0.5 dB
- No measurable change on this signal: FCenter, FDensity, Tweak

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PS22 Spread Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ps22-spread-10
tags: ["plugin-knowledge","plugin::waves/ps22-spread-10","category::stereo-imager","vendor::Waves","fx::VST3: PS22 Spread(10) Mono/Stereo (Waves)","fx::PS22 Spread(10) Mono/Stereo","fx::PS22 Spread(10)","fx::VST3: PS22 Spread(10) Stereo (Waves)","fx::PS22 Spread(10) Stereo"]
-->
# PS22 Spread(10)

**Category:** stereo-imager · **Vendor:** Waves

## What it does

Lower-DSP PS22 Spread component using ten sweeps for smooth stereo-stage spreading.

## Usage

- Check the resulting image and bass in mono; use only enough spreading for the part to fit.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Width, Rotation, Spread, Frequency, LFspread

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -24.0 dB to 0.0 dB (default 0.0 dB)
- Rotation: -45.0 Deg to 45.0 Deg (default 0.0 Deg)
- Spread: 0.00 to 1.20 (default 0.60)
- Freq: 32 Hz to 16384 Hz (default 251 Hz)
- LFSpread: x 0.00 to x 3.00 (default x 1.50)
- FCenter: 32 Hz to 16384 Hz (default 724 Hz)
- FDensity: -0.85 to 0.85 (default 0.00)
- Sweeps: 2 to 22 (default 10)
- Tweak: -1.000 to 1.000 (default 0.000)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −3.1 dB on the quiet noise and −3.0 dB on the loud noise; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −1.2 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -24.0 dB → 0.0 dB: level −27.1 → −3.1 dB
- Freq, 32 Hz → 16384 Hz: stereo side +0.2 → +3.0 dB
- Rotation, -45.0 Deg → 45.0 Deg: 250–800 Hz −1.3 → −3.6 dB; left/right balance +6.6 → −6.6 dB
- Spread, 0.00 → 1.20: 80–250 Hz +0.8 → −2.7 dB; below 80 Hz +0.2 → −2.6 dB; stereo side −52.1 → +6.4 dB
- LFSpread, x 0.00 → x 3.00: 80–250 Hz +0.7 → −2.3 dB; below 80 Hz +0.2 → −2.5 dB; stereo side −2.5 → +3.8 dB
- FDensity, -0.85 → 0.85: delay 4 → 170 samples
- Sweeps, 2 → 22: below 80 Hz −2.4 → −0.8 dB; hits' peak-to-average +1.4 → −1.2 dB; stereo side +3.8 → +1.3 dB; left/right balance +7.9 → −0.2 dB
- No measurable change on this signal: FCenter, Tweak

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PS22 Spread(10) Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ps22-xsplit
tags: ["plugin-knowledge","plugin::waves/ps22-xsplit","category::stereo-imager","vendor::Waves","fx::VST3: PS22 XSplit Mono/Stereo (Waves)","fx::PS22 XSplit Mono/Stereo","fx::PS22 XSplit","fx::VST3: PS22 XSplit Stereo (Waves)","fx::PS22 XSplit Stereo"]
-->
# PS22 XSplit

**Category:** stereo-imager · **Vendor:** Waves

## What it does

Installed PS22 XSplit component from the StereoMaker family; the available manual does not explain this component's specific difference.

## Usage

- Compare with PS22 Split using the same source and verify its behavior in the plugin before relying on component-specific processing.

## Learned notes

**Gotchas:** Local PS22 manual documents Spread and Split but does not identify the XSplit component-specific algorithm or controls.

## Controls read in REAPER

145 automatable parameters; 12 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -24.0 dB to 0.0 dB (default 0.0 dB)
- Rotation: -45.0 Deg to 45.0 Deg (default 0.0 Deg)
- Spread: 0.00 to 1.20 (default 0.60)
- Freq: 32 Hz to 16384 Hz (default 251 Hz)
- Shape: 0.00 to 1.25 (default 0.85)
- FCenter: 32 Hz to 16384 Hz (default 724 Hz)
- FDensity: -0.85 to 0.85 (default 0.00)
- Sweeps: 2 to 22 (default 10)
- Tweak: -1.000 to 1.000 (default 0.000)
- Delay: 5.00 ms to 20.00 ms (default 6.01 ms)
- X Feed: x 0.00 db to x 1.00 db (default x 1.00 db)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −3.1 dB on the quiet noise and −3.0 dB on the loud noise; tone, relative to its overall level: −1.3 dB 2.5–8 kHz, −1.2 dB 0.8–2.5 kHz, −1.2 dB above 8 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −1.0 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); stereo side level +3.1 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -24.0 dB → 0.0 dB: level −27.1 → −3.1 dB
- Freq, 32 Hz → 16384 Hz: 0.8–2.5 kHz −1.2 → +0.8 dB; 2.5–8 kHz −1.3 → +0.6 dB; stereo side +4.0 → −7.8 dB
- Rotation, -45.0 Deg → 45.0 Deg: left/right balance +4.8 → −4.8 dB
- Spread, 0.00 → 1.20: 0.8–2.5 kHz +0.8 → −2.3 dB; 2.5–8 kHz +0.7 → −2.4 dB; stereo side −52.1 → +5.4 dB
- Sweeps, 2 → 22: hits' peak-to-average +1.6 → −1.0 dB; left/right balance +2.3 → −0.0 dB
- X Feed, x 0.00 db → x 1.00 db: stereo side 0.0 → +3.1 dB
- No measurable change on this signal: Shape, Delay, FCenter, FDensity, Tweak

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** limited information for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PS22 XSplit Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/pse
tags: ["plugin-knowledge","plugin::waves/pse","category::dynamics","vendor::Waves","fx::VST3: PSE Mono (Waves)","fx::PSE Mono","fx::PSE","fx::VST3: PSE Stereo (Waves)","fx::PSE Stereo"]
-->
# PSE

**Category:** dynamics · **Vendor:** Waves

## What it does

Primary Source Expander reduces spill and background when a microphone's wanted source is quiet, with optional sidechain ducking.

## Usage

- Set threshold and range so wanted quiet phrases remain intact; audition the filtered sidechain before enabling external ducking.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Threshold, Range, Release, Ducking, SC Source, SC Monitor, Sidechain HPF, Sidechain LPF

## Controls read in REAPER

145 automatable parameters; 12 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- SC Source: Int to Ext (default Int)
- SC Monitor: Off to On (default Off)
- HPF Freq: 16 Hz to 18000 Hz (default 60 Hz)
- Filter Link: Off to On (default Off)
- LPF Freq: 16 Hz to 18000 Hz (default 15000 Hz)
- Threshold: -60 dB to 0 dB (default -60 dB)
- Range: -60 dB to 0 dB (default 0 dB)
- Release: Slow to Fast (default Medium)
- Ducker On/Off: Off to On (default Off)
- DuckerGain: -60.0 dB to 12.0 dB (default -60.0 dB)
- Shift: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: HPF Freq, LPF Freq, Threshold, Range, Release, DuckerGain, SC Source, Ducker On/Off, Shift

**With Threshold at -25 dB** (so it works on this signal): passes the signal unchanged (difference below −80 dB).

- Range, -60 dB → 0 dB: level −1.1 → 0.0 dB; loud-against-quiet gain +1.1 → 0.0 dB
- No measurable change on this signal: Release, DuckerGain, HPF Freq, LPF Freq

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PSE Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/puigchild-660
tags: ["plugin-knowledge","plugin::waves/puigchild-660","category::dynamics","vendor::Waves","fx::VST3: PuigChild 660 Mono (Waves)","fx::PuigChild 660 Mono","fx::PuigChild 660"]
-->
# PuigChild 660

**Category:** dynamics · **Vendor:** Waves

## What it does

Single-channel modeled Fairchild-style tube compression from the PuigChild family.

## Usage

- Set input and threshold while watching reduction; audition time constants over full phrases because long releases affect subsequent passages.

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- OnOff: Off to On (default On)
- Mains: 60Hz to 50Hz (default Off)
- Input: 20 to 0 (default 12)
- Threshold: 0.0 to 10.0 (default 2.2)
- Time Constant: 1 to 6 (default 1)
- Output: -18.0 dB to 18.0 dB (default 0.3 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +1.3 dB on the quiet noise and −0.8 dB on the loud noise; so it turns loud input down by 2.0 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −2.7 dB below 80 Hz, +1.6 dB above 8 kHz, +1.4 dB 0.8–2.5 kHz, +1.3 dB 2.5–8 kHz; 0.29 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +2.4 dB (peaks sharper or body reduced); rings on for about 130 ms after the input stops; stereo side level −52.1 dB against the middle (narrower).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, 20 → 0: level −6.8 → +11.2 dB; loud-against-quiet gain +0.0 → −7.7 dB; distortion 0.13 → 0.86 %; hits' peak-to-average +2.3 → +7.2 dB
- Threshold, 0.0 → 10.0: level +1.3 → −2.2 dB; loud-against-quiet gain +0.3 → −8.4 dB; hits' peak-to-average +1.6 → +9.1 dB
- Output, -18.0 dB → 18.0 dB: level −17.0 → +19.0 dB
- OnOff, Off → On: level −1.0 → +1.3 dB; loud-against-quiet gain +0.3 → −2.0 dB
- No measurable change on this signal: Time Constant, Mains

**With Threshold at 0.0** (so it works on this signal): level +1.3 dB on the quiet noise and +1.6 dB on the loud noise; tone, relative to its overall level: −2.7 dB below 80 Hz, +1.6 dB above 8 kHz, +1.4 dB 0.8–2.5 kHz, +1.3 dB 2.5–8 kHz; 0.29 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +1.6 dB (peaks sharper or body reduced); rings on for about 140 ms after the input stops; stereo side level −52.1 dB against the middle (narrower).

- Output, -18.0 dB → 18.0 dB: level −17.0 → +19.0 dB
- Input, 20 → 0: level −6.8 → +13.6 dB; distortion 0.13 → 0.71 %; hits' peak-to-average +2.2 → +0.7 dB; tail 50 → 230 ms
- OnOff, Off → On: level −1.0 → +1.3 dB
- No measurable change on this signal: Time Constant, Mains

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PuigChild 660 Mono (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/puigchild-670
tags: ["plugin-knowledge","plugin::waves/puigchild-670","category::dynamics","vendor::Waves","fx::VST3: PuigChild 670 Stereo (Waves)","fx::PuigChild 670 Stereo","fx::PuigChild 670"]
-->
# PuigChild 670

**Category:** dynamics · **Vendor:** Waves

## What it does

Two-channel modeled Fairchild-style tube compression with separate detection/compression paths and stereo operating options.

## Usage

- Choose the stereo mode deliberately and compare image stability; long release settings need auditioning over more than a short loop.

## Controls read in REAPER

145 automatable parameters; 12 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- OnOff: Off to On (default On)
- Link: Left/Right to Lat/Ver (default Linked)
- Mains: 60Hz to 50Hz (default Off)
- Left Input: 20 to 0 (default 12)
- Left Threshold: 0.0 to 10.0 (default 2.2)
- Left Time Constant: 1 to 6 (default 1)
- Left Output: -18.0 dB to 18.0 dB (default 0.3 dB)
- Right Input: 20 to 0 (default 12)
- Right Threshold: 0.0 to 10.0 (default 2.2)
- Right Time Constant: 1 to 6 (default 1)
- Right Output: -18.0 dB to 18.0 dB (default 0.3 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +1.3 dB on the quiet noise and −0.8 dB on the loud noise; so it turns loud input down by 2.1 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −2.9 dB below 80 Hz; 0.29 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +2.4 dB (peaks sharper or body reduced); rings on for about 130 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Left Input, 20 → 0: level −6.8 → +11.1 dB; loud-against-quiet gain −0.0 → −7.8 dB; distortion 0.13 → 0.86 %; hits' peak-to-average +2.3 → +7.2 dB
- Left Threshold, 0.0 → 10.0: level +1.3 → −2.3 dB; loud-against-quiet gain +0.3 → −8.4 dB; hits' peak-to-average +1.6 → +9.1 dB
- Left Output, -18.0 dB → 18.0 dB: level −17.0 → +19.0 dB
- OnOff, Off → On: level −1.0 → +1.3 dB; loud-against-quiet gain +0.3 → −2.1 dB
- No measurable change on this signal: Left Time Constant, Right Input, Right Threshold, Right Time Constant, Right Output, Mains

**With Left Threshold at 0.0, Right Threshold at 0.0** (so it works on this signal): level +1.3 dB on the quiet noise and +1.6 dB on the loud noise; tone, relative to its overall level: −2.9 dB below 80 Hz; 0.29 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +1.6 dB (peaks sharper or body reduced); rings on for about 140 ms after the input stops.

- Left Output, -18.0 dB → 18.0 dB: level −17.0 → +19.0 dB
- Left Input, 20 → 0: level −6.8 → +13.6 dB; distortion 0.13 → 0.71 %; hits' peak-to-average +2.2 → +0.7 dB; tail 50 → 230 ms
- No measurable change on this signal: Right Output, Left Time Constant, Right Input

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PuigChild 670 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/puigtec-eqp1a
tags: ["plugin-knowledge","plugin::waves/puigtec-eqp1a","category::eq","vendor::Waves","fx::VST3: PuigTec EQP1A Mono (Waves)","fx::PuigTec EQP1A Mono","fx::PuigTec EQP1A","fx::VST3: PuigTec EQP1A Stereo (Waves)","fx::PuigTec EQP1A Stereo"]
-->
# PuigTec EQP1A

**Category:** eq · **Vendor:** Waves

## What it does

Modeled Pultec EQP-1A program equalizer with low-frequency boost/attenuation and high-frequency boost/attenuation curves.

## Usage

- Try small boosts and cuts while matching level; simultaneous low boost and attenuation creates a shaped curve rather than simple cancellation.

## Controls read in REAPER

145 automatable parameters; 12 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- LowBoost: 0.0 to 11.0 (default 0.0)
- LowAtten: 0.0 to 11.0 (default 0.0)
- LowFrequency: 20Hz to 100Hz (default 100Hz)
- HiBoost: 0.0 to 11.0 (default 0.0)
- Bandwidth: 0.0 to 11.0 (default 0.0)
- HiFrequency: 3KHz to 16KHz (default 3KHz)
- HiAtten: 0.0 to 11.0 (default 0.0)
- AttenSelect: 5KHz to 20KHz (default 20KHz)
- Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Mains: Off to 50Hz (default Off)
- OnOff: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +1.0 dB on the quiet noise and +1.0 dB on the loud noise; tone flat within 1 dB in every band; 0.19 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- LowBoost, 0.0 → 11.0: level +1.0 → +11.7 dB; above 8 kHz −0.2 → −11.0 dB; 2.5–8 kHz +0.1 → −10.6 dB; hits' peak-to-average +0.9 → −2.4 dB
- LowAtten, 0.0 → 11.0: level +1.0 → −3.1 dB; below 80 Hz 0.0 → −15.8 dB; 80–250 Hz +0.1 → −12.7 dB; hits' peak-to-average +0.9 → +13.7 dB
- HiBoost, 0.0 → 11.0: level +1.0 → +10.1 dB; below 80 Hz 0.0 → −9.1 dB; 80–250 Hz +0.1 → −8.9 dB; hits' peak-to-average +0.9 → +8.9 dB
- Gain, -18.0 dB → 18.0 dB: level −17.0 → +18.9 dB; distortion 0.028 → 0.66 %
- HiAtten, 0.0 → 11.0: level +1.0 → −0.5 dB; above 8 kHz −0.2 → −11.4 dB; 2.5–8 kHz +0.1 → −3.9 dB; hits' peak-to-average +0.9 → −1.4 dB
- No measurable change on this signal: LowFrequency, Bandwidth, HiFrequency, AttenSelect, Mains, OnOff

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

## Earlier measurements

From offline renders in REAPER 7.83 on Windows (Waves 17.1 where it is a Waves plugin), mostly at 48 kHz, with synthetic tones, steps and bursts. Each figure is for the settings and signal named, not a general law.

- Active neutral is not identical to bypass: it added +0.944 dB / +13.718 degrees at 8 kHz (left) and +1.109 dB / +5.096 degrees at 3 kHz (right) in one test; with both low controls at zero the magnitude was 0.92-1.12 dB above host bypass across tested frequencies. Measure boost/cut relative to an active neutral render.
- High boost 6.0 at the 8 kHz selector: gain at 8 kHz was +5.269 dB at Bandwidth 0 and +3.165 dB at Bandwidth 11 (relative to active neutral). High Atten 4 at the 10 kHz selector gave -1.973 dB at 8 kHz and -2.283 dB at 20 kHz.
- Boost and attenuation combined are close to the product of the isolated complex responses (gain RMS error 0.046-0.053 dB, max 0.097 dB at 48 and 96 kHz); low boost 6.6 with low atten 3.6 at 100 Hz was similarly compared.
- High attenuation at the 20 kHz selector exceeded 12 dB at deep settings.
- The 20 kHz response differs between 48 and 96 kHz project rates (neutral 20 kHz gain +0.628 dB vs +0.728 dB, quieter fixture); the mismatch with a fitted bell model shrank at 96 kHz.
- Mains hum modelling: Mains Off gives digital zero on silent input; 50 Hz gave about -100.8 dBFS RMS with a -103.7 dBFS line; 60 Hz about -92.5 dBFS RMS with a -91.2 dBFS line (48 kHz, one window per setting). The line persisted with the internal On/Off switch off and with an On-Off-On envelope, and the Mains switch was restored after project reopen (60 Hz level varied by at most 0.285 dB / 2.144 degrees between renders).
- Gain control moved the 1 kHz line +5.991 dB and -5.995 dB for +6/-6 dB.
- Bandwidth automation from REAPER's envelope: the first stereo PCM change appeared 239 frames (0 to 11) or 387 frames (11 to 0) before the envelope point, and exact PCM match with the new endpoint began 645 or 708 frames after it; settled left/right gain change was -2.10047 / +0.13084 dB. Two runs of the same envelope were identical.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PuigTec EQP1A Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/puigtec-meq5
tags: ["plugin-knowledge","plugin::waves/puigtec-meq5","category::eq","vendor::Waves","fx::VST3: PuigTec MEQ5 Mono (Waves)","fx::PuigTec MEQ5 Mono","fx::PuigTec MEQ5","fx::VST3: PuigTec MEQ5 Stereo (Waves)","fx::PuigTec MEQ5 Stereo"]
-->
# PuigTec MEQ5

**Category:** eq · **Vendor:** Waves

## What it does

Modeled Pultec MEQ-5 for broad midrange peak and dip shaping.

## Usage

- Use broad, small moves to place a source in the mix and compare against bypass at matched level.

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- LM Frequency: 200Hz to 1000Hz (default 500Hz)
- LM Peak: 0.0 to 11.0 (default 0.0)
- Mid Frequency: 200Hz to 7KHz (default 1.5KHz)
- Mid Dip: 0.0 to 11.0 (default 0.0)
- HM Frequency: 1.5KHz to 5KHz (default 3KHz)
- HM Peak: 0.0 to 11.0 (default 0.0)
- Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Mains: Off to 50Hz (default Off)
- OnOff: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.1 dB on the quiet noise and +0.1 dB on the loud noise; tone flat within 1 dB in every band; 0.17 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +1.3 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Mid Dip, 0.0 → 11.0: level +0.1 → −1.3 dB; 0.8–2.5 kHz 0.0 → −6.6 dB
- Gain, -18.0 dB → 18.0 dB: level −17.9 → +18.0 dB; distortion 0.025 → 0.64 %
- LM Peak, 0.0 → 11.0: level +0.1 → +4.5 dB; 250–800 Hz 0.0 → +4.9 dB; above 8 kHz 0.0 → −4.3 dB
- HM Peak, 0.0 → 11.0: level +0.1 → +2.1 dB; 2.5–8 kHz 0.0 → +3.6 dB; below 80 Hz +0.1 → −1.9 dB
- No measurable change on this signal: LM Frequency, Mid Frequency, HM Frequency, Mains, OnOff

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

## Earlier measurements

From offline renders in REAPER 7.83 on Windows (Waves 17.1 where it is a Waves plugin), mostly at 48 kHz, with synthetic tones, steps and bursts. Each figure is for the settings and signal named, not a general law.

- With both selectors at 4 kHz, Peak dial 1.2 gave +0.186 dB and Dip dial 3.6 gave -2.348 dB at 4 kHz (relative to active neutral); combined -2.159 dB. At Peak 8.0 / Dip 8.0 the isolated values were +5.112 and -9.790 dB, the joint response -4.389 dB versus -4.678 dB from summing the dB values (+0.289 dB residual).
- Output Gain host values: normalized 0, 0.25, 0.5, 0.75, 1 display -18, -9, 0, +9, +18 dB; 0.375 displays -4.5 dB and measured -4.499 to -4.496 dB. Across five gain settings the maximum gain error was 0.0564 dB (neutral, louder input).
- Mains lines in silence: 50 Hz about -104.3 / -103.0 dBFS (L/R peak), 60 Hz about -90.3 dBFS; the right-minus-left phase of the 50 Hz line varied -6.67 to +4.53 degrees across windows.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PuigTec MEQ5 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/q-capture
tags: ["plugin-knowledge","plugin::waves/q-capture","category::analyzer","vendor::Waves","fx::VST3: Q-Capture Mono (Waves)","fx::Q-Capture Mono","fx::Q-Capture"]
-->
# Q-Capture

**Category:** analyzer · **Vendor:** Waves

## What it does

Mono measurement companion to Q-Clone that sends a test signal through external EQ and analyzes the returned response.

## Usage

- Use a dedicated hardware loop and keep the test signal out of normal monitoring; capture only linear EQ behavior, not compression or distortion.

## Controls read in REAPER

135 automatable parameters; 2 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Headroom: -32.0 dB to 0.0 dB (default -14.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +3.9 dB on the quiet noise and −8.4 dB on the loud noise; so it turns loud input down by 12.3 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 160 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −4.3 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); rings on for about 1840 ms after the input stops; stereo side level −52.1 dB against the middle (narrower); adds its own noise or signal with no input (−23 dBFS).

**One control at a time, lowest → highest, the rest at their defaults:**

- Headroom, -32.0 dB → 0.0 dB: silent at both ends

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q-Capture Mono (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/q-clone
tags: ["plugin-knowledge","plugin::waves/q-clone","category::eq","vendor::Waves","fx::VST3: Q-Clone Mono (Waves)","fx::Q-Clone Mono","fx::Q-Clone","fx::VST3: Q-Clone Stereo (Waves)","fx::Q-Clone Stereo"]
-->
# Q-Clone

**Category:** eq · **Vendor:** Waves

## What it does

EQ sampling processor applying captured hardware EQ magnitude and phase response; nonlinear distortion and noise are not cloned.

## Usage

- Use a preset or correctly routed Q-Capture loop, then Hold the response before normal playback.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Capture, Hold

## Controls read in REAPER

139 automatable parameters; 6 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Scale: 30db to 16db (default 16db)
- Gain: -48.0 dB to 12.0 dB (default 0.0 dB)
- Capture: Off to On (default Off)
- Hold: Off to On (default On)
- Add: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Gain, -48.0 dB → 12.0 dB: level −48.0 → +12.0 dB; hits' peak-to-average 0.0 → −5.3 dB
- No measurable change on this signal: Scale, Capture, Hold, Add

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q-Clone Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/q1
tags: ["plugin-knowledge","plugin::waves/q1","category::eq","vendor::Waves","fx::VST3: Q1 Mono (Waves)","fx::Q1 Mono","fx::Q1","fx::VST3: Q1 Stereo (Waves)","fx::Q1 Stereo"]
-->
# Q1

**Category:** eq · **Vendor:** Waves

## What it does

1-band component of Waves Q paragraphic EQ, with selectable filter types and gain, frequency, and

## Usage

- Use narrow cuts only where a resonance is audible, keep boosts restrained, and compare at matched level.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Band gain, Band frequency, Q, Filter type, Trim

## Controls read in REAPER

146 automatable parameters; 13 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band 1 On/Off: Out to In (default Out)
- Band 1 Type: Bell to PQ-Bell (default Bell)
- Band 1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Frq: 16 Hz to 21357 Hz (default 31 Hz)
- Band 1 Q: 0.5 to 100.0 (default 7.0)
- In Gain Left: -24.0 dB to 0.0 dB (default 0.0 dB)
- In Gain Right: -24.0 dB to 0.0 dB (default 0.0 dB)
- Out Gain Left: -24.0 dB to 12.0 dB (default 0.0 dB)
- Out Gain Right: -24.0 dB to 12.0 dB (default 0.0 dB)
- Inv L: + to - (default +)
- Inv R: + to - (default +)
- Precision Mode: Precision X1 to Precision X2 (default Precision X2)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- In Gain Left, -24.0 dB → 0.0 dB: level −24.0 → 0.0 dB
- In Gain Right, -24.0 dB → 0.0 dB: level −24.0 → 0.0 dB
- Out Gain Left, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- Out Gain Right, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- No measurable change on this signal: Band 1 Type, Band 1 Gain, Precision Mode, Band 1 On/Off, Band 1 Frq, Band 1 Q, Inv L, Inv R

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q1 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/q10
tags: ["plugin-knowledge","plugin::waves/q10","category::eq","vendor::Waves","fx::VST3: Q10 Mono (Waves)","fx::Q10 Mono","fx::Q10","fx::VST3: Q10 Stereo (Waves)","fx::Q10 Stereo"]
-->
# Q10

**Category:** eq · **Vendor:** Waves

## What it does

10-band component of Waves Q paragraphic EQ, with selectable filter types and gain, frequency, and

## Usage

- Use narrow cuts only where a resonance is audible, keep boosts restrained, and compare at matched level.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Band gain, Band frequency, Q, Filter type, Trim

## Controls read in REAPER

191 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band 1 On/Off: Out to In (default Out)
- Band 1 Type: Bell to PQ-Bell (default Bell)
- Band 1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Frq: 16 Hz to 21357 Hz (default 31 Hz)
- Band 1 Q: 0.5 to 100.0 (default 7.0)
- Band 2 On/Off: Out to In (default Out)
- Band 2 Type: Bell to PQ-Bell (default Bell)
- Band 2 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 2 Frq: 16 Hz to 21357 Hz (default 62 Hz)
- Band 2 Q: 0.5 to 100.0 (default 7.0)
- Band 3 On/Off: Out to In (default Out)
- Band 3 Type: Bell to PQ-Bell (default Bell)
- Band 3 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 3 Frq: 16 Hz to 21357 Hz (default 125 Hz)
- Band 3 Q: 0.5 to 100.0 (default 7.0)
- Band 4 On/Off: Out to In (default Out)
- Band 4 Type: Bell to PQ-Bell (default Bell)
- Band 4 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 4 Frq: 16 Hz to 21357 Hz (default 250 Hz)
- Band 4 Q: 0.5 to 100.0 (default 7.0)
- Band 5 On/Off: Out to In (default Out)
- Band 5 Type: Bell to PQ-Bell (default Bell)
- Band 5 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: Band 1 Type, Band 1 Gain, Band 2 Type, Band 2 Gain, Band 3 Type, Band 3 Gain, Band 4 Type, Band 4 Gain, Band 5 Type, Band 5 Gain, Band 6 Type, Band 6 Gain, Band 7 Type, Band 7 Gain, Band 8 Type, Band 8 Gain, Band 9 Type

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q10 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/q2
tags: ["plugin-knowledge","plugin::waves/q2","category::eq","vendor::Waves","fx::VST3: Q2 Mono (Waves)","fx::Q2 Mono","fx::Q2","fx::VST3: Q2 Stereo (Waves)","fx::Q2 Stereo"]
-->
# Q2

**Category:** eq · **Vendor:** Waves

## What it does

2-band component of Waves Q paragraphic EQ, with selectable filter types and gain, frequency, and

## Usage

- Use narrow cuts only where a resonance is audible, keep boosts restrained, and compare at matched level.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Band gain, Band frequency, Q, Filter type, Trim

## Controls read in REAPER

151 automatable parameters; 18 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band 1 On/Off: Out to In (default Out)
- Band 1 Type: Bell to PQ-Bell (default Bell)
- Band 1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Frq: 16 Hz to 21357 Hz (default 31 Hz)
- Band 1 Q: 0.5 to 100.0 (default 7.0)
- Band 2 On/Off: Out to In (default Out)
- Band 2 Type: Bell to PQ-Bell (default Bell)
- Band 2 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 2 Frq: 16 Hz to 21357 Hz (default 62 Hz)
- Band 2 Q: 0.5 to 100.0 (default 7.0)
- In Gain Left: -24.0 dB to 0.0 dB (default 0.0 dB)
- In Gain Right: -24.0 dB to 0.0 dB (default 0.0 dB)
- Out Gain Left: -24.0 dB to 12.0 dB (default 0.0 dB)
- Out Gain Right: -24.0 dB to 12.0 dB (default 0.0 dB)
- Inv L: + to - (default +)
- Inv R: + to - (default +)
- Precision Mode: Precision X1 to Precision X2 (default Precision X2)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- In Gain Left, -24.0 dB → 0.0 dB: level −24.0 → 0.0 dB
- In Gain Right, -24.0 dB → 0.0 dB: level −24.0 → 0.0 dB
- Out Gain Left, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- Out Gain Right, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- No measurable change on this signal: Band 1 Type, Band 1 Gain, Band 2 Type, Band 2 Gain, Precision Mode, Band 1 On/Off, Band 1 Frq, Band 1 Q, Band 2 On/Off, Band 2 Frq, Band 2 Q, Inv L, Inv R

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q2 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/q3
tags: ["plugin-knowledge","plugin::waves/q3","category::eq","vendor::Waves","fx::VST3: Q3 Mono (Waves)","fx::Q3 Mono","fx::Q3","fx::VST3: Q3 Stereo (Waves)","fx::Q3 Stereo"]
-->
# Q3

**Category:** eq · **Vendor:** Waves

## What it does

3-band component of Waves Q paragraphic EQ, with selectable filter types and gain, frequency, and

## Usage

- Use narrow cuts only where a resonance is audible, keep boosts restrained, and compare at matched level.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Band gain, Band frequency, Q, Filter type, Trim

## Controls read in REAPER

156 automatable parameters; 23 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band 1 On/Off: Out to In (default Out)
- Band 1 Type: Bell to PQ-Bell (default Bell)
- Band 1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Frq: 16 Hz to 21357 Hz (default 31 Hz)
- Band 1 Q: 0.5 to 100.0 (default 7.0)
- Band 2 On/Off: Out to In (default Out)
- Band 2 Type: Bell to PQ-Bell (default Bell)
- Band 2 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 2 Frq: 16 Hz to 21357 Hz (default 62 Hz)
- Band 2 Q: 0.5 to 100.0 (default 7.0)
- Band 3 On/Off: Out to In (default Out)
- Band 3 Type: Bell to PQ-Bell (default Bell)
- Band 3 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 3 Frq: 16 Hz to 21357 Hz (default 125 Hz)
- Band 3 Q: 0.5 to 100.0 (default 7.0)
- In Gain Left: -24.0 dB to 0.0 dB (default 0.0 dB)
- In Gain Right: -24.0 dB to 0.0 dB (default 0.0 dB)
- Out Gain Left: -24.0 dB to 12.0 dB (default 0.0 dB)
- Out Gain Right: -24.0 dB to 12.0 dB (default 0.0 dB)
- Inv L: + to - (default +)
- Inv R: + to - (default +)
- Precision Mode: Precision X1 to Precision X2 (default Precision X2)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- In Gain Left, -24.0 dB → 0.0 dB: level −24.0 → 0.0 dB
- In Gain Right, -24.0 dB → 0.0 dB: level −24.0 → 0.0 dB
- Out Gain Left, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- Out Gain Right, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- No measurable change on this signal: Band 1 Type, Band 1 Gain, Band 2 Type, Band 2 Gain, Band 3 Type, Band 3 Gain, Precision Mode, Band 1 On/Off, Band 1 Frq, Band 1 Q, Band 2 On/Off, Band 2 Frq, Band 2 Q

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q3 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/q4
tags: ["plugin-knowledge","plugin::waves/q4","category::eq","vendor::Waves","fx::VST3: Q4 Mono (Waves)","fx::Q4 Mono","fx::Q4","fx::VST3: Q4 Stereo (Waves)","fx::Q4 Stereo"]
-->
# Q4

**Category:** eq · **Vendor:** Waves

## What it does

4-band component of Waves Q paragraphic EQ, with selectable filter types and gain, frequency, and

## Usage

- Use narrow cuts only where a resonance is audible, keep boosts restrained, and compare at matched level.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Band gain, Band frequency, Q, Filter type, Trim

## Controls read in REAPER

161 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band 1 On/Off: Out to In (default Out)
- Band 1 Type: Bell to PQ-Bell (default Bell)
- Band 1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Frq: 16 Hz to 21357 Hz (default 31 Hz)
- Band 1 Q: 0.5 to 100.0 (default 7.0)
- Band 2 On/Off: Out to In (default Out)
- Band 2 Type: Bell to PQ-Bell (default Bell)
- Band 2 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 2 Frq: 16 Hz to 21357 Hz (default 62 Hz)
- Band 2 Q: 0.5 to 100.0 (default 7.0)
- Band 3 On/Off: Out to In (default Out)
- Band 3 Type: Bell to PQ-Bell (default Bell)
- Band 3 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 3 Frq: 16 Hz to 21357 Hz (default 125 Hz)
- Band 3 Q: 0.5 to 100.0 (default 7.0)
- Band 4 On/Off: Out to In (default Out)
- Band 4 Type: Bell to PQ-Bell (default Bell)
- Band 4 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 4 Frq: 16 Hz to 21357 Hz (default 250 Hz)
- Band 4 Q: 0.5 to 100.0 (default 7.0)
- In Gain Left: -24.0 dB to 0.0 dB (default 0.0 dB)
- In Gain Right: -24.0 dB to 0.0 dB (default 0.0 dB)
- Out Gain Left: -24.0 dB to 12.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- In Gain Left, -24.0 dB → 0.0 dB: level −24.0 → 0.0 dB
- In Gain Right, -24.0 dB → 0.0 dB: level −24.0 → 0.0 dB
- Out Gain Left, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- Out Gain Right, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- No measurable change on this signal: Band 1 Type, Band 1 Gain, Band 2 Type, Band 2 Gain, Band 3 Type, Band 3 Gain, Band 4 Type, Band 4 Gain, Precision Mode, Band 1 On/Off, Band 1 Frq, Band 1 Q, Band 2 On/Off

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q4 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/q6
tags: ["plugin-knowledge","plugin::waves/q6","category::eq","vendor::Waves","fx::VST3: Q6 Mono (Waves)","fx::Q6 Mono","fx::Q6","fx::VST3: Q6 Stereo (Waves)","fx::Q6 Stereo"]
-->
# Q6

**Category:** eq · **Vendor:** Waves

## What it does

6-band component of Waves Q paragraphic EQ, with selectable filter types and gain, frequency, and

## Usage

- Use narrow cuts only where a resonance is audible, keep boosts restrained, and compare at matched level.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Band gain, Band frequency, Q, Filter type, Trim

## Controls read in REAPER

171 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band 1 On/Off: Out to In (default Out)
- Band 1 Type: Bell to PQ-Bell (default Bell)
- Band 1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Frq: 16 Hz to 21357 Hz (default 31 Hz)
- Band 1 Q: 0.5 to 100.0 (default 7.0)
- Band 2 On/Off: Out to In (default Out)
- Band 2 Type: Bell to PQ-Bell (default Bell)
- Band 2 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 2 Frq: 16 Hz to 21357 Hz (default 62 Hz)
- Band 2 Q: 0.5 to 100.0 (default 7.0)
- Band 3 On/Off: Out to In (default Out)
- Band 3 Type: Bell to PQ-Bell (default Bell)
- Band 3 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 3 Frq: 16 Hz to 21357 Hz (default 125 Hz)
- Band 3 Q: 0.5 to 100.0 (default 7.0)
- Band 4 On/Off: Out to In (default Out)
- Band 4 Type: Bell to PQ-Bell (default Bell)
- Band 4 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 4 Frq: 16 Hz to 21357 Hz (default 250 Hz)
- Band 4 Q: 0.5 to 100.0 (default 7.0)
- Band 5 On/Off: Out to In (default Out)
- Band 5 Type: Bell to PQ-Bell (default Bell)
- Band 5 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- In Gain Left, -24.0 dB → 0.0 dB: level −24.0 → 0.0 dB
- In Gain Right, -24.0 dB → 0.0 dB: level −24.0 → 0.0 dB
- Out Gain Left, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- Out Gain Right, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- No measurable change on this signal: Band 1 Type, Band 1 Gain, Band 2 Type, Band 2 Gain, Band 3 Type, Band 3 Gain, Band 4 Type, Band 4 Gain, Band 5 Type, Band 5 Gain, Band 6 Type, Band 6 Gain, Precision Mode

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q6 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/q8
tags: ["plugin-knowledge","plugin::waves/q8","category::eq","vendor::Waves","fx::VST3: Q8 Mono (Waves)","fx::Q8 Mono","fx::Q8","fx::VST3: Q8 Stereo (Waves)","fx::Q8 Stereo"]
-->
# Q8

**Category:** eq · **Vendor:** Waves

## What it does

8-band component of Waves Q paragraphic EQ, with selectable filter types and gain, frequency, and

## Usage

- Use narrow cuts only where a resonance is audible, keep boosts restrained, and compare at matched level.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Band gain, Band frequency, Q, Filter type, Trim

## Controls read in REAPER

181 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band 1 On/Off: Out to In (default Out)
- Band 1 Type: Bell to PQ-Bell (default Bell)
- Band 1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Frq: 16 Hz to 21357 Hz (default 31 Hz)
- Band 1 Q: 0.5 to 100.0 (default 7.0)
- Band 2 On/Off: Out to In (default Out)
- Band 2 Type: Bell to PQ-Bell (default Bell)
- Band 2 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 2 Frq: 16 Hz to 21357 Hz (default 62 Hz)
- Band 2 Q: 0.5 to 100.0 (default 7.0)
- Band 3 On/Off: Out to In (default Out)
- Band 3 Type: Bell to PQ-Bell (default Bell)
- Band 3 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 3 Frq: 16 Hz to 21357 Hz (default 125 Hz)
- Band 3 Q: 0.5 to 100.0 (default 7.0)
- Band 4 On/Off: Out to In (default Out)
- Band 4 Type: Bell to PQ-Bell (default Bell)
- Band 4 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 4 Frq: 16 Hz to 21357 Hz (default 250 Hz)
- Band 4 Q: 0.5 to 100.0 (default 7.0)
- Band 5 On/Off: Out to In (default Out)
- Band 5 Type: Bell to PQ-Bell (default Bell)
- Band 5 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- In Gain Left, -24.0 dB → 0.0 dB: level −24.0 → 0.0 dB
- No measurable change on this signal: Band 1 Type, Band 1 Gain, Band 2 Type, Band 2 Gain, Band 3 Type, Band 3 Gain, Band 4 Type, Band 4 Gain, Band 5 Type, Band 5 Gain, Band 6 Type, Band 6 Gain, Band 7 Type, Band 7 Gain, Band 8 Type, Band 8 Gain

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q8 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/r360
tags: ["plugin-knowledge","plugin::waves/r360","category::surround","vendor::Waves","fx::VST3: R360 5.0 (Waves) (5ch)","fx::R360 5.0","fx::R360","fx::VST3: R360 5.1 (Waves) (6ch)","fx::R360 5.1","fx::VST3: R360 Stereo/5.0 (Waves) (2->5ch)","fx::R360 Stereo/5.0","fx::VST3: R360 Stereo/5.1 (Waves) (2->6ch)","fx::R360 Stereo/5.1","fx::VST3: R360 Mono/5.0 (Waves) (1->5ch)","fx::R360 Mono/5.0","fx::VST3: R360 Mono/5.1 (Waves) (1->6ch)","fx::R360 Mono/5.1"]
-->
# R360

**Category:** surround · **Vendor:** Waves

## What it does

Surround reverb with virtual room size, predelay, front/rear balance, center contribution, and LFE filtering. Installed 5.0 channel configuration; confirm REAPER channel mapping. Surround reverb with virtual room size, predelay, front/rear balance, center contribution, and LFE filtering. Installed 5.1 channel configuration; confirm REAPER channel mapping. Surround reverb with virtual room size, predelay, front/rear balance, center contribution, and LFE filtering. Installed Stereo/5.0 channel configuration; confirm REAPER channel mapping. Surround reverb with virtual room size, predelay, front/rear balance, center contribution, and LFE filtering. Installed Stereo/5.1 channel configuration; confirm REAPER channel mapping. Surround reverb with virtual room size, predelay, front/rear balance, center contribution, and LFE filtering. Installed Mono/5.0 channel configuration; confirm REAPER channel mapping. Surround reverb with virtual room size, predelay, front/rear balance, center contribution, and LFE filtering. Installed Mono/5.1 channel configuration; confirm REAPER channel mapping.

## Usage

- Confirm the surround layout first, then keep center reverb and LFE contribution controlled so dialogue and bass remain clear.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Size, Pre Delay, Front/Rear, Center, LFE LowPass, Wet/Dry

## Controls read in REAPER

157 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- PreDelay: 0.0 ms to 200.0 ms (default 0.0 ms)
- -Rear ofs: 0.0 ms to 30.0 ms (default 0.0 ms)
- Time: 0.10 Sec to 20.0 Sec (default 2.00 Sec)
- Size: 46.0 to 100.0 (default 80.0)
- Wet-Dry: 0.0 % to 100.0 % (default 100.0 %)
- In Gain: -24.0 dB to 0.0 dB (default 0.0 dB)
- Dmp Low-F Ratio: 0.10 to 2.00 (default 1.00)
- Dmp Hi-F Ratio: 0.10 to 2.00 (default 0.61)
- Dmp Low-F Freq: 16 Hz to 1600 Hz (default 150 Hz)
- Dmp Hi-F Freq: 1000 Hz to 21000 Hz (default 2002 Hz)
- EQ Low-F Gain: -24.0 dB to 12.0 dB (default 0.0 dB)
- EQ Hi-F Gain: -24.0 dB to 12.0 dB (default -10.0 dB)
- EQ Low-F Freq: 16 Hz to 1600 Hz (default 150 Hz)
- EQ Hi-F Freq: 1000 Hz to 21000 Hz (default 5006 Hz)
- Solo L: Off to Solo (default Off)
- Solo R: Off to Solo (default Off)
- Solo LS: Off to Solo (default Off)
- Solo RS: Off to Solo (default Off)
- Solo C: Off to Solo (default Off)
- -Bright: -12.0 dB to 12.0 dB (default 0.0 dB)
- Density: 0.00 to 0.70 (default 0.70)
- Center: Off to 0.0 (default 0.0)
- Front/Rear: Rear to Front (default 50.00)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −3.4 dB on the quiet noise and −3.4 dB on the loud noise; tone, relative to its overall level: −11.7 dB above 8 kHz, −6.4 dB 2.5–8 kHz, −1.7 dB 0.8–2.5 kHz, +1.5 dB below 80 Hz; 1.8 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −2.0 dB (peaks reduced or body raised); rings on for about 1620 ms after the input stops; stereo side level +6.4 dB against the middle (wider); output late by 802 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Time, 0.10 Sec → 20.0 Sec: level −12.2 → +2.9 dB; loud-against-quiet gain +0.0 → −1.3 dB; distortion 0.001 → 21 %; above 8 kHz −33.5 → −9.9 dB; 2.5–8 kHz −18.7 → −5.1 dB; hits' peak-to-average −0.5 → −3.8 dB; tail 0 → over 1900 ms; stereo side +1.2 → +7.3 dB
- Size, 46.0 → 100.0: level −2.1 → −3.8 dB; distortion 0.87 → 0.34 %; hits' peak-to-average −4.7 → −0.7 dB; delay 596 → 861 samples
- Wet-Dry, 0.0 % → 100.0 %: level 0.0 → −3.4 dB; distortion 0.000 → 1.8 %; above 8 kHz 0.0 → −11.7 dB; 2.5–8 kHz 0.0 → −6.4 dB; hits' peak-to-average 0.0 → −2.0 dB; tail 0 → 1620 ms; stereo side 0.0 → +6.4 dB; delay 0 → 802 samples
- In Gain, -24.0 dB → 0.0 dB: level −27.4 → −3.4 dB
- Dmp Low-F Ratio, 0.10 → 2.00: level −5.8 → −2.0 dB; below 80 Hz −6.9 → +2.2 dB; above 8 kHz −9.2 → −13.1 dB; hits' peak-to-average −0.4 → −3.7 dB; tail 940 → over 1900 ms
- Dmp Hi-F Ratio, 0.10 → 2.00: level −3.9 → −2.3 dB; distortion 0.66 → 8.4 %; above 8 kHz −25.8 → −7.0 dB; 2.5–8 kHz −11.1 → −2.8 dB; tail 1620 → over 1900 ms
- Dmp Hi-F Freq, 1000 Hz → 21000 Hz: level −3.6 → −3.0 dB; distortion 1.3 → 3.4 %; above 8 kHz −11.5 → −9.4 dB; 2.5–8 kHz −6.7 → −4.7 dB
- EQ Low-F Gain, -24.0 dB → 12.0 dB: level −6.7 → +3.9 dB; below 80 Hz −11.9 → +5.5 dB; 2.5–8 kHz −3.1 → −13.6 dB; hits' peak-to-average +1.2 → −3.0 dB; tail 1410 → 1630 ms; stereo side +7.6 → +4.3 dB; delay 802 → 834 samples
- EQ Hi-F Gain, -24.0 dB → 12.0 dB: level −3.5 → +1.3 dB; distortion 1.7 → 4.3 %; above 8 kHz −17.1 → +3.3 dB; 2.5–8 kHz −6.9 → −1.2 dB; hits' peak-to-average −2.1 → +1.3 dB; tail 1620 → 1410 ms
- EQ Hi-F Freq, 1000 Hz → 21000 Hz: level −4.6 → −2.5 dB; above 8 kHz −11.5 → −4.0 dB; 2.5–8 kHz −10.3 → −3.1 dB
- Density, 0.00 → 0.70: level −4.4 → −3.4 dB; tail 1860 → 1620 ms
- No measurable change on this signal: PreDelay, Dmp Low-F Freq, EQ Low-F Freq, -Rear ofs, -Bright, Center

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: R360 Stereo/5.0 (Waves) (2->5ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/rbass
tags: ["plugin-knowledge","plugin::waves/rbass","category::other","vendor::Waves","fx::VST3: RBass Mono (Waves)","fx::RBass Mono","fx::RBass","fx::VST3: RBass Stereo (Waves)","fx::RBass Stereo"]
-->
# RBass

**Category:** other · **Vendor:** Waves

## What it does

Renaissance Bass generates upper harmonics of selected bass frequencies for stronger perceived low end.

## Usage

- Set Frequency near the wanted bass fundamental, blend Intensity carefully, and watch output peaks.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Frequency, Intensity, Original Bass, Output

## Controls read in REAPER

138 automatable parameters; 5 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Frequency: 32 Hz to 256 Hz (default 80 Hz)
- Intensity: -24.0 dB to 24.0 dB (default 0.0 dB)
- Out Gain: -30.0 dB to 0.0 dB (default 0.0 dB)
- Orig. In-Out: In to Out (default In)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +4.7 dB on the quiet noise and +2.9 dB on the loud noise; so it turns loud input down by 1.8 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: +4.9 dB 80–250 Hz, −4.7 dB 0.8–2.5 kHz, −4.7 dB 2.5–8 kHz, −4.7 dB above 8 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −1.9 dB (peaks reduced or body raised); stereo side level −5.1 dB against the middle (narrower); output late by 224 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Frequency, 32 Hz → 256 Hz: distortion 0.000 → 0.057 %; below 80 Hz +6.1 → −4.5 dB; 250–800 Hz −4.2 → +4.8 dB; hits' peak-to-average −2.8 → +1.8 dB; delay 0 → 70 samples
- Out Gain, -30.0 dB → 0.0 dB: level −25.3 → +4.7 dB
- Intensity, -24.0 dB → 24.0 dB: level +0.2 → +20.7 dB; loud-against-quiet gain −0.1 → −10.3 dB; 2.5–8 kHz −0.2 → −20.7 dB; above 8 kHz −0.2 → −20.7 dB; hits' peak-to-average −0.8 → −8.8 dB; stereo side −0.2 → −21.2 dB; delay 0 → 459 samples
- Orig. In-Out, In → Out: level +4.7 → +3.8 dB; delay 224 → 0 samples

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: RBass Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).
