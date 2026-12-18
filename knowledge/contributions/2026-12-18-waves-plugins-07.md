<!-- reaper-mcp plugin contribution. Each record below becomes a built-in LoreKit record once the maintainer publishes it. -->

<!-- lorekit-record
key: plugins::waves/ultrapitch-6-voices
tags: ["plugin-knowledge","plugin::waves/ultrapitch-6-voices","category::pitch-shift","vendor::Waves","fx::VST3: UltraPitch 6 Voices Mono (Waves)","fx::UltraPitch 6 Voices Mono","fx::UltraPitch 6 Voices","fx::VST3: UltraPitch 6 Voices Mono/Stereo (Waves)","fx::UltraPitch 6 Voices Mono/Stereo"]
-->
# UltraPitch 6 Voices

**Category:** pitch-shift · **Vendor:** Waves

## What it does

Six-voice UltraPitch harmony component for layering pitch/formant-shifted voices from a monophonic source.

## Usage

- Feed an isolated voice or instrument and keep harmony levels restrained; check tracking and note transitions in context.

## Controls read in REAPER

180 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Output Gain: -24.0 dB to 0.0 dB (default 0.0 dB)
- Direct Check: Off to On (default On)
- Direct Level: -24.0 dB to 0.0 dB (default 0.0 dB)
- Direct Pan: -45 deg to 45 deg (default 0 deg)
- Direct Delay: 0ms to 100ms (default 0ms)
- Link: Free to Inverted (default Free)
- Mode: Default to Bass (default Default)
- Animation: 0ms to 100ms (default 0ms)
- Min Pitch: 30 Hz to 1200 Hz (default 60 Hz)
- Max Pitch: 30 Hz to 1200 Hz (default 512 Hz)
- Voice 1 Check: Off to On (default Off)
- Voice 1 Level: -24.0 dB to 0.0 dB (default -1.5 dB)
- Voice 1 Pan: -45 deg to 45 deg (default -15 deg)
- Voice 1 Delay: 0ms to 100ms (default 0ms)
- Voice 1 Pitch: -Octave to Octave (default Unison)
- Voice 1 Formant: -12.00 to 12.00 (default 0.00)
- Voice 2 Check: Off to On (default Off)
- Voice 2 Level: -24.0 dB to 0.0 dB (default -1.5 dB)
- Voice 2 Pan: -45 deg to 45 deg (default 15 deg)
- Voice 2 Delay: 0ms to 100ms (default 0ms)
- Voice 2 Pitch: -Octave to Octave (default -2nd M)
- Voice 2 Formant: -12.00 to 12.00 (default -2.02)
- Voice 3 Check: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); stereo side level −52.1 dB against the middle (narrower).

**One control at a time, lowest → highest, the rest at their defaults:**

- Output Gain, -24.0 dB → 0.0 dB: level −24.1 → −0.1 dB
- Direct Level, -24.0 dB → 0.0 dB: level −24.1 → −0.1 dB
- Direct Delay, 0ms → 100ms: delay 0 → 4421 samples
- Min Pitch, 30 Hz → 1200 Hz: distortion 0.000 → 2.2 %
- No measurable change on this signal: Mode, Max Pitch, Voice 1 Level, Voice 1 Delay, Voice 1 Pitch, Voice 2 Level, Voice 2 Delay, Voice 2 Pitch, Voice 3 Level, Voice 3 Delay, Voice 3 Pitch, Voice 4 Level, Voice 4 Delay

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: UltraPitch 6 Voices Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ultrapitch-shift
tags: ["plugin-knowledge","plugin::waves/ultrapitch-shift","category::pitch-shift","vendor::Waves","fx::VST3: UltraPitch Shift Mono (Waves)","fx::UltraPitch Shift Mono","fx::UltraPitch Shift","fx::VST3: UltraPitch Shift Mono/Stereo (Waves)","fx::UltraPitch Shift Mono/Stereo"]
-->
# UltraPitch Shift

**Category:** pitch-shift · **Vendor:** Waves

## What it does

Single shifted-voice UltraPitch component for monophonic pitch and formant manipulation.

## Usage

- Use a clean isolated single-note source and check tracking at note changes before increasing the shift.

## Controls read in REAPER

141 automatable parameters; 8 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Pitch: -Octave to Octave (default Unison)
- Link: Free to Inverted (default Free)
- Formant: -12.00 to 12.00 (default 0.00)
- Mode: Default to Bass (default Default)
- Output Gain: -24.0 dB to 0.0 dB (default 0.0 dB)
- Min Pitch: 30 Hz to 1200 Hz (default 60 Hz)
- Max Pitch: 30 Hz to 1200 Hz (default 512 Hz)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); stereo side level −52.1 dB against the middle (narrower).

**One control at a time, lowest → highest, the rest at their defaults:**

- Output Gain, -24.0 dB → 0.0 dB: level −24.1 → −0.1 dB
- Min Pitch, 30 Hz → 1200 Hz: loud-against-quiet gain +0.1 → −1.0 dB; distortion 0.002 → 1.5 %; below 80 Hz +0.2 → −1.8 dB; hits' peak-to-average +0.0 → +1.9 dB; delay 0 → 4096 samples
- Max Pitch, 30 Hz → 1200 Hz: distortion 0.018 → 0.38 %
- Formant, -12.00 → 12.00: distortion 1.3 → 731 %; above 8 kHz −5.8 → +2.2 dB; 80–250 Hz +1.8 → −6.0 dB
- No measurable change on this signal: Pitch, Mode

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: UltraPitch Shift Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/um225
tags: ["plugin-knowledge","plugin::waves/um225","category::surround","vendor::Waves","fx::VST3: UM225 Stereo/5.0 (Waves) (2->5ch)","fx::UM225 Stereo/5.0","fx::UM225"]
-->
# UM225

**Category:** surround · **Vendor:** Waves

## What it does

Stereo-to-5.0 upmix processor for creating a surround image from two-channel program material. Installed Stereo/5.0 channel configuration; confirm REAPER channel mapping.

## Usage

- Confirm output channel mapping and compare the surround result and stereo fold-down before printing.

## Controls read in REAPER

152 automatable parameters; 19 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Profile Mode: Surround 4 All to Music Loops (default Surround 4 All)
- LF Profile: 0.0 to 100.0 (default 50.0)
- HF Profile: 0.0 to 100.0 (default 50.0)
- Punch: 100.00 to 0.01 (default 1.00)
- Front L/R Width: 1.0 to 2.0 (default 1.0)
- L/R Output Trim: -12.0 to 12.0 (default 0.0)
- Center Output Trim: -12.0 to 12.0 (default 0.0)
- Ls/Rs Output Trim: -12.0 to 12.0 (default 0.0)
- Master Output Trim: -24.0 to 0.0 (default 0.0)
- UpMix: 0 to 100 (default 100)
- Left on/off: Off to On (default On)
- Center on/off: Off to On (default On)
- Right on/off: Off to On (default On)
- Ls on/off: Off to On (default On)
- Rs on/off: Off to On (default On)
- Rear LPF: 1000 Hz to 20000 Hz (default 7009 Hz)
- Rear Ambience: 0 to 100 (default 35)
- Rear Delay: 3 ms to 75 ms (default 28 ms)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −2.3 dB on the quiet noise and −2.5 dB on the loud noise; tone, relative to its overall level: −4.7 dB 0.8–2.5 kHz, −3.3 dB 250–800 Hz, −2.1 dB 2.5–8 kHz, +1.0 dB above 8 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −2.0 dB (peaks reduced or body raised); stereo side level +5.0 dB against the middle (wider); output late by 129 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Profile Mode, Surround 4 All → Music Loops: level −2.3 → +0.4 dB; loud-against-quiet gain −0.2 → −2.0 dB; 0.8–2.5 kHz −4.7 → −0.3 dB; 250–800 Hz −3.3 → −0.3 dB; hits' peak-to-average −2.0 → +3.9 dB; stereo side +5.0 → +1.3 dB; delay 129 → 1 samples
- Punch, 100.00 → 0.01: level −1.8 → −2.4 dB; hits' peak-to-average −0.0 → −2.0 dB
- Front L/R Width, 1.0 → 2.0: level −2.3 → +0.7 dB; below 80 Hz +0.3 → −2.8 dB; 0.8–2.5 kHz −4.7 → −7.8 dB; stereo side +5.0 → +11.0 dB
- L/R Output Trim, -12.0 → 12.0: level −14.3 → +9.7 dB
- Master Output Trim, -24.0 → 0.0: level −26.3 → −2.3 dB
- UpMix, 0 → 100: level −0.1 → −2.3 dB; 0.8–2.5 kHz 0.0 → −4.7 dB; 250–800 Hz 0.0 → −3.3 dB; stereo side +0.1 → +5.0 dB
- LF Profile, 0.0 → 100.0: level −0.9 → −4.0 dB; below 80 Hz +2.3 → −15.9 dB; 80–250 Hz +1.4 → −10.4 dB; hits' peak-to-average −2.2 → +12.4 dB; stereo side +3.0 → +7.8 dB
- HF Profile, 0.0 → 100.0: level −1.7 → −3.2 dB; above 8 kHz +2.5 → −4.4 dB; 2.5–8 kHz −0.7 → −4.6 dB; hits' peak-to-average −0.3 → −2.4 dB; stereo side +4.1 → +6.4 dB
- Left on/off, Off → On: level −5.2 → −2.3 dB; above 8 kHz −0.9 → +1.0 dB; 80–250 Hz −2.2 → −0.5 dB; hits' peak-to-average +1.0 → −2.0 dB; lowest setting leaves one side silent
- Right on/off, Off → On: level −5.4 → −2.3 dB; below 80 Hz −2.0 → +0.3 dB; above 8 kHz −0.7 → +1.0 dB; hits' peak-to-average +1.0 → −2.0 dB; lowest setting leaves one side silent
- No measurable change on this signal: Center Output Trim, Ls/Rs Output Trim, Rear Delay, Center on/off, Ls on/off, Rs on/off, Rear LPF

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: UM225 Stereo/5.0 (Waves) (2->5ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/um226
tags: ["plugin-knowledge","plugin::waves/um226","category::surround","vendor::Waves","fx::VST3: UM226 Stereo/5.1 (Waves) (2->6ch)","fx::UM226 Stereo/5.1","fx::UM226"]
-->
# UM226

**Category:** surround · **Vendor:** Waves

## What it does

Stereo-to-5.1 upmix processor with LFE handling for two-channel program material. Installed Stereo/5.1 channel configuration; confirm REAPER channel mapping.

## Usage

- Confirm the LFE and surround mapping and check bass contribution separately; compare the stereo fold-down.

## Controls read in REAPER

156 automatable parameters; 23 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Profile Mode: Surround 4 All to Music Loops (default Surround 4 All)
- LF Profile: 0.0 to 100.0 (default 50.0)
- HF Profile: 0.0 to 100.0 (default 50.0)
- Punch: 100.00 to 0.01 (default 1.00)
- Front L/R Width: 1.0 to 2.0 (default 1.0)
- L/R Output Trim: -12.0 to 12.0 (default 0.0)
- Center Output Trim: -12.0 to 12.0 (default 0.0)
- Ls/Rs Output Trim: -12.0 to 12.0 (default 0.0)
- LFE Output Trim: -12.0 to 12.0 (default 0.0)
- Master Output Trim: -24.0 to 0.0 (default 0.0)
- UpMix: 0 to 100 (default 100)
- Left on/off: Off to On (default On)
- Center on/off: Off to On (default On)
- Right on/off: Off to On (default On)
- Ls on/off: Off to On (default On)
- Rs on/off: Off to On (default On)
- LFE on/off: Off to On (default On)
- LFE LPF: 40 Hz to 120 Hz (default 60 Hz)
- LoAir: Off to On (default Off)
- Rear LPF: 1000 Hz to 20000 Hz (default 7009 Hz)
- Rear Ambience: 0 to 100 (default 35)
- Rear Delay: 3 ms to 75 ms (default 28 ms)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −2.3 dB on the quiet noise and −2.5 dB on the loud noise; tone, relative to its overall level: −4.7 dB 0.8–2.5 kHz, −3.3 dB 250–800 Hz, −2.1 dB 2.5–8 kHz, +1.0 dB above 8 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −2.0 dB (peaks reduced or body raised); stereo side level +5.0 dB against the middle (wider); output late by 129 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Profile Mode, Surround 4 All → Music Loops: level −2.3 → +0.4 dB; loud-against-quiet gain −0.2 → −2.0 dB; 0.8–2.5 kHz −4.7 → −0.3 dB; 250–800 Hz −3.3 → −0.3 dB; hits' peak-to-average −2.0 → +3.9 dB; stereo side +5.0 → +1.3 dB; delay 129 → 1 samples
- Punch, 100.00 → 0.01: level −1.8 → −2.4 dB; hits' peak-to-average −0.0 → −2.0 dB
- Front L/R Width, 1.0 → 2.0: level −2.3 → +0.7 dB; below 80 Hz +0.3 → −2.8 dB; 0.8–2.5 kHz −4.7 → −7.8 dB; stereo side +5.0 → +11.0 dB
- L/R Output Trim, -12.0 → 12.0: level −14.3 → +9.7 dB
- Master Output Trim, -24.0 → 0.0: level −26.3 → −2.3 dB
- UpMix, 0 → 100: level −0.1 → −2.3 dB; 0.8–2.5 kHz 0.0 → −4.7 dB; 250–800 Hz 0.0 → −3.3 dB; stereo side +0.1 → +5.0 dB
- LF Profile, 0.0 → 100.0: level −0.9 → −4.0 dB; below 80 Hz +2.3 → −15.9 dB; 80–250 Hz +1.4 → −10.4 dB; hits' peak-to-average −2.2 → +12.4 dB; stereo side +3.0 → +7.8 dB
- HF Profile, 0.0 → 100.0: level −1.7 → −3.2 dB; above 8 kHz +2.5 → −4.4 dB; 2.5–8 kHz −0.7 → −4.6 dB; hits' peak-to-average −0.3 → −2.4 dB; stereo side +4.1 → +6.4 dB
- Left on/off, Off → On: level −5.2 → −2.3 dB; above 8 kHz −0.9 → +1.0 dB; 80–250 Hz −2.2 → −0.5 dB; hits' peak-to-average +1.0 → −2.0 dB; lowest setting leaves one side silent
- Right on/off, Off → On: level −5.4 → −2.3 dB; below 80 Hz −2.0 → +0.3 dB; above 8 kHz −0.7 → +1.0 dB; hits' peak-to-average +1.0 → −2.0 dB; lowest setting leaves one side silent
- No measurable change on this signal: Center Output Trim, Ls/Rs Output Trim, LFE Output Trim, LoAir, Rear Delay, Center on/off, Ls on/off

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: UM226 Stereo/5.1 (Waves) (2->6ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/vcomp
tags: ["plugin-knowledge","plugin::waves/vcomp","category::dynamics","vendor::Waves","fx::VST3: VComp Mono (Waves)","fx::VComp Mono","fx::VComp","fx::VST3: VComp Stereo (Waves)","fx::VComp Stereo"]
-->
# VComp

**Category:** dynamics · **Vendor:** Waves

## What it does

Modeled vintage V-Series master-bus compression with analog character.

## Usage

- Use restrained reduction on a bus, preserve groove with attack/release choices, and compare at matched output level.

## Controls read in REAPER

149 automatable parameters; 16 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -24.0 dB to 18.0 dB (default -6.0 dB)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)
- Meter: In to Out (default GR)
- Analog: OFF to 100% (default OFF)
- Limit: Off to On (default Off)
- Limit Level: 4.0 dB to 12.0 dB (default 12.0 dB)
- Attack: Fast to Slow (default Fast)
- Release Limiter: 100ms to AUTO (default AUTO)
- Compress: Off to On (default On)
- Ratio: 1.5:1 to 6:1 (default 4:1)
- Release Compressor: 400ms to AUTO (default AUTO)
- DeEsser: Off to On (default Off)
- Auto Makeup: Off to On (default Off)
- Mix: 0.0 % to 100.0 % (default 100.0 %)
- Trim: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +5.7 dB on the quiet noise and −2.5 dB on the loud noise; so it turns loud input down by 8.2 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.086 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +2.6 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -24.0 dB → 18.0 dB: level −7.4 → +12.9 dB; loud-against-quiet gain −1.2 → −6.3 dB; distortion 0.003 → 0.43 %
- Output, -18.0 dB → 18.0 dB: level −12.3 → +23.7 dB
- Compress, Off → On: level −5.0 → +5.7 dB; loud-against-quiet gain +0.0 → −8.2 dB; distortion 0.002 → 0.086 %; hits' peak-to-average 0.0 → +2.6 dB
- Ratio, 1.5:1 → 6:1: level +1.4 → +7.2 dB; loud-against-quiet gain −5.6 → −9.4 dB; hits' peak-to-average +1.4 → +3.3 dB
- Release Compressor, 400ms → AUTO: level +4.9 → +5.7 dB; hits' peak-to-average +5.8 → +2.6 dB
- Mix, 0.0 % → 100.0 %: level 0.0 → +5.7 dB; loud-against-quiet gain 0.0 → −8.2 dB; distortion 0.000 → 0.086 %; hits' peak-to-average 0.0 → +2.6 dB
- Analog, OFF → 100%: noise with no input -216 → -83 dBFS
- Limit, Off → On: level +5.7 → +4.5 dB; loud-against-quiet gain −8.2 → −11.1 dB
- DeEsser, Off → On: level +5.7 → +2.8 dB
- Trim, -18.0 dB → 18.0 dB: level −12.3 → +23.7 dB
- No measurable change on this signal: Limit Level, Attack, Release Limiter, Auto Makeup

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: VComp Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/veq3
tags: ["plugin-knowledge","plugin::waves/veq3","category::eq","vendor::Waves","fx::VST3: VEQ3 Mono (Waves)","fx::VEQ3 Mono","fx::VEQ3","fx::VST3: VEQ3 Stereo (Waves)","fx::VEQ3 Stereo"]
-->
# VEQ3

**Category:** eq · **Vendor:** Waves

## What it does

V-Series modeled three-band equalizer with selected frequency points and highpass filtering.

## Usage

- Use small broad tonal moves and audition the highpass before adding boost; check output headroom.

## Controls read in REAPER

145 automatable parameters; 12 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Phase: Off to On (default Off)
- EQIN: Off to On (default On)
- Analog: Off to On (default Off)
- HPF: OFF to 360Hz (default OFF)
- LFF: OFF to 220Hz (default OFF)
- LFG: -18.0 dB to 18.0 dB (default 0.0 dB)
- MFF: OFF to 7.2 kHz (default OFF)
- MFG: -18.0 dB to 18.0 dB (default 0.0 dB)
- HFF: OFF to 12 kHz (default OFF)
- HFG: -18.0 dB to 18.0 dB (default 0.0 dB)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.2 dB on the quiet noise and −0.2 dB on the loud noise; tone flat within 1 dB in every band; 0.028 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- Output, -18.0 dB → 18.0 dB: level −18.2 → +17.8 dB; distortion 0.004 → 0.14 %
- HPF, OFF → 360Hz: level −0.2 → −3.0 dB; below 80 Hz +0.1 → −47.7 dB; 80–250 Hz +0.1 → −16.1 dB; hits' peak-to-average −0.0 → +14.6 dB
- No measurable change on this signal: Phase, EQIN, Analog, LFF, LFG, MFF, MFG, HFF, HFG

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: VEQ3 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/veq4
tags: ["plugin-knowledge","plugin::waves/veq4","category::eq","vendor::Waves","fx::VST3: VEQ4 Mono (Waves)","fx::VEQ4 Mono","fx::VEQ4","fx::VST3: VEQ4 Stereo (Waves)","fx::VEQ4 Stereo"]
-->
# VEQ4

**Category:** eq · **Vendor:** Waves

## What it does

V-Series modeled four-band equalizer with highpass and lowpass filters.

## Usage

- Make tonal changes in context and avoid unnecessary filtering; compare the output at matched level.

## Controls read in REAPER

152 automatable parameters; 19 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Phase: Out to In (default Out)
- EQ: Out to In (default In)
- LF Bell: Out to In (default Out)
- HF Bell: Out to In (default Out)
- HMHQ: Out to In (default Out)
- LMHQ: Out to In (default Out)
- Analog: Out to In (default Out)
- HPF: OFF to 270Hz (default OFF)
- LPF: 3.9 kHz to OFF (default OFF)
- LFF: OFF to 330Hz (default OFF)
- LFG: -18.0 dB to 18.0 dB (default 0.0 dB)
- LMFF: OFF to 1200 Hz (default OFF)
- LMFG: -18.0 dB to 18.0 dB (default 0.0 dB)
- HMFF: OFF to 8.2 kHz (default OFF)
- HMFG: -18.0 dB to 18.0 dB (default 0.0 dB)
- HFF: OFF to 15.0kHz (default OFF)
- HFG: -18.0 dB to 18.0 dB (default 0.0 dB)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Output, -18.0 dB → 18.0 dB: level −18.1 → +17.9 dB; distortion 0.001 → 0.41 %; hits' peak-to-average +0.0 → +1.7 dB
- HPF, OFF → 270Hz: level −0.1 → −2.2 dB; below 80 Hz 0.0 → −33.4 dB; 80–250 Hz 0.0 → −8.1 dB; hits' peak-to-average +0.0 → +14.7 dB
- LPF, 3.9 kHz → OFF: level −1.3 → −0.1 dB; above 8 kHz −25.2 → −0.2 dB; 2.5–8 kHz −3.1 → 0.0 dB
- No measurable change on this signal: Phase, EQ, LF Bell, HF Bell, HMHQ, LMHQ, Analog, LFF, LFG, LMFF, LMFG, HMFF, HMFG, HFF

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: VEQ4 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/vitamin
tags: ["plugin-knowledge","plugin::waves/vitamin","category::other","vendor::Waves","fx::VST3: Vitamin Mono (Waves)","fx::Vitamin Mono","fx::Vitamin","fx::VST3: Vitamin Stereo (Waves)","fx::Vitamin Stereo"]
-->
# Vitamin

**Category:** other · **Vendor:** Waves

## What it does

Five-band parallel harmonic enhancer and tone shaper with crossover and per-band gain control.

## Usage

- Use band solo to locate the wanted range and leave input headroom before adding energy; match output loudness.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Band gain, Crossovers, Band Solo, Input, Output

## Controls read in REAPER

162 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band A Solo: Off to On (default Off)
- Band B Solo: Off to On (default Off)
- Band C Solo: Off to On (default Off)
- Band D Solo: Off to On (default Off)
- Band E Solo: Off to On (default Off)
- Band A Bypass: Off to On (default Off)
- Band B Bypass: Off to On (default Off)
- Band C Bypass: Off to On (default Off)
- Band D Bypass: Off to On (default Off)
- Band E Bypass: Off to On (default Off)
- Low Crossover: 16 Hz to 21357 Hz (default 90 Hz)
- LoMid Crossover: 16 Hz to 21357 Hz (default 500 Hz)
- HiMid Crossover: 16 Hz to 21357 Hz (default 2594 Hz)
- High Crossover: 16 Hz to 21357 Hz (default 9310 Hz)
- Band A Gain: Off to 48.0 (default Off)
- Band B Gain: Off to 48.0 (default Off)
- Band C Gain: Off to 48.0 (default Off)
- Band D Gain: Off to 48.0 (default Off)
- Band E Gain: Off to 48.0 (default Off)
- Direct Gain: Off to 0.0 (default 0.0)
- Band A Width: 0.00 to 3.00 (default 1.00)
- Band B Width: 0.00 to 3.00 (default 1.00)
- Band C Width: 0.00 to 3.00 (default 1.00)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); output no longer lines up with the input (pitch, time or heavy processing).

**One control at a time, lowest → highest, the rest at their defaults:**

- Low Crossover, 16 Hz → 21357 Hz: delay 37 → 85 samples
- Band A Gain, Off → 48.0: level 0.0 → +6.8 dB; 0.8–2.5 kHz 0.0 → −6.8 dB; 2.5–8 kHz 0.0 → −6.8 dB; hits' peak-to-average −0.7 → −3.9 dB
- Band B Gain, Off → 48.0: level 0.0 → +7.8 dB; 2.5–8 kHz 0.0 → −7.8 dB; above 8 kHz 0.0 → −7.8 dB
- Band C Gain, Off → 48.0: level 0.0 → +7.6 dB; above 8 kHz 0.0 → −7.5 dB; below 80 Hz 0.0 → −7.4 dB; hits' peak-to-average −0.7 → +9.5 dB
- Band D Gain, Off → 48.0: level 0.0 → +6.9 dB; below 80 Hz 0.0 → −6.9 dB; 80–250 Hz 0.0 → −6.9 dB; hits' peak-to-average −0.7 → +13.6 dB
- Band E Gain, Off → 48.0: level 0.0 → +7.0 dB; below 80 Hz 0.0 → −7.0 dB; 80–250 Hz 0.0 → −7.0 dB; hits' peak-to-average −0.7 → +10.3 dB
- Direct Gain, Off → 0.0: silent at its lowest setting
- Band A Width, 0.00 → 3.00: below 80 Hz +0.2 → −1.7 dB; stereo side −1.2 → +3.1 dB
- Band B Width, 0.00 → 3.00: level −0.2 → +0.3 dB; 80–250 Hz +0.2 → −1.5 dB; stereo side −1.8 → +3.5 dB
- Band C Width, 0.00 → 3.00: 0.8–2.5 kHz +0.2 → −1.5 dB; stereo side −1.7 → +3.4 dB
- Band D Width, 0.00 → 3.00: 2.5–8 kHz +0.2 → −1.4 dB; stereo side −1.2 → +2.7 dB
- Band E Width, 0.00 → 3.00: above 8 kHz +0.1 → −1.6 dB; stereo side −0.8 → +2.4 dB
- Input Level, -18.0dB → 18.0dB: level −18.0 → +18.0 dB
- Output Level, -18.0dB → 18.0dB: level −18.0 → +18.0 dB
- No measurable change on this signal: LoMid Crossover, HiMid Crossover, High Crossover

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Vitamin Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/vocal-bender
tags: ["plugin-knowledge","plugin::waves/vocal-bender","category::pitch-shift","vendor::Waves","fx::VST3: Vocal Bender Mono (Waves)","fx::Vocal Bender Mono","fx::Vocal Bender","fx::VST3: Vocal Bender Stereo (Waves)","fx::Vocal Bender Stereo"]
-->
# Vocal Bender

**Category:** pitch-shift · **Vendor:** Waves

## What it does

Zero-latency monophonic vocal pitch/formant effect with modulation and pitch flattening.

## Usage

- Use an isolated single vocal and change pitch and formant separately first; polyphonic sources can produce tracking artifacts.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Pitch, Formant, Link, Flatten, Mix, Modulators

## Controls read in REAPER

163 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Mod1 Warp: 0.01 to 100.00 (default 1.00)
- Mod1 Level: 0.00 to 1.00 (default 1.00)
- Mod1 Rate Synced: 32B to 1/64T (default 1B)
- Mod1 Rate: 0.060 Hz to 30.000 Hz (default 0.500 Hz)
- Mod1 Sync On/Off: Note to ms (default Note)
- Mod1 Phase: 0.000 to 1.000 (default 0.000)
- Mod1 Type: LFO to Seq (default LFO)
- Mod1 Smooth: 1.0 to 1000.0 (default 1.5)
- Mod1 Steps: 2 to 16 (default 16)
- Mod2 Warp: 0.01 to 100.00 (default 1.00)
- Mod2 Level: 0.00 to 1.00 (default 1.00)
- Mod2 Rate Synced: 32B to 1/64T (default 1B)
- Mod2 Rate: 0.060 Hz to 30.000 Hz (default 0.500 Hz)
- Mod2 Sync On/Off: Note to ms (default Note)
- Mod2 Phase: 0.000 to 1.000 (default 0.000)
- Mod2 Type: LFO to Seq (default LFO)
- Mod2 Smooth: 1.0 to 1000.0 (default 1.5)
- Mod2 Steps: 2 to 16 (default 16)
- AM Attack: 0.1 ms to 1000.0 ms (default 10.0 ms)
- AM Release: 0.1 ms to 1000.0 ms (default 100.0 ms)
- AM Level: 0.00 to 2.00 (default 1.00)
- PT Smooth: 1.0 to 1000.0 (default 10.0)
- PT Offset: -1.00 to 1.00 (default 0.00)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; 0.013 % harmonic distortion on the 1 kHz sine; output late by 120 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Pitch, -12 semitones → 12 semitones: distortion 7.8 → 70735 %; delay 146 → 98 samples
- Mix, 0.0 → 100.0: delay 0 → 120 samples
- No measurable change on this signal: Mod1 Level, Mod1 Rate Synced, Mod1 Rate, Mod1 Type, Mod2 Level, Mod2 Rate Synced, Mod2 Rate, Mod2 Type, AM Attack, AM Release, AM Level, PT Level, Mod1 Warp, Mod1 Sync On/Off, Mod1 Phase

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Vocal Bender Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/vocal-rider
tags: ["plugin-knowledge","plugin::waves/vocal-rider","category::dynamics","vendor::Waves","fx::VST3: Vocal Rider Mono (Waves)","fx::Vocal Rider Mono","fx::Vocal Rider","fx::VST3: Vocal Rider Stereo (Waves)","fx::Vocal Rider Stereo"]
-->
# Vocal Rider

**Category:** dynamics · **Vendor:** Waves

## What it does

Automatic vocal gain riding toward a target, with music-sidechain sensitivity and automation writing.

## Usage

- Set a sensible target and restricted ride range, then review rides through quiet phrases and transitions before keeping automation.

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Target: -42.0 dB to 0.0 dB (default -21.0 dB)
- Vocal Sensitivity: -12.0 dB to 12.0 dB (default 0.0 dB)
- Music Sensitivity: Off dB to 12.0 dB (default 0.0 dB)
- Range Max: -11.0 dB to 12.0 dB (default 6.0 dB)
- Idle: -11.5 to 11.5 (default 0.0)
- Range Min: -12.0 dB to 11.0 dB (default -6.0 dB)
- Rider Fader: -12.0 dB to 12.0 dB (default 0.0 dB)
- Output: -12.0 dB to 12.0 dB (default 0.0 dB)
- Attack: Slow to Fast (default Slow)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +5.1 dB on the quiet noise and −1.8 dB on the loud noise; so it turns loud input down by 6.9 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Vocal Sensitivity, -12.0 dB → 12.0 dB: level +3.0 → +5.5 dB; loud-against-quiet gain −5.5 → −7.0 dB
- Range Max, -11.0 dB → 12.0 dB: level −11.0 → +5.1 dB; loud-against-quiet gain 0.0 → −6.9 dB
- Range Min, -12.0 dB → 11.0 dB: level +4.5 → +11.1 dB; loud-against-quiet gain −7.6 → −0.1 dB
- Output, -12.0 dB → 12.0 dB: level −6.9 → +17.1 dB
- Attack, Slow → Fast: level +5.1 → +3.0 dB
- Target, -42.0 dB → 0.0 dB: level −5.7 → +5.5 dB
- No measurable change on this signal: Music Sensitivity, Idle, Rider Fader

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Vocal Rider Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/vocal-rider-live
tags: ["plugin-knowledge","plugin::waves/vocal-rider-live","category::dynamics","vendor::Waves","fx::VST3: Vocal Rider Live Mono (Waves)","fx::Vocal Rider Live Mono","fx::Vocal Rider Live","fx::VST3: Vocal Rider Live Stereo (Waves)","fx::Vocal Rider Live Stereo"]
-->
# Vocal Rider Live

**Category:** dynamics · **Vendor:** Waves

## What it does

Live component of Vocal Rider for realtime gain riding of vocal levels toward a target.

## Usage

- Limit the ride range and verify background spill is not pulled forward between phrases in the live path.

## Controls read in REAPER

144 automatable parameters; 11 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Target: -42.0 dB to 0.0 dB (default -21.0 dB)
- Vocal Sensitivity: -12.0 dB to 12.0 dB (default 0.0 dB)
- Music Sensitivity: Off dB to 12.0 dB (default 0.0 dB)
- Range Max: -11.0 dB to 12.0 dB (default 6.0 dB)
- Idle: -11.5 to 11.5 (default 0.0)
- Range Min: -12.0 dB to 11.0 dB (default -6.0 dB)
- Rider Fader: -12.0 dB to 12.0 dB (default 0.0 dB)
- Output: -12.0 dB to 12.0 dB (default 0.0 dB)
- Attack: Slow to Fast (default Slow)
- Spill: -48.0 dB to -12.0 dB (default -48.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +5.1 dB on the quiet noise and −1.8 dB on the loud noise; so it turns loud input down by 6.9 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Vocal Sensitivity, -12.0 dB → 12.0 dB: level +3.0 → +5.5 dB; loud-against-quiet gain −5.5 → −7.0 dB
- Range Max, -11.0 dB → 12.0 dB: level −11.0 → +5.1 dB; loud-against-quiet gain 0.0 → −6.9 dB
- Range Min, -12.0 dB → 11.0 dB: level +4.5 → +11.1 dB; loud-against-quiet gain −7.6 → −0.1 dB
- Output, -12.0 dB → 12.0 dB: level −6.9 → +17.1 dB
- Attack, Slow → Fast: level +5.1 → +3.0 dB
- Target, -42.0 dB → 0.0 dB: level −5.7 → +5.5 dB
- Spill, -48.0 dB → -12.0 dB: level +5.1 → +0.2 dB; loud-against-quiet gain −6.9 → −3.0 dB
- No measurable change on this signal: Music Sensitivity, Idle, Rider Fader

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Vocal Rider Live Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/voltage-amps-bass
tags: ["plugin-knowledge","plugin::waves/voltage-amps-bass","category::bass","vendor::Waves","fx::VST3: Voltage Amps Bass Mono (Waves)","fx::Voltage Amps Bass Mono","fx::Voltage Amps Bass","fx::VST3: Voltage Amps Bass Stereo (Waves)","fx::Voltage Amps Bass Stereo","fx::VST3: Voltage Amps Bass Mono/Stereo (Waves)","fx::Voltage Amps Bass Mono/Stereo"]
-->
# Voltage Amps Bass

**Category:** bass · **Vendor:** Waves

## What it does

Vintage and Modern bass amplifier voices with DI blending, drive, amp voicing, EQ, and cabinet/room shaping.

## Usage

- Choose the amp, set DI balance, then add drive and cabinet character while keeping low-end headroom.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Amp selector, Direct, Drive, Amp Voice, Cab Tone, Room, Output

## Controls read in REAPER

149 automatable parameters; 16 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -12.0 dB to 12.0 dB (default 0.0 dB)
- Output: -24.0 dB to 24.0 dB (default 0.0 dB)
- Gain: 0.0 to 10.0 (default 5.0)
- Mid: 0.0 to 10.0 (default 5.0)
- Bass: 0.0 to 10.0 (default 5.0)
- High: 0.0 to 10.0 (default 5.0)
- HMid: 0.0 to 10.0 (default 5.0)
- DriveMix: 0.0 to 10.0 (default 0.0)
- DriveGain: 0.0 to 10.0 (default 5.0)
- DriveTone: 0.0 to 10.0 (default 5.0)
- DITone: Off to 10.0 (default Off)
- Amp-DI: 0.0 to 10.0 (default 0.0)
- DILevel: 0.0 to 10.0 (default 5.0)
- Cab Tone: 0.0 to 10.0 (default 5.0)
- Room: 0.0 to 10.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −5.7 dB on the quiet noise and −6.1 dB on the loud noise; tone, relative to its overall level: −24.2 dB above 8 kHz, −12.5 dB 250–800 Hz, −10.4 dB 0.8–2.5 kHz, +5.1 dB 80–250 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −1.9 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -12.0 dB → 12.0 dB: level −28.0 → +5.9 dB; distortion 0.026 → 2.1 %; 0.8–2.5 kHz −11.9 → −10.2 dB; 2.5–8 kHz −4.2 → −2.5 dB
- Output, -24.0 dB → 24.0 dB: level −29.7 → +17.4 dB; loud-against-quiet gain −0.4 → −10.0 dB; hits' peak-to-average −1.9 → −5.6 dB
- Gain, 0.0 → 10.0: level −8.1 → −3.2 dB
- Mid, 0.0 → 10.0: level −6.5 → −4.8 dB; 250–800 Hz −16.6 → −8.2 dB; above 8 kHz −23.4 → −25.2 dB
- Bass, 0.0 → 10.0: level −11.5 → −2.2 dB; above 8 kHz −18.5 → −27.7 dB; 2.5–8 kHz +2.9 → −6.2 dB
- High, 0.0 → 10.0: level −6.3 → −3.3 dB; above 8 kHz −40.2 → −15.5 dB; 2.5–8 kHz −15.5 → +4.3 dB
- HMid, 0.0 → 10.0: level −6.3 → −5.1 dB; 0.8–2.5 kHz −13.4 → −7.3 dB; 250–800 Hz −15.3 → −9.5 dB
- Cab Tone, 0.0 → 10.0: level −11.0 → −5.9 dB; 250–800 Hz −9.5 → −15.7 dB; above 8 kHz −27.3 → −22.2 dB
- Amp-DI, 0.0 → 10.0: level −5.7 → 0.0 dB; above 8 kHz −24.2 → 0.0 dB; 250–800 Hz −12.5 → 0.0 dB; hits' peak-to-average −1.9 → 0.0 dB
- Room, 0.0 → 10.0: level −5.7 → −4.2 dB; stereo side −0.4 → +3.1 dB
- No measurable change on this signal: DriveMix, DriveGain, DriveTone, DITone, DILevel

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Voltage Amps Bass Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/voltage-amps-guitar
tags: ["plugin-knowledge","plugin::waves/voltage-amps-guitar","category::guitar","vendor::Waves","fx::VST3: Voltage Amps Guitar Mono (Waves)","fx::Voltage Amps Guitar Mono","fx::Voltage Amps Guitar","fx::VST3: Voltage Amps Guitar Stereo (Waves)","fx::Voltage Amps Guitar Stereo","fx::VST3: Voltage Amps Guitar Mono/Stereo (Waves)","fx::Voltage Amps Guitar Mono/Stereo"]
-->
# Voltage Amps Guitar

**Category:** guitar · **Vendor:** Waves

## What it does

Guitar amplifier collection with shared clean/drive/lead controls, Focus, gate, EQ, and cabinet blending.

## Usage

- Choose the amp and channel first, then set Focus and gate before fine-tuning gain and cabinet tone.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Amp selector, Channel, Focus, Gate, Bass, Middle, Treble, Cab Tone, Room

## Controls read in REAPER

149 automatable parameters; 16 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- In: -12.0 dB to 12.0 dB (default 0.0 dB)
- Out: -24.0 dB to 24.0 dB (default 0.0 dB)
- Threshold: Off to 0.0 dB (default Off)
- Speed: 0.0 to 10.0 (default 0.0)
- DriveVol: 0.0 to 10.0 (default 5.0)
- LeadVol: 0.0 to 10.0 (default 5.0)
- ClnVol: 0.0 to 10.0 (default 5.0)
- DriveGain: 0.0 to 10.0 (default 5.0)
- LeadGain: 0.0 to 10.0 (default 5.0)
- ClnGain: 0.0 to 10.0 (default 5.0)
- Presence: 0.0 to 10.0 (default 5.0)
- Depth: 0.0 to 10.0 (default 5.0)
- Cab Tone: 0.0 to 10.0 (default 5.0)
- Room: 0.0 to 10.0 (default 0.0)
- CabSelect: 1 to 6 (default 1)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.9 dB on the quiet noise and −0.9 dB on the loud noise; tone, relative to its overall level: −27.9 dB above 8 kHz, −16.9 dB below 80 Hz, +5.0 dB 80–250 Hz, −3.2 dB 0.8–2.5 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +4.7 dB (peaks sharper or body reduced); output no longer lines up with the input (pitch, time or heavy processing).

**One control at a time, lowest → highest, the rest at their defaults:**

- Threshold, Off → 0.0 dB: level −0.9 → −24.0 dB; loud-against-quiet gain +0.1 → −37.0 dB; distortion 0.000 → 0.20 %; 2.5–8 kHz +2.0 → −8.8 dB; 0.8–2.5 kHz −3.2 → −12.6 dB
- ClnGain, 0.0 → 10.0: level −1.9 → +1.1 dB
- Presence, 0.0 → 10.0: above 8 kHz −39.3 → −23.4 dB; 2.5–8 kHz −3.9 → +5.0 dB; hits' peak-to-average +0.1 → +8.3 dB
- Depth, 0.0 → 10.0: level −3.5 → +0.2 dB; below 80 Hz −21.6 → −15.4 dB; 80–250 Hz +1.0 → +5.8 dB; hits' peak-to-average +10.2 → +2.6 dB
- Cab Tone, 0.0 → 10.0: above 8 kHz −23.0 → −29.2 dB; 2.5–8 kHz −0.6 → +2.9 dB; hits' peak-to-average +0.7 → +3.5 dB
- Out, -24.0 dB → 24.0 dB: level −12.9 → +11.1 dB; loud-against-quiet gain +0.1 → −5.5 dB
- ClnVol, 0.0 → 10.0: level −7.0 → +5.2 dB
- Room, 0.0 → 10.0: level −0.9 → +0.1 dB; stereo side −0.1 → +1.9 dB
- CabSelect, 1 → 6: level −0.9 → +0.8 dB; below 80 Hz −16.9 → −12.4 dB; above 8 kHz −27.9 → −31.4 dB; hits' peak-to-average +4.7 → +0.4 dB
- No measurable change on this signal: Speed, DriveVol, DriveGain, LeadGain, LeadVol

**With Threshold at about a third of its travel** (so it works on this signal): level −1.0 dB on the quiet noise and −0.9 dB on the loud noise; tone, relative to its overall level: −27.8 dB above 8 kHz, −16.8 dB below 80 Hz, +5.1 dB 80–250 Hz, −3.2 dB 0.8–2.5 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +5.6 dB (peaks sharper or body reduced); output no longer lines up with the input (pitch, time or heavy processing).

- ClnGain, 0.0 → 10.0: level −2.0 → +1.0 dB
- No measurable change on this signal: DriveGain, LeadGain, Speed, DriveVol

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Voltage Amps Guitar Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/w43
tags: ["plugin-knowledge","plugin::waves/w43","category::restoration","vendor::Waves","fx::VST3: W43 Mono (Waves)","fx::W43 Mono","fx::W43","fx::VST3: W43 Stereo (Waves)","fx::W43 Stereo"]
-->
# W43

**Category:** restoration · **Vendor:** Waves

## What it does

CAT43-inspired four-band noise reduction for hiss, hum, traffic, wind, and similar background sources.

## Usage

- Reduce only the affected bands and check consonants and quiet dialogue for loss of detail.

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Threshold: -3.0 to 3.0 (default 0.0)
- Engage: Disable to Enable (default Enable)
- Low: -4.00 to 2.00 (default 0.00)
- LowMid: -4.00 to 2.00 (default 0.00)
- HiMid: -4.00 to 2.00 (default 0.00)
- High: -4.00 to 2.00 (default 0.00)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.3 dB on the quiet noise and −0.1 dB on the loud noise; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); output no longer lines up with the input (pitch, time or heavy processing).

**One control at a time, lowest → highest, the rest at their defaults:**

- Low, -4.00 → 2.00: level −0.4 → +0.9 dB; below 80 Hz −4.3 → +1.3 dB; hits' peak-to-average +1.9 → +0.2 dB
- LowMid, -4.00 → 2.00: level −2.0 → +1.6 dB; loud-against-quiet gain +1.1 → −1.2 dB; above 8 kHz +2.0 → −1.5 dB; 80–250 Hz −2.0 → +0.5 dB; hits' peak-to-average +2.5 → +0.5 dB
- HiMid, -4.00 → 2.00: level −0.8 → +0.7 dB; loud-against-quiet gain +0.3 → −0.7 dB; 2.5–8 kHz −1.2 → +1.2 dB; 0.8–2.5 kHz −0.8 → +1.2 dB; hits' peak-to-average −2.6 → +2.0 dB
- High, -4.00 → 2.00: level −0.4 → +0.6 dB; above 8 kHz −2.5 → +0.6 dB; 2.5–8 kHz −0.8 → +1.2 dB; hits' peak-to-average −2.6 → +5.3 dB
- Engage, Disable → Enable: level −0.3 → +0.3 dB; hits' peak-to-average −2.0 → +0.9 dB
- No measurable change on this signal: Threshold

**With Threshold at -3.0** (so it works on this signal): level +0.1 dB on the quiet noise and −0.2 dB on the loud noise; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); output no longer lines up with the input (pitch, time or heavy processing).

- Low, -4.00 → 2.00: level −0.4 → +0.6 dB; below 80 Hz −3.3 → +0.9 dB
- LowMid, -4.00 → 2.00: level −1.7 → +1.1 dB; loud-against-quiet gain +0.9 → −1.0 dB; above 8 kHz +1.5 → −1.3 dB; 80–250 Hz −1.3 → +0.5 dB
- HiMid, -4.00 → 2.00: level −0.7 → +0.5 dB; 2.5–8 kHz −0.8 → +1.0 dB; hits' peak-to-average −2.6 → +2.0 dB
- High, -4.00 → 2.00: level −0.3 → +0.4 dB; above 8 kHz −2.0 → +0.3 dB; hits' peak-to-average −2.6 → +5.3 dB
- Engage, Disable → Enable: hits' peak-to-average −2.0 → +0.9 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: W43 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/waves-gemstones
tags: ["plugin-knowledge","plugin::waves/waves-gemstones","category::other","vendor::Waves","fx::VST3: Waves Gemstones Stereo (Waves)","fx::Waves Gemstones Stereo","fx::Waves Gemstones","fx::VST3: Waves Gemstones Mono/Stereo (Waves)","fx::Waves Gemstones Mono/Stereo"]
-->
# Waves Gemstones

**Category:** other · **Vendor:** Waves

## What it does

Container for a collection of distinct creative effects selected inside the Container for a collection of distinct creative effects selected inside the Waves Gemstones plugin.

## Usage

- Audition individual effects on the actual source and match output level; inspect the selected effect before assuming its controls or processing.

## Learned notes

**Gotchas:** Installed Waves Gemstones.pdf contains the StudioRack guide. Individual downloaded effects, controls, and current license entitlement were not verified.

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Output Gain: -Inf to 10.0 (default 0.0)
- Control1: 0 % to 100 % (default 0 %)
- Control2: 0 % to 100 % (default 0 %)
- Control3: 0 % to 100 % (default 0 %)
- Control4: 0 % to 100 % (default 0 %)
- Control5: 0 % to 100 % (default 0 %)
- Control6: 0 % to 100 % (default 0 %)
- Control7: 0 % to 100 % (default 0 %)
- Control8: 0 % to 100 % (default 0 %)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Output Gain, -Inf → 10.0: silent at its lowest setting
- No measurable change on this signal: Control1, Control2, Control3, Control4, Control5, Control6, Control7, Control8

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the maker's website (https://www.waves.com/introducing-waves-gemstones) for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Waves Gemstones Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/waves-harmony
tags: ["plugin-knowledge","plugin::waves/waves-harmony","category::pitch-shift","vendor::Waves","fx::VST3: Waves Harmony Stereo (Waves)","fx::Waves Harmony Stereo","fx::Waves Harmony","fx::VST3: Waves Harmony Mono/Stereo (Waves)","fx::Waves Harmony Mono/Stereo"]
-->
# Waves Harmony

**Category:** pitch-shift · **Vendor:** Waves

## What it does

Eight-voice vocal harmony generator using automatic note/chord generation, MIDI playing, or graphical voice placement.

## Usage

- Set key and scale correctly, begin with a few voices, and listen for unintended harmonies at note changes.

## Controls read in REAPER

370 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Generate Notes On/Off: Off to On (default Off)
- Min Note: C0 to C2 (default G0)
- Tolerance Cents: 50 Cents to Off Cents (default 50 Cents)
- Tolerance Bar: 1/64T to 4B (default 1/2)
- Tolerance Time: 1 ms to 1000 ms (default 500 ms)
- Tolerance Time Sync On/Off: Off to On (default On)
- Note Mapper On/Off: Off to On (default On)
- Key: F#/Gb to F (default C)
- Chord Map On/Off: Off to On (default Off)
- Source Level: -Inf to 6.0 dB (default -Inf)
- Source Correction: Off to Notes (default Natural)
- Harmony Level: -Inf to 6.0 dB (default 0.0 dB)
- Output Level: -Inf to 6.0 dB (default 0.0 dB)
- Global Pitch: -12 semitones to 12 semitones (default 0 semitones)
- Global Formant: -12 semitones to 12 semitones (default 0 semitones)
- Global Spread: 0% to 200% (default 100%)
- Formant Correction: 0% to 100% (default 100%)
- Glide Sync On/Off: Off to On (default Off)
- Glide: OFF MS to 1000 MS (default 24 MS)
- Glide Synced: OFF to 1B (default 1/8)
- Harmony1 On/Off: Off to On (default On)
- Harmony1 Solo On/Off: Off to On (default Off)
- Harmony1 Correction: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −3.1 dB on the quiet noise and −3.1 dB on the loud noise; tone flat within 1 dB in every band; 0.50 % harmonic distortion on the 1 kHz sine; output late by 165 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Generate Notes On/Off, Off → On: level −3.1 → −3.6 dB; above 8 kHz +0.3 → −2.6 dB; below 80 Hz 0.0 → +2.4 dB
- Source Level, -Inf → 6.0 dB: level −3.1 → +7.0 dB; distortion 0.50 → 1.4 %; 250–800 Hz 0.0 → −2.4 dB; below 80 Hz 0.0 → +1.6 dB; hits' peak-to-average +0.4 → −1.6 dB; delay 165 → 120 samples
- Harmony Level, -Inf → 6.0 dB: silent at its lowest setting
- Output Level, -Inf → 6.0 dB: level −63.1 → +2.9 dB
- Global Pitch, -12 semitones → 12 semitones: distortion 15 → 1292458 %; delay 333 → 165 samples
- Harmony1 Pitch, -24 semitones → 24 semitones: level −3.6 → −4.2 dB; distortion 3.6 → 112 %; above 8 kHz −7.3 → +1.8 dB; 0.8–2.5 kHz +0.3 → −8.1 dB; hits' peak-to-average +0.8 → −5.0 dB
- Harmony1 Delay Sync On/Off, Off → On: delay 165 → 1040 samples
- Harmony1 Delay mSec, 1 → 1000: level −3.1 → −6.1 dB; loud-against-quiet gain 0.0 → −8.9 dB; distortion 0.50 → 166 %; hits' peak-to-average +0.4 → −9.4 dB; tail 0 → 910 ms
- Harmony1 Feedback, 0.0 → 100.0: level −3.1 → +5.3 dB; loud-against-quiet gain 0.0 → −1.0 dB; distortion 0.50 → 0.22 %; 250–800 Hz 0.0 → −12.5 dB; 80–250 Hz 0.0 → −5.8 dB; delay 165 → 210 samples
- Harmony1 Filter Type, LP → BP: level −3.1 → −19.9 dB; distortion 0.50 → 1.0 %; below 80 Hz 0.0 → −49.5 dB; 80–250 Hz 0.0 → −39.1 dB; hits' peak-to-average +0.4 → +13.3 dB
- Harmony1 Filter Cutoff, 20 Hz → 20000 Hz: level −16.2 → −3.1 dB; distortion 0.21 → 0.50 %; above 8 kHz −77.2 → +0.3 dB; 2.5–8 kHz −76.3 → 0.0 dB
- Harmony1 Level, -60.0 dB → 6.0 dB: silent at its lowest setting
- No measurable change on this signal: Tolerance Time, Tolerance Time Sync On/Off, Harmony1 Delay Bar, Harmony2 Pitch, Harmony2 Delay Sync On/Off

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Waves Harmony Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/waves-stream-receive
tags: ["plugin-knowledge","plugin::waves/waves-stream-receive","category::other","vendor::Waves","fx::VST3: Waves Stream Receive Mono (Waves)","fx::Waves Stream Receive Mono","fx::Waves Stream Receive","fx::VST3: Waves Stream Receive Stereo (Waves)","fx::Waves Stream Receive Stereo"]
-->
# Waves Stream Receive

**Category:** other · **Vendor:** Waves

## What it does

Receives a Waves Stream session into a DAW using the sender's stream link.

## Usage

- Paste the intended stream link and check receive level and latency before routing it to monitors or recording.

## Controls read in REAPER

134 automatable parameters; 1 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** output is silent.

No control could be moved from REAPER, so only the defaults were measured.

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Waves Stream Receive Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/waves-stream-send
tags: ["plugin-knowledge","plugin::waves/waves-stream-send","category::other","vendor::Waves","fx::VST3: Waves Stream Send Mono (Waves)","fx::Waves Stream Send Mono","fx::Waves Stream Send","fx::VST3: Waves Stream Send Stereo (Waves)","fx::Waves Stream Send Stereo"]
-->
# Waves Stream Send

**Category:** other · **Vendor:** Waves

## What it does

Creates a realtime audio stream from a DAW channel for listening with Waves

## Usage

- Check the intended channel and output level before starting; test codec/latency choices with the listener before a session.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Power, Codec, Latency

## Controls read in REAPER

134 automatable parameters; 1 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

No control could be moved from REAPER, so only the defaults were measured.

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Waves Stream Send Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/waves-tune
tags: ["plugin-knowledge","plugin::waves/waves-tune","category::pitch-shift","vendor::Waves","fx::VST3: Waves Tune Mono (Waves)","fx::Waves Tune Mono","fx::Waves Tune","fx::VST3: Waves Tune Stereo (Waves)","fx::Waves Tune Stereo"]
-->
# Waves Tune

**Category:** pitch-shift · **Vendor:** Waves

## What it does

Scan-based vocal pitch correction with graphical note editing and correction curves for a monophonic source.

## Usage

- Insert before other effects, scan the required material, then correct only unwanted pitch deviations while retaining expression.

## Controls read in REAPER

134 automatable parameters; 1 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

No control could be moved from REAPER, so only the defaults were measured.

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Waves Tune Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/waves-tune-lt
tags: ["plugin-knowledge","plugin::waves/waves-tune-lt","category::pitch-shift","vendor::Waves","fx::VST3: Waves Tune LT Mono (Waves)","fx::Waves Tune LT Mono","fx::Waves Tune LT","fx::VST3: Waves Tune LT Stereo (Waves)","fx::Waves Tune LT Stereo"]
-->
# Waves Tune LT

**Category:** pitch-shift · **Vendor:** Waves

## What it does

Reduced-feature Waves Tune component for scan-based monophonic vocal pitch correction.

## Usage

- Scan the source before judging correction and set the musical scale carefully; check available editing features in LT before planning detailed edits.

## Learned notes

**Gotchas:** Shared installed Waves Tune manual verifies the tuning family, but exact LT editing restrictions were not exhaustively verified.

## Controls read in REAPER

134 automatable parameters; 1 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

No control could be moved from REAPER, so only the defaults were measured.

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Waves Tune LT Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/wlm-meter
tags: ["plugin-knowledge","plugin::waves/wlm-meter","category::analyzer","vendor::Waves","fx::VST3: WLM Meter 5.0 (Waves) (5ch)","fx::WLM Meter 5.0","fx::WLM Meter","fx::VST3: WLM Meter 5.1 (Waves) (6ch)","fx::WLM Meter 5.1","fx::VST3: WLM Meter Mono (Waves)","fx::WLM Meter Mono","fx::VST3: WLM Meter Stereo (Waves)","fx::WLM Meter Stereo"]
-->
# WLM Meter

**Category:** analyzer · **Vendor:** Waves

## What it does

Program loudness metering with momentary, short-term, long-term, loudness-range, true-peak, and logging readouts. Installed 5.0 channel configuration; confirm REAPER channel mapping. Program loudness metering with momentary, short-term, long-term, loudness-range, true-peak, and logging readouts. Installed 5.1 channel configuration; confirm REAPER channel mapping. Program loudness metering with momentary, short-term, long-term, loudness-range, true-peak, and logging readouts.

## Usage

- Measure the complete program with the preset or settings appropriate to its delivery specification; reset measurements between comparisons.

## Controls read in REAPER

155 automatable parameters; 22 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Method: LM1 to EBU (default EBU)
- Weighting: None to Leq (M) (default ITU 1770 R2LB)
- Short Max: -36.0 dB to Off dB (default -16.0 dB)
- Short Min: Off dB to -12.0 dB (default -32.0 dB)
- Short Max Leq(m): 70.0 dB to Off dB (default 90.0 dB)
- Short Min Leq(m): Off dB to 83.0 dB (default 74.0 dB)
- Target: Off dB to -9.0 dB (default -24.0 dB)
- Target Leq(m): Off dB to 94.0 dB (default 83.0 dB)
- Momentary Scale: LKFS to LUFS 9dB (default LUFS 18dB)
- Channels: Left to Stereo (default Stereo)
- Short Time: 400ms to 2min (default 10s)
- HiPass On/Off: Off to On (default Off)
- HiPass Freq: 20 Hz to 2000 Hz (default 150 Hz)
- HiPass Slop: 0 to 1 (default 0)
- LoPass On/Off: Off to On (default Off)
- LoPass Freq: 2000 Hz to 18000 Hz (default 15000 Hz)
- LoPass Slop: 0 to 1 (default 0)
- Follow Transport: 0.0 to 1.0 (default 1.0)
- Integration Play/Pause: 0 to 1 (default 0)
- TruePeak Max: -25.0 dB to 0.0 dB (default -2.0 dB)
- Automation Warning: Unders to Overs (default Normal)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: Short Time, HiPass Freq, LoPass Freq, Follow Transport, Integration Play/Pause, Method, Weighting, Short Max, Short Min, Short Max Leq(m), Short Min Leq(m), Target, Target Leq(m), Momentary Scale, Channels, HiPass On/Off, HiPass Slop

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: WLM Meter Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/wlm-plus
tags: ["plugin-knowledge","plugin::waves/wlm-plus","category::analyzer","vendor::Waves","fx::VST3: WLM Plus 5.0 (Waves) (5ch)","fx::WLM Plus 5.0","fx::WLM Plus","fx::VST3: WLM Plus 5.1 (Waves) (6ch)","fx::WLM Plus 5.1","fx::VST3: WLM Plus Mono (Waves)","fx::WLM Plus Mono","fx::VST3: WLM Plus Stereo (Waves)","fx::WLM Plus Stereo"]
-->
# WLM Plus

**Category:** analyzer · **Vendor:** Waves

## What it does

WLM loudness measurement plus gain/trim and true-peak limiting for program normalization. Installed 5.0 channel configuration; confirm REAPER channel mapping. WLM loudness measurement plus gain/trim and true-peak limiting for program normalization. Installed 5.1 channel configuration; confirm REAPER channel mapping. WLM loudness measurement plus gain/trim and true-peak limiting for program normalization.

## Usage

- Measure the full program before changing gain, then verify both integrated loudness and true peak after limiting.

## Controls read in REAPER

157 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Method: LM1 to EBU (default EBU)
- Weighting: None to Leq (M) (default ITU 1770 R2LB)
- Short Max: -36.0 dB to Off dB (default -16.0 dB)
- Short Min: Off dB to -12.0 dB (default -32.0 dB)
- Short Max Leq(m): 70.0 dB to Off dB (default 90.0 dB)
- Short Min Leq(m): Off dB to 83.0 dB (default 74.0 dB)
- Target: Off dB to -9.0 dB (default -24.0 dB)
- Target Leq(m): Off dB to 94.0 dB (default 83.0 dB)
- Momentary Scale: LKFS to LUFS 9dB (default LUFS 18dB)
- Channels: Left to Stereo (default Stereo)
- Short Time: 400ms to 2min (default 10s)
- HiPass On/Off: Off to On (default Off)
- HiPass Freq: 20 Hz to 2000 Hz (default 150 Hz)
- HiPass Slop: 0 to 1 (default 0)
- LoPass On/Off: Off to On (default Off)
- LoPass Freq: 2000 Hz to 18000 Hz (default 15000 Hz)
- LoPass Slop: 0 to 1 (default 0)
- Follow Transport: 0.0 to 1.0 (default 1.0)
- Integration Play/Pause: 0 to 1 (default 0)
- TruePeak Max: -25.0 dB to 0.0 dB (default -2.0 dB)
- Automation Warning: Unders to Overs (default Normal)
- Truepeak Limiter OnOff: 0.0 to 1.0 (default 0.0)
- Input Gain: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Gain, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB
- No measurable change on this signal: Short Time, HiPass Freq, LoPass Freq, Follow Transport, Integration Play/Pause, Method, Weighting, Short Max, Short Min, Short Max Leq(m), Short Min Leq(m), Target, Target Leq(m), Momentary Scale, Channels, HiPass On/Off

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: WLM Plus Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/wns
tags: ["plugin-knowledge","plugin::waves/wns","category::restoration","vendor::Waves","fx::VST3: WNS Mono (Waves)","fx::WNS Mono","fx::WNS","fx::VST3: WNS Stereo (Waves)","fx::WNS Stereo"]
-->
# WNS

**Category:** restoration · **Vendor:** Waves

## What it does

Broadband dialogue noise suppressor for stationary or changing environmental noise, with multiband adjustment.

## Usage

- Use the smallest suppression that makes dialogue usable and check quiet speech; use other tools for isolated short clicks.

## Controls read in REAPER

146 automatable parameters; 13 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Smoothing: 1 to 100 (default 50)
- HP: Off to On (default Off)
- Low Frequency: 20 Hz to 4000 Hz (default 30 Hz)
- High Frequency: 400 Hz to 20000 Hz (default 12027 Hz)
- LP: Off to On (default Off)
- Threshold: -80.0 dB to 0.0 dB (default -20.0 dB)
- Band 1 Gain: -32.0 dB to 6.0 dB (default 0.0 dB)
- Band 2 Gain: -32.0 dB to 6.0 dB (default 0.0 dB)
- Band 3 Gain: -32.0 dB to 6.0 dB (default 0.0 dB)
- Band 4 Gain: -32.0 dB to 6.0 dB (default 0.0 dB)
- Band 5 Gain: -32.0 dB to 6.0 dB (default 0.0 dB)
- Band 6 Gain: -32.0 dB to 6.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- High Frequency, 400 Hz → 20000 Hz: hits' peak-to-average −1.0 → +0.9 dB
- Band 1 Gain, -32.0 dB → 6.0 dB: level −1.1 → +1.8 dB; below 80 Hz −9.5 → +3.4 dB; 0.8–2.5 kHz +1.1 → −1.7 dB; hits' peak-to-average +3.6 → −1.7 dB
- Band 2 Gain, -32.0 dB → 6.0 dB: level −1.6 → +2.4 dB; 80–250 Hz −7.4 → +3.0 dB; 2.5–8 kHz +1.6 → −2.4 dB; hits' peak-to-average +0.2 → −2.1 dB
- Band 3 Gain, -32.0 dB → 6.0 dB: level −1.7 → +2.5 dB; 250–800 Hz −6.9 → +2.9 dB; 80–250 Hz −3.0 → +1.2 dB
- Band 4 Gain, -32.0 dB → 6.0 dB: level −1.7 → +2.4 dB; distortion 0.22 → 0.013 %; 0.8–2.5 kHz −7.1 → +3.0 dB; 250–800 Hz −3.0 → +1.2 dB; hits' peak-to-average −0.9 → +1.3 dB
- Band 5 Gain, -32.0 dB → 6.0 dB: level −1.5 → +2.3 dB; 2.5–8 kHz −7.8 → +3.2 dB; 0.8–2.5 kHz −3.0 → +1.2 dB; hits' peak-to-average −1.7 → +2.2 dB
- Band 6 Gain, -32.0 dB → 6.0 dB: level −1.2 → +1.8 dB; above 8 kHz −8.1 → +3.3 dB; 2.5–8 kHz −3.4 → +1.4 dB; hits' peak-to-average −1.7 → +3.3 dB
- HP, Off → On: below 80 Hz 0.0 → −1.9 dB
- LP, Off → On: level 0.0 → −0.5 dB; above 8 kHz 0.0 → −3.1 dB; hits' peak-to-average +0.4 → −1.1 dB
- No measurable change on this signal: Low Frequency, Threshold, Smoothing

**With Threshold at -24.1 dB** (so it works on this signal): level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

- Band 1 Gain, -32.0 dB → 6.0 dB: level −0.9 → +1.7 dB; below 80 Hz −4.7 → +3.3 dB; 2.5–8 kHz +0.9 → −1.7 dB; hits' peak-to-average +2.0 → −1.6 dB
- Band 2 Gain, -32.0 dB → 6.0 dB: level −1.1 → +2.3 dB; 80–250 Hz −3.1 → +3.0 dB; 2.5–8 kHz +1.1 → −2.3 dB; hits' peak-to-average +0.1 → −2.0 dB
- Band 3 Gain, -32.0 dB → 6.0 dB: level −1.1 → +2.4 dB; 250–800 Hz −3.0 → +2.9 dB; above 8 kHz +1.1 → −2.4 dB
- Band 4 Gain, -32.0 dB → 6.0 dB: level −1.1 → +2.4 dB; distortion 0.20 → 0.031 %; 0.8–2.5 kHz −3.0 → +3.0 dB; below 80 Hz +1.1 → −2.3 dB; hits' peak-to-average −0.9 → +1.3 dB
- Band 5 Gain, -32.0 dB → 6.0 dB: level −1.0 → +2.3 dB; 2.5–8 kHz −3.3 → +3.1 dB; below 80 Hz +1.0 → −2.3 dB; hits' peak-to-average −1.6 → +2.2 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: WNS Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/x-click
tags: ["plugin-knowledge","plugin::waves/x-click","category::restoration","vendor::Waves","fx::VST3: X-Click Mono (Waves)","fx::X-Click Mono","fx::X-Click","fx::VST3: X-Click Stereo (Waves)","fx::X-Click Stereo"]
-->
# X-Click

**Category:** restoration · **Vendor:** Waves

## What it does

Click removal targeting rapid waveform disturbances such as vinyl damage, switching noise, and digital errors.

## Usage

- Adjust Threshold and Shape on representative clicks and audition removed content to avoid softening wanted percussion.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Threshold, Shape

## Controls read in REAPER

137 automatable parameters; 4 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Thresh: 0.0 % to 100.0 % (default 0.0 %)
- Shape: 0 % to 100 % (default 50 %)
- Monitor: Audio to Difference (default Audio)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: Thresh, Shape

**With Thresh at 0.4 %** (so it works on this signal): passes the signal unchanged (difference below −80 dB).

- No measurable change on this signal: Shape

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: X-Click Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/x-crackle
tags: ["plugin-knowledge","plugin::waves/x-crackle","category::restoration","vendor::Waves","fx::VST3: X-Crackle Mono (Waves)","fx::X-Crackle Mono","fx::X-Crackle","fx::VST3: X-Crackle Stereo (Waves)","fx::X-Crackle Stereo"]
-->
# X-Crackle

**Category:** restoration · **Vendor:** Waves

## What it does

Removes low-level crackle and small pops, particularly on old record transfers.

## Usage

- Use after click removal when needed and avoid over-smoothing wanted transients with excessive threshold or reduction.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Threshold, Reduction

## Controls read in REAPER

137 automatable parameters; 4 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Thresh: 0.0 % to 100.0 % (default 0.0 %)
- Reduction: 0.0 % to 100.0 % (default 0.0 %)
- Monitor: Audio to Difference (default Audio)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: Thresh, Reduction

**With Thresh at 0.4 %** (so it works on this signal): passes the signal unchanged (difference below −80 dB).

- No measurable change on this signal: Reduction

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: X-Crackle Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/x-fdbk
tags: ["plugin-knowledge","plugin::waves/x-fdbk","category::other","vendor::Waves","fx::VST3: X-FDBK Mono (Waves)","fx::X-FDBK Mono","fx::X-FDBK","fx::VST3: X-FDBK Stereo (Waves)","fx::X-FDBK Stereo"]
-->
# X-FDBK

**Category:** other · **Vendor:** Waves

## What it does

Detects feedback-prone frequencies and applies narrow cuts to help ring out stage monitors or

## Usage

- Use a controlled soundcheck at conservative level, then inspect the resulting cuts and confirm stability with the actual microphone positions.

## Controls read in REAPER

136 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Gain Out: -24.0 dB to 24.0 dB (default 0.0 dB)
- Setup: Out to In (default Out)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Gain Out, -24.0 dB → 24.0 dB: level −24.0 → +24.0 dB
- No measurable change on this signal: Setup

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: X-FDBK Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/x-hum
tags: ["plugin-knowledge","plugin::waves/x-hum","category::restoration","vendor::Waves","fx::VST3: X-Hum Mono (Waves)","fx::X-Hum Mono","fx::X-Hum","fx::VST3: X-Hum Stereo (Waves)","fx::X-Hum Stereo"]
-->
# X-Hum

**Category:** restoration · **Vendor:** Waves

## What it does

Highpass filtering plus eight harmonically linked narrow notches for hum, rumble, and

## Usage

- Locate the actual hum fundamental instead of assuming mains frequency, then use only as much notch depth and highpass filtering as needed.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** High-pass frequency, Slope, Notch frequency

## Controls read in REAPER

150 automatable parameters; 17 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Frequency: 20.0 Hz to 400.0 Hz (default 60.0 Hz)
- Q: 3.0 to 60.0 (default 30.0)
- Link: Unlinked to Linked (default Unlinked)
- Hi-Pass Freq: 4 Hz Hz to 100 Hz Hz (default 20 Hz Hz)
- Hi-Pass Slope: 12 dB/Oct to 30 dB/Oct (default 12 dB/Oct)
- Hi-Pass OnOff: Off to On (default Off)
- Notch 1 Gain: -60.0 dB to 0.0 dB (default 0.0 dB)
- Notch 2 Gain: -60.0 dB to 0.0 dB (default 0.0 dB)
- Notch 3 Gain: -60.0 dB to 0.0 dB (default 0.0 dB)
- Notch 4 Gain: -60.0 dB to 0.0 dB (default 0.0 dB)
- Notch 5 Gain: -60.0 dB to 0.0 dB (default 0.0 dB)
- Notch 6 Gain: -60.0 dB to 0.0 dB (default 0.0 dB)
- Notch 7 Gain: -60.0 dB to 0.0 dB (default 0.0 dB)
- Notch 8 Gain: -60.0 dB to 0.0 dB (default 0.0 dB)
- Monitor: Audio to Inverse (default Audio)
- Input Gain: -50.0 dB to 0.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Notch 1 Gain, -60.0 dB → 0.0 dB: hits' peak-to-average +2.0 → 0.0 dB; tail 670 → 0 ms
- Input Gain, -50.0 dB → 0.0 dB: level −50.0 → 0.0 dB
- No measurable change on this signal: Frequency, Hi-Pass Freq, Notch 2 Gain, Notch 3 Gain, Notch 4 Gain, Notch 5 Gain, Notch 6 Gain, Notch 7 Gain, Notch 8 Gain, Q, Hi-Pass Slope, Hi-Pass OnOff

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

## Earlier measurements

From offline renders in REAPER 7.83 on Windows (Waves 17.1 where it is a Waves plugin), mostly at 48 kHz, with synthetic tones, steps and bursts. Each figure is for the settings and signal named, not a general law.

- With Frequency 60 Hz, Q 30, Notch 1 Gain -48 dB and a 20 Hz high-pass at 12 dB/octave: Audio monitor gave -47.58 dB at 60 Hz and 0.00 dB at 1 / 1.4 kHz; the high-pass gave about -12.33 dB at 10 Hz.
- Inverse monitor measured +7.41 to +7.47 dB at 60 Hz and about -6.93 dB at the distant tones (and -19.25 dB at 10 Hz with the high-pass on). The study states this differs from the documented Inverse behaviour and that a unity-gain dry-minus-Audio residual is ruled out.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: X-Hum Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/x-noise
tags: ["plugin-knowledge","plugin::waves/x-noise","category::restoration","vendor::Waves","fx::VST3: X-Noise Mono (Waves)","fx::X-Noise Mono","fx::X-Noise","fx::VST3: X-Noise Stereo (Waves)","fx::X-Noise Stereo"]
-->
# X-Noise

**Category:** restoration · **Vendor:** Waves

## What it does

Broadband noise reduction learning a profile from a noise-only passage, for hiss and steady background noise.

## Usage

- Learn from a representative noise-only segment and use moderate reduction; treat clicks separately and check musical detail.

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Thresh: -20.0 dB to 50.0 dB (default 0.0 dB)
- Reduction: 0 % to 100 % (default 0 %)
- Attack: 0 ms to 1000 ms (default 30 ms)
- Release: 0 ms to 5000 ms (default 400 ms)
- HS-Freq: 400 Hz to 20000 Hz (default 4006 Hz)
- HS-Gain: -30.0 dB to 30.0 dB (default 0.0 dB)
- Resolution: Low to High (default Med)
- Learn: Processing to Learning (default Processing)
- Monitor: Audio to Difference (default Audio)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Thresh, -20.0 dB → 50.0 dB: level −0.0 → −15.2 dB; loud-against-quiet gain +0.0 → +5.9 dB; above 8 kHz 0.0 → −7.8 dB; 2.5–8 kHz 0.0 → −5.6 dB; hits' peak-to-average +0.0 → −3.1 dB
- Attack, 0 ms → 1000 ms: level −0.0 → −4.4 dB; loud-against-quiet gain +0.0 → +3.5 dB
- HS-Gain, -30.0 dB → 30.0 dB: level −0.0 → −1.1 dB; above 8 kHz 0.0 → −9.2 dB; 2.5–8 kHz 0.0 → −1.6 dB
- No measurable change on this signal: Release, HS-Freq, Resolution, Reduction

**With Thresh at -19.7 dB** (so it works on this signal): level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

- Attack, 0 ms → 1000 ms: level 0.0 → −4.1 dB; loud-against-quiet gain 0.0 → +3.4 dB
- No measurable change on this signal: Release, HS-Gain, HS-Freq, Resolution

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: X-Noise Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/z-noise
tags: ["plugin-knowledge","plugin::waves/z-noise","category::restoration","vendor::Waves","fx::VST3: Z-Noise Mono (Waves)","fx::Z-Noise Mono","fx::Z-Noise","fx::VST3: Z-Noise Stereo (Waves)","fx::Z-Noise Stereo"]
-->
# Z-Noise

**Category:** restoration · **Vendor:** Waves

## What it does

Broadband denoiser with learned, extracted, or adaptive noise profiles, profile EQ, and transient treatment.

## Usage

- Use a clean noise profile where available, otherwise compare Extract or Adaptive carefully; listen for transient smearing and watery artifacts.

## Controls read in REAPER

170 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Thresh: -60.0 dB to 60.0 dB (default 0.0 dB)
- Reduction: 0.0 dB to max dB (default 0.0 dB)
- Attack: 0.01 ms to 1000.00 ms (default 0.01 ms)
- Release: 0.01 ms to 5000.00 ms (default 39.97 ms)
- Transients: Off to 30.0 (default 0.1)
- Knee: 0.0 % to 100.0 % (default 25.0 %)
- Optimize: Punch to Smooth (default Norm)
- Learn: off to on (default off)
- Extract: off to on (default off)
- Monitor: Audio to Difference (default Audio)
- Adaptive: off to on (default off)
- Shape1: Low-shelf to notch (default Low-shelf)
- band1OnOff: off to on (default off)
- Gain1: -30.0 dB to 30.0 dB (default 0.0 dB)
- Freq1: 30 Hz to 22016 Hz (default 60 Hz)
- Q1: 0.26 to 6.50 (default 1.00)
- Shape2: Low-shelf to notch (default Bell)
- band2OnOff: off to on (default off)
- Gain2: -30.0 dB to 30.0 dB (default 0.0 dB)
- Freq2: 30 Hz to 22016 Hz (default 181 Hz)
- Q2: 0.26 to 6.50 (default 1.00)
- Shape3: Low-shelf to notch (default Bell)
- band3OnOff: off to on (default off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Attack, 0.01 ms → 1000.00 ms: level 0.0 → −1.1 dB
- No measurable change on this signal: Thresh, Release, Knee, Shape1, Gain1, Freq1, Shape2, Gain2, Freq2, Shape3, Gain3, Freq3, Shape4, Gain4, Freq4, Shape5

**With Thresh at -23.9 dB** (so it works on this signal): passes the signal unchanged (difference below −80 dB).

- Attack, 0.01 ms → 1000.00 ms: level 0.0 → −1.1 dB
- No measurable change on this signal: Release, Knee, Gain1, Gain2

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Z-Noise Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).
