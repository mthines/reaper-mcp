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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: UltraPitch 6 Voices Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: UltraPitch Shift Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: UM225 Stereo/5.0 (Waves) (2->5ch)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: UM226 Stereo/5.1 (Waves) (2->6ch)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: VComp Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: VEQ3 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: VEQ4 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Vitamin Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Vocal Bender Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Vocal Rider Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Vocal Rider Live Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Voltage Amps Bass Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Voltage Amps Guitar Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: W43 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the maker's website (https://www.waves.com/introducing-waves-gemstones) for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Waves Gemstones Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Waves Harmony Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Waves Stream Receive Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Waves Stream Send Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Waves Tune Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Waves Tune LT Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: WLM Meter Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: WLM Plus Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: WNS Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: X-Click Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: X-Crackle Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: X-FDBK Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: X-Hum Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: X-Noise Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Z-Noise Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.
