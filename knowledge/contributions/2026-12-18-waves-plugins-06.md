<!-- reaper-mcp plugin contribution. Each record below becomes a built-in LoreKit record once the maintainer publishes it. -->

<!-- lorekit-record
key: plugins::waves/rchannel
tags: ["plugin-knowledge","plugin::waves/rchannel","category::channel-strip","vendor::Waves","fx::VST3: RChannel Mono (Waves)","fx::RChannel Mono","fx::RChannel","fx::VST3: RChannel Stereo (Waves)","fx::RChannel Stereo","fx::VST3: RChannel Mono/Stereo (Waves)","fx::RChannel Mono/Stereo"]
-->
# RChannel

**Category:** channel-strip · **Vendor:** Waves

## What it does

Renaissance Channel combines EQ, gate/expander, compressor, and output processing in one mixing chain.

## Usage

- Set filtering and EQ around the source, then add dynamics gently; compare processing order when the result changes too much.

## Controls read in REAPER

185 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- EQ On/Off: Off to On (default On)
- Band1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band2 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band3 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band4 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band1 Frq: 16 Hz to 21357 Hz (default 60 Hz)
- Band2 Frq: 16 Hz to 21357 Hz (default 500 Hz)
- Band3 Frq: 16 Hz to 21357 Hz (default 3500 Hz)
- Band4 Frq: 16 Hz to 21357 Hz (default 8000 Hz)
- Band1 Q: 0.26 to 6.50 (default 0.90)
- Band2 Q: 0.26 to 6.50 (default 1.00)
- Band3 Q: 0.26 to 6.50 (default 1.00)
- Band4 Q: 0.26 to 6.50 (default 0.90)
- Band1 Type: Bell to Hi-Pass (default Hi-Pass)
- Band2 Type: Bell to Low-RShelf (default Bell)
- Band3 Type: Bell to Hi-RShelf (default Bell)
- Band4 Type: Bell to Low-Pass (default Hi-Shelf)
- Band1 On/Off: Off to On (default Off)
- Band2 On/Off: Off to On (default Off)
- Band3 On/Off: Off to On (default Off)
- Band4 On/Off: Off to On (default Off)
- Routing: EQ->Dyn to Dyn->EQ (default EQ->Dyn)
- Comp SC Source: Int to Ext (default Int)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: RChannel Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/rcompressor
tags: ["plugin-knowledge","plugin::waves/rcompressor","category::compressor","vendor::Waves","fx::VST3: RCompressor Mono (Waves)","fx::RCompressor Mono","fx::RCompressor","fx::VST3: RCompressor Stereo (Waves)","fx::RCompressor Stereo"]
-->
# RCompressor

**Category:** compressor · **Vendor:** Waves

## What it does

Renaissance soft-knee compressor/expander with automatic release and selectable compression behavior and warmth.

## Usage

- Choose the broad behavior first, then set threshold and ratio while preserving the source's important transients.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Threshold, Ratio, Attack, Release, ARC, Electro/Opto, Warm/Smooth, Gain

## Controls read in REAPER

144 automatable parameters; 11 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Gain: -30.0 dB to 30.0 dB (default 0.0 dB)
- Threshold: -60.0 dB to 0.0 dB (default 0.0 dB)
- Attack: 0.50 ms to 500 ms (default 16.0 ms)
- Ratio: 50.00 to 0.50 (default 1.00)
- ARC / Manual: ARC to Manual (default ARC)
- Warm / Smooth: Warm to Smooth (default Warm)
- Release: 5.00 ms to 5000 ms (default 160 ms)
- Electro / Opto: Electro to Opto (default Electro)
- Mix: 0.0 to 100.0 (default 100.0)
- Trim: -18.0 dB to 18.0 dB (default 0.0 dB)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: RCompressor Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/rdeesser
tags: ["plugin-knowledge","plugin::waves/rdeesser","category::de-esser","vendor::Waves","fx::VST3: RDeEsser Mono (Waves)","fx::RDeEsser Mono","fx::RDeEsser","fx::VST3: RDeEsser Stereo (Waves)","fx::RDeEsser Stereo"]
-->
# RDeEsser

**Category:** de-esser · **Vendor:** Waves

## What it does

Renaissance DeEsser with adaptive detection for attenuating sibilant high-frequency events.

## Usage

- Use sidechain listening to locate the sibilance, then limit reduction enough to retain natural consonants.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Frequency, Side Chain Listen, Threshold, Range

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Freq: 2000 Hz to 16000 Hz (default 5506 Hz)
- FilterType: HighPass to BandPass (default HighPass)
- FilterMode: Split to WideBand (default Split)
- Range: -48.0 dB to 0.0 dB (default -16.0 dB)
- Threshold: -80.0 dB to 0.0 dB (default -40.0 dB)
- Monitor: Audio to SideChain (default Audio)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: RDeEsser Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/renaissance-axx
tags: ["plugin-knowledge","plugin::waves/renaissance-axx","category::compressor","vendor::Waves","fx::VST3: Renaissance Axx Mono (Waves)","fx::Renaissance Axx Mono","fx::Renaissance Axx","fx::VST3: Renaissance Axx Stereo (Waves)","fx::Renaissance Axx Stereo"]
-->
# Renaissance Axx

**Category:** compressor · **Vendor:** Waves

## What it does

Simple Renaissance compressor with threshold, attack, and output control for instrument leveling, plus output limiting.

## Usage

- Set threshold around the peaks and retain enough attack for articulation; avoid driving the output limiter excessively.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Threshold, Attack, Gain

## Controls read in REAPER

137 automatable parameters; 4 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Gain: -30.0 dB to 0.0 dB (default 0.0 dB)
- Threshold: -60.0 dB to 0.0 dB (default 0.0 dB)
- Attack: 0.00 ms to 50.0 ms (default 5.00 ms)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Renaissance Axx Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/req-2
tags: ["plugin-knowledge","plugin::waves/req-2","category::eq","vendor::Waves","fx::VST3: REQ 2 Mono (Waves)","fx::REQ 2 Mono","fx::REQ 2","fx::VST3: REQ 2 Stereo (Waves)","fx::REQ 2 Stereo"]
-->
# REQ 2

**Category:** eq · **Vendor:** Waves

## What it does

2-band Renaissance EQ component with musical bell and resonant shelf shaping; outer bands also offer cut filters.

## Usage

- Use the smallest number of bands needed, compare tonal changes in context, and keep output headroom.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Band gain, Band frequency, Q, Filter type

## Controls read in REAPER

148 automatable parameters; 15 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band1 On/Off: Off to On (default Off)
- Band1 Type: Bell to Low-RShelv (default Hi-Pass)
- Band1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band1 Frq: 16 Hz to 21357 Hz (default 60 Hz)
- Band1 Q: 0.26 to 6.50 (default 0.93)
- Band6 On/Off: Off to On (default Off)
- Band6 Type: Bell to Hi-RShelv (default Hi-Shelf)
- Band6 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band6 Frq: 16 Hz to 21357 Hz (default 8000 Hz)
- Band6 Q: 0.26 to 6.50 (default 0.93)
- Gain-L (link): -24.0 dB to 12.0 dB (default 0.0 dB)
- Gain-R: -24.0 dB to 12.0 dB (default 0.0 dB)
- Band1 Type All: Bell to Low-RShelv (default Hi-Pass)
- Band6 Type All: Bell to Hi-RShelv (default Hi-Shelf)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: REQ 2 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/req-4
tags: ["plugin-knowledge","plugin::waves/req-4","category::eq","vendor::Waves","fx::VST3: REQ 4 Mono (Waves)","fx::REQ 4 Mono","fx::REQ 4","fx::VST3: REQ 4 Stereo (Waves)","fx::REQ 4 Stereo"]
-->
# REQ 4

**Category:** eq · **Vendor:** Waves

## What it does

4-band Renaissance EQ component with musical bell and resonant shelf shaping; outer bands also offer cut filters.

## Usage

- Use the smallest number of bands needed, compare tonal changes in context, and keep output headroom.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Band gain, Band frequency, Q, Filter type

## Controls read in REAPER

160 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band1 On/Off: Off to On (default Off)
- Band1 Type: Bell to Low-RShelv (default Hi-Pass)
- Band1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band1 Frq: 16 Hz to 21357 Hz (default 60 Hz)
- Band1 Q: 0.26 to 6.50 (default 0.93)
- Band2 On/Off: Off to On (default Off)
- Band2 Type: Bell to Low-Shelf (default Bell)
- Band2 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band2 Frq: 16 Hz to 21357 Hz (default 125 Hz)
- Band2 Q: 0.26 to 6.50 (default 0.80)
- Band5 On/Off: Off to On (default Off)
- Band5 Type: Bell to Hi-Shelf (default Bell)
- Band5 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band5 Frq: 16 Hz to 21357 Hz (default 3500 Hz)
- Band5 Q: 0.26 to 6.50 (default 0.80)
- Band6 On/Off: Off to On (default Off)
- Band6 Type: Bell to Hi-RShelv (default Hi-Shelf)
- Band6 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band6 Frq: 16 Hz to 21357 Hz (default 8000 Hz)
- Band6 Q: 0.26 to 6.50 (default 0.93)
- Gain-L (link): -24.0 dB to 12.0 dB (default 0.0 dB)
- Gain-R: -24.0 dB to 12.0 dB (default 0.0 dB)
- Band1 Type All: Bell to Low-RShelv (default Hi-Pass)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: REQ 4 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/req-6
tags: ["plugin-knowledge","plugin::waves/req-6","category::eq","vendor::Waves","fx::VST3: REQ 6 Mono (Waves)","fx::REQ 6 Mono","fx::REQ 6","fx::VST3: REQ 6 Stereo (Waves)","fx::REQ 6 Stereo"]
-->
# REQ 6

**Category:** eq · **Vendor:** Waves

## What it does

6-band Renaissance EQ component with musical bell and resonant shelf shaping; outer bands also offer cut filters.

## Usage

- Use the smallest number of bands needed, compare tonal changes in context, and keep output headroom.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Band gain, Band frequency, Q, Filter type

## Controls read in REAPER

172 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band1 On/Off: Off to On (default Off)
- Band1 Type: Bell to Low-RShelv (default Hi-Pass)
- Band1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band1 Frq: 16 Hz to 21357 Hz (default 60 Hz)
- Band1 Q: 0.26 to 6.50 (default 0.93)
- Band2 On/Off: Off to On (default Off)
- Band2 Type: Bell to Low-Shelf (default Bell)
- Band2 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band2 Frq: 16 Hz to 21357 Hz (default 125 Hz)
- Band2 Q: 0.26 to 6.50 (default 0.80)
- Band3 On/Off: Off to On (default Off)
- Band3 Type: Bell to Low-Shelf (default Bell)
- Band3 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band3 Frq: 16 Hz to 21357 Hz (default 500 Hz)
- Band3 Q: 0.26 to 6.50 (default 0.80)
- Band4 On/Off: Off to On (default Off)
- Band4 Type: Bell to Hi-Shelf (default Bell)
- Band4 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band4 Frq: 16 Hz to 21357 Hz (default 1000 Hz)
- Band4 Q: 0.26 to 6.50 (default 0.80)
- Band5 On/Off: Off to On (default Off)
- Band5 Type: Bell to Hi-Shelf (default Bell)
- Band5 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: REQ 6 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/retro-fi
tags: ["plugin-knowledge","plugin::waves/retro-fi","category::other","vendor::Waves","fx::VST3: Retro Fi Mono (Waves)","fx::Retro Fi Mono","fx::Retro Fi","fx::VST3: Retro Fi Stereo (Waves)","fx::Retro Fi Stereo","fx::VST3: Retro Fi Mono/Stereo (Waves)","fx::Retro Fi Mono/Stereo"]
-->
# Retro Fi

**Category:** other · **Vendor:** Waves

## What it does

Retro recording-color toolkit combining period-style tone, dynamics, mechanical imperfections, noise, and spatial effects.

## Usage

- Choose the era character first and add noise or mechanical damage separately; keep bass and transients usable in the mix.

## Controls read in REAPER

172 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- RetroFi Bypass: Off to On (default On)
- Device: 1 to 4 (default 1)
- Tone: 0.0 to 10.0 (default 5.0)
- Styler: 50s to 80s (default 80s)
- Squash: -10.00 to 10.00 (default 0.00)
- Ringer: 0.0 % to 100.0 % (default 0.0 %)
- Device Mix: 0.0 % to 100.0 % (default 50.0 %)
- Space Bypass: Off to On (default Off)
- Reverb Bypass: Off to On (default Off)
- Reverb Type: Plate to Spring (default Plate)
- Reverb Level: -48.0 dB to 10.0 dB (default 0.0 dB)
- Echo Bypass: Off to On (default On)
- Echo Time MS: 1 ms to 3500 ms (default 250 ms)
- Echo Time BPM: 1/64T to 2B (default 1/8)
- Echo Feedback: 0.0 % to 200.0 % (default 25.0 %)
- Echo Level: -48.0 dB to 10.0 dB (default 0.0 dB)
- Ping Pong: Off to On (default Off)
- Space Mix: 0.0 % to 100.0 % (default 25.0 %)
- Noise Bypass: Off to On (default Off)
- Noise Type: Cassette1 to Vinyl6 (default Cassette1)
- Threshold: -60.0 dB to 0.0 dB (default -30.0 dB)
- Gate Type: Ducker to Gate (default Gate)
- Noise Level: -48.0 dB to -16.0 dB (default -32.0 dB)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Retro Fi Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/rverb
tags: ["plugin-knowledge","plugin::waves/rverb","category::reverb","vendor::Waves","fx::VST3: RVerb Stereo (Waves)","fx::RVerb Stereo","fx::RVerb","fx::VST3: RVerb Mono/Stereo (Waves)","fx::RVerb Mono/Stereo"]
-->
# RVerb

**Category:** reverb · **Vendor:** Waves

## What it does

Renaissance algorithmic reverb with early reflections, tail shaping, damping, and varied room and effect types.

## Usage

- Start from a room or plate preset, then refine decay and predelay; keep the return level low enough for intelligibility.

## Controls read in REAPER

153 automatable parameters; 20 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Predelay: -160.0 ms to 160.0 ms (default 0.0 ms)
- Time: 0.10 Sec to 20.0 Sec (default 2.40 Sec)
- Size: 1.0 to 100.0 (default 100.0)
- Diffusion: 0.0 to 100.0 (default 0.0)
- Decay: 0.04 to Linear (default Linear)
- Early Ref.: Off to 0.0 dB (default -2.0 dB)
- Reverb Mix: Off to 0.0 dB (default 0.0 dB)
- Wet-Dry: 0.0 % to 100.0 % (default 100.0 %)
- Gain: -24.0 dB to 0.0 dB (default 0.0 dB)
- Dmp Low-F Ratio: 0.10 to 2.00 (default 1.00)
- Dmp Hi-F Ratio: 0.10 to 2.00 (default 0.60)
- Dmp Low-F Freq: 16 Hz to 1600 Hz (default 492 Hz)
- Dmp Hi-F Freq: 1000 Hz to 21000 Hz (default 2008 Hz)
- EQ Low-F Gain: -24.0 dB to 12.0 dB (default 0.0 dB)
- EQ Hi-F Gain: -24.0 dB to 12.0 dB (default -10.7 dB)
- EQ Low-F Freq: 16 Hz to 1600 Hz (default 156 Hz)
- EQ Hi-F Freq: 1000 Hz to 21000 Hz (default 5723 Hz)
- Decorrelation: Var: 0 to Var: 6 (default Var: 0)
- Reverb Type: Hall 1 to ResoVerb (default Hall 1)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: RVerb Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/rvox
tags: ["plugin-knowledge","plugin::waves/rvox","category::gate","vendor::Waves","fx::VST3: RVox Mono (Waves)","fx::RVox Mono","fx::RVox","fx::VST3: RVox Stereo (Waves)","fx::RVox Stereo"]
-->
# RVox

**Category:** gate · **Vendor:** Waves

## What it does

Compact Renaissance vocal processor combining gate, compression with makeup gain, and an output limiter ceiling.

## Usage

- Lower compression only as much as needed and check breaths and quiet lines; reduce gain if the limiter makes the vocal gritty.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Gate, Compression, Gain

## Controls read in REAPER

137 automatable parameters; 4 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Compression: -36.0 dB to 0.0 dB (default 0.0 dB)
- Gate: -Inf dB to 0.0 dB (default -Inf dB)
- Gain: -36.0 dB to 0.0 dB (default 0.0 dB)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: RVox Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/s1-imager
tags: ["plugin-knowledge","plugin::waves/s1-imager","category::stereo-imager","vendor::Waves","fx::VST3: S1 Imager Stereo (Waves)","fx::S1 Imager Stereo","fx::S1 Imager"]
-->
# S1 Imager

**Category:** stereo-imager · **Vendor:** Waves

## What it does

S1 component for adjusting stereo width, image rotation, and asymmetry of an existing stereo signal.

## Usage

- Make modest width changes and check mono; use rotation to correct off-center stereo images rather than only changing channel level.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Width, Rotation, Asymmetry

## Controls read in REAPER

142 automatable parameters; 9 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Gain: -24.0 dB to 0.0 dB (default 0.0 dB)
- Width: 0.00 Deg to 3.00 Deg (default 1.00 Deg)
- Rotation: -45.0 Deg to 45.0 Deg (default 0.0 Deg)
- Asymmetry: -90 Deg to 90 Deg (default 0 Deg)
- Swap: Off to On (default Off)
- INV L: + to - (default +)
- INV R: + to - (default +)
- MS/LR Input: L-input-R to M-input-S (default L-input-R)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: S1 Imager Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/s1-ms-matrix
tags: ["plugin-knowledge","plugin::waves/s1-ms-matrix","category::stereo-imager","vendor::Waves","fx::VST3: S1 MS Matrix Stereo (Waves)","fx::S1 MS Matrix Stereo","fx::S1 MS Matrix"]
-->
# S1 MS Matrix

**Category:** stereo-imager · **Vendor:** Waves

## What it does

S1 matrix component converting between left/right and mid/side signal representations.

## Usage

- Verify routing and decode back to left/right before ordinary stereo monitoring; avoid unintentionally treating M/S as speaker channels.

## Controls read in REAPER

134 automatable parameters; 1 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: S1 MS Matrix Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/s1-shuffler
tags: ["plugin-knowledge","plugin::waves/s1-shuffler","category::stereo-imager","vendor::Waves","fx::VST3: S1 Shuffler Stereo (Waves)","fx::S1 Shuffler Stereo","fx::S1 Shuffler"]
-->
# S1 Shuffler

**Category:** stereo-imager · **Vendor:** Waves

## What it does

S1 stereo imaging with frequency-dependent bass shuffling for low-frequency spaciousness in addition to image adjustment.

## Usage

- Check bass focus and mono playback when increasing shuffling, especially on a full mix.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Shuffling, Frequency, Width, Rotation, Asymmetry

## Controls read in REAPER

145 automatable parameters; 12 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Gain: -24.0 dB to 0.0 dB (default 0.0 dB)
- Width: 0.00 Deg to 3.00 Deg (default 1.00 Deg)
- Shuffle: 1.0 to 3.0 (default 1.0)
- Frequency: 350 Hz to 1400 Hz (default 650 Hz)
- Rotation: -45.0 Deg to 45.0 Deg (default 0.0 Deg)
- Asymmetry: -90 Deg to 90 Deg (default 0 Deg)
- Swap: Off to On (default Off)
- INV L: + to - (default +)
- INV R: + to - (default +)
- MS/LR Input: L-input-R to M-input-S (default L-input-R)
- Bass Trim: -3.0 dB to 3.0 dB (default 0.0 dB)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: S1 Shuffler Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/s360-imager
tags: ["plugin-knowledge","plugin::waves/s360-imager","category::surround","vendor::Waves","fx::VST3: S360 Imager Mono/5.0 (Waves) (1->5ch)","fx::S360 Imager Mono/5.0","fx::S360 Imager","fx::VST3: S360 Imager Mono/5.1 (Waves) (1->6ch)","fx::S360 Imager Mono/5.1","fx::VST3: S360 Imager 5.0 (Waves) (5ch)","fx::S360 Imager 5.0","fx::VST3: S360 Imager 5.1 (Waves) (6ch)","fx::S360 Imager 5.1","fx::VST3: S360 Imager Stereo/5.0 (Waves) (2->5ch)","fx::S360 Imager Stereo/5.0","fx::VST3: S360 Imager Stereo/5.1 (Waves) (2->6ch)","fx::S360 Imager Stereo/5.1"]
-->
# S360 Imager

**Category:** surround · **Vendor:** Waves

## What it does

Surround imaging and panning with distance-model early reflections and low-frequency shuffling in addition to rotation and width. Installed Mono/5.0 channel configuration; confirm REAPER channel mapping. Surround imaging and panning with distance-model early reflections and low-frequency shuffling in addition to rotation and width. Installed Mono/5.1 channel configuration; confirm REAPER channel mapping. Surround imaging and panning with distance-model early reflections and low-frequency shuffling in addition to rotation and width. Installed 5.0 channel configuration; confirm REAPER channel mapping. Surround imaging and panning with distance-model early reflections and low-frequency shuffling in addition to rotation and width. Installed 5.1 channel configuration; confirm REAPER channel mapping. Surround imaging and panning with distance-model early reflections and low-frequency shuffling in addition to rotation and width. Installed Stereo/5.0 channel configuration; confirm REAPER channel mapping. Surround imaging and panning with distance-model early reflections and low-frequency shuffling in addition to rotation and width. Installed Stereo/5.1 channel configuration; confirm REAPER channel mapping.

## Usage

- Start with position and width, then add distance reflections; check center clarity and the LFE feed independently.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Rotation, Width Ratio, Center, LFE, Distance, Shuffling

## Controls read in REAPER

157 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Rotation OnOff: Off to On (default On)
- Width OnOff: Off to On (default On)
- Input Volume: -24.0 dB to 0.0 dB (default 0.0 dB)
- Width: 0.00 to 4.00 (default 1.00)
- Rotation: -180.0 deg to +180.0 deg (default 0.0 deg)
- Rotation Method: Pair-wise to Triple-wise (default Pair-wise)
- Width Method: Balanced to MonoDiverge (default Balanced)
- L Solo: Off to On (default Off)
- C Solo: Off to On (default Off)
- R Solo: Off to On (default Off)
- Ls Solo: Off to On (default Off)
- Rs Solo: Off to On (default Off)
- Center %: Phantom to 100.0 (default 100.0)
- Distance: 1 m meters to 20.0m meters (default 1 m meters)
- Room Size: 1200 cube to 6500 cube (default 1200 cube)
- ER Frequency: 1400 Hz to 21000 Hz (default 4498 Hz)
- ER Absorb: -18.0 dB to 0.0 dB (default -8.0 dB)
- ER Front/Rear: Rear to Front (default 50 %)
- Link Dist/Room: 0 to 1 (default 1)
- ER OnOff: 0 to 1 (default 0)
- Shuffler OnOff: 0 to 1 (default 0)
- Split Cutoff: 20 to 5000 (default 702)
- Split ratio: 0.00 to 3.00 (default 1.00)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: S360 Imager Stereo/5.0 (Waves) (2->5ch)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/s360-panner
tags: ["plugin-knowledge","plugin::waves/s360-panner","category::surround","vendor::Waves","fx::VST3: S360 Panner Stereo/5.0 (Waves) (2->5ch)","fx::S360 Panner Stereo/5.0","fx::S360 Panner","fx::VST3: S360 Panner Stereo/5.1 (Waves) (2->6ch)","fx::S360 Panner Stereo/5.1","fx::VST3: S360 Panner Mono/5.0 (Waves) (1->5ch)","fx::S360 Panner Mono/5.0","fx::VST3: S360 Panner Mono/5.1 (Waves) (1->6ch)","fx::S360 Panner Mono/5.1"]
-->
# S360 Panner

**Category:** surround · **Vendor:** Waves

## What it does

Surround panner with rotation, image width, center contribution, and optional LFE send. Installed Stereo/5.0 channel configuration; confirm REAPER channel mapping. Surround panner with rotation, image width, center contribution, and optional LFE send. Installed Stereo/5.1 channel configuration; confirm REAPER channel mapping. Surround panner with rotation, image width, center contribution, and optional LFE send. Installed Mono/5.0 channel configuration; confirm REAPER channel mapping. Surround panner with rotation, image width, center contribution, and optional LFE send. Installed Mono/5.1 channel configuration; confirm REAPER channel mapping.

## Usage

- Confirm surround channel ordering and center/LFE routing; set rotation before deciding how widely the source should spread.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Rotation, Width Ratio, Center, LFE

## Controls read in REAPER

147 automatable parameters; 14 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Rotation OnOff: Off to On (default On)
- Width OnOff: Off to On (default On)
- Input Volume: -24.0 dB to 0.0 dB (default 0.0 dB)
- Width: 0.00 to 4.00 (default 1.00)
- Rotation: -180.0 deg to +180.0 deg (default 0.0 deg)
- Rotation Method: Pair-wise to Triple-wise (default Pair-wise)
- Width Method: Balanced to MonoDiverge (default Balanced)
- L Solo: Off to On (default Off)
- C Solo: Off to On (default Off)
- R Solo: Off to On (default Off)
- Ls Solo: Off to On (default Off)
- Rs Solo: Off to On (default Off)
- Center %: Phantom to 100.0 (default 100.0)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: S360 Panner Stereo/5.0 (Waves) (2->5ch)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/saphira
tags: ["plugin-knowledge","plugin::waves/saphira","category::other","vendor::Waves","fx::VST3: Saphira Mono (Waves)","fx::Saphira Mono","fx::Saphira","fx::VST3: Saphira Stereo (Waves)","fx::Saphira Stereo"]
-->
# Saphira

**Category:** other · **Vendor:** Waves

## What it does

Cobalt Saphira harmonic enhancer with separate Warmth and Edge engines, harmonic filtering, and tape-style modulation.

## Usage

- Blend harmonics at matched level and use restrained modulation on full mixes to preserve pitch and clarity.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Warmth, Edge, Harmonic filters, Tape modulation

## Controls read in REAPER

179 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Edge Send: -30.0 to 30.0 (default 0.0)
- Edge Return: 0.0 to 100.0 (default 61.6)
- Warmth Send: -30.0 to 30.0 (default 0.0)
- Warmth Return: 0.0 to 100.0 (default 56.3)
- Edge On/Off: Off to On (default On)
- Warmth On/Off: Off to On (default On)
- Harmonics Modes: A to G (default D)
- Tape Speed: 7.5 to 30 (default 22.5)
- Tape Depth: 0.0 to 100.0 (default 57.0)
- Tape Depth On/Off: Off to On (default On)
- EQ Bypass: Off to On (default On)
- Display: Harmonics Display to EQ Warmth (default EQ Warmth)
- Edge Band1 Gain: -18.0 to 18.0 (default -7.3)
- Edge Band1 Freq: 16 to 21357 (default 130)
- Edge Band1 Type: HP to Low-Shelf (default Low-Shelf)
- Edge Band1 On/Off: Off to On (default On)
- Edge Band2 Gain: -18.0 to 18.0 (default 0.0)
- Edge Band2 Freq: 16 to 21357 (default 200)
- Edge Band2 Q: 0.26 to 6.50 (default 0.70)
- Edge Band2 On/Off: Off to On (default On)
- Edge Band3 Gain: -18.0 to 18.0 (default -7.8)
- Edge Band3 Freq: 16 to 21357 (default 21357)
- Edge Band3 Q: 0.26 to 6.50 (default 0.40)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Saphira Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/scheps-73
tags: ["plugin-knowledge","plugin::waves/scheps-73","category::eq","vendor::Waves","fx::VST3: Scheps 73 Mono (Waves)","fx::Scheps 73 Mono","fx::Scheps 73","fx::VST3: Scheps 73 Stereo (Waves)","fx::Scheps 73 Stereo"]
-->
# Scheps 73

**Category:** eq · **Vendor:** Waves

## What it does

Three-band modeled vintage EQ with stepped frequency choices, highpass filtering, and preamp drive coloration.

## Usage

- Establish the EQ curve before adding drive; compare gain-matched and inspect the stereo mode when working on a bus.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Pre-Amp, Drive, Band frequency, Band gain, High-pass filter, Input, Output

## Controls read in REAPER

165 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- PreAmp L/M: -20L to -80M (default 0L)
- PreAmp R/S: -20L to -80M (default 0L)
- PreAmp Drive: Off to On (default Off)
- PreAmp On/Off: Off to On (default On)
- High On/Off: Off to On (default On)
- High Gain L/M: -15.0 dB to 15.0 dB (default 0.0 dB)
- High Gain R/S: -15.0 dB to 15.0 dB (default 0.0 dB)
- Mid On/Off: Off to On (default On)
- Mid Frequency L/M: 0.36 Hz to 10 Hz (default 1.6 Hz)
- Mid Frequency R/S: 0.36 Hz to 10 Hz (default 1.6 Hz)
- Mid Gain L/M: -15.0 dB to 15.0 dB (default 0.0 dB)
- Mid Gain R/S: -15.0 dB to 15.0 dB (default 0.0 dB)
- Low On/Off: Off to On (default On)
- Low Frequency L/M: 35 Hz to 220 Hz (default 110 Hz)
- Low Frequency R/S: 35 Hz to 220 Hz (default 110 Hz)
- Low Gain L/M: -15.0 dB to 15.0 dB (default 0.0 dB)
- Low Gain R/S: -15.0 dB to 15.0 dB (default 0.0 dB)
- High Pass L/M: 50 Hz to 300 Hz (default 50 Hz)
- High Pass R/S: 50 Hz to 300 Hz (default 50 Hz)
- High Pass L/M On/Off: Off to On (default Off)
- High Pass R/S On/Off: Off to On (default Off)
- EQ: Out to In (default In)
- Phase L/M: Out to In (default Out)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Scheps 73 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/scheps-omni-channel-2
tags: ["plugin-knowledge","plugin::waves/scheps-omni-channel-2","category::channel-strip","vendor::Waves","fx::VST3: Scheps Omni Channel 2 Mono (Waves)","fx::Scheps Omni Channel 2 Mono","fx::Scheps Omni Channel 2","fx::VST3: Scheps Omni Channel 2 Stereo (Waves)","fx::Scheps Omni Channel 2 Stereo"]
-->
# Scheps Omni Channel 2

**Category:** channel-strip · **Vendor:** Waves

## What it does

Modular Scheps channel strip combining preamp coloration, filters, EQ, dual de-essing, compression, gate, and insert processing.

## Usage

- Begin with only the modules needed, arrange their order deliberately, and compare at matched output level.

## Controls read in REAPER

1950 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Invert L: + to - (default +)
- Input Gain: -144.0 dB to 12.0 dB (default 0.0 dB)
- Invert R: + to - (default +)
- Input Gain R: -144.0 dB to 12.0 dB (default 0.0 dB)
- Output Gain: -144.0 dB to 12.0 dB (default 0.0 dB)
- Output Gain R: -144.0 dB to 12.0 dB (default 0.0 dB)
- Monitor Gain: -144.0 dB to 10.0 dB (default 0.0 dB)
- Monitor Gain R: -144.0 dB to 10.0 dB (default 0.0 dB)
- Monitor: Left to Sides (default Stereo)
- Limit:Threshold: -30.0 dB to 0.0 dB (default 0.0 dB)
- Limit:On: Off to On (default Off)
- Link Input Output: Off to On (default On)
- VU Select: In to Out (default In)
- Pre:On/Off: Off to On (default Off)
- Pre:Size: Off to On (default Off)
- Pre:Link: Off to On (default On)
- Pre:Saturation On/Off: Off to On (default Off)
- Pre:Pre Type: Odd to Crush (default Odd)
- Pre:Saturation On/Off R: Off to On (default Off)
- Pre:Pre Type R: Odd to Crush (default Odd)
- Pre:Saturation: 0.0 to 100.0 (default 0.0)
- Pre:Saturation R: 0.0 to 100.0 (default 0.0)
- Pre:Thump: +2 to +4 (default +2)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Scheps Omni Channel 2 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/scheps-parallel-particles
tags: ["plugin-knowledge","plugin::waves/scheps-parallel-particles","category::other","vendor::Waves","fx::VST3: Scheps Parallel Particles Mono (Waves)","fx::Scheps Parallel Particles Mono","fx::Scheps Parallel Particles","fx::VST3: Scheps Parallel Particles Stereo (Waves)","fx::Scheps Parallel Particles Stereo"]
-->
# Scheps Parallel Particles

**Category:** other · **Vendor:** Waves

## What it does

Four parallel character processors: Sub and Air generate harmonics, while Bite and

## Usage

- Raise one particle at a time in context; check low-end headroom when adding Sub and harshness when adding Bite.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Sub, Air, Bite, Thick

## Controls read in REAPER

145 automatable parameters; 12 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -18.0 dB to 18.0 dB (default 0.0 dB)
- Bite: 0.0 to 100.0 (default 0.0)
- Bite On/Off: Off to On (default On)
- Thick: 0.0 to 100.0 (default 0.0)
- Thick On/Off: Off to On (default On)
- Air: 0.0 to 100.0 (default 0.0)
- Air On/Off: Off to On (default On)
- Sub: 0.0 to 100.0 (default 0.0)
- Sub On/Off: Off to On (default On)
- Sub Freq: 32.0 Hz to 80.0 Hz (default 32.0 Hz)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Scheps Parallel Particles Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/sibilance
tags: ["plugin-knowledge","plugin::waves/sibilance","category::de-esser","vendor::Waves","fx::VST3: Sibilance Mono (Waves)","fx::Sibilance Mono","fx::Sibilance","fx::VST3: Sibilance Stereo (Waves)","fx::Sibilance Stereo"]
-->
# Sibilance

**Category:** de-esser · **Vendor:** Waves

## What it does

Sibilance-aware de-esser detecting vocal S and Sh sounds with adjustable detection width and attenuation mode.

## Usage

- Use Monitor to hear what is detected, then set Range conservatively so the voice keeps natural consonants.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Detection Width, Monitor, Threshold, Range, Mode

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Lookahead: Off to On (default Off)
- Detection: 0 to 100 (default 50)
- Threshold: -80.0 dB to 0.0 dB (default -12.5 dB)
- Range: -48.0 dB to 0.0 dB (default -12.0 dB)
- Mode: 0 to 100 (default 50)
- Monitor: Off to On (default Off)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Sibilance Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/sibilance-live
tags: ["plugin-knowledge","plugin::waves/sibilance-live","category::de-esser","vendor::Waves","fx::VST3: Sibilance-Live Mono (Waves)","fx::Sibilance-Live Mono","fx::Sibilance-Live","fx::VST3: Sibilance-Live Stereo (Waves)","fx::Sibilance-Live Stereo"]
-->
# Sibilance-Live

**Category:** de-esser · **Vendor:** Waves

## What it does

Live component of Sibilance for sibilant detection and attenuation during low-latency work.

## Usage

- Use Monitor to confirm detection and keep reduction limited; choose the live component when the monitoring latency matters.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Detection Width, Monitor, Threshold, Range, Mode

## Controls read in REAPER

139 automatable parameters; 6 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Detection: 0 to 100 (default 50)
- Threshold: -80.0 dB to 0.0 dB (default -12.5 dB)
- Range: -48.0 dB to 0.0 dB (default -12.0 dB)
- Mode: 0 to 100 (default 50)
- Monitor: Off to On (default Off)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Sibilance-Live Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/silk-vocal
tags: ["plugin-knowledge","plugin::waves/silk-vocal","category::vocal","vendor::Waves","fx::VST3: Silk Vocal Mono (Waves)","fx::Silk Vocal Mono","fx::Silk Vocal","fx::VST3: Silk Vocal Stereo (Waves)","fx::Silk Vocal Stereo"]
-->
# Silk Vocal

**Category:** vocal · **Vendor:** Waves

## What it does

Adaptive vocal cleanup combining frequency attenuation, de-essing, and vocal dynamics; the regular component uses linear-phase filters.

## Usage

- Adjust processing amounts while listening to a full vocal phrase; use the Live component when monitoring latency matters.

## Controls read in REAPER

156 automatable parameters; 23 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Output Trim: -Inf to 12.0dB (default 0.0dB)
- Precision: 0.0 to 100.0 (default 40.0)
- Speed: 0.0 to 100.0 (default 20.0)
- Low: 0 to 100 (default 45)
- Mid: 0 to 100 (default 35)
- High: 0 to 100 (default 50)
- Low Bypass: Off to On (default Off)
- Mid Bypass: Off to On (default Off)
- High Bypass: Off to On (default Off)
- Mix: 0.0% to 100.0% (default 100.0%)
- High Solo: Off to On (default Off)
- Low Solo: Off to On (default Off)
- Mid Solo: Off to On (default Off)
- Mid Process High Limit: 300Hz to 4000Hz (default 4000Hz)
- Mid Process Low Limit: 300Hz to 4000Hz (default 300Hz)
- Auto Make Up Gain: Off to On (default On)
- Delta/Diff: Off to On (default Off)
- High Pass Filter: Off to On (default On)
- High Process - DeEsser/Shelf: Shelf to DeEsser (default DeEsser)
- Dynamics Bypass: Off to On (default Off)
- Dynamics Threshold: -36.0 dB to 0.0 dB (default 0.0 dB)
- Gate: -80.0 dB to 0.0 dB (default -80.0 dB)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Silk Vocal Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/silk-vocal-live
tags: ["plugin-knowledge","plugin::waves/silk-vocal-live","category::vocal","vendor::Waves","fx::VST3: Silk Vocal Live Mono (Waves)","fx::Silk Vocal Live Mono","fx::Silk Vocal Live","fx::VST3: Silk Vocal Live Stereo (Waves)","fx::Silk Vocal Live Stereo"]
-->
# Silk Vocal Live

**Category:** vocal · **Vendor:** Waves

## What it does

Silk Vocal processing using minimum-phase filters for very low latency, with an additional

## Usage

- Use for live or monitored vocals and compare the tonal result with the regular component if latency is no longer critical.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Curve Freeze

## Controls read in REAPER

157 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Curve Freeze: -80.0 to 0.0 (default -80.0)
- Output Trim: -Inf to 12.0dB (default 0.0dB)
- Precision: 0.0 to 100.0 (default 40.0)
- Speed: 0.0 to 100.0 (default 20.0)
- Low: 0 to 100 (default 45)
- Mid: 0 to 100 (default 35)
- High: 0 to 100 (default 50)
- Low Bypass: Off to On (default Off)
- Mid Bypass: Off to On (default Off)
- High Bypass: Off to On (default Off)
- Mix: 0.0% to 100.0% (default 100.0%)
- High Solo: Off to On (default Off)
- Low Solo: Off to On (default Off)
- Mid Solo: Off to On (default Off)
- Mid Process High Limit: 300Hz to 4000Hz (default 4000Hz)
- Mid Process Low Limit: 300Hz to 4000Hz (default 300Hz)
- Auto Make Up Gain: Off to On (default On)
- Delta/Diff: Off to On (default Off)
- High Pass Filter: Off to On (default On)
- High Process - DeEsser/Shelf: Shelf to DeEsser (default DeEsser)
- Dynamics Bypass: Off to On (default Off)
- Dynamics Threshold: -36.0 dB to 0.0 dB (default 0.0 dB)
- Gate: -80.0 dB to 0.0 dB (default -80.0 dB)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Silk Vocal Live Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/smack-attack
tags: ["plugin-knowledge","plugin::waves/smack-attack","category::dynamics","vendor::Waves","fx::VST3: Smack Attack Mono (Waves)","fx::Smack Attack Mono","fx::Smack Attack","fx::VST3: Smack Attack Stereo (Waves)","fx::Smack Attack Stereo"]
-->
# Smack Attack

**Category:** dynamics · **Vendor:** Waves

## What it does

Zero-latency transient shaper with separate attack and sustain level, sensitivity, shape, and duration control.

## Usage

- Adjust attack and sustain separately, using sensitivity to target the wanted transients; monitor peaks after increasing attack.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Attack, Sustain, Sensitivity, Shape, Duration

## Controls read in REAPER

145 automatable parameters; 12 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Attack: -100 to 100 (default 0)
- AttackSensitivity: 0.0 to 100.0 (default 60.0)
- AttackDuration: 0.50 ms to 500.00 ms (default 8.00 ms)
- AttackShape: Needle to Blunt (default Nail)
- Sustain: -100 to 100 (default 0)
- SustainSensitivity: 0.0 to 100.0 (default 80.0)
- SustainDuration: 30.00 ms to 1000.00 ms (default 200.00 ms)
- SustainShape: Linear to Blunt (default Linear)
- Mix: 0 to 100 (default 100)
- Output: -24.0 dB to 24.0 dB (default 0.0 dB)
- Guard: Off to Limit (default Off)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Smack Attack Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/soundshifter-pitch
tags: ["plugin-knowledge","plugin::waves/soundshifter-pitch","category::pitch-shift","vendor::Waves","fx::VST3: SoundShifter Pitch Mono (Waves)","fx::SoundShifter Pitch Mono","fx::SoundShifter Pitch","fx::VST3: SoundShifter Pitch Stereo (Waves)","fx::SoundShifter Pitch Stereo"]
-->
# SoundShifter Pitch

**Category:** pitch-shift · **Vendor:** Waves

## What it does

Realtime pitch-only SoundShifter component; the separate offline components provide time stretching.

## Usage

- Use on a short representative passage first and check timing compensation and artifacts before applying to a full part.

## Controls read in REAPER

139 automatable parameters; 6 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Mode: Punch to Sync (default Transient)
- Pitch: 0.5000 to 2.0000 (default 1.0000)
- PitchSemitones: -12 to 12 (default 0)
- PitchCents: -99 to 99 (default 0)
- PitchInterval: - Octave to Octave (default Unison)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: SoundShifter Pitch Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/space-rider
tags: ["plugin-knowledge","plugin::waves/space-rider","category::reverb","vendor::Waves","fx::VST3: Space Rider Stereo (Waves)","fx::Space Rider Stereo","fx::Space Rider","fx::VST3: Space Rider Mono/Stereo (Waves)","fx::Space Rider Mono/Stereo"]
-->
# Space Rider

**Category:** reverb · **Vendor:** Waves

## What it does

Chorus, delay, and reverb with flexible serial/parallel feeds and a Rider macro that can respond to the source envelope.

## Usage

- Build the space with one section first, then assign only a few controls to Rider to keep dynamic changes predictable.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Chorus, Delay, Reverb, Rider

## Controls read in REAPER

170 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Reverb Type: Space to Plate (default Space)
- Rider On/Off: Off to On (default Off)
- Rider Attack: 1.0 ms to 250.0 ms (default 130.0 ms)
- Rider Release: 1.0 ms to 500.0 ms (default 180.1 ms)
- Rider Sensitivity: 0.1 to 10.0 (default 2.5)
- Chorus Type: Type 1 to Type 2 (default Type 1)
- Ping Pong: Normal to PingPong (default Normal)
- Rider A\B: 0 to 1000 (default 1)
- Chorus Input: 0 to 100 (default 30)
- Chorus Width: 0.00 to 2.00 (default 1.30)
- Chorus Intensity: 0.00 to 1.00 (default 0.50)
- To Delay: 0 % to 100 % (default 30 %)
- Delay Input: 0 to 100 (default 80)
- Delay High Pass: 0 Hz to 2000 Hz (default 250 Hz)
- Delay Low Pass: 200 Hz to 16000 Hz (default 3000 Hz)
- Delay LR Offset: 0 to 100 (default 0)
- Delay Offset Mod: 0.00 to 100.00 (default 50.00)
- Delay Fdbk: 0 to 100 (default 46)
- Delay Mod Depth: 0.00 to 1.00 (default 0.16)
- Delay Mod Rate: 0.0 Hz to 4.0 Hz (default 0.3 Hz)
- To Reverb: 0 % to 100 % (default 20 %)
- Reverb Input: 0 to 100 (default 18)
- Reverb High Pass: 0 Hz to 600 Hz (default 80 Hz)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Space Rider Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/spherix-compressor
tags: ["plugin-knowledge","plugin::waves/spherix-compressor","category::surround","vendor::Waves","fx::VST3: Spherix Compressor 7.1.2 (Waves) (10ch)","fx::Spherix Compressor 7.1.2","fx::Spherix Compressor","fx::VST3: Spherix Compressor 7.1.4 (Waves) (12ch)","fx::Spherix Compressor 7.1.4"]
-->
# Spherix Compressor

**Category:** surround · **Vendor:** Waves

## What it does

Multichannel compressor for immersive beds with flexible channel grouping, setting offsets, and sidechain weighting. Installed 7.1.2 channel configuration; confirm REAPER channel mapping. Multichannel compressor for immersive beds with flexible channel grouping, setting offsets, and sidechain weighting. Installed 7.1.4 channel configuration; confirm REAPER channel mapping.

## Usage

- Check REAPER channel order against the intended layout and use linking to preserve bed balance; process objects separately.

## Controls read in REAPER

292 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -18.0 dB to 18.0 dB (default 0.0 dB)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)
- Meter I/O: Out to In (default Out)
- Mix: 0.0 % to 100.0 % (default 100.0 %)
- Analog: Off to On (default On)
- Link Mode: Off to Control (default Control)
- Link Groups: All to Off (default All)
- Auto Makeup On/Off: Off to On (default On)
- Attack L: 0.00 ms to 250.00 ms (default 5.00 ms)
- Release L: 5.00 ms to 5000.00 ms (default 150.00 ms)
- Threshold L: -60.0 dB to 0.0 dB (default 0.0 dB)
- Ratio L: 1.00:1 to 50.00:1 (default 1.00:1)
- Makeup L: -24.0 dB to 24.0 dB (default 0.0 dB)
- ARC L: Off to On (default On)
- Knee Type L: Soft to S-Curve (default Soft)
- On/Off L: Off to On (default On)
- SC Shelf On/Off L: Off to On (default Off)
- SC HP L: Off to On (default Off)
- SC Shelf Freq L: 500.0 Hz to 20000.0 Hz (default 1500.0 Hz)
- SC Shelf Gain L: -18.0 dB to 18.0 dB (default 0.0 dB)
- SC HP Freq L: 20.00 Hz to 500.00 Hz (default 20.00 Hz)
- Weight L: -100.00 to 100.00 (default 0.00)
- Attack R: 0.00 ms to 250.00 ms (default 5.00 ms)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Spherix Compressor 7.1.2 (Waves) (10ch)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/spherix-limiter
tags: ["plugin-knowledge","plugin::waves/spherix-limiter","category::surround","vendor::Waves","fx::VST3: Spherix Limiter 7.1.2 (Waves) (10ch)","fx::Spherix Limiter 7.1.2","fx::Spherix Limiter","fx::VST3: Spherix Limiter 7.1.4 (Waves) (12ch)","fx::Spherix Limiter 7.1.4"]
-->
# Spherix Limiter

**Category:** surround · **Vendor:** Waves

## What it does

Multichannel limiter for immersive beds with flexible grouped control and sidechain weighting. Installed 7.1.2 channel configuration; confirm REAPER channel mapping. Multichannel limiter for immersive beds with flexible grouped control and sidechain weighting. Installed 7.1.4 channel configuration; confirm REAPER channel mapping.

## Usage

- Choose groups before setting limiting and inspect all channels, including heights and LFE; this does not create Atmos object metadata.

## Controls read in REAPER

208 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Meter I/O: Out to In (default Out)
- Link Mode: Off to Control (default Control)
- Link Groups: All to Off (default All)
- Dither On\Off: None to Type 1 (default None)
- On/Off L: Off to On (default On)
- Threshold L: -60.0 dB to 0.0 dB (default 0.0 dB)
- Out Ceiling L: -60.0 dB to 0.0 dB (default 0.0 dB)
- Release L: 0.01 ms to 100.00 ms (default 1.00 ms)
- Weight L: -100.00 to 100.00 (default 0.00)
- ARC L: Off to On (default On)
- On/Off R: Off to On (default On)
- Threshold R: -60.0 dB to 0.0 dB (default 0.0 dB)
- Out Ceiling R: -60.0 dB to 0.0 dB (default 0.0 dB)
- Release R: 0.01 ms to 100.00 ms (default 1.00 ms)
- Weight R: -100.00 to 100.00 (default 0.00)
- ARC R: Off to On (default On)
- On/Off C: Off to On (default On)
- Threshold C: -60.0 dB to 0.0 dB (default 0.0 dB)
- Out Ceiling C: -60.0 dB to 0.0 dB (default 0.0 dB)
- Release C: 0.01 ms to 100.00 ms (default 1.00 ms)
- Weight C: -100.00 to 100.00 (default 0.00)
- ARC C: Off to On (default On)
- On/Off LFE: Off to On (default On)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Spherix Limiter 7.1.2 (Waves) (10ch)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/ssl-ev2-channel
tags: ["plugin-knowledge","plugin::waves/ssl-ev2-channel","category::channel-strip","vendor::Waves","fx::VST3: SSL EV2 Channel Mono (Waves)","fx::SSL EV2 Channel Mono","fx::SSL EV2 Channel","fx::VST3: SSL EV2 Channel Stereo (Waves)","fx::SSL EV2 Channel Stereo"]
-->
# SSL EV2 Channel

**Category:** channel-strip · **Vendor:** Waves

## What it does

Updated SSL 4000 E channel modeling with switchable Brown/Black EQ character, dynamics, input coloration, and stereo imaging.

## Usage

- Choose the EQ character first, then use modest dynamics; match output level when comparing analog input coloration.

## Controls read in REAPER

177 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Line: -20.0 dB to 20.0 dB (default 0.0 dB)
- Mic: 0.0 dB to 50.0 dB (default 0.0 dB)
- Analog: Off to On (default On)
- 20db Pad: Off to -20db (default Off)
- Phase: Off to On (default Off)
- HP: Out Hz to 350.0 Hz (default Out Hz)
- LP: Out kHz to 3.0 kHz (default Out kHz)
- HP On/Off: Off to On (default Off)
- LP On/Off: Off to On (default Off)
- Split: Off to On (default Off)
- EQ Bypass: Off to On (default On)
- EQ Type: Black to Brown (default Black)
- Dyn SC: Off to On (default Off)
- LF Bell: Off to On (default Off)
- LF Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- LF Freq: 30 Hz to 450 Hz (default 200 Hz)
- LMF Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- LMF Freq: 0.20 kHz to 2.50 kHz (default 1.00 kHz)
- LMF Q: 3.50 to 0.25 (default 1.50)
- HMF Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- HMF Freq: 0.60 kHz to 7.00 kHz (default 3.00 kHz)
- HMF Q: 3.50 to 0.25 (default 1.50)
- Listen: Off to On (default Off)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: SSL EV2 Channel Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/sslchannel
tags: ["plugin-knowledge","plugin::waves/sslchannel","category::channel-strip","vendor::Waves","fx::VST3: SSLChannel Mono (Waves)","fx::SSLChannel Mono","fx::SSLChannel","fx::VST3: SSLChannel Stereo (Waves)","fx::SSLChannel Stereo"]
-->
# SSLChannel

**Category:** channel-strip · **Vendor:** Waves

## What it does

Classic SSL E-channel strip modeling with filters, EQ, compression, and gate/expander routing.

## Usage

- Filter only unwanted extremes, then set dynamics to preserve attack; compare EQ/dynamics ordering where needed.

## Controls read in REAPER

167 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Analog: Off to On (default Off)
- CompThresh: 10.0 dB to -20.0 dB (default 0.0 dB)
- CompRatio: 1.0 to +Inf (default 1.0)
- CompFast: Off to On (default Off)
- CompRelease: 0.10 ms to 4.00 ms (default 0.40 ms)
- ExpAttack: Off to On (default Off)
- ExpRelease: 0.10 ms to 4.00 ms (default 0.20 ms)
- ExpThresh: -30.0 dB to 10.0 dB (default -30.0 dB)
- ExpRange: 0.0 dB to 40.0 dB (default 0.0 dB)
- ExpGate: Exp to Gate (default Exp)
- EQBypass: Off to On (default Off)
- EQDynamic: Off to On (default Off)
- DynamicBypass: Off to On (default Off)
- DynaminCHOut: Off to On (default Off)
- FilterSplit: Off to On (default Off)
- HP Frq: Out Hz to 350 Hz (default Out Hz)
- LP Frq: Out KHz to 3.0 KHz (default Out KHz)
- LF Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- LF Frq: 30 Hz to 450 Hz (default 60 Hz)
- LF Type: Off to On (default Off)
- LMF Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- LMF Frq: 0.20 KHz to 2.50 KHz (default 0.50 KHz)
- LMF Q: 3.50 to 0.10 (default 2.50)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: SSLChannel Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/sslcomp
tags: ["plugin-knowledge","plugin::waves/sslcomp","category::compressor","vendor::Waves","fx::VST3: SSLComp Mono (Waves)","fx::SSLComp Mono","fx::SSLComp","fx::VST3: SSLComp Stereo (Waves)","fx::SSLComp Stereo"]
-->
# SSLComp

**Category:** compressor · **Vendor:** Waves

## What it does

Modeled SSL G-series stereo bus compressor with switched attack/release and ratio, sidechain highpass, and autofade.

## Usage

- Use gentle bus gain reduction first and try the sidechain filter if the kick disproportionately controls compression.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Threshold, Makeup Gain, SC Filter, Attack, Release, Ratio, Autofade

## Controls read in REAPER

146 automatable parameters; 13 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Thresh: -15.0 dB to 15.0 dB (default 9.0 dB)
- Makeup: -5.0 dB to 15.0 dB (default 3.0 dB)
- Attack: .1ms to 30ms (default 1ms)
- Release: .1s ms to Auto ms (default 1.2s ms)
- Ratio: 2:1 to 10:1 (default 4:1)
- Rate-S: 1 to 60 (default 1)
- IN: Out to In (default In)
- ANLG: Out to In (default Out)
- AutoFade: Off to In (default Off)
- Mix: 0.0 to 100.0 (default 100.0)
- Trim: -18.0 dB to 18.0 dB (default 0.0 dB)
- SC Filter: Off Hz to 500 Hz (default Off Hz)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: SSLComp Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/ssleq
tags: ["plugin-knowledge","plugin::waves/ssleq","category::eq","vendor::Waves","fx::VST3: SSLEQ Mono (Waves)","fx::SSLEQ Mono","fx::SSLEQ","fx::VST3: SSLEQ Stereo (Waves)","fx::SSLEQ Stereo"]
-->
# SSLEQ

**Category:** eq · **Vendor:** Waves

## What it does

Standalone modeled SSL G-series four-band equalizer with highpass filtering and frequency-range multipliers.

## Usage

- Make broad tone changes in context and compare with the channel EQ when more detailed correction is needed.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** High-pass filter, LF, LMF, HMF, HF

## Controls read in REAPER

152 automatable parameters; 19 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- HP On/Off: Out to In (default Out)
- LF Gain: -17.00 dB to 17.00 dB (default 0.00 dB)
- LMF Gain: -20.00 dB to 20.00 dB (default 0.00 dB)
- LMF Div3: Out to In (default Out)
- HMF Mul3: Out to In (default Out)
- HMF Gain: -20.00 dB to 20.00 dB (default 0.00 dB)
- HF Gain: -17.00 dB to 17.00 dB (default 0.00 dB)
- Gain: -24.0 dB to 12.0 dB (default 0.0 dB)
- HP Frq: 16 Hz to 350 Hz (default 16 Hz)
- LF Frq: 30 Hz to 450 Hz (default 60 Hz)
- LMF Q: 3.50 to 0.10 (default 2.50)
- LMF Frq: 0.20 KHz to 2.50 KHz (default 0.50 KHz)
- HMF Q: 3.50 to 0.10 (default 1.50)
- HMF Frq: 0.60 KHz to 7.00 KHz (default 3.50 KHz)
- HF Frq: 1.50 KHz to 16.00 KHz (default 8.00 KHz)
- Analog: Out to In (default Out)
- EQ IN: Out to In (default In)
- Phase Rev: + to - (default +)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: SSLEQ Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/sslgchannel
tags: ["plugin-knowledge","plugin::waves/sslgchannel","category::channel-strip","vendor::Waves","fx::VST3: SSLGChannel Mono (Waves)","fx::SSLGChannel Mono","fx::SSLGChannel","fx::VST3: SSLGChannel Stereo (Waves)","fx::SSLGChannel Stereo"]
-->
# SSLGChannel

**Category:** channel-strip · **Vendor:** Waves

## What it does

Classic SSL G-channel strip modeling with G-series EQ behavior plus compression and gate/expander processing.

## Usage

- Use the G EQ's shape deliberately and compare modest boosts or cuts before applying additional dynamics.

## Controls read in REAPER

167 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Analog: Off to On (default Off)
- CompThresh: 10.0 dB to -20.0 dB (default 0.0 dB)
- CompRatio: 1.0 to +Inf (default 1.0)
- CompFast: Off to On (default Off)
- CompRelease: 0.10 ms to 4.00 ms (default 0.40 ms)
- ExpAttack: Off to On (default Off)
- ExpRelease: 0.10 ms to 4.00 ms (default 0.20 ms)
- ExpThresh: -30.0 dB to 10.0 dB (default -30.0 dB)
- ExpRange: 0.0 dB to 40.0 dB (default 0.0 dB)
- ExpGate: Exp to Gate (default Exp)
- EQBypass: Off to On (default Off)
- EQDynamic: Off to On (default Off)
- DynamicBypass: Off to On (default Off)
- DynaminCHOut: Off to On (default Off)
- FilterSplit: Off to On (default Off)
- HP Frq: Out Hz to 350 Hz (default Out Hz)
- LP Frq: Out KHz to 3.0 KHz (default Out KHz)
- LF Gain: -17.0 dB to 17.0 dB (default 0.0 dB)
- LF Frq: 30 Hz to 450 Hz (default 60 Hz)
- LMF div3: Off to On (default Off)
- LMF Gain: -20.0 dB to 20.0 dB (default 0.0 dB)
- LMF Frq: 0.20 KHz to 2.50 KHz (default 0.50 KHz)
- LMF Q: 3.50 to 0.10 (default 2.50)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: SSLGChannel Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/studioverse-audio-effects
tags: ["plugin-knowledge","plugin::waves/studioverse-audio-effects","category::other","vendor::Waves","fx::VST3: StudioVerse Audio Effects Mono (Waves)","fx::StudioVerse Audio Effects Mono","fx::StudioVerse Audio Effects","fx::VST3: StudioVerse Audio Effects Stereo (Waves)","fx::StudioVerse Audio Effects Stereo","fx::VST3: StudioVerse Audio Effects Mono/Stereo (Waves)","fx::StudioVerse Audio Effects Mono/Stereo"]
-->
# StudioVerse Audio Effects

**Category:** other · **Vendor:** Waves

## What it does

Audio plugin chainer with macros, parallel and multiband splits, hosted VST3 support, and Audio plugin chainer with macros, parallel and multiband splits, hosted VST3 support, and StudioVerse preset access.

## Usage

- Load a suitable chain and inspect its processors and splits before using it; match output level and check latency for monitoring.

## Controls read in REAPER

1941 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input Gain: -24.0 to 24.0 (default 0.0)
- Output Gain: -Inf to 10.0 (default 0.0)
- Macro1: 0 to 1000 (default 0)
- Macro2: 0 to 1000 (default 0)
- Macro3: 0 to 1000 (default 0)
- Macro4: 0 to 1000 (default 0)
- Macro5: 0 to 1000 (default 0)
- Macro6: 0 to 1000 (default 0)
- Macro7: 0 to 1000 (default 0)
- Macro8: 0 to 1000 (default 0)
- Polarity: + to - (default +)
- Macro 1_1: 0 to 1000 (default 500)
- Macro 1_2: 0 to 1000 (default 500)
- Macro 1_3: 0 to 1000 (default 500)
- Macro 1_4: 0 to 1000 (default 500)
- Macro 1_5: 0 to 1000 (default 500)
- Macro 1_6: 0 to 1000 (default 500)
- Macro 1_7: 0 to 1000 (default 500)
- Macro 1_8: 0 to 1000 (default 500)
- Macro 2_1: 0 to 1000 (default 500)
- Macro 2_2: 0 to 1000 (default 500)
- Macro 2_3: 0 to 1000 (default 500)
- Macro 2_4: 0 to 1000 (default 500)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: StudioVerse Audio Effects Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/studioverse-instruments
tags: ["plugin-knowledge","plugin::waves/studioverse-instruments","category::synth","vendor::Waves","fx::VST3i: StudioVerse Instruments Stereo (Waves)","fx::StudioVerse Instruments Stereo","fx::StudioVerse Instruments"]
-->
# StudioVerse Instruments

**Category:** synth · **Vendor:** Waves

## What it does

Instrument rack combining MIDI processors, layered instruments, keyboard zones, audio effects, macros, and preset browsing.

## Usage

- Begin with one instrument layer and verify MIDI routing, then add zones or layers while watching total output level.

## Controls read in REAPER

1845 automatable parameters; 13 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Output Gain: -Inf to 10.0 (default 0.0)
- Macro1: 0 to 1000 (default 500)
- Macro2: 0 to 1000 (default 500)
- Macro3: 0 to 1000 (default 500)
- Macro4: 0 to 1000 (default 500)
- Macro5: 0 to 1000 (default 500)
- Macro6: 0 to 1000 (default 500)
- Macro7: 0 to 1000 (default 500)
- Macro8: 0 to 1000 (default 500)
- Scale Map: Major to Chromatic (default Major)
- Key: F#/Gb to F (default C)
- #S9:On/Off: Off to On (default On)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: StudioVerse Instruments Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/sub-align
tags: ["plugin-knowledge","plugin::waves/sub-align","category::delay","vendor::Waves","fx::VST3: Sub Align Mono (Waves)","fx::Sub Align Mono","fx::Sub Align","fx::VST3: Sub Align Stereo (Waves)","fx::Sub Align Stereo"]
-->
# Sub Align

**Category:** delay · **Vendor:** Waves

## What it does

Creates a crossover split for adjusting low-frequency gain, phase, and delay when subs and tops share an output feed.

## Usage

- Use measured or carefully auditioned alignment at the listening location; confirm the crossover before changing sub delay.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** X-Over, Subs Phase, Subs Delay, Subs Gain, Tops Solo, Subs Solo

## Controls read in REAPER

150 automatable parameters; 17 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Solo Tops Left: Off to On (default Off)
- Solo Tops Link: Off to On (default On)
- Solo Tops Right: Off to On (default Off)
- X-Over: 40 Hz to 250 Hz (default 90 Hz)
- Solo Subs Left: Off to On (default Off)
- Solo Subs Link: Off to On (default On)
- Solo Subs Right: Off to On (default Off)
- Sub Phase Left: Off to On (default Off)
- Sub Phase Link: Off to On (default On)
- Sub Phase Right: Off to On (default Off)
- Sub Delay Left: -50 ms to 50 ms (default 0 ms)
- Sub Delay Link: Off to On (default On)
- Sub Delay Right: -50 ms to 50 ms (default 0 ms)
- Sub Gain Left: -INF to 18.0 (default 0.0)
- Sub Gain Link: Off to On (default On)
- Sub Gain Right: -INF to 18.0 (default 0.0)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Sub Align Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/submarine
tags: ["plugin-knowledge","plugin::waves/submarine","category::other","vendor::Waves","fx::VST3: Submarine Mono (Waves)","fx::Submarine Mono","fx::Submarine","fx::VST3: Submarine Stereo (Waves)","fx::Submarine Stereo"]
-->
# Submarine

**Category:** other · **Vendor:** Waves

## What it does

Subharmonic generator producing one- and two-octave-below signals from a selected input frequency range.

## Usage

- Isolate the intended fundamental with Range before raising either sub generator; check headroom and full-range playback.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Range, Sub-1, Sub-2, Mix, Output

## Controls read in REAPER

145 automatable parameters; 12 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Sub -2 On/Off: On to Mute (default On)
- Sub -2 Gain: -Inf to 12.0 (default 0.0)
- Sub -1 On/Off: On to Mute (default On)
- Sub -1 Gain: -Inf to 12.0 (default 0.0)
- Min: 20 Hz to 120 Hz (default 20 Hz)
- Max: 40 Hz to 240 Hz (default 150 Hz)
- Drive: 0.0 to 100.0 (default 0.0)
- Dynamics: 0.0 to 100.0 (default 0.0)
- Mono Sub: Stereo to Mono (default Mono)
- Mix: 0.0 % to 100.0 % (default 50.0 %)
- Out Gain: -18.0 to 0.0 (default 0.0)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Submarine Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/supertap-2-taps
tags: ["plugin-knowledge","plugin::waves/supertap-2-taps","category::delay","vendor::Waves","fx::VST3: SuperTap 2-Taps Mono (Waves)","fx::SuperTap 2-Taps Mono","fx::SuperTap 2-Taps","fx::VST3: SuperTap 2-Taps Stereo (Waves)","fx::SuperTap 2-Taps Stereo","fx::VST3: SuperTap 2-Taps Mono/Stereo (Waves)","fx::SuperTap 2-Taps Mono/Stereo"]
-->
# SuperTap 2-Taps

**Category:** delay · **Vendor:** Waves

## What it does

Two-tap component of SuperTap's multi-tap delay, with modulation and feedback processing.

## Usage

- Set tap timing first and keep feedback restrained while arranging the repeats in the song.

## Controls read in REAPER

175 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Tempo BPM: 40.0 BPM to 1200.0 BPM (default 120.0 BPM)
- Tempo MS: 50 ms to 1500 ms (default 500 ms)
- Direct On: Off to On (default On)
- Direct Gain: -42.0 dB to 0.0 dB (default 0.0 dB)
- Direct Pan: -45 to 45 (default 0)
- Out Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- FB On/Off: Off to On (default Off)
- FB Gain: 0 to 100 (default 50)
- FB Pan: -45 to 45 (default 0)
- FB FilterType: Low-Pass to Low-Decay (default Low-Pass)
- FB Freq: 0.1k to 20k (default 3.6k)
- FB FilterGain: -12.0 d to 0.0 d (default 0.0 d)
- FB Filter On/Off: Off to On (default Off)
- FB Source: Norm to Tap Feedback (default Tap Feedback)
- Pad Mode: Pattern to Tempo (default Pattern)
- Graph Grids: Free to Sixteenths (default Sixteenths)
- Graph Mode: BPM to MS (default BPM)
- Modulation On: Off to On (default Off)
- Modulation Rate: 0.00 Hz to 20.00 Hz (default 0.20 Hz)
- Modulation Depth: 0.0 ms to 10.0 ms (default 1.0 ms)
- Tap 1 Delay: 0 to 32 (default 1)
- Tap 2 Delay: 0 to 32 (default 2)
- FB Delay: 0 to 32 (default 7)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: SuperTap 2-Taps Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/supertap-6-taps
tags: ["plugin-knowledge","plugin::waves/supertap-6-taps","category::delay","vendor::Waves","fx::VST3: SuperTap 6-Taps Mono (Waves)","fx::SuperTap 6-Taps Mono","fx::SuperTap 6-Taps","fx::VST3: SuperTap 6-Taps Stereo (Waves)","fx::SuperTap 6-Taps Stereo","fx::VST3: SuperTap 6-Taps Mono/Stereo (Waves)","fx::SuperTap 6-Taps Mono/Stereo"]
-->
# SuperTap 6-Taps

**Category:** delay · **Vendor:** Waves

## What it does

Six-tap component of SuperTap for rhythmic multi-tap delay, looping, and modulation textures.

## Usage

- Enable only the taps needed and keep feedback restrained; check that repeats do not obscure the original phrasing.

## Controls read in REAPER

207 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Tempo BPM: 40.0 BPM to 1200.0 BPM (default 120.0 BPM)
- Tempo MS: 50 ms to 1500 ms (default 500 ms)
- Direct On: Off to On (default On)
- Direct Gain: -42.0 dB to 0.0 dB (default 0.0 dB)
- Direct Pan: -45 to 45 (default 0)
- Out Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- FB On/Off: Off to On (default Off)
- FB Gain: 0 to 100 (default 50)
- FB Pan: -45 to 45 (default 0)
- FB FilterType: Low-Pass to Low-Decay (default Low-Pass)
- FB Freq: 0.1k to 20k (default 3.6k)
- FB FilterGain: -12.0 d to 0.0 d (default 0.0 d)
- FB Filter On/Off: Off to On (default Off)
- FB Source: Norm to Tap Feedback (default Tap Feedback)
- Pad Mode: Pattern to Tempo (default Pattern)
- Graph Grids: Free to Sixteenths (default Sixteenths)
- Graph Mode: BPM to MS (default BPM)
- Modulation On: Off to On (default Off)
- Modulation Rate: 0.00 Hz to 20.00 Hz (default 0.20 Hz)
- Modulation Depth: 0.0 ms to 10.0 ms (default 1.0 ms)
- Tap 1 Delay: 0 to 32 (default 1)
- Tap 2 Delay: 0 to 32 (default 2)
- Tap 3 Delay: 0 to 32 (default 3)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: SuperTap 6-Taps Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/sync-vx
tags: ["plugin-knowledge","plugin::waves/sync-vx","category::vocal","vendor::Waves","fx::VST3: Sync Vx (Waves)","fx::Sync Vx"]
-->
# Sync Vx

**Category:** vocal · **Vendor:** Waves

## What it does

Multitrack timing and pitch alignment for doubles, harmonies, and ADR using up to four reference tracks.

## Usage

- Capture and assign reference/sync tracks carefully, then use moderate tightness and protect intentional expressive differences.

## Controls read in REAPER

4 automatable parameters; 1 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Sync Vx (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/torque
tags: ["plugin-knowledge","plugin::waves/torque","category::pitch-shift","vendor::Waves","fx::VST3: Torque Mono (Waves)","fx::Torque Mono","fx::Torque","fx::VST3: Torque Stereo (Waves)","fx::Torque Stereo"]
-->
# Torque

**Category:** pitch-shift · **Vendor:** Waves

## What it does

Drum tone shifter focusing on a selected resonant frequency region rather than simply replacing the drum.

## Usage

- Use Monitor to locate the drum resonance, set Threshold so wanted hits are processed, and check artifacts in context.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Focus, Monitor, Threshold, Torque, Torque Speed

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Threshold: -70.0 dB to 0.0 dB (default -48.0 dB)
- Focus: 98 Hz G2 to 988 Hz B5 (default 229 Hz A#3*)
- Torque: -1200 Cents to +1200 Cents (default 0 Cents)
- Speed: 15.0 ms to 50.0 ms (default 20.0 ms)
- Torque Trim: -6.0 dB to 6.0 dB (default 0.0 dB)
- Output: -24.0 dB to 12.0 dB (default 0.0 dB)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Torque Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/torque-live
tags: ["plugin-knowledge","plugin::waves/torque-live","category::pitch-shift","vendor::Waves","fx::VST3: Torque-Live Mono (Waves)","fx::Torque-Live Mono","fx::Torque-Live","fx::VST3: Torque-Live Stereo (Waves)","fx::Torque-Live Stereo"]
-->
# Torque-Live

**Category:** pitch-shift · **Vendor:** Waves

## What it does

Zero-latency live Torque component for drum-resonance tone shifting; unlike regular Torque, it is not phase coherent.

## Usage

- Locate the resonance and use a restrained shift; check phase when combining with unprocessed parallel microphones.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Focus, Monitor, Threshold, Torque

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Threshold: -70.0 dB to 0.0 dB (default -48.0 dB)
- Focus: 98 Hz G2 to 988 Hz B5 (default 229 Hz A#3*)
- Torque: -1200 Cents to +1200 Cents (default 0 Cents)
- Speed: 15.0 ms to 50.0 ms (default 20.0 ms)
- Torque Trim: -6.0 dB to 6.0 dB (default 0.0 dB)
- Output: -24.0 dB to 12.0 dB (default 0.0 dB)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Torque-Live Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/tract
tags: ["plugin-knowledge","plugin::waves/tract","category::eq","vendor::Waves","fx::VST3: TRACT Mono (Waves)","fx::TRACT Mono","fx::TRACT","fx::VST3: TRACT Stereo (Waves)","fx::TRACT Stereo"]
-->
# TRACT

**Category:** eq · **Vendor:** Waves

## What it does

Measurement-based speaker/system correction using captures from TRACT Measure or Smaart, with FIR, IIR EQ, and delay adjustments.

## Usage

- Measure multiple positions, merge suitable captures, and limit corrective boosts; keep monitoring correction separate from the rendered program.

## Controls read in REAPER

248 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Flat: Off to On (default Off)
- Merge: Off to On (default Off)
- Clear: Off to On (default Off)
- FIR On/Off: Off to On (default Off)
- Capture: Off to On (default Off)
- 1 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 2 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 3 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 4 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 5 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 6 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 7 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 8 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 1 Frq: 20 Hz to 20000 Hz (default 63 Hz)
- 2 Frq: 20 Hz to 20000 Hz (default 125 Hz)
- 3 Frq: 20 Hz to 20000 Hz (default 250 Hz)
- 4 Frq: 20 Hz to 20000 Hz (default 500 Hz)
- 5 Frq: 20 Hz to 20000 Hz (default 1000 Hz)
- 6 Frq: 20 Hz to 20000 Hz (default 2000 Hz)
- 7 Frq: 20 Hz to 20000 Hz (default 4000 Hz)
- 8 Frq: 20 Hz to 20000 Hz (default 8000 Hz)
- 1 Hi/Low: Low to High (default Low)
- 2 Hi/Low: Low to High (default Low)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: TRACT Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/tract-linphase
tags: ["plugin-knowledge","plugin::waves/tract-linphase","category::eq","vendor::Waves","fx::VST3: TRACT LinPhase Mono (Waves)","fx::TRACT LinPhase Mono","fx::TRACT LinPhase","fx::VST3: TRACT LinPhase Stereo (Waves)","fx::TRACT LinPhase Stereo"]
-->
# TRACT LinPhase

**Category:** eq · **Vendor:** Waves

## What it does

Linear-phase component of TRACT system correction for applying measured frequency-response correction.

## Usage

- Account for added latency and use measured captures rather than guessing a room curve; keep correction on the monitoring/system path.

## Controls read in REAPER

248 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Flat: Off to On (default Off)
- Merge: Off to On (default Off)
- Clear: Off to On (default Off)
- FIR On/Off: Off to On (default Off)
- Capture: Off to On (default Off)
- 1 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 2 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 3 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 4 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 5 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 6 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 7 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 8 Gain: -15.0 dB to 15.0 dB (default 0.0 dB)
- 1 Frq: 20 Hz to 20000 Hz (default 63 Hz)
- 2 Frq: 20 Hz to 20000 Hz (default 125 Hz)
- 3 Frq: 20 Hz to 20000 Hz (default 250 Hz)
- 4 Frq: 20 Hz to 20000 Hz (default 500 Hz)
- 5 Frq: 20 Hz to 20000 Hz (default 1000 Hz)
- 6 Frq: 20 Hz to 20000 Hz (default 2000 Hz)
- 7 Frq: 20 Hz to 20000 Hz (default 4000 Hz)
- 8 Frq: 20 Hz to 20000 Hz (default 8000 Hz)
- 1 Hi/Low: Low to High (default Low)
- 2 Hi/Low: Low to High (default Low)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: TRACT LinPhase Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/tract-measure
tags: ["plugin-knowledge","plugin::waves/tract-measure","category::analyzer","vendor::Waves","fx::VST3: TRACT Measure Mono (Waves)","fx::TRACT Measure Mono","fx::TRACT Measure"]
-->
# TRACT Measure

**Category:** analyzer · **Vendor:** Waves

## What it does

Measurement companion that captures transfer-function and delay data from a calibrated microphone and sends it to

## Usage

- Calibrate the microphone input, verify test routing, and collect several representative positions before building a correction.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Run Test, Send to TRACT

## Controls read in REAPER

138 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Pink Noise: -30.0 dB to 0.0 dB (default -20.0 dB)
- Test Time: Auto to Manual (default Auto)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: TRACT Measure Mono (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/tract-spl-meter
tags: ["plugin-knowledge","plugin::waves/tract-spl-meter","category::analyzer","vendor::Waves","fx::VST3: TRACT SPL Meter Mono (Waves)","fx::TRACT SPL Meter Mono","fx::TRACT SPL Meter"]
-->
# TRACT SPL Meter

**Category:** analyzer · **Vendor:** Waves

## What it does

Calibrated sound-pressure-level meter with A/C weighting, maximum hold, threshold warning, and

## Usage

- Calibrate against a reliable SPL reference before interpreting absolute readings; select the weighting appropriate to the measurement.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** A/C weighting, Max, Reset, Red Above, Export CSV

## Controls read in REAPER

137 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Weighting: A to C (default A)
- Red Above: 60 dB to 150 dB (default 96 dB)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: TRACT SPL Meter Mono (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/transx-multi
tags: ["plugin-knowledge","plugin::waves/transx-multi","category::multiband","vendor::Waves","fx::VST3: TransX Multi Mono (Waves)","fx::TransX Multi Mono","fx::TransX Multi","fx::VST3: TransX Multi Stereo (Waves)","fx::TransX Multi Stereo"]
-->
# TransX Multi

**Category:** multiband · **Vendor:** Waves

## What it does

Four-band Trans-X with separate sensitivity and range for frequency-dependent transient shaping.

## Usage

- Solo or inspect bands when locating the desired attack, then compare the full drum group to avoid an unbalanced transient tone.

## Controls read in REAPER

152 automatable parameters; 19 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Output Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Low Crossover: 16 Hz to 21357 Hz (default 80 Hz)
- Mid Crossover: 16 Hz to 21357 Hz (default 500 Hz)
- High Crossover: 16 Hz to 21357 Hz (default 4000 Hz)
- Duration: 0.01 ms to 500.00 ms (default 4.98 ms)
- Release: 0.50 ms to 500.00 ms (default 10.02 ms)
- Band 1 OnOff: Off to On (default On)
- Band 1 Range: -24.0 dB to 18.0 dB (default 6.0 dB)
- Band 1 Sense: -10.0 dB to 10.0 dB (default 0.0 dB)
- Band 2 OnOff: Off to On (default On)
- Band 2 Range: -24.0 dB to 18.0 dB (default 6.0 dB)
- Band 2 Sense: -10.0 dB to 10.0 dB (default 0.0 dB)
- Band 3 OnOff: Off to On (default On)
- Band 3 Range: -24.0 dB to 18.0 dB (default 6.0 dB)
- Band 3 Sense: -10.0 dB to 10.0 dB (default 0.0 dB)
- Band 4 OnOff: Off to On (default On)
- Band 4 Range: -24.0 dB to 18.0 dB (default 6.0 dB)
- Band 4 Sense: -10.0 dB to 10.0 dB (default 0.0 dB)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: TransX Multi Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/transx-wide
tags: ["plugin-knowledge","plugin::waves/transx-wide","category::dynamics","vendor::Waves","fx::VST3: TransX Wide Mono (Waves)","fx::TransX Wide Mono","fx::TransX Wide","fx::VST3: TransX Wide Stereo (Waves)","fx::TransX Wide Stereo"]
-->
# TransX Wide

**Category:** dynamics · **Vendor:** Waves

## What it does

Wideband Trans-X attack shaping using total program energy, suited to individual instruments and tracks.

## Usage

- Adjust sensitivity to target attacks and use a moderate range; check peaks and output level after adding punch.

## Controls read in REAPER

139 automatable parameters; 6 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Output Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Range: -24.0 dB to 18.0 dB (default 6.0 dB)
- Sense: -10.0 dB to 10.0 dB (default 0.0 dB)
- Duration: 0.01 ms to 500.00 ms (default 4.98 ms)
- Release: 0.50 ms to 500.00 ms (default 10.02 ms)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: TransX Wide Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/trueverb
tags: ["plugin-knowledge","plugin::waves/trueverb","category::reverb","vendor::Waves","fx::VST3: TrueVerb Stereo (Waves)","fx::TrueVerb Stereo","fx::TrueVerb","fx::VST3: TrueVerb Mono/Stereo (Waves)","fx::TrueVerb Mono/Stereo","fx::VST3: TrueVerb Mono (Waves)","fx::TrueVerb Mono"]
-->
# TrueVerb

**Category:** reverb · **Vendor:** Waves

## What it does

Room-modeling reverb with early-reflection and tail controls for room size, distance, and reverberation.

## Usage

- Choose a room and distance that suit the source, then balance reflections and tail without obscuring articulation.

## Controls read in REAPER

160 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Decay Time: 0.2 sec to 100.0 sec (default 1.2 sec)
- Low Damp Ratio: 0.10x to 2.00x (default 1.37x)
- Low Freq Cut: 16 Hz to 1600 Hz (default 511 Hz)
- Hi Damp Ratio: 0.10x to 2.00x (default 0.40x)
- Hi Freq Cut: 1600 Hz to 21000 Hz (default 7104 Hz)
- Distance: 0.50 meters to 40.00 meters (default 10.02 meters)
- Dimension: 1.00 to 3.99 (default 3.00)
- EVar: EVar: 0 to EVar: 6 (default EVar: 0)
- RoomSize: 50 cube to 20000 cube (default 5516 cube)
- Reverb Mix: -24.0 dB to 0.0 dB (default 0.0 dB)
- Er Ref In/Out: On to Off (default On)
- RevLink ->: No Link to Link (default Link)
- Freq: 1600 Hz to 21000 Hz (default 4095 Hz)
- ER Absorb: -6.0 dB to 0.0 dB (default -6.0 dB)
- Pre Delay: 10.0 ms to 160.0 ms (default 88.9 ms)
- RVar: RVar: 0 to RVar: 1 (default RVar: 0)
- Input Gain: -Inf dB to 0.0 dB (default 0.0 dB)
- Rev Shelf: -12.0 dB to 0.0 dB (default -3.0 dB)
- Direct In/Out: On to Off (default On)
- Reverb In/Out: On to Off (default On)
- Density: 0.000 to 1.000 (default 0.850)
- Direct Mix: -24.0 dB to 0.0 dB (default 0.0 dB)
- Er Ref Mix: -24.0 dB to 0.0 dB (default 0.0 dB)

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: TrueVerb Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

<!-- lorekit-record
key: plugins::waves/ultrapitch-3-voices
tags: ["plugin-knowledge","plugin::waves/ultrapitch-3-voices","category::pitch-shift","vendor::Waves","fx::VST3: UltraPitch 3 Voices Mono (Waves)","fx::UltraPitch 3 Voices Mono","fx::UltraPitch 3 Voices","fx::VST3: UltraPitch 3 Voices Mono/Stereo (Waves)","fx::UltraPitch 3 Voices Mono/Stereo"]
-->
# UltraPitch 3 Voices

**Category:** pitch-shift · **Vendor:** Waves

## What it does

Three-voice UltraPitch harmony component for a monophonic source, with pitch and formant control.

## Usage

- Feed an isolated voice or instrument and add harmony voices gradually; polyphonic input may not track reliably.

## Controls read in REAPER

162 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: UltraPitch 3 Voices Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.
