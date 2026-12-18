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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MondoMod Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Morphoder Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MultiMod Rack Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MV2 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MV360 5.0 (Waves) (5ch)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: NLS Buss Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: NLS Channel Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: NS1 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: NX 5.0/Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Nx Ambisonics Quad/Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Nx Germano Studios 5.1/Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Nx Ocean Way Nashville Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Brighter Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Driver Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Filter Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Louder Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Phatter Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Pressure Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Pumper Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OneKnob Wetter Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: OVox Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: OVox Instrument Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PAZ- Analyzer Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PAZ- Frequency Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PAZ- Meters Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PAZ- Position Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PlaylistRider Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PRS Archon Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PRS Dallas Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PRS V9 Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PS22 Split Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PS22 Spread Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PS22 Spread(10) Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** limited information for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PS22 XSplit Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PSE Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PuigChild 660 Mono (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PuigChild 670 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PuigTec EQP1A Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: PuigTec MEQ5 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q-Capture Mono (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q-Clone Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q1 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q10 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q2 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q3 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q4 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q6 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Q8 Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: R360 Stereo/5.0 (Waves) (2->5ch)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.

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

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: RBass Stereo (Waves)`), with every control set to its lowest and then its highest position. No audio was passed through it, so its sound is not measured.
