<!-- reaper-mcp plugin contribution. Each record below becomes a built-in LoreKit record once the maintainer publishes it. -->

<!-- lorekit-record
key: plugins::waves/jjp-vocals
tags: ["plugin-knowledge","plugin::waves/jjp-vocals","category::multi-effect","vendor::Waves","fx::VST3: JJP-Vocals Stereo (Waves)","fx::JJP-Vocals Stereo","fx::JJP-Vocals","fx::VST3: JJP-Vocals Mono/Stereo (Waves)","fx::JJP-Vocals Mono/Stereo"]
-->
# JJP-Vocals

**Category:** multi-effect · **Vendor:** Waves

## What it does

Jack Joseph Puig vocal processor combining main vocal tone/dynamics with parallel character and spatial layers.

## Usage

- Set sensitivity on a loud phrase and keep added layers below the point where they obscure lyrics.

## Controls read in REAPER

154 automatable parameters; 21 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Type: Male to Female (default Male)
- Sensitivity: -50.0 to 50.0 (default 0.0)
- Lows: -50.0 to 50.0 (default 3.3)
- Highs: -50.0 to 50.0 (default 24.6)
- De-Esser: Min to Max (default 32.1)
- Compress: Min to Max (default 13)
- Main: -50.0 to 12.0 (default -5.2)
- Main Mute: Unmute to Mute (default Unmute)
- Magic: -50.0 to 12.0 (default -9.5)
- Magic Mute: Unmute to Mute (default Unmute)
- Space: -50.0 to 12.0 (default -27.2)
- Space Mute: Unmute to Mute (default Unmute)
- Attack: -50.0 to 12.0 (default -23.0)
- Attack Mute: Unmute to Mute (default Unmute)
- Attitude: -50.0 to 12.0 (default -17.8)
- Attitude Mute: Unmute to Mute (default Unmute)
- Presence: -50.0 to 12.0 (default -13.5)
- Presence Mute: Unmute to Mute (default Unmute)
- Master: -50.0 to 12.0 (default 0.0)
- Meter Switch: Out to In (default Out)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +8.1 dB on the quiet noise and −0.7 dB on the loud noise; so it turns loud input down by 8.8 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: +1.9 dB 2.5–8 kHz, −1.4 dB 250–800 Hz, −1.2 dB below 80 Hz, +1.0 dB above 8 kHz; 0.45 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +6.3 dB (peaks sharper or body reduced); rings on for about 860 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Type, Male → Female: level +8.1 → +13.2 dB; 80–250 Hz −0.4 → −2.5 dB; below 80 Hz −1.2 → −2.8 dB; hits' peak-to-average +6.3 → +8.9 dB; tail 860 → 480 ms
- Sensitivity, -50.0 → 50.0: level −1.3 → +14.5 dB; loud-against-quiet gain −7.6 → −10.9 dB; distortion 0.33 → 0.69 %; below 80 Hz −4.4 → +0.6 dB; above 8 kHz +3.3 → −1.2 dB; hits' peak-to-average +8.1 → +10.2 dB; tail 480 → 910 ms
- Lows, -50.0 → 50.0: level +6.5 → +11.4 dB; 80–250 Hz −6.2 → +3.7 dB; above 8 kHz +2.5 → −2.4 dB; hits' peak-to-average +10.9 → +3.2 dB
- Highs, -50.0 → 50.0: level +5.8 → +10.3 dB; above 8 kHz −7.9 → +3.5 dB; 2.5–8 kHz −3.1 → +2.7 dB; hits' peak-to-average −0.6 → +13.5 dB; tail 1160 → 610 ms
- Compress, Min → Max: level +6.4 → +12.6 dB; loud-against-quiet gain −8.5 → −11.2 dB; hits' peak-to-average +6.5 → +12.2 dB; tail 660 → 910 ms; noise with no input -103 → -88 dBFS
- Attack, -50.0 → 12.0: level +7.2 → +24.4 dB; loud-against-quiet gain −8.5 → −11.6 dB; below 80 Hz −1.0 → −2.8 dB; 250–800 Hz −1.6 → 0.0 dB; tail 1160 → 180 ms; noise with no input -102 → -88 dBFS
- Attack Mute, Unmute → Mute: level +8.1 → +7.2 dB; tail 860 → 1160 ms
- Presence, -50.0 → 12.0: level +6.6 → +21.0 dB; below 80 Hz −0.5 → −5.1 dB; 2.5–8 kHz +0.5 → +5.1 dB; tail 1160 → 180 ms
- Presence Mute, Unmute → Mute: level +8.1 → +6.6 dB; tail 860 → 1160 ms
- De-Esser, Min → Max: level +9.0 → +8.1 dB; hits' peak-to-average +10.9 → +5.5 dB; tail 910 → 660 ms
- Main, -50.0 → 12.0: level +3.5 → +19.3 dB; loud-against-quiet gain −9.3 → −8.3 dB; 250–800 Hz −3.2 → 0.0 dB; 0.8–2.5 kHz −1.7 → +0.4 dB; hits' peak-to-average +8.1 → +4.4 dB; tail 1160 → 230 ms; noise with no input -103 → -93 dBFS
- Main Mute, Unmute → Mute: level +8.1 → +3.5 dB; 250–800 Hz −1.4 → −3.2 dB; hits' peak-to-average +6.3 → +8.2 dB; tail 860 → 1160 ms
- Magic, -50.0 → 12.0: level +6.9 → +18.0 dB; loud-against-quiet gain −8.4 → −10.6 dB; below 80 Hz +0.2 → −12.5 dB; 80–250 Hz +0.9 → −7.0 dB; hits' peak-to-average +1.0 → +16.4 dB; tail 1160 → 280 ms; noise with no input -107 → -84 dBFS
- Magic Mute, Unmute → Mute: level +8.1 → +6.9 dB; above 8 kHz +1.0 → −1.6 dB; hits' peak-to-average +6.3 → +0.9 dB; tail 860 → 1160 ms

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: JJP-Vocals Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/kaleidoscopes
tags: ["plugin-knowledge","plugin::waves/kaleidoscopes","category::modulation","vendor::Waves","fx::VST3: Kaleidoscopes Mono (Waves)","fx::Kaleidoscopes Mono","fx::Kaleidoscopes","fx::VST3: Kaleidoscopes Stereo (Waves)","fx::Kaleidoscopes Stereo","fx::VST3: Kaleidoscopes Mono/Stereo (Waves)","fx::Kaleidoscopes Mono/Stereo"]
-->
# Kaleidoscopes

**Category:** modulation · **Vendor:** Waves

## What it does

Dual modulation-effects processor with independent triggers and serial/parallel routing for animated depth and motion.

## Usage

- Start with one engine and a simple trigger, then add the second only if it complements the rhythm.

## Controls read in REAPER

212 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -24.0 dB to 18.0 dB (default 0.0 dB)
- Output: -24.0 dB to 18.0 dB (default 0.0 dB)
- Trigger 2 Threshold: -60.0 db to 0.0 db (default 0.0 db)
- Trigger 2 Sensitivity: 0.0 % to 100.0 % (default 0.0 %)
- Trigger 2 HP: Off to 10000 Hz (default Off)
- Trigger 2 LP: 50 Hz to Off (default Off)
- Trigger 1 Threshold: -60.0 db to 0.0 db (default 0.0 db)
- Trigger 1 Sensitivity: 0.0 % to 100.0 % (default 0.0 %)
- Trigger 1 HP: Off to 10000 Hz (default Off)
- Trigger 1 LP: 50 Hz to Off (default Off)
- Drive: 0.0 % to 100.0 % (default 0.0 %)
- Effect 1 Type: Phaser to Tremolo (default Phaser)
- Effect 2 Type: Phaser to Tremolo (default Flanger)
- Effect 1 Speed: 0.00 ms to 20.00 ms (default 0.30 ms)
- Effect 2 Speed: 0.00 ms to 20.00 ms (default 0.36 ms)
- Effect 1 Sync: Free to Sync (default Free)
- Effect 2 Sync: Free to Sync (default Free)
- Effect 1 Feedback: 0.0 % to 100.0 % (default 50.0 %)
- Effect 2 Feedback: 0.0 % to 100.0 % (default 29.9 %)
- Effect 1 Rotate: -45.0 to 45.0 (default 0.0)
- Effect 2 Rotate: -45.0 to 45.0 (default 0.0)
- Effect 1 Through: Off to On (default Off)
- Effect 2 Through: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.9 dB on the quiet noise and +1.1 dB on the loud noise; tone, relative to its overall level: −7.7 dB 250–800 Hz, −6.8 dB 2.5–8 kHz, −5.9 dB above 8 kHz, +5.8 dB below 80 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −2.9 dB (peaks reduced or body raised).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -24.0 dB → 18.0 dB: level −23.2 → +19.0 dB; above 8 kHz −5.4 → −7.9 dB; hits' peak-to-average −2.9 → −5.8 dB
- Output, -24.0 dB → 18.0 dB: level −23.1 → +18.9 dB; hits' peak-to-average −2.8 → −5.8 dB
- Drive, 0.0 % → 100.0 %: level +0.9 → +6.8 dB; loud-against-quiet gain +0.3 → −1.9 dB; distortion 0.000 → 7.0 %
- Effect 1 Type, Phaser → Tremolo: level +0.9 → −0.4 dB; loud-against-quiet gain +0.3 → +1.9 dB; 0.8–2.5 kHz −5.7 → −1.8 dB; 2.5–8 kHz −6.7 → −3.8 dB
- Effect 2 Type, Phaser → Tremolo: level +0.4 → +1.3 dB; 250–800 Hz −5.7 → −4.2 dB; 2.5–8 kHz −6.8 → −5.3 dB
- Effect 2 Speed, 0.00 ms → 20.00 ms: 250–800 Hz −9.2 → −7.3 dB
- Effect 2 Feedback, 0.0 % → 100.0 %: level +0.1 → +9.1 dB; loud-against-quiet gain +0.2 → +2.4 dB; 80–250 Hz −0.7 → −11.6 dB; above 8 kHz −5.1 → −13.0 dB; hits' peak-to-average −3.1 → +1.0 dB; left/right balance −0.3 → +1.3 dB; delay 0 → 86 samples
- Effect 1 Mix, 0.0 % → 100.0 %: level +1.0 → +3.4 dB; 0.8–2.5 kHz −5.1 → −1.8 dB; delay 0 → 41 samples
- Effect 2 Mix, 0.0 % → 100.0 %: level −0.8 → +4.7 dB; above 8 kHz +0.7 → −10.2 dB; 0.8–2.5 kHz 0.0 → −7.7 dB; hits' peak-to-average +0.0 → −3.0 dB; stereo side +0.1 → +2.0 dB; delay 0 → 86 samples
- No measurable change on this signal: Trigger 2 Threshold, Trigger 2 Sensitivity, Trigger 1 Threshold, Trigger 1 Sensitivity, Effect 1 Speed, Effect 1 Feedback, Effect 1 Level, Effect 2 Level

**With Trigger 2 Threshold at -24.1 db, Trigger 1 Threshold at -24.1 db** (so it works on this signal): level +0.9 dB on the quiet noise and +1.1 dB on the loud noise; tone, relative to its overall level: −7.7 dB 250–800 Hz, −6.8 dB 2.5–8 kHz, −5.9 dB above 8 kHz, +5.8 dB below 80 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −2.9 dB (peaks reduced or body raised).

- Output, -24.0 dB → 18.0 dB: level −23.1 → +18.9 dB; hits' peak-to-average −2.9 → −5.8 dB
- Effect 1 Mix, 0.0 % → 100.0 %: level +1.0 → +3.4 dB; 0.8–2.5 kHz −5.0 → −1.8 dB; delay 0 → 41 samples
- Effect 2 Mix, 0.0 % → 100.0 %: level −0.8 → +4.8 dB; above 8 kHz +0.7 → −10.2 dB; 0.8–2.5 kHz 0.0 → −7.7 dB; hits' peak-to-average +0.0 → −3.0 dB; stereo side +0.1 → +2.0 dB; delay 0 → 86 samples
- No measurable change on this signal: Trigger 1 Attack, Trigger 2 Attack

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Kaleidoscopes Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/key-detector
tags: ["plugin-knowledge","plugin::waves/key-detector","category::analyzer","vendor::Waves","fx::VST3: Key Detector Mono (Waves)","fx::Key Detector Mono","fx::Key Detector","fx::VST3: Key Detector Stereo (Waves)","fx::Key Detector Stereo"]
-->
# Key Detector

**Category:** analyzer · **Vendor:** Waves

## What it does

Analyzes audio to estimate key and scale and can communicate that information to compatible

## Usage

- Analyze a representative harmonic passage and confirm the detected key by ear before applying correction or harmony.

## Controls read in REAPER

134 automatable parameters; 1 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

No control could be moved from REAPER, so only the defaults were measured.

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Key Detector Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/kramer-hls
tags: ["plugin-knowledge","plugin::waves/kramer-hls","category::channel-strip","vendor::Waves","fx::VST3: Kramer HLS Mono (Waves)","fx::Kramer HLS Mono","fx::Kramer HLS","fx::VST3: Kramer HLS Stereo (Waves)","fx::Kramer HLS Stereo"]
-->
# Kramer HLS

**Category:** channel-strip · **Vendor:** Waves

## What it does

Models the Helios console channel preamp and three-band EQ associated with Eddie Kramer's

## Usage

- Set preamp drive and match output first, then shape broad tone with restrained EQ.

## Controls read in REAPER

150 automatable parameters; 17 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Source: LINE to MIC (default LINE)
- Input Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Preamp: 20 to 70 (default 20)
- Analog: Off to 50Hz (default Off)
- EQ Cut: OUT to IN (default IN)
- HF Gain: -16 to 12 (default 0)
- Mid Frequency: 0.7 KHz to 6 KHz (default 2.8 KHz)
- Mid Gain: 0.0 to 15.0 (default 0.0)
- MID Mode: TR to PK (default PK)
- Lo Freq/Cut: 400Hz to -15 (default 0)
- Lo Boost: 0.0 to 15.0 (default 0.0)
- Meter Select: in to out (default in)
- Noise: ORIG to LO (default ORIG)
- Output Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Phase: in phase to out phase (default in phase)
- VU Calibrate: 8 dB to 24 dB (default 18 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +1.7 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Gain, -18.0 dB → 18.0 dB: level −18.1 → +17.9 dB
- EQ Cut, OUT → IN: hits' peak-to-average +0.2 → +1.7 dB
- HF Gain, -16 → 12: level −1.9 → +5.4 dB; above 8 kHz −12.1 → +5.8 dB; 80–250 Hz +1.7 → −5.5 dB; hits' peak-to-average −2.8 → +9.9 dB
- Mid Gain, 0.0 → 15.0: level −0.1 → +7.9 dB; below 80 Hz −0.4 → −8.3 dB; 80–250 Hz −0.1 → −7.8 dB; hits' peak-to-average +1.7 → +7.8 dB
- MID Mode, TR → PK: level −1.1 → −0.1 dB
- Lo Freq/Cut, 400Hz → -15: level +0.9 → −2.0 dB; below 80 Hz −1.0 → −14.5 dB; 80–250 Hz +0.7 → −5.1 dB; hits' peak-to-average +1.5 → +12.4 dB
- Output Gain, -18.0 dB → 18.0 dB: level −18.1 → +17.9 dB
- Preamp, 20 → 70: distortion 0.005 → 0.21 %
- No measurable change on this signal: Mid Frequency, Lo Boost, VU Calibrate, Source, Analog, Noise, Phase

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Kramer HLS Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/kramer-pie
tags: ["plugin-knowledge","plugin::waves/kramer-pie","category::compressor","vendor::Waves","fx::VST3: Kramer PIE Mono (Waves)","fx::Kramer PIE Mono","fx::Kramer PIE","fx::VST3: Kramer PIE Stereo (Waves)","fx::Kramer PIE Stereo"]
-->
# Kramer PIE

**Category:** compressor · **Vendor:** Waves

## What it does

Models the Pye solid-state compressor used by Eddie Kramer during the classic

## Usage

- Listen to attack and recovery on complete phrases and match output before judging the compressor's color.

## Controls read in REAPER

141 automatable parameters; 8 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Decay: 1 x100ms to 32 x100ms (default 4 x100ms)
- Threshold: -24 dB to 16 dB (default 0 dB)
- Ratio: 1:1 to Limit (default 3:1)
- Analog: 50Hz to Off (default Off)
- Output: -18.0 dB to 18.0 dB (default 6.0 dB)
- Meter Select: In to Out (default GR)
- VU Calibrate: 8 dB to 24 dB (default 18 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +5.2 dB on the quiet noise and −1.6 dB on the loud noise; so it turns loud input down by 6.8 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.17 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +5.5 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Decay, 1 x100ms → 32 x100ms: level +5.5 → +3.6 dB; loud-against-quiet gain −6.3 → −7.5 dB; hits' peak-to-average +5.2 → +3.5 dB
- Threshold, -24 dB → 16 dB: level −8.9 → +5.8 dB; loud-against-quiet gain −6.6 → +0.0 dB; hits' peak-to-average +9.4 → +0.9 dB
- Ratio, 1:1 → Limit: loud-against-quiet gain +0.0 → −5.0 dB
- Output, -18.0 dB → 18.0 dB: level −18.8 → +17.2 dB
- Analog, 50Hz → Off: tail 1060 → 0 ms; noise with no input -70 → -216 dBFS
- No measurable change on this signal: VU Calibrate

**With Threshold at -24 dB** (so it works on this signal): level −8.9 dB on the quiet noise and −15.5 dB on the loud noise; so it turns loud input down by 6.6 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.053 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +9.4 dB (peaks sharper or body reduced).

- Ratio, 1:1 → Limit: level +5.4 → −9.4 dB; loud-against-quiet gain −1.9 → −6.3 dB; distortion 31 → 0.003 %; hits' peak-to-average +3.3 → +6.1 dB
- Output, -18.0 dB → 18.0 dB: level −32.9 → +3.1 dB
- Decay, 1 x100ms → 32 x100ms: level −8.1 → −11.3 dB; loud-against-quiet gain −6.8 → −4.4 dB; distortion 0.13 → 0.004 %; hits' peak-to-average +13.2 → +2.1 dB
- Analog, 50Hz → Off: noise with no input -86 → -216 dBFS
- No measurable change on this signal: VU Calibrate

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Kramer PIE Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/kramer-tape
tags: ["plugin-knowledge","plugin::waves/kramer-tape","category::saturator","vendor::Waves","fx::VST3: Kramer Tape Mono (Waves)","fx::Kramer Tape Mono","fx::Kramer Tape","fx::VST3: Kramer Tape Stereo (Waves)","fx::Kramer Tape Stereo"]
-->
# Kramer Tape

**Category:** saturator · **Vendor:** Waves

## What it does

Models a vintage quarter-inch tube reel-to-reel recorder, with tape speed, bias, flux, wow/flutter, noise and feedback/slap delay.

## Usage

- Set record level/flux conservatively and match playback level before adding noise or delay.

## Controls read in REAPER

149 automatable parameters; 16 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Record Level: -18.0 to 18.0 (default 0.0)
- Speed: 7.5ips to 15ips (default 15ips)
- Monitor: Input to Repro (default Repro)
- Bias: Nominal Bias to Over Bias (default Over Bias)
- Flux: 150.0 to 1020.0 (default 185.0)
- Wow and Flutter: 0.0 to 100.0 (default 50.0)
- Noise: Off to 0.0 (default Off)
- Delay Time: 1 to 500 (default 133)
- Delay Level: Off to 100.0 (default Off)
- Delay Type: FeedBack to Slap (default FeedBack)
- Low Pass: 200 to 16000 (default 3502)
- Playback Level: -18.0 to 18.0 (default 0.0)
- VU Calibration: 8 dB to 24 dB (default 18 dB)
- Meter: Output to Input (default Input)
- Link I/O: Unlinked to Linked (default Linked)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.2 dB on the quiet noise and −0.7 dB on the loud noise; tone, relative to its overall level: −2.3 dB below 80 Hz, +1.0 dB 2.5–8 kHz; 2.4 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −2.1 dB (peaks reduced or body raised).

**One control at a time, lowest → highest, the rest at their defaults:**

- Record Level, -18.0 → 18.0: level −0.1 → −2.5 dB; loud-against-quiet gain 0.0 → −7.7 dB; distortion 0.022 → 25 %; hits' peak-to-average −0.1 → −7.3 dB
- Speed, 7.5ips → 15ips: above 8 kHz −2.9 → +0.6 dB
- Delay Level, Off → 100.0: level −0.2 → +6.5 dB; loud-against-quiet gain −0.5 → −4.0 dB; distortion 2.4 → 11 %; above 8 kHz +0.6 → −6.2 dB; below 80 Hz −2.3 → +1.9 dB; hits' peak-to-average −2.1 → −5.0 dB; tail 0 → over 1900 ms
- Playback Level, -18.0 → 18.0: level −2.5 → −0.1 dB; loud-against-quiet gain −7.7 → 0.0 dB; distortion 25 → 0.022 %; hits' peak-to-average −7.3 → −0.1 dB
- Bias, Nominal Bias → Over Bias: level +0.4 → −0.2 dB
- Flux, 150.0 → 1020.0: loud-against-quiet gain −0.2 → −7.7 dB; distortion 0.48 → 27 %; hits' peak-to-average −1.3 → −6.6 dB
- Wow and Flutter, 0.0 → 100.0: above 8 kHz +0.6 → −1.6 dB
- Noise, Off → 0.0: tail 0 → over 1900 ms; noise with no input -216 → -67 dBFS
- No measurable change on this signal: Delay Time, Delay Type, Low Pass, VU Calibration

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Kramer Tape Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/l1-limiter
tags: ["plugin-knowledge","plugin::waves/l1-limiter","category::limiter","vendor::Waves","fx::VST3: L1 limiter Mono (Waves)","fx::L1 limiter Mono","fx::L1 limiter","fx::VST3: L1 limiter Stereo (Waves)","fx::L1 limiter Stereo"]
-->
# L1 limiter

**Category:** limiter · **Vendor:** Waves

## What it does

Standalone L1 lookahead peak-limiter component for peak control and level maximization.

## Usage

- Lower threshold gradually, compare at matched loudness and stop when attacks or bass become distorted.

## Controls read in REAPER

138 automatable parameters; 5 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Release: 0.01 ms to 1000 ms (default 1.00 ms)
- Ceiling: -30.0 dB to 0.0 dB (default 0.0 dB)
- Threshold: -30.0 dB to 0.0 dB (default 0.0 dB)
- Auto Release: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Ceiling, -30.0 dB → 0.0 dB: level −30.0 → 0.0 dB
- Threshold, -30.0 dB → 0.0 dB: level +19.6 → 0.0 dB; loud-against-quiet gain −11.9 → 0.0 dB; hits' peak-to-average −10.4 → 0.0 dB
- No measurable change on this signal: Release, Auto Release

**With Threshold at -24.0 dB** (so it works on this signal): level +19.6 dB on the quiet noise and +7.7 dB on the loud noise; so it turns loud input down by 11.9 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −9.2 dB (peaks reduced or body raised).

- Release, 0.01 ms → 1000 ms: level +19.8 → +16.6 dB; hits' peak-to-average −9.3 → −1.2 dB
- Ceiling, -30.0 dB → 0.0 dB: level −10.4 → +19.6 dB
- No measurable change on this signal: Auto Release

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: L1 limiter Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/l1-plus-ultramaximizer
tags: ["plugin-knowledge","plugin::waves/l1-plus-ultramaximizer","category::limiter","vendor::Waves","fx::VST3: L1+ Ultramaximizer Stereo (Waves)","fx::L1+ Ultramaximizer Stereo","fx::L1+ Ultramaximizer"]
-->
# L1+ Ultramaximizer

**Category:** limiter · **Vendor:** Waves

## What it does

L1 peak limiter and level maximizer with IDR bit-depth requantization, dithering and noise shaping.

## Usage

- Use limiting conservatively and enable appropriate dither only for the final bit-depth reduction stage.

## Controls read in REAPER

144 automatable parameters; 11 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Release: 0.01 ms to 1000 ms (default 1.00 ms)
- In Fader Left: -20.0 dB to 0.0 dB (default 0.0 dB)
- In Fader Right: -20.0 dB to 0.0 dB (default 0.0 dB)
- Ceiling: -30.0 dB to 0.0 dB (default 0.0 dB)
- Threshold: -30.0 dB to 0.0 dB (default 0.0 dB)
- Quantize: 24 Bits to None (default 24 Bits)
- IDR Type: None to Type 2 (default Type 1)
- Noise Shaping: Moderate to None (default Normal)
- Domain: Digital to True Peak (default Digital)
- Auto Release: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Ceiling, -30.0 dB → 0.0 dB: level −30.0 → 0.0 dB
- Threshold, -30.0 dB → 0.0 dB: level +19.6 → 0.0 dB; loud-against-quiet gain −11.9 → 0.0 dB; hits' peak-to-average −10.4 → 0.0 dB
- In Fader Left, -20.0 dB → 0.0 dB: level −2.9 → 0.0 dB; 80–250 Hz −1.9 → 0.0 dB; 250–800 Hz −1.9 → 0.0 dB; hits' peak-to-average +3.0 → 0.0 dB; stereo side +6.7 → 0.0 dB; left/right balance −20.1 → −0.1 dB
- In Fader Right, -20.0 dB → 0.0 dB: level −3.0 → 0.0 dB; below 80 Hz −2.2 → 0.0 dB; 2.5–8 kHz −1.8 → 0.0 dB; hits' peak-to-average +3.0 → 0.0 dB; stereo side +6.6 → 0.0 dB; left/right balance +19.9 → −0.1 dB
- No measurable change on this signal: Release, IDR Type, Auto Release, Quantize, Noise Shaping, Domain

**With Threshold at -24.0 dB** (so it works on this signal): level +19.6 dB on the quiet noise and +7.7 dB on the loud noise; so it turns loud input down by 11.9 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −9.2 dB (peaks reduced or body raised).

- Release, 0.01 ms → 1000 ms: level +19.8 → +16.6 dB; hits' peak-to-average −9.3 → −1.2 dB
- Ceiling, -30.0 dB → 0.0 dB: level −10.4 → +19.6 dB
- In Fader Left, -20.0 dB → 0.0 dB: level +17.3 → +19.6 dB; 250–800 Hz −2.1 → −0.2 dB; 80–250 Hz −2.5 → −0.7 dB; hits' peak-to-average −6.2 → −9.2 dB; stereo side +6.7 → +0.4 dB; left/right balance −19.8 → −0.1 dB
- No measurable change on this signal: Auto Release, IDR Type

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

## Earlier measurements

From offline renders in REAPER 7.83 on Windows (Waves 17.1 where it is a Waves plugin), mostly at 48 kHz, with synthetic tones, steps and bursts. Each figure is for the settings and signal named, not a general law.

- Linked limiting: with Ceiling -1 dB, quiet gain was +11 dB at Threshold -12 dB and +5 dB at -6 dB, and the quiet right channel followed the left channel's reduction.
- Domain on a 12 kHz tone with peaks between samples (Threshold -6, Ceiling -1): Digital held the sample peak at -1.000 dBFS but its reconstructed fundamental reached +2.010 dBFS; Analog gave -0.959 and True Peak -0.753 dBFS (sample peaks -3.969 / -3.763). With the on-sample phase all three gave -1.000 dBFS.
- On a nine-tone broadband burst the reconstructed peaks were -0.117 (Digital), -0.494 (Analog) and -0.896 dBFS (True Peak); at 96 kHz -0.703, -0.897, -0.915. All exceeded the displayed -1 dB ceiling, and no general ranking of the domains is established.
- Auto Release recovered faster than fixed 99.99 ms release after a short burst (first 20 ms +9.351 dB vs +5.254 dB) but slower for the first 50 ms after a 2 s event (+3.865 dB in the first 20 ms).
- Auto Release recovery was set by reduction depth and event duration; with matched depth (4 or 8 dB) across input peaks -8/-4/0 dBFS the traces agreed within 0.000123 dB. 95% recovery after a 2 s event took 44 ms at 4 dB and 88 ms at 8 dB; after 100 ms 21 ms and 32 ms.
- Dither/IDR at 16 bits: Type 1 produced +/-1 count noise (right RMS -96.33 dBFS with no shaping); shaping moved energy upward (Ultra: -79.53 dBFS RMS, 99.73% of power above 15 kHz). With a quiet on-grid input, dither None and Type 2 left the idle channel at digital zero.
- A second event during Auto Release recovery: 'continue the previous recovery and carry duration' policies described the traces best; with gap of 125 ms the previous attenuation had settled and policies agreed.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: L1+ Ultramaximizer Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/l2
tags: ["plugin-knowledge","plugin::waves/l2","category::limiter","vendor::Waves","fx::VST3: L2 Mono (Waves)","fx::L2 Mono","fx::L2","fx::VST3: L2 Stereo (Waves)","fx::L2 Stereo"]
-->
# L2

**Category:** limiter · **Vendor:** Waves

## What it does

Lookahead peak limiter and maximizer with automatic release control and

## Usage

- Use moderate reduction, compare at equal loudness, and handle final bit-depth dithering only once.

## Controls read in REAPER

141 automatable parameters; 8 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Thresh Slider: -30.0 dB to 0.0 dB (default 0.0 dB)
- Ceiling Slider: -30.0 dB to 0.0 dB (default 0.0 dB)
- Release Slider: 0.01 ms to 1000.00 ms (default 1.00 ms)
- Quantize: 24 Bits to 16 Bits (default 24 Bits)
- IDR Type: None to Type2 (default Type1)
- Noise Shaping: None to Ultra (default Normal)
- ARC: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Thresh Slider, -30.0 dB → 0.0 dB: level +17.5 → −0.0 dB; loud-against-quiet gain −12.9 → 0.0 dB; hits' peak-to-average −9.0 → 0.0 dB
- Ceiling Slider, -30.0 dB → 0.0 dB: level −30.0 → −0.0 dB
- Quantize, 24 Bits → 16 Bits: noise with no input -160 → -84 dBFS
- No measurable change on this signal: Release Slider, IDR Type, Noise Shaping, ARC

**With Thresh Slider at -24.0 dB** (so it works on this signal): level +18.6 dB on the quiet noise and +5.0 dB on the loud noise; so it turns loud input down by 13.6 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −8.4 dB (peaks reduced or body raised).

- Ceiling Slider, -30.0 dB → 0.0 dB: level −11.4 → +18.6 dB
- Quantize, 24 Bits → 16 Bits: noise with no input -155 → -84 dBFS
- No measurable change on this signal: Release Slider, IDR Type, Noise Shaping

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

## Earlier measurements

From offline renders in REAPER 7.83 on Windows (Waves 17.1 where it is a Waves plugin), mostly at 48 kHz, with synthetic tones, steps and bursts. Each figure is for the settings and signal named, not a general law.

- With Threshold -12 dB and Out Ceiling -1 dB the quiet-signal gain was +11.00 dB (ceiling minus threshold); the quiet right channel lost about 8 dB of that while the left channel limited, i.e. linked gain reduction.
- Manual release (99.99 ms) gave the same recovery in the 20 ms and 2 s event tests (first 20 ms of release +5.18 dB). ARC (program-dependent release) recovered faster after the 20 ms burst (+9.88 dB in the first 20 ms) and slower after the 2 s step (+3.08 dB).
- Steady 12 kHz test: the sample peaks of the dry signal differed 3.01 dB between two phases (-0.088 vs -3.098 dBFS) but the limited output's fitted fundamental was about -1.00 dBFS at both phases (dry fundamental -0.091 dBFS), i.e. the limiter reduced the fundamental by about 0.91 dB regardless of phase; consistent with between-sample peak awareness for those tones, broadband true peak untested.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: L2 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/l2-sc
tags: ["plugin-knowledge","plugin::waves/l2-sc","category::limiter","vendor::Waves","fx::VST3: L2-SC Mono (Waves)","fx::L2-SC Mono","fx::L2-SC","fx::VST3: L2-SC Stereo (Waves)","fx::L2-SC Stereo"]
-->
# L2-SC

**Category:** limiter · **Vendor:** Waves

## What it does

Lookahead peak limiter and maximizer with automatic release control and

## Usage

- Use moderate reduction, compare at equal loudness, and handle final bit-depth dithering only once.

## Learned notes

**Gotchas:** The installed L2-SC component is present in the REAPER inventory; its exact SC-specific routing/behavior is not documented in the installed L2 manual reviewed. Base L2 processing is verified; do not assume external-sidechain behavior without checking the component.

## Controls read in REAPER

141 automatable parameters; 8 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Thresh Slider: -30.0 dB to 0.0 dB (default 0.0 dB)
- Ceiling Slider: -30.0 dB to 0.0 dB (default 0.0 dB)
- Release Slider: 0.01 ms to 1000.00 ms (default 1.00 ms)
- Quantize: 24 Bits to 16 Bits (default 24 Bits)
- IDR Type: None to Type2 (default Type1)
- Noise Shaping: None to Ultra (default Normal)
- ARC: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Thresh Slider, -30.0 dB → 0.0 dB: level +17.5 → −0.0 dB; loud-against-quiet gain −12.9 → 0.0 dB; hits' peak-to-average −9.0 → 0.0 dB
- Ceiling Slider, -30.0 dB → 0.0 dB: level −30.0 → −0.0 dB
- Quantize, 24 Bits → 16 Bits: noise with no input -155 → -84 dBFS
- No measurable change on this signal: Release Slider, IDR Type, Noise Shaping, ARC

**With Thresh Slider at -24.0 dB** (so it works on this signal): level +18.6 dB on the quiet noise and +5.0 dB on the loud noise; so it turns loud input down by 13.6 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −8.4 dB (peaks reduced or body raised).

- Ceiling Slider, -30.0 dB → 0.0 dB: level −11.4 → +18.6 dB
- Quantize, 24 Bits → 16 Bits: noise with no input -155 → -84 dBFS
- No measurable change on this signal: Release Slider, IDR Type, Noise Shaping

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

## Earlier measurements

From offline renders in REAPER 7.83 on Windows (Waves 17.1 where it is a Waves plugin), mostly at 48 kHz, with synthetic tones, steps and bursts. Each figure is for the settings and signal named, not a general law.

- REAPER reports four input pins and two output pins. Input pins map individually to track channels 1-4; an external key routed to channels 3/4 (master send of the key track disabled) controls the limiter. A key on 1/2 acts as a routing control (it is then mixed into the main input).
- The host names the threshold parameter 'Thresh Slider'. A first run that set the wrong parameter name left Threshold at 0 dB and showed no key effect; the corrected run with -12 dB read back showed the effect.
- With Threshold -12 dB and Ceiling 0 dB, an active key on 3/4 reduced program gain by 9.9957 dB relative to a quiet key, did not add a detectable key tone to the output, and a key on a muted send had no effect.
- A key on only pin 3 or only pin 4 produced the same attenuation on both program channels within 0.000002 dB (linked); driving both pins at equal peak did not increase attenuation. An inverted equal key still gave full attenuation, and the stronger key governed steady gain.
- ARC on recovered more slowly than the fixed 99.99 ms release: early recovery -8.09 dB (ARC) vs -1.95 dB (fixed) in the window 4.025-4.075 s.

**Source:** limited information for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: L2-SC Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/l3-ll-multi
tags: ["plugin-knowledge","plugin::waves/l3-ll-multi","category::limiter","vendor::Waves","fx::VST3: L3-LL Multi Mono (Waves)","fx::L3-LL Multi Mono","fx::L3-LL Multi","fx::VST3: L3-LL Multi Stereo (Waves)","fx::L3-LL Multi Stereo"]
-->
# L3-LL Multi

**Category:** limiter · **Vendor:** Waves

## What it does

Low-latency five-band L3 limiter with phase-compensated crossovers and per-band gain, priority and release control.

## Usage

- Choose a release character and monitor tonal balance while increasing reduction gradually.

## Controls read in REAPER

164 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band 1 Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 1 Release: 0.01 ms to 2500.00 ms (default 598.66 ms)
- Band 1 Solo: Off to Solo (default Off)
- Band 1 Priority: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 2 Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 2 Release: 0.01 ms to 2500.00 ms (default 503.04 ms)
- Band 2 Solo: Off to Solo (default Off)
- Band 2 Priority: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 3 Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 3 Release: 0.01 ms to 2500.00 ms (default 402.20 ms)
- Band 3 Solo: Off to Solo (default Off)
- Band 3 Priority: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 4 Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 4 Release: 0.01 ms to 2500.00 ms (default 298.46 ms)
- Band 4 Solo: Off to Solo (default Off)
- Band 4 Priority: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 5 Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 5 Release: 0.01 ms to 2500.00 ms (default 200.52 ms)
- Band 5 Solo: Off to Solo (default Off)
- Band 5 Priority: -12.0 dB to 12.0 dB (default 0.0 dB)
- Low Crossover: 16 Hz to 21357 Hz (default 80 Hz)
- LoMid Crossover: 16 Hz to 21357 Hz (default 320 Hz)
- HiMid Crossover: 16 Hz to 21357 Hz (default 1278 Hz)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); output no longer lines up with the input (pitch, time or heavy processing).

**One control at a time, lowest → highest, the rest at their defaults:**

- Band 1 Gain, -12.0 dB → 12.0 dB: level −0.9 → +4.9 dB; below 80 Hz −6.5 → +5.7 dB; 250–800 Hz +0.9 → −4.9 dB; hits' peak-to-average +5.0 → −3.2 dB
- Band 2 Gain, -12.0 dB → 12.0 dB: level −1.2 → +5.1 dB; 80–250 Hz −5.1 → +4.7 dB; 2.5–8 kHz +1.2 → −5.1 dB; hits' peak-to-average +1.9 → −2.9 dB
- Band 3 Gain, -12.0 dB → 12.0 dB: level −1.2 → +5.1 dB; 250–800 Hz −4.3 → +4.3 dB; above 8 kHz +1.2 → −5.1 dB; delay 282 → 54 samples
- Band 4 Gain, -12.0 dB → 12.0 dB: level −1.1 → +5.0 dB; 0.8–2.5 kHz −3.5 → +3.8 dB; below 80 Hz +1.1 → −5.0 dB; hits' peak-to-average −2.3 → +3.8 dB; delay 282 → 12 samples
- Band 5 Gain, -12.0 dB → 12.0 dB: level −1.1 → +6.0 dB; above 8 kHz −10.1 → +5.8 dB; below 80 Hz +1.1 → −6.0 dB; hits' peak-to-average −2.6 → +5.3 dB
- Out Ceiling, -30.0 dB → 0.0 dB: level −30.0 → 0.0 dB
- Threshold, -30.0 dB → 0.0 dB: level +18.9 → 0.0 dB; loud-against-quiet gain −11.0 → 0.0 dB; hits' peak-to-average −8.0 → −0.4 dB
- No measurable change on this signal: Band 1 Release, Band 2 Release, Band 3 Release, Band 4 Release, Band 5 Release, Low Crossover, LoMid Crossover, HiMid Crossover, High Crossover, Separation

**With Threshold at -24.0 dB, Separation at 4 %** (so it works on this signal): level +20.1 dB on the quiet noise and +7.2 dB on the loud noise; so it turns loud input down by 12.9 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −2.7 dB below 80 Hz, −2.7 dB 80–250 Hz, +2.2 dB above 8 kHz, −2.1 dB 250–800 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −6.5 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing).

- Band 1 Gain, -12.0 dB → 12.0 dB: level +19.9 → +19.1 dB; loud-against-quiet gain −13.1 → −10.6 dB; below 80 Hz −9.1 → +5.1 dB; 2.5–8 kHz +2.5 → −4.0 dB; hits' peak-to-average −5.1 → −8.3 dB
- Band 1 Release, 0.01 ms → 2500.00 ms: below 80 Hz +1.3 → −3.0 dB; 0.8–2.5 kHz −1.8 → +0.6 dB; hits' peak-to-average −8.7 → −6.0 dB
- Band 2 Gain, -12.0 dB → 12.0 dB: level +19.9 → +18.7 dB; loud-against-quiet gain −13.0 → −10.7 dB; 80–250 Hz −7.8 → +4.1 dB; 2.5–8 kHz +2.7 → −4.1 dB; hits' peak-to-average −5.7 → −7.8 dB
- Band 2 Release, 0.01 ms → 2500.00 ms: 80–250 Hz +0.6 → −3.0 dB; 0.8–2.5 kHz −1.8 → +0.7 dB; hits' peak-to-average −7.8 → −6.2 dB
- Band 3 Gain, -12.0 dB → 12.0 dB: level +19.7 → +18.4 dB; loud-against-quiet gain −12.7 → −10.7 dB; 250–800 Hz −4.8 → +3.9 dB; above 8 kHz +2.5 → −4.1 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: L3-LL Multi Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/l3-ll-ultra
tags: ["plugin-knowledge","plugin::waves/l3-ll-ultra","category::limiter","vendor::Waves","fx::VST3: L3-LL Ultra Mono (Waves)","fx::L3-LL Ultra Mono","fx::L3-LL Ultra","fx::VST3: L3-LL Ultra Stereo (Waves)","fx::L3-LL Ultra Stereo"]
-->
# L3-LL Ultra

**Category:** limiter · **Vendor:** Waves

## What it does

Simplified low-latency L3 maximizer using the five-band peak-limiting engine and profile-based operation.

## Usage

- Compare profiles at matched loudness and avoid chasing gain at the expense of transient clarity.

## Controls read in REAPER

141 automatable parameters; 8 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Release: 0.10 to 10.00 (default 1.00)
- Quantize: 24 Bits to 16 Bits (default 24 Bits)
- Dither: None to Type2 (default Type1)
- Shaping: None to Ultra (default Normal)
- Out Ceiling: -30.0 dB to 0.0 dB (default 0.0 dB)
- Threshold: -30.0 dB to 0.0 dB (default 0.0 dB)
- Profile: Basic Profile to Low Level Loudness (default Basic Profile)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); output no longer lines up with the input (pitch, time or heavy processing).

**One control at a time, lowest → highest, the rest at their defaults:**

- Out Ceiling, -30.0 dB → 0.0 dB: level −30.0 → 0.0 dB
- Threshold, -30.0 dB → 0.0 dB: level +18.9 → 0.0 dB; loud-against-quiet gain −11.0 → 0.0 dB; hits' peak-to-average −8.0 → −0.4 dB
- Quantize, 24 Bits → 16 Bits: noise with no input -154 → -84 dBFS
- No measurable change on this signal: Release, Dither, Shaping, Profile

**With Threshold at -24.0 dB** (so it works on this signal): level +19.6 dB on the quiet noise and +7.6 dB on the loud noise; so it turns loud input down by 12.0 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −2.4 dB 80–250 Hz, −1.9 dB below 80 Hz, −1.8 dB 250–800 Hz, +1.8 dB 2.5–8 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −7.1 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing).

- Release, 0.10 → 10.00: level +19.7 → +18.9 dB; above 8 kHz −0.8 → −2.7 dB; 2.5–8 kHz +0.1 → +1.7 dB; hits' peak-to-average −8.1 → −5.7 dB
- Out Ceiling, -30.0 dB → 0.0 dB: level −10.4 → +19.6 dB
- Quantize, 24 Bits → 16 Bits: noise with no input -152 → -84 dBFS
- No measurable change on this signal: Dither, Shaping

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: L3-LL Ultra Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/l3-multimaximizer
tags: ["plugin-knowledge","plugin::waves/l3-multimaximizer","category::limiter","vendor::Waves","fx::VST3: L3 MultiMaximizer Mono (Waves)","fx::L3 MultiMaximizer Mono","fx::L3 MultiMaximizer","fx::VST3: L3 MultiMaximizer Stereo (Waves)","fx::L3 MultiMaximizer Stereo"]
-->
# L3 MultiMaximizer

**Category:** limiter · **Vendor:** Waves

## What it does

Five-band peak-limiting mixer with per-band gain, priority and release controls, linear-phase crossovers and

## Usage

- Use priority to distribute attenuation rather than boosting every band; check bass and transients at matched level.

## Controls read in REAPER

165 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band 1 Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 1 Release: 0.01 ms to 2500.00 ms (default 598.66 ms)
- Band 1 Solo: Off to Solo (default Off)
- Band 1 Priority: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 2 Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 2 Release: 0.01 ms to 2500.00 ms (default 503.04 ms)
- Band 2 Solo: Off to Solo (default Off)
- Band 2 Priority: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 3 Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 3 Release: 0.01 ms to 2500.00 ms (default 402.20 ms)
- Band 3 Solo: Off to Solo (default Off)
- Band 3 Priority: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 4 Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 4 Release: 0.01 ms to 2500.00 ms (default 298.46 ms)
- Band 4 Solo: Off to Solo (default Off)
- Band 4 Priority: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 5 Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 5 Release: 0.01 ms to 2500.00 ms (default 200.52 ms)
- Band 5 Solo: Off to Solo (default Off)
- Band 5 Priority: -12.0 dB to 12.0 dB (default 0.0 dB)
- Low Crossover: 16 Hz to 21357 Hz (default 80 Hz)
- LoMid Crossover: 16 Hz to 21357 Hz (default 320 Hz)
- HiMid Crossover: 16 Hz to 21357 Hz (default 1278 Hz)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Band 1 Gain, -12.0 dB → 12.0 dB: level −0.9 → +5.0 dB; below 80 Hz −6.8 → +5.7 dB; 250–800 Hz +0.9 → −5.0 dB; hits' peak-to-average +6.6 → −3.3 dB
- Band 2 Gain, -12.0 dB → 12.0 dB: level −1.2 → +5.2 dB; 80–250 Hz −5.4 → +4.8 dB; 0.8–2.5 kHz +1.2 → −5.2 dB; hits' peak-to-average +2.2 → −1.1 dB
- Band 3 Gain, -12.0 dB → 12.0 dB: level −1.2 → +5.1 dB; 250–800 Hz −4.3 → +4.3 dB; 2.5–8 kHz +1.2 → −5.1 dB
- Band 4 Gain, -12.0 dB → 12.0 dB: level −1.1 → +5.1 dB; 0.8–2.5 kHz −3.4 → +3.7 dB; 2.5–8 kHz −3.1 → +3.7 dB; hits' peak-to-average −0.3 → +3.9 dB
- Band 5 Gain, -12.0 dB → 12.0 dB: level −1.1 → +6.0 dB; above 8 kHz −10.7 → +5.9 dB; below 80 Hz +1.1 → −6.0 dB; hits' peak-to-average −0.9 → +5.3 dB
- Out Ceiling, -30.0 dB → 0.0 dB: level −30.0 → 0.0 dB
- Threshold, -30.0 dB → 0.0 dB: level +18.9 → 0.0 dB; loud-against-quiet gain −10.9 → 0.0 dB; hits' peak-to-average −7.7 → 0.0 dB
- No measurable change on this signal: Band 1 Release, Band 2 Release, Band 3 Release, Band 4 Release, Band 5 Release, Low Crossover, LoMid Crossover, HiMid Crossover, High Crossover, Separation

**With Threshold at -24.0 dB, Separation at 4 %** (so it works on this signal): level +20.1 dB on the quiet noise and +7.2 dB on the loud noise; so it turns loud input down by 12.8 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −2.8 dB below 80 Hz, −2.7 dB 80–250 Hz, +2.2 dB 2.5–8 kHz, +2.2 dB above 8 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −6.3 dB (peaks reduced or body raised).

- Band 1 Gain, -12.0 dB → 12.0 dB: level +19.9 → +19.0 dB; loud-against-quiet gain −13.0 → −10.5 dB; below 80 Hz −9.5 → +5.0 dB; 2.5–8 kHz +2.6 → −3.8 dB; hits' peak-to-average −4.8 → −7.9 dB
- Band 1 Release, 0.01 ms → 2500.00 ms: below 80 Hz +1.1 → −3.2 dB; 0.8–2.5 kHz −1.9 → +0.6 dB; hits' peak-to-average −8.6 → −5.7 dB
- Band 2 Gain, -12.0 dB → 12.0 dB: level +20.0 → +18.7 dB; loud-against-quiet gain −13.1 → −10.6 dB; 80–250 Hz −7.2 → +4.2 dB; 0.8–2.5 kHz +1.8 → −4.4 dB; hits' peak-to-average −5.6 → −7.5 dB
- Band 2 Release, 0.01 ms → 2500.00 ms: 80–250 Hz +0.6 → −3.1 dB; 0.8–2.5 kHz −1.9 → +0.6 dB
- Band 3 Gain, -12.0 dB → 12.0 dB: level +19.7 → +18.4 dB; loud-against-quiet gain −12.6 → −10.6 dB; 250–800 Hz −4.9 → +3.9 dB; 2.5–8 kHz +2.5 → −4.3 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: L3 MultiMaximizer Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/l3-ultramaximizer
tags: ["plugin-knowledge","plugin::waves/l3-ultramaximizer","category::limiter","vendor::Waves","fx::VST3: L3 UltraMaximizer Mono (Waves)","fx::L3 UltraMaximizer Mono","fx::L3 UltraMaximizer","fx::VST3: L3 UltraMaximizer Stereo (Waves)","fx::L3 UltraMaximizer Stereo"]
-->
# L3 UltraMaximizer

**Category:** limiter · **Vendor:** Waves

## What it does

Simplified L3 multiband maximizer component with profile-based control of the peak-limiting mixer and

## Usage

- Audition profiles on a loud representative section and keep threshold reduction restrained.

## Controls read in REAPER

141 automatable parameters; 8 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Release: 0.10 to 10.00 (default 1.00)
- Out Ceiling: -30.0 dB to 0.0 dB (default 0.0 dB)
- Threshold: -30.0 dB to 0.0 dB (default 0.0 dB)
- Quantize: 24 Bits to 16 Bits (default 24 Bits)
- Dither: None to Type2 (default Type1)
- Shaping: None to Ultra (default Normal)
- Profile: Basic Profile to Low Level Loudness (default Basic Profile)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Out Ceiling, -30.0 dB → 0.0 dB: level −30.0 → 0.0 dB
- Threshold, -30.0 dB → 0.0 dB: level +18.9 → 0.0 dB; loud-against-quiet gain −10.9 → 0.0 dB; hits' peak-to-average −7.7 → 0.0 dB
- Quantize, 24 Bits → 16 Bits: noise with no input -150 → -84 dBFS
- No measurable change on this signal: Release, Dither, Shaping, Profile

**With Threshold at -24.0 dB** (so it works on this signal): level +19.6 dB on the quiet noise and +7.6 dB on the loud noise; so it turns loud input down by 11.9 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −2.4 dB 80–250 Hz, −2.1 dB 250–800 Hz, +2.0 dB 2.5–8 kHz, −1.9 dB below 80 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −6.7 dB (peaks reduced or body raised).

- Release, 0.10 → 10.00: level +19.7 → +18.5 dB; below 80 Hz −1.5 → +3.6 dB; 0.8–2.5 kHz +1.1 → −1.9 dB; hits' peak-to-average −7.9 → −5.0 dB
- Out Ceiling, -30.0 dB → 0.0 dB: level −10.4 → +19.6 dB
- Quantize, 24 Bits → 16 Bits: noise with no input -152 → -84 dBFS
- No measurable change on this signal: Dither, Shaping

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: L3 UltraMaximizer Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/l316
tags: ["plugin-knowledge","plugin::waves/l316","category::limiter","vendor::Waves","fx::VST3: L316 Mono (Waves)","fx::L316 Mono","fx::L316","fx::VST3: L316 Stereo (Waves)","fx::L316 Stereo"]
-->
# L316

**Category:** limiter · **Vendor:** Waves

## What it does

Sixteen-band auto-summing peak limiter controlled through six EQ-style gain/priority bands, linear-phase crossovers and release characters.

## Usage

- Use small gain/priority changes to shape limiting and check low-end distortion before raising loudness.

## Controls read in REAPER

178 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Threshold: -30.0 dB to 0.0 dB (default 0.0 dB)
- Ceiling: -30.0 dB to 0.0 dB (default 0.0 dB)
- Release: 0.10 to 10.00 (default 1.00)
- Release Character: Default to L3 - Low Level Loudness (default Default)
- Separation: Low to High (default Medium)
- Quantize: 24 Bits to 16 Bits (default 24 Bits)
- Dither: None to Type2 (default Type1)
- Shaping: None to Ultra (default Normal)
- Band1 On/Off: Off to On (default Off)
- Band1 Type: Bell to Lo-Shelf (default Lo-Shelf)
- Band1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band1 Priority: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band1 Frq: 16 Hz to 21357 Hz (default 100 Hz)
- Band1 Q: 0.50 to 2.00 (default 1.00)
- Band2 On/Off: Off to On (default Off)
- Band2 Type: Bell to Lo-Shelf (default Bell)
- Band2 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band2 Priority: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band2 Frq: 16 Hz to 21357 Hz (default 200 Hz)
- Band2 Q: 0.50 to 2.00 (default 1.00)
- Band3 On/Off: Off to On (default Off)
- Band3 Type: Bell to Lo-Shelf (default Bell)
- Band3 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Threshold, -30.0 dB → 0.0 dB: level +19.7 → −0.0 dB; loud-against-quiet gain −11.1 → 0.0 dB; below 80 Hz +2.6 → 0.0 dB; 80–250 Hz −1.8 → 0.0 dB; hits' peak-to-average −9.5 → 0.0 dB
- Ceiling, -30.0 dB → 0.0 dB: level −30.0 → −0.0 dB
- No measurable change on this signal: Release, Release Character, Separation, Band1 Type, Band1 Gain, Band2 Type, Band2 Gain, Band3 Type, Band3 Gain, Band4 Type, Band4 Gain, Band5 Type, Band5 Gain, Band6 Type, Band6 Gain

**With Threshold at -24.0 dB** (so it works on this signal): level +19.0 dB on the quiet noise and +8.4 dB on the loud noise; so it turns loud input down by 10.6 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: +2.3 dB below 80 Hz, −1.4 dB 80–250 Hz, −1.4 dB 250–800 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −7.9 dB (peaks reduced or body raised).

- Release, 0.10 → 10.00: level +19.9 → +18.0 dB; below 80 Hz +1.1 → +2.8 dB; hits' peak-to-average −8.8 → −6.7 dB
- Release Character, Default → L3 - Low Level Loudness: level +19.0 → +18.1 dB
- No measurable change on this signal: Separation, Band1 Gain, Band2 Gain

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: L316 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/l360
tags: ["plugin-knowledge","plugin::waves/l360","category::limiter","vendor::Waves","fx::VST3: L360 5.0 (Waves) (5ch)","fx::L360 5.0","fx::L360","fx::VST3: L360 5.1 (Waves) (6ch)","fx::L360 5.1"]
-->
# L360

**Category:** limiter · **Vendor:** Waves

## What it does

Surround lookahead peak limiter and level maximizer with automatic release and flexible channel-link modes. The component name specifies its 5.0 channel layout. Surround lookahead peak limiter and level maximizer with automatic release and flexible channel-link modes. The component name specifies its 5.1 channel layout.

## Usage

- Set linking to preserve surround balance and monitor all channels during the loudest section.

## Controls read in REAPER

146 automatable parameters; 13 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Thresh L: -48.0 dB to 0.0 dB (default 0.0 dB)
- Thresh R: -48.0 dB to 0.0 dB (default 0.0 dB)
- Thresh C: -48.0 dB to 0.0 dB (default 0.0 dB)
- Thresh LS: -48.0 dB to 0.0 dB (default 0.0 dB)
- Thresh RS: -48.0 dB to 0.0 dB (default 0.0 dB)
- Ceiling L: -48.0 dB to 0.0 dB (default 0.0 dB)
- Ceiling R: -48.0 dB to 0.0 dB (default 0.0 dB)
- Ceiling C: -48.0 dB to 0.0 dB (default 0.0 dB)
- Ceiling LS: -48.0 dB to 0.0 dB (default 0.0 dB)
- Ceiling RS: -48.0 dB to 0.0 dB (default 0.0 dB)
- Link Mode: All Linked to Center/Front/Rear (default All Linked)
- Dither: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Thresh L, -48.0 dB → 0.0 dB: level +16.8 → 0.0 dB; loud-against-quiet gain −12.4 → 0.0 dB; hits' peak-to-average −7.4 → 0.0 dB
- Thresh R, -48.0 dB → 0.0 dB: level +16.8 → 0.0 dB; loud-against-quiet gain −12.4 → 0.0 dB; hits' peak-to-average −7.4 → 0.0 dB
- Thresh C, -48.0 dB → 0.0 dB: level +16.8 → 0.0 dB; loud-against-quiet gain −12.4 → 0.0 dB; hits' peak-to-average −7.4 → 0.0 dB
- Thresh LS, -48.0 dB → 0.0 dB: level +16.8 → 0.0 dB; loud-against-quiet gain −12.4 → 0.0 dB; hits' peak-to-average −7.4 → 0.0 dB
- Thresh RS, -48.0 dB → 0.0 dB: level +16.8 → 0.0 dB; loud-against-quiet gain −12.4 → 0.0 dB; hits' peak-to-average −7.4 → 0.0 dB
- Ceiling L, -48.0 dB → 0.0 dB: level −48.0 → 0.0 dB
- Ceiling R, -48.0 dB → 0.0 dB: level −48.0 → 0.0 dB
- Ceiling C, -48.0 dB → 0.0 dB: level −48.0 → 0.0 dB
- Ceiling LS, -48.0 dB → 0.0 dB: level −48.0 → 0.0 dB
- Ceiling RS, -48.0 dB → 0.0 dB: level −48.0 → 0.0 dB
- No measurable change on this signal: Dither

**With Thresh L at -24.1 dB, Thresh R at -24.1 dB, Thresh C at -24.1 dB, Thresh LS at -24.1 dB, Thresh RS at -24.1 dB** (so it works on this signal): level +18.6 dB on the quiet noise and +5.0 dB on the loud noise; so it turns loud input down by 13.6 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −8.4 dB (peaks reduced or body raised).

- Ceiling L, -48.0 dB → 0.0 dB: level −29.4 → +18.6 dB
- Ceiling R, -48.0 dB → 0.0 dB: level −29.4 → +18.6 dB
- Ceiling C, -48.0 dB → 0.0 dB: level −29.4 → +18.6 dB
- Ceiling LS, -48.0 dB → 0.0 dB: level −29.4 → +18.6 dB
- Ceiling RS, -48.0 dB → 0.0 dB: level −29.4 → +18.6 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: L360 5.0 (Waves) (5ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/l4-ultramaximizer
tags: ["plugin-knowledge","plugin::waves/l4-ultramaximizer","category::limiter","vendor::Waves","fx::VST3: L4 Ultramaximizer Stereo (Waves)","fx::L4 Ultramaximizer Stereo","fx::L4 Ultramaximizer","fx::VST3: L4 Ultramaximizer Mono (Waves)","fx::L4 Ultramaximizer Mono"]
-->
# L4 Ultramaximizer

**Category:** limiter · **Vendor:** Waves

## What it does

Adaptive limiter using real-time signal analysis to manage release, lookahead, attack and clipping allocation for modern mastering.

## Usage

- Choose a mode, set ceiling, and increase limiting gradually while monitoring transients, bass and distortion.

## Controls read in REAPER

141 automatable parameters; 8 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Clip: x0.10 to x10.00 (default x1.00)
- Release: x0.10 to x10.00 (default x1.00)
- Threshold: -30.00 dB to 0.00 dB (default 0.00 dB)
- Stereo Link: 0% to 100% (default 100%)
- Ceiling: -30.00 dB to 0.00 dB (default 0.00 dB)
- Over Sampling: Off to x16 (default Off)
- Upward: 0.0 dB to 10.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Threshold, -30.00 dB → 0.00 dB: level +23.6 → 0.0 dB; loud-against-quiet gain −11.3 → 0.0 dB; distortion 0.067 → 0.000 %; hits' peak-to-average −6.3 → 0.0 dB
- Ceiling, -30.00 dB → 0.00 dB: level −30.0 → 0.0 dB
- Upward, 0.0 dB → 10.0 dB: level 0.0 → +10.0 dB; loud-against-quiet gain 0.0 → −2.2 dB; hits' peak-to-average 0.0 → −2.6 dB
- No measurable change on this signal: Release, Clip, Over Sampling

**With Threshold at -24.02 dB** (so it works on this signal): level +22.3 dB on the quiet noise and +11.9 dB on the loud noise; so it turns loud input down by 10.4 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.15 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −6.4 dB (peaks reduced or body raised).

- Release, x0.10 → x10.00: level +22.7 → +21.2 dB; distortion 1.9 → 0.000 %; hits' peak-to-average −7.9 → −2.0 dB
- Ceiling, -30.00 dB → 0.00 dB: level −7.7 → +22.3 dB
- Clip, x0.10 → x10.00: level +20.3 → +23.1 dB; loud-against-quiet gain −11.5 → −9.0 dB; distortion 0.036 → 2.7 %; hits' peak-to-average −6.4 → −8.5 dB
- Over Sampling, Off → x16: level +22.3 → +21.5 dB; distortion 0.15 → 0.053 %
- Upward, 0.0 dB → 10.0 dB: distortion 0.15 → 0.056 %

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

## Earlier measurements

From offline renders in REAPER 7.83 on Windows (Waves 17.1 where it is a Waves plugin), mostly at 48 kHz, with synthetic tones, steps and bursts. Each figure is for the settings and signal named, not a general law.

- Oversampling Off, x2, x4, x8 and x16 were tested at 48 kHz (Threshold -12.01 dB, Ceiling -1.00 dB, Stereo Link 100%). On a unilateral step, x2 reduced the sample overshoot above the displayed ceiling from 0.183 dB to about 0.002 dB; higher factors changed that by less than 0.001 dB.
- On a 200 ms nine-tone broadband burst the reconstructed peaks with oversampling Off were +1.967 (Modern), +1.963 (Smooth) and +0.056 dBFS (Safe). At x2 they were -0.790, -0.806 and -0.926 dBFS, i.e. 0.210, 0.194 and 0.074 dB over the displayed -1 dB ceiling. x4/x8/x16 were 0.013-0.028 dB higher than x2 and still above the ceiling. One synthetic fixture at 48 kHz only.
- On single-tone events Safe held the sample peak closest to the ceiling (-0.993 dBFS); Modern -0.817 and Smooth -0.805 dBFS. Modern/Smooth maxima fell between samples (reconstructed -0.745/-0.742 dBFS); Safe's fell on sample points.
- Stereo Link: with Link 0% the quiet right channel kept its +11.010 dB gain while the left limited; at 100% the right channel got +7.328 dB in the first 5-15 ms of the event; at 50% it got +6.934 dB, so the 50% result does not support a monotonic interpolation claim.
- The L4 'L2' mode matched a standalone Waves L2 ARC run within 0.01 dB on the tested windows and fixtures (identical input hashes).
- Factory presets via the Waves native arrows: Full Reset = Modern, Threshold 0.00 dB, Ceiling 0.00 dB, Link 100%, Clip x1.00, Upward 0.0 dB; Full Blast = Aggressive, Threshold -10.00 dB, Ceiling -0.20 dB, Link 0%, Clip x0.96, Upward +2.2 dB. REAPER's own preset field kept reading 'No preset' while a Waves native preset was loaded. Full Blast with True Peak enabled still exceeded the -0.20 dB ceiling by about 0.230 dB on the nine-tone burst; turning True Peak off raised the reconstructed peak from +0.030 to +2.967 dBFS (2.937 dB).
- Release multiplier under a 2 s unilateral event: sustained recovery took 10 ms at x0.10, 360 ms at x0.32, 890 ms at x1.00 and 1,290 ms at x3.16; at x10.00 it was unconfirmed within the analysis window.
- Safe mode recovery depends on event history, not only on final gain reduction: with matched peak and about 8 dB reduction, a 20 ms burst and a 2 s step had the same final depth (7.998 dB) but the step kept 6.521 dB more attenuation by the third millisecond after offset. For 8 dB reduction the attenuation 100 ms after offset peaked at the 640 ms event (6.414 dB) and fell for longer events; the same shape held at 4 dB reduction.
- A second event during recovery keeps extra attenuation: after a 640 ms predecessor and a 20 ms gap the residual 100 ms after the second offset was 4.805 dB, versus 0.066 dB for the isolated second event.
- Waves native user presets (XPS, 1,514 bytes for L4) and REAPER user presets both restored Release x3.16 and Link 50% in a fresh process; audio after native-preset recall matched the directly configured reference with about -129 dBFS RMS residual (13-14 PCM counts max).

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: L4 Ultramaximizer Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/lfe360
tags: ["plugin-knowledge","plugin::waves/lfe360","category::filter","vendor::Waves","fx::VST3: LFE360 5.1 (Waves) (6ch)","fx::LFE360 5.1","fx::LFE360","fx::VST3: LFE360 Mono (Waves)","fx::LFE360 Mono"]
-->
# LFE360

**Category:** filter · **Vendor:** Waves

## What it does

Steep low-pass filtering for the LFE channel; the multichannel component passes other channels unprocessed. The component name specifies its 5.1 channel layout. Steep low-pass filtering for the LFE channel; the multichannel component passes other channels unprocessed.

## Usage

- Verify the LFE routing and check peak growth after filtering; reduce LFE gain if overshoot occurs.

## Controls read in REAPER

136 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Frequency: 20 Hz to 250 Hz (default 120 Hz)
- Gain: -12.0 dB to 0.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: Frequency, Gain

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: LFE360 5.1 (Waves) (6ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/lineq-broadband
tags: ["plugin-knowledge","plugin::waves/lineq-broadband","category::eq","vendor::Waves","fx::VST3: LinEQ Broadband Mono (Waves)","fx::LinEQ Broadband Mono","fx::LinEQ Broadband","fx::VST3: LinEQ Broadband Stereo (Waves)","fx::LinEQ Broadband Stereo"]
-->
# LinEQ Broadband

**Category:** eq · **Vendor:** Waves

## What it does

Linear-phase equalizer with five general-purpose bands plus a dedicated low-frequency band.

## Usage

- Use when preserving phase relationships matters and check latency and possible pre-ringing around sharp transients.

## Controls read in REAPER

169 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input Gain: -30.0 dB to 0.0 dB (default 0.0 dB)
- Dither type: Off to On (default On)
- Trim: 0.0 dB to 1.0 dB (default 0.0 dB)
- Band1 On/Off: Off to On (default On)
- Band1 Type: Bell to Low-pass (default Bell)
- Band1 Gain: -30.0 dB to 30.0 dB (default 0.0 dB)
- Band1 Frq: 10 to 22000 (default 96)
- Band1 Q: 0.26 to 6.50 (default 1.20)
- Band2 On/Off: Off to On (default On)
- Band2 Type: Bell to V-Slope Low-pass (default Bell)
- Band2 Gain: -30.0 dB to 30.0 dB (default 0.0 dB)
- Band2 Frq: 0 to 21964 (default 258)
- Band2 Q: 0.26 to 6.50 (default 1.00)
- Band3 On/Off: Off to On (default On)
- Band3 Type: Bell to V-Slope Low-pass (default Bell)
- Band3 Gain: -30.0 dB to 30.0 dB (default 0.0 dB)
- Band3 Frq: 0 to 21964 (default 689)
- Band3 Q: 0.26 to 6.50 (default 1.00)
- Band4 On/Off: Off to On (default On)
- Band4 Type: Bell to V-Slope Low-pass (default Bell)
- Band4 Gain: -30.0 dB to 30.0 dB (default 0.0 dB)
- Band4 Frq: 0 to 21964 (default 1809)
- Band4 Q: 0.26 to 6.50 (default 1.00)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Gain, -30.0 dB → 0.0 dB: level −30.0 → 0.0 dB
- Band1 Type, Bell → Low-pass: level 0.0 → −7.3 dB; distortion 0.000 → 0.29 %; 2.5–8 kHz 0.0 → −89.2 dB; above 8 kHz 0.0 → −86.2 dB; hits' peak-to-average 0.0 → −2.6 dB
- Band1 Gain, -30.0 dB → 30.0 dB: level −1.8 → +22.4 dB; 0.8–2.5 kHz +1.8 → −22.5 dB; 2.5–8 kHz +1.8 → −22.4 dB; hits' peak-to-average +8.8 → −3.4 dB
- Band2 Type, Bell → V-Slope Low-pass: level 0.0 → −4.6 dB; above 8 kHz 0.0 → −77.1 dB; 2.5–8 kHz 0.0 → −51.1 dB; hits' peak-to-average 0.0 → −2.4 dB
- Band2 Gain, -30.0 dB → 30.0 dB: level −1.0 → +21.9 dB; loud-against-quiet gain +0.0 → −7.1 dB; distortion 0.000 → 25 %; above 8 kHz +1.0 → −20.5 dB; 2.5–8 kHz +1.0 → −15.0 dB; hits' peak-to-average +0.6 → −8.9 dB
- Band3 Type, Bell → V-Slope Low-pass: level 0.0 → −3.0 dB; above 8 kHz 0.0 → −56.0 dB; 2.5–8 kHz 0.0 → −29.9 dB; hits' peak-to-average 0.0 → −2.1 dB
- Band3 Gain, -30.0 dB → 30.0 dB: level −0.9 → +22.0 dB; loud-against-quiet gain +0.0 → −7.2 dB; distortion 0.000 → 40 %; above 8 kHz +0.9 → −15.9 dB; below 80 Hz +0.8 → −12.5 dB; hits' peak-to-average +0.0 → −4.5 dB
- Band4 Type, Bell → V-Slope Low-pass: level 0.0 → −1.9 dB; above 8 kHz 0.0 → −34.5 dB; 2.5–8 kHz 0.0 → −11.0 dB; hits' peak-to-average 0.0 → −1.6 dB
- Band4 Gain, -30.0 dB → 30.0 dB: level −0.8 → +21.9 dB; loud-against-quiet gain −0.0 → −7.1 dB; distortion 0.000 → 38 %; below 80 Hz +0.8 → −18.2 dB; 80–250 Hz +0.8 → −13.1 dB
- Band5 Type, Bell → V-Slope Low-pass: level 0.0 → −1.1 dB; above 8 kHz 0.0 → −15.4 dB; 2.5–8 kHz 0.0 → −1.9 dB
- Band5 Gain, -30.0 dB → 30.0 dB: level −0.8 → +21.9 dB; loud-against-quiet gain −0.0 → −7.1 dB; distortion 0.000 → 21 %; below 80 Hz +0.8 → −21.2 dB; 80–250 Hz +0.8 → −18.6 dB; hits' peak-to-average −0.4 → +1.7 dB
- Band6 Type, Bell → V-Slope Low-pass: above 8 kHz 0.0 → −3.5 dB
- Band6 Gain, -30.0 dB → 30.0 dB: level −0.8 → +21.8 dB; loud-against-quiet gain −0.0 → −7.0 dB; below 80 Hz +0.8 → −21.9 dB; 80–250 Hz +0.8 → −21.0 dB; hits' peak-to-average −0.5 → +1.6 dB
- Band1 Frq, 10 → 22000: delay 36 → 0 samples
- No measurable change on this signal: Dither type, Trim, Band1 On/Off

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: LinEQ Broadband Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/lineq-lowband
tags: ["plugin-knowledge","plugin::waves/lineq-lowband","category::eq","vendor::Waves","fx::VST3: LinEQ Lowband Mono (Waves)","fx::LinEQ Lowband Mono","fx::LinEQ Lowband","fx::VST3: LinEQ Lowband Stereo (Waves)","fx::LinEQ Lowband Stereo"]
-->
# LinEQ Lowband

**Category:** eq · **Vendor:** Waves

## What it does

Dedicated three-band low-frequency linear-phase equalizer for detailed bass-range adjustment.

## Usage

- Use restrained bass correction and audition transient behavior before choosing linear-phase processing.

## Controls read in REAPER

154 automatable parameters; 20 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band1 On/Off: Off to On (default Off)
- Band1 Type: Bell to V-Slope Hi-pass (default V-Slope Hi-pass)
- Band1 Gain: -30.0 dB to 30.0 dB (default 0.0 dB)
- Band1 Frq: 11 to 21996 (default 32)
- Band1 Q: 0.26 to 6.50 (default 0.90)
- Band2 On/Off: Off to On (default On)
- Band2 Type: Bell to V-Slope Hi-pass (default Bell)
- Band2 Gain: -30.0 dB to 30.0 dB (default 0.0 dB)
- Band2 Frq: 11 to 21996 (default 140)
- Band2 Q: 0.26 to 6.50 (default 0.90)
- Band3 On/Off: Off to On (default On)
- Band3 Type: Bell to V-Slope Hi-pass (default Bell)
- Band3 Gain: -30.0 dB to 30.0 dB (default 0.0 dB)
- Band3 Frq: 11 to 21996 (default 603)
- Band3 Q: 0.26 to 6.50 (default 2.00)
- Input Gain: -30.0 dB to 0.0 dB (default 0.0 dB)
- Trim: 0.0 dB to 1.0 dB (default 0.0 dB)
- Scale: 30db to 12db (default 12db)
- Dither type: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Band2 Type, Bell → V-Slope Hi-pass: level 0.0 → −1.4 dB; below 80 Hz 0.0 → −15.0 dB; 80–250 Hz 0.0 → −1.8 dB; hits' peak-to-average 0.0 → +12.8 dB
- Band2 Gain, -30.0 dB → 30.0 dB: level −1.0 → +22.9 dB; above 8 kHz +0.9 → −17.4 dB; 2.5–8 kHz +0.9 → −15.6 dB; hits' peak-to-average +1.6 → −2.3 dB
- Band3 Type, Bell → V-Slope Hi-pass: level 0.0 → −3.1 dB; below 80 Hz 0.0 → −46.7 dB; 80–250 Hz 0.0 → −36.0 dB; hits' peak-to-average 0.0 → +15.7 dB
- Band3 Gain, -30.0 dB → 30.0 dB: level −0.5 → +20.2 dB; below 80 Hz +0.5 → −16.3 dB; above 8 kHz +0.4 → −11.6 dB; hits' peak-to-average −0.0 → +5.2 dB
- Input Gain, -30.0 dB → 0.0 dB: level −30.0 → 0.0 dB
- Band1 On/Off, Off → On: below 80 Hz 0.0 → −2.6 dB
- No measurable change on this signal: Band1 Type, Band1 Gain, Dither type, Band1 Frq, Band1 Q, Band2 On/Off, Band2 Frq, Band2 Q, Band3 On/Off, Band3 Frq, Band3 Q

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: LinEQ Lowband Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/linmb
tags: ["plugin-knowledge","plugin::waves/linmb","category::multiband","vendor::Waves","fx::VST3: LinMB Mono (Waves)","fx::LinMB Mono","fx::LinMB","fx::VST3: LinMB Stereo (Waves)","fx::LinMB Stereo"]
-->
# LinMB

**Category:** multiband · **Vendor:** Waves

## What it does

Five-band linear-phase dynamics processor with independent compression/expansion/limiting, adaptive thresholds and automatic makeup options.

## Usage

- Set crossover ranges around actual problems and use modest band ranges while checking latency and attack clarity.

## Controls read in REAPER

181 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Makeup Mode: Manual to Auto (default Manual)
- Adaptivity Level: Off dB to 12.00 dB (default Off dB)
- Band 1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Range: -24.0 dB to 18.0 dB (default -6.0 dB)
- Band 1 Attack: 0.50 ms to 500.00 ms (default 34.99 ms)
- Band 1 Release: 5.00 ms to 5000.00 ms (default 80.90 ms)
- Band 1 Solo: Off to Solo (default Off)
- Band 1 Bypass: Off to Bypass (default Off)
- Band 1 Thresh: -80.0 dB to 0.0 dB (default 0.0 dB)
- Band 2 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 2 Range: -24.0 dB to 18.0 dB (default -6.0 dB)
- Band 2 Attack: 0.50 ms to 500.00 ms (default 22.18 ms)
- Band 2 Release: 5.00 ms to 5000.00 ms (default 40.27 ms)
- Band 2 Solo: Off to Solo (default Off)
- Band 2 Bypass: Off to Bypass (default Off)
- Band 2 Thresh: -80.0 dB to 0.0 dB (default 0.0 dB)
- Band 3 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 3 Range: -24.0 dB to 18.0 dB (default -6.0 dB)
- Band 3 Attack: 0.50 ms to 500.00 ms (default 16.03 ms)
- Band 3 Release: 5.00 ms to 5000.00 ms (default 25.00 ms)
- Band 3 Solo: Off to Solo (default Off)
- Band 3 Bypass: Off to Bypass (default Off)
- Band 3 Thresh: -80.0 dB to 0.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Band 1 Gain, -18.0 dB → 18.0 dB: level −1.1 → +10.3 dB; below 80 Hz −10.1 → +6.5 dB; 250–800 Hz +1.1 → −10.3 dB; hits' peak-to-average +9.3 → −7.6 dB
- Band 1 Thresh, -80.0 dB → 0.0 dB: level −0.7 → −0.0 dB; below 80 Hz −4.0 → 0.0 dB; hits' peak-to-average +2.5 → −0.0 dB
- Band 2 Gain, -18.0 dB → 18.0 dB: level −1.7 → +11.1 dB; 2.5–8 kHz +1.7 → −11.1 dB; above 8 kHz +1.7 → −11.1 dB; hits' peak-to-average +1.9 → −2.4 dB
- Band 2 Thresh, -80.0 dB → 0.0 dB: level −1.1 → −0.0 dB; 80–250 Hz −2.7 → 0.0 dB; 250–800 Hz −1.9 → 0.0 dB
- Band 3 Gain, -18.0 dB → 18.0 dB: level −2.0 → +11.8 dB; distortion 0.000 → 19 %; 0.8–2.5 kHz −11.2 → +5.3 dB; below 80 Hz +2.0 → −11.6 dB; hits' peak-to-average −0.4 → +4.8 dB
- Band 3 Thresh, -80.0 dB → 0.0 dB: level −1.2 → −0.0 dB; 0.8–2.5 kHz −3.9 → 0.0 dB
- No measurable change on this signal: Makeup Mode, Adaptivity Level, Band 1 Range, Band 1 Attack, Band 1 Release, Band 2 Range, Band 2 Attack, Band 2 Release, Band 3 Range, Band 3 Attack, Band 3 Release

**With Band 1 Thresh at -24.1 dB, Band 2 Thresh at -24.1 dB, Band 3 Thresh at -24.1 dB, Band 4 Thresh at -24.1 dB, Band 5 Thresh at -24.1 dB** (so it works on this signal): level −1.2 dB on the quiet noise and −3.6 dB on the loud noise; so it turns loud input down by 2.4 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

- Band 1 Gain, -18.0 dB → 18.0 dB: level −2.5 → +9.9 dB; below 80 Hz −9.4 → +6.6 dB; 0.8–2.5 kHz +0.6 → −11.8 dB; hits' peak-to-average +9.7 → −6.7 dB
- Band 1 Range, -24.0 dB → 18.0 dB: level −1.9 → −0.8 dB; loud-against-quiet gain −2.7 → +1.7 dB; below 80 Hz −2.1 → +1.8 dB; hits' peak-to-average +2.5 → −2.0 dB
- Band 1 Attack, 0.50 ms → 500.00 ms: hits' peak-to-average +2.6 → −0.3 dB
- No measurable change on this signal: Makeup Mode, Band 1 Release

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: LinMB Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/loair
tags: ["plugin-knowledge","plugin::waves/loair","category::pitch-synthesis","vendor::Waves","fx::VST3: LoAir 5.1 (Waves) (6ch)","fx::LoAir 5.1","fx::LoAir","fx::VST3: LoAir 5.0/5.1 (Waves) (5->6ch)","fx::LoAir 5.0/5.1","fx::VST3: LoAir Mono (Waves)","fx::LoAir Mono","fx::VST3: LoAir Stereo (Waves)","fx::LoAir Stereo"]
-->
# LoAir

**Category:** pitch-synthesis · **Vendor:** Waves

## What it does

Generates a filtered lower octave to add subharmonic content or create/enrich LFE from mono, stereo and surround sources. The component name specifies its 5.1 channel layout. Generates a filtered lower octave to add subharmonic content or create/enrich LFE from mono, stereo and surround sources. Input is 5.0; output is 5.1. The component name specifies its 5.0/5.1 channel layout. Generates a filtered lower octave to add subharmonic content or create/enrich LFE from mono, stereo and surround sources.

## Usage

- Blend generated subs conservatively and verify headroom and bass translation on a capable monitoring system.

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Align: Off to On (default Off)
- Range: 20 Hz to 120 Hz (default 80 Hz)
- LoAir: -INF to 30.0 (default 3.0)
- Lo: -INF to 30.0 (default 3.0)
- Direct: -INF to 0.0 (default 0.0)
- Output: -60.0 dB to 0.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +1.6 dB on the quiet noise and +1.2 dB on the loud noise; tone, relative to its overall level: +2.4 dB below 80 Hz, −1.6 dB 250–800 Hz, −1.6 dB 0.8–2.5 kHz, −1.6 dB 2.5–8 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −2.8 dB (peaks reduced or body raised); stereo side level −1.6 dB against the middle (narrower).

**One control at a time, lowest → highest, the rest at their defaults:**

- Range, 20 Hz → 120 Hz: level +0.6 → +2.2 dB; below 80 Hz −0.8 → +3.3 dB; 250–800 Hz −0.6 → −2.2 dB; hits' peak-to-average −1.3 → −3.4 dB
- LoAir, -INF → 30.0: level +0.3 → +21.8 dB; loud-against-quiet gain −0.1 → −7.1 dB; 250–800 Hz −0.4 → −21.8 dB; 0.8–2.5 kHz −0.4 → −21.8 dB; hits' peak-to-average −0.9 → −9.2 dB; stereo side −0.3 → −22.3 dB
- Output, -60.0 dB → 0.0 dB: level −58.4 → +1.6 dB; distortion 0.069 → 0.000 %
- Align, Off → On: level +1.6 → +2.5 dB; delay 0 → 364 samples
- Lo, -INF → 30.0: level +1.3 → +20.0 dB; loud-against-quiet gain −0.0 → −6.2 dB; 250–800 Hz −1.3 → −20.0 dB; 0.8–2.5 kHz −1.3 → −20.0 dB; hits' peak-to-average −3.0 → −5.4 dB; stereo side −1.5 → +0.2 dB; delay 0 → 527 samples
- Direct, -INF → 0.0: level −2.6 → +1.6 dB; distortion 102 → 0.000 %; 0.8–2.5 kHz −100.2 → −1.6 dB; 2.5–8 kHz −95.2 → −1.6 dB; stereo side −4.4 → −1.6 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: LoAir Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/lofi-space
tags: ["plugin-knowledge","plugin::waves/lofi-space","category::delay","vendor::Waves","fx::VST3: Lofi Space Mono (Waves)","fx::Lofi Space Mono","fx::Lofi Space","fx::VST3: Lofi Space Stereo (Waves)","fx::Lofi Space Stereo","fx::VST3: Lofi Space Mono/Stereo (Waves)","fx::Lofi Space Mono/Stereo"]
-->
# Lofi Space

**Category:** delay · **Vendor:** Waves

## What it does

Combines saturated lo-fi echo with spring/plate reverb, tempo sync, return mixing and output filtering.

## Usage

- Set modest feedback and blend, then filter the effect to leave room for the dry source.

## Controls read in REAPER

149 automatable parameters; 16 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Echo Bypass: Off to On (default On)
- Reverb Bypass: Off to On (default Off)
- Echo Time MS: 1 ms to 3500 ms (default 250 ms)
- Echo Time BPM: 1/64T to 2B (default 1/8)
- Sync Type: BPM to MS (default BPM)
- BPM: 30 to 300 (default 120)
- Echo Feedback: 0.0 % to 200.0 % (default 25.0 %)
- Ping Pong: Off to On (default Off)
- Echo Level: -48.0 dB to 10.0 dB (default 0.0 dB)
- Reverb Type: Plate to Spring (default Plate)
- Reverb Level: -48.0 dB to 10.0 dB (default 0.0 dB)
- Space Mix: 0.0 % to 100.0 % (default 50.0 %)
- LP: 1500 Hz to 21000 Hz (default 21000 Hz)
- HP: 30 Hz to 1500 Hz (default 30 Hz)
- Mono: 0.00 to 10.00 (default 0.00)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −2.7 dB on the quiet noise and −5.1 dB on the loud noise; so it turns loud input down by 2.4 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −3.3 dB above 8 kHz, +2.2 dB 0.8–2.5 kHz; 6.8 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −2.1 dB (peaks reduced or body raised); rings on for about 1020 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Echo Time BPM, 1/64T → 2B: level −2.5 → −6.0 dB; loud-against-quiet gain −2.4 → +0.3 dB; distortion 7.2 → 3.4 %; above 8 kHz −3.5 → 0.0 dB; 0.8–2.5 kHz +2.0 → 0.0 dB; hits' peak-to-average −3.5 → −1.4 dB; tail 0 → over 1900 ms
- Echo Feedback, 0.0 % → 200.0 %: level −2.8 → +7.8 dB; loud-against-quiet gain −2.3 → −6.3 dB; distortion 6.6 → 15 %; above 8 kHz −3.2 → −13.8 dB; below 80 Hz −0.7 → −3.0 dB; hits' peak-to-average −2.0 → −5.5 dB; tail 160 → over 1900 ms
- Echo Level, -48.0 dB → 10.0 dB: level −6.0 → +5.0 dB; loud-against-quiet gain 0.0 → −5.5 dB; distortion 0.000 → 11 %; above 8 kHz 0.0 → −11.1 dB; 0.8–2.5 kHz 0.0 → +3.2 dB; hits' peak-to-average 0.0 → −4.1 dB; tail 0 → 1060 ms
- Reverb Type, Plate → Spring: level −2.7 → +1.4 dB; loud-against-quiet gain −2.4 → −4.1 dB; above 8 kHz −3.3 → −7.4 dB; 80–250 Hz +0.8 → −3.3 dB; tail 1020 → 1540 ms; stereo side +0.2 → +4.0 dB
- Reverb Level, -48.0 dB → 10.0 dB: level −2.7 → +9.8 dB; loud-against-quiet gain −2.4 → −6.1 dB; below 80 Hz −0.6 → −13.3 dB; above 8 kHz −3.3 → −12.6 dB; tail 1020 → 1830 ms; stereo side +0.2 → +5.2 dB
- Space Mix, 0.0 % → 100.0 %: level 0.0 → +0.8 dB; loud-against-quiet gain 0.0 → −6.5 dB; distortion 0.000 → 15 %; above 8 kHz 0.0 → −50.0 dB; 0.8–2.5 kHz 0.0 → +3.4 dB; hits' peak-to-average 0.0 → −3.9 dB; tail 0 → 1080 ms
- BPM, 30 → 300: level −3.8 → −2.3 dB; above 8 kHz −2.2 → −3.7 dB; tail over 1900 → 300 ms
- Ping Pong, Off → On: level −2.7 → −1.9 dB; 0.8–2.5 kHz +2.2 → +0.7 dB; 80–250 Hz +0.8 → −0.7 dB; tail 1020 → 1260 ms; stereo side +0.2 → +5.5 dB
- LP, 1500 Hz → 21000 Hz: level −3.5 → −2.7 dB; distortion 0.58 → 6.8 %; 2.5–8 kHz −2.5 → +0.5 dB
- HP, 30 Hz → 1500 Hz: level −2.7 → −4.5 dB; loud-against-quiet gain −2.4 → −1.1 dB; 80–250 Hz +0.8 → −1.5 dB; 250–800 Hz +0.3 → −1.5 dB; hits' peak-to-average −2.1 → +0.7 dB; tail 1020 → 710 ms
- Mono, 0.00 → 10.00: stereo side +0.2 → −3.3 dB
- No measurable change on this signal: Echo Time MS, Sync Type

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Lofi Space Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/m360-manager
tags: ["plugin-knowledge","plugin::waves/m360-manager","category::surround","vendor::Waves","fx::VST3: M360 Manager 5.0 (Waves) (5ch)","fx::M360 Manager 5.0","fx::M360 Manager","fx::VST3: M360 Manager 5.1 (Waves) (6ch)","fx::M360 Manager 5.1","fx::VST3: M360 Manager 5.0/5.1 (Waves) (5->6ch)","fx::M360 Manager 5.0/5.1"]
-->
# M360 Manager

**Category:** surround · **Vendor:** Waves

## What it does

Surround monitor calibration and bass management with individual speaker gain and delay adjustments. Installed 5.0 channel configuration; confirm REAPER channel mapping. Surround monitor calibration and bass management with individual speaker gain and delay adjustments. Installed 5.1 channel configuration; confirm REAPER channel mapping. Surround monitor calibration and bass management with individual speaker gain and delay adjustments. Installed 5.0/5.1 channel configuration; confirm REAPER channel mapping.

## Usage

- Use on the monitoring output and bypass when printing the mix; confirm REAPER channel order against the manual.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Channel gain, Channel delay, Subwoofer feed

## Controls read in REAPER

168 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Rotation OnOff: Off to On (default On)
- Width OnOff: Off to On (default On)
- L Solo: Off to On (default Off)
- C Solo: Off to On (default Off)
- R Solo: Off to On (default Off)
- Ls Solo: Off to On (default Off)
- Rs Solo: Off to On (default Off)
- L Mute: Off to On (default Off)
- C Mute: Off to On (default Off)
- R Mute: Off to On (default Off)
- Ls Mute: Off to On (default Off)
- Rs Mute: Off to On (default Off)
- L Phase: + to - (default +)
- C Phase: + to - (default +)
- R Phase: + to - (default +)
- Ls Phase: + to - (default +)
- Rs Phase: + to - (default +)
- Delay-L: 0.0 ms to 15.0 ms (default 0.0 ms)
- Delay-C: 0.0 ms to 15.0 ms (default 0.0 ms)
- Delay-R: 0.0 ms to 15.0 ms (default 0.0 ms)
- Delay-SL: 0.0 ms to 15.0 ms (default 0.0 ms)
- Delay-SR: 0.0 ms to 15.0 ms (default 0.0 ms)
- Gain-L: -24.0 dB to 0.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Delay-L, 0.0 ms → 15.0 ms: below 80 Hz 0.0 → −3.2 dB; 80–250 Hz 0.0 → −2.7 dB; stereo side 0.0 → +8.1 dB
- Delay-R, 0.0 ms → 15.0 ms: below 80 Hz 0.0 → −3.3 dB; 2.5–8 kHz 0.0 → −2.7 dB; stereo side 0.0 → +8.1 dB; delay 0 → 661 samples
- Gain-L, -24.0 dB → 0.0 dB: level −3.0 → 0.0 dB; 80–250 Hz −2.2 → 0.0 dB; 250–800 Hz −2.1 → 0.0 dB; hits' peak-to-average +3.0 → 0.0 dB; stereo side +7.1 → 0.0 dB; left/right balance −24.1 → −0.1 dB
- Gain-R, -24.0 dB → 0.0 dB: level −3.0 → 0.0 dB; below 80 Hz −2.4 → 0.0 dB; 2.5–8 kHz −2.0 → 0.0 dB; hits' peak-to-average +3.0 → 0.0 dB; stereo side +7.1 → 0.0 dB; left/right balance +23.9 → −0.1 dB
- Input Volume, -24.0 dB → 0.0 dB: level −24.0 → 0.0 dB
- Width, 0.00 → 4.00: silent at its lowest setting
- L Mute, Off → On: level 0.0 → −3.0 dB; 80–250 Hz 0.0 → −2.5 dB; 250–800 Hz 0.0 → −2.5 dB; hits' peak-to-average 0.0 → +3.0 dB; highest setting leaves one side silent
- No measurable change on this signal: Width OnOff, Delay-C, Delay-SL, Delay-SR, Gain-C, Gain-SL, Gain-SR, Width Method, Rotation OnOff, C Mute

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: M360 Manager 5.0 (Waves) (5ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/m360-mixdown
tags: ["plugin-knowledge","plugin::waves/m360-mixdown","category::surround","vendor::Waves","fx::VST3: M360 Mixdown 5.0 (Waves) (5ch)","fx::M360 Mixdown 5.0","fx::M360 Mixdown","fx::VST3: M360 Mixdown 5.1 (Waves) (6ch)","fx::M360 Mixdown 5.1"]
-->
# M360 Mixdown

**Category:** surround · **Vendor:** Waves

## What it does

Companion to M360 Manager for previewing or applying surround mixdown options. Installed 5.0 channel configuration; confirm REAPER channel mapping. Companion to M360 Manager for previewing or applying surround mixdown options. Installed 5.1 channel configuration; confirm REAPER channel mapping.

## Usage

- Check the downmix on the intended playback format and keep monitor calibration out of the rendered file.

## Controls read in REAPER

136 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Mixdown: No mixdown to 5.0 (default No mixdown)
- InputGain: -24.0 dB to 0.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- InputGain, -24.0 dB → 0.0 dB: level −24.0 → 0.0 dB
- No measurable change on this signal: Mixdown

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: M360 Mixdown 5.0 (Waves) (5ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/magma-bb-tubes
tags: ["plugin-knowledge","plugin::waves/magma-bb-tubes","category::saturator","vendor::Waves","fx::VST3: Magma BB Tubes Mono (Waves)","fx::Magma BB Tubes Mono","fx::Magma BB Tubes","fx::VST3: Magma BB Tubes Stereo (Waves)","fx::Magma BB Tubes Stereo"]
-->
# Magma BB Tubes

**Category:** saturator · **Vendor:** Waves

## What it does

Dual-stage modeled tube saturation: Beauty adds gentler coloration and Beast provides more aggressive distortion.

## Usage

- Set Sensitivity with the loudest passage, then compare at matched output level before adding more Beast.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Beauty, Beast, Sensitivity, Bass Relief, Transformer, Tube Type, Mix, Out

## Controls read in REAPER

144 automatable parameters; 11 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Out: -18.0 dB to 18.0 dB (default 0.0 dB)
- Beast: 0 to 100 (default 0)
- Beauty: 0 to 100 (default 0)
- TonePre: -9.0 dB to 9.0 dB (default 0.0 dB)
- TonePost: -9.0 dB to 9.0 dB (default 0.0 dB)
- BassRelief: 0 to 100 (default 0)
- Sensitivity: -12.0 dB to 12.0 dB (default 0.0 dB)
- Transformer On/Off: Off to On (default On)
- Mix: 0% to 100% (default 100%)
- BeastType: Type A to Type B (default Type A)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.4 dB on the quiet noise and +0.5 dB on the loud noise; tone, relative to its overall level: +1.0 dB 80–250 Hz; 0.45 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- TonePre, -9.0 dB → 9.0 dB: level −1.2 → +4.5 dB; above 8 kHz −7.2 → +4.6 dB; 2.5–8 kHz −4.7 → +2.3 dB; hits' peak-to-average −3.0 → +6.2 dB
- TonePost, -9.0 dB → 9.0 dB: level −1.2 → +4.5 dB; above 8 kHz −7.2 → +4.6 dB; 2.5–8 kHz −4.7 → +2.3 dB; hits' peak-to-average −3.0 → +7.0 dB
- BassRelief, 0 → 100: level +0.4 → −1.1 dB; below 80 Hz −0.7 → −3.1 dB; 80–250 Hz +1.0 → −1.3 dB; hits' peak-to-average +0.3 → +3.5 dB
- Sensitivity, -12.0 dB → 12.0 dB: distortion 0.11 → 2.0 %; hits' peak-to-average +0.5 → −2.8 dB; tail 0 → 330 ms
- Mix, 0% → 100%: distortion 0.000 → 0.45 %
- Out, -18.0 dB → 18.0 dB: level −17.6 → +18.4 dB
- Beast, 0 → 100: level +0.4 → +11.0 dB; loud-against-quiet gain +0.0 → −8.5 dB; distortion 0.45 → 33 %; hits' peak-to-average +0.3 → −7.6 dB; tail 0 → 450 ms
- Beauty, 0 → 100: level +0.4 → +7.2 dB; loud-against-quiet gain +0.0 → −5.6 dB; distortion 0.45 → 25 %; hits' peak-to-average +0.3 → −6.4 dB; tail 0 → 760 ms
- No measurable change on this signal: BeastType, Transformer On/Off

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Magma BB Tubes Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/magma-channel-strip
tags: ["plugin-knowledge","plugin::waves/magma-channel-strip","category::channel-strip","vendor::Waves","fx::VST3: Magma Channel Strip Mono (Waves)","fx::Magma Channel Strip Mono","fx::Magma Channel Strip","fx::VST3: Magma Channel Strip Stereo (Waves)","fx::Magma Channel Strip Stereo"]
-->
# Magma Channel Strip

**Category:** channel-strip · **Vendor:** Waves

## What it does

Tube-colored channel processing combining EQ, an expander/gate, and a compressor with a

## Usage

- Set input drive first, then use the EQ and dynamics gently; compare with bypass at matched loudness.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Drive, Sensitivity, High-pass filter, Mid frequency, Expand, Gate/Expand, Compressor, Smash, Output

## Controls read in REAPER

147 automatable parameters; 14 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Sensitivity: -12.0 to 12.0 (default 0.0)
- Drive: 0.0 % to 100.0 % (default 0.0 %)
- Smash: Off to On (default Off)
- Bass: -14.0 dB to 14.0 dB (default 0.0 dB)
- Mid: -14.0 dB to 14.0 dB (default 0.0 dB)
- High: -14.0 dB to 14.0 dB (default 0.0 dB)
- Mid freq: 100.0 Hz to 5000.0 Hz (default 1600.0 Hz)
- Comp: 0.0 % to 100.0 % (default 0.0 %)
- Expander: 0.0 % to 100.0 % (default 0.0 %)
- Output: -48.0 dB to 12.0 dB (default 0.0 dB)
- HPF: Off to 110Hz (default Off)
- Expand/Gate: Exp to Gate (default Exp)
- Phase Invert: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.2 dB on the quiet noise and +0.2 dB on the loud noise; tone, relative to its overall level: +1.0 dB 80–250 Hz; 0.29 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −1.6 dB (peaks reduced or body raised).

**One control at a time, lowest → highest, the rest at their defaults:**

- Sensitivity, -12.0 → 12.0: distortion 0.073 → 1.2 %
- Drive, 0.0 % → 100.0 %: level +0.2 → +7.1 dB; loud-against-quiet gain +0.0 → −7.4 dB; distortion 0.29 → 29 %; hits' peak-to-average −1.6 → −6.5 dB; tail 0 → 410 ms
- Bass, -14.0 dB → 14.0 dB: level −2.5 → +9.9 dB; below 80 Hz −11.7 → +3.9 dB; 80–250 Hz −8.8 → +4.2 dB; hits' peak-to-average +9.7 → −2.4 dB
- Mid, -14.0 dB → 14.0 dB: level −1.4 → +9.4 dB; distortion 0.12 → 1.4 %; 0.8–2.5 kHz −8.4 → +4.1 dB; below 80 Hz +1.1 → −9.0 dB; hits' peak-to-average −2.4 → +5.8 dB
- High, -14.0 dB → 14.0 dB: level −1.5 → +8.4 dB; above 8 kHz −12.6 → +5.4 dB; 2.5–8 kHz −9.8 → +3.6 dB; hits' peak-to-average −2.8 → +8.7 dB
- Output, -48.0 dB → 12.0 dB: silent at its lowest setting
- Comp, 0.0 % → 100.0 %: level +0.2 → +3.4 dB; loud-against-quiet gain +0.0 → −9.3 dB; hits' peak-to-average −1.6 → +8.0 dB
- Expander, 0.0 % → 100.0 %: level +0.2 → −19.6 dB; loud-against-quiet gain +0.0 → +10.2 dB
- HPF, Off → 110Hz: level +0.2 → −1.0 dB; below 80 Hz −0.4 → −12.4 dB; hits' peak-to-average −1.6 → +8.8 dB
- No measurable change on this signal: Mid freq, Smash, Expand/Gate, Phase Invert

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

## Earlier measurements

From offline renders in REAPER 7.83 on Windows (Waves 17.1 where it is a Waves plugin), mostly at 48 kHz, with synthetic tones, steps and bursts. Each figure is for the settings and signal named, not a general law.

- Drive on a 1 kHz sine at 0.03 peak: 0% -> fundamental -0.033 dB, THD 0.046%; 50% -> +2.967 dB, 0.331%; 100% -> +8.286 dB, 3.084% (H2 -30.49 dBc). At 0.3 peak: 0% THD 0.349%; 50% +2.869 dB, 3.251%; 100% -2.287 dB, 31.238%.
- With four tones at Drive 100% and 0.15 per-tone level, intermodulation products reached -12.10 / -12.25 dBc (700 Hz / 1.3 kHz components).
- HPF Off already differs from host bypass at low frequencies (-6.196 dB at 20 Hz, -0.660 dB at 30 Hz); the 60 Hz and 110 Hz HPF positions gave a further -15.265 dB and -23.817 dB at 20 Hz relative to Off.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Magma Channel Strip Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/magma-lil-tube
tags: ["plugin-knowledge","plugin::waves/magma-lil-tube","category::saturator","vendor::Waves","fx::VST3: Magma Lil Tube Mono (Waves)","fx::Magma Lil Tube Mono","fx::Magma Lil Tube","fx::VST3: Magma Lil Tube Stereo (Waves)","fx::Magma Lil Tube Stereo"]
-->
# Magma Lil Tube

**Category:** saturator · **Vendor:** Waves

## What it does

Simple modeled tube saturator with input sensitivity, drive, and output adjustment.

## Usage

- Choose sensitivity for the incoming level and increase Drive gradually while matching output loudness.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Sensitivity, Drive, Out

## Controls read in REAPER

137 automatable parameters; 4 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Out: -18.0 dB to 18.0 dB (default 0.0 dB)
- Drive: 0 to 100 (default 0)
- Sensitivity: Soft to High (default Normal)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.2 dB on the quiet noise and +0.2 dB on the loud noise; tone, relative to its overall level: +1.0 dB 80–250 Hz; 0.74 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −1.3 dB (peaks reduced or body raised).

**One control at a time, lowest → highest, the rest at their defaults:**

- Drive, 0 → 100: level +0.2 → +7.0 dB; loud-against-quiet gain +0.0 → −6.7 dB; distortion 0.74 → 31 %; hits' peak-to-average −1.3 → −6.3 dB; tail 0 → 990 ms
- Sensitivity, Soft → High: distortion 0.19 → 3.0 %
- Out, -18.0 dB → 18.0 dB: level −17.8 → +18.2 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual (https://assets.wavescdn.com/pdf/plugins/lil-tube.pdf) for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Magma Lil Tube Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/magma-springs
tags: ["plugin-knowledge","plugin::waves/magma-springs","category::reverb","vendor::Waves","fx::VST3: Magma Springs Mono (Waves)","fx::Magma Springs Mono","fx::Magma Springs","fx::VST3: Magma Springs Stereo (Waves)","fx::Magma Springs Stereo","fx::VST3: Magma Springs Mono/Stereo (Waves)","fx::Magma Springs Mono/Stereo"]
-->
# Magma Springs

**Category:** reverb · **Vendor:** Waves

## What it does

Spring reverb with seven tank settings, selectable tail length, drive, predelay, and output tone shaping.

## Usage

- Choose a tank before adjusting the tail; reduce the wet mix if guitar articulation becomes blurred.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Drive, Pre Delay, Feedback, Reverb Tank, Reverb Tail Length, Bass, Treble, Mix, Output

## Controls read in REAPER

144 automatable parameters; 11 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Short/Medium/Long: Short to Long (default Medium)
- Drive: 0.0 to 100.0 (default 0.0)
- Out: -18.0 dB to 18.0 dB (default 0.0 dB)
- Pre Delay: 0.0 ms to 600.0 ms (default 0.0 ms)
- Fdbk: 0.0 to 100.0 (default 0.0)
- Tank Selector: 50s to DARK SPACE (default CLASSIC)
- Treble: -18.0 dB to 18.0 dB (default 0.0 dB)
- Bass: -18.0 dB to 18.0 dB (default 0.0 dB)
- Mix: 0.0 % to 100.0 % (default 100.0 %)
- St/Mono: St to Mono (default St)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +1.8 dB on the quiet noise and −0.1 dB on the loud noise; so it turns loud input down by 1.9 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −24.9 dB above 8 kHz, −21.9 dB below 80 Hz, −5.4 dB 80–250 Hz, −2.8 dB 2.5–8 kHz; 2.3 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −1.9 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); still sounding 1.9 s after the input stops (reverb, delay or sustain); stereo side level +8.5 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Drive, 0.0 → 100.0: level +1.8 → +8.2 dB; loud-against-quiet gain −1.9 → −7.3 dB; distortion 2.3 → 46 %
- Pre Delay, 0.0 ms → 600.0 ms: level +1.8 → −0.1 dB; loud-against-quiet gain −1.9 → −4.5 dB; distortion 2.3 → 20 %
- Treble, -18.0 dB → 18.0 dB: level +0.6 → +7.4 dB; distortion 1.5 → 4.1 %; above 8 kHz −41.4 → −12.8 dB; 2.5–8 kHz −12.0 → +4.0 dB; hits' peak-to-average −2.2 → +2.0 dB
- Bass, -18.0 dB → 18.0 dB: level −0.4 → +10.9 dB; below 80 Hz −37.7 → −13.0 dB; 80–250 Hz −19.6 → +2.1 dB; hits' peak-to-average +0.8 → −3.6 dB
- Mix, 0.0 % → 100.0 %: level 0.0 → +1.8 dB; loud-against-quiet gain 0.0 → −1.9 dB; distortion 0.000 → 2.3 %; above 8 kHz 0.0 → −24.9 dB; below 80 Hz 0.0 → −21.9 dB; hits' peak-to-average 0.0 → −1.9 dB; tail 0 → over 1900 ms; stereo side 0.0 → +8.5 dB
- Short/Medium/Long, Short → Long: level +0.1 → +2.5 dB; 80–250 Hz −6.6 → −4.6 dB; above 8 kHz −23.8 → −25.5 dB; hits' peak-to-average −0.2 → −2.0 dB; tail 1380 → over 1900 ms
- Out, -18.0 dB → 18.0 dB: level −16.2 → +19.8 dB
- Fdbk, 0.0 → 100.0: level +1.8 → +6.6 dB; loud-against-quiet gain −1.9 → −5.1 dB; 250–800 Hz +0.7 → −8.4 dB; 80–250 Hz −5.4 → −10.1 dB
- Tank Selector, 50s → DARK SPACE: level +2.8 → +3.4 dB; 80–250 Hz −30.6 → −19.5 dB; 2.5–8 kHz −5.5 → −16.2 dB; hits' peak-to-average −3.7 → −1.8 dB
- St/Mono, St → Mono: level +1.8 → +1.0 dB; 80–250 Hz −5.4 → −0.5 dB; above 8 kHz −24.9 → −20.4 dB; stereo side +8.5 → −52.1 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Magma Springs Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/magma-stressbox
tags: ["plugin-knowledge","plugin::waves/magma-stressbox","category::compressor","vendor::Waves","fx::VST3: Magma StressBox Mono (Waves)","fx::Magma StressBox Mono","fx::Magma StressBox","fx::VST3: Magma StressBox Stereo (Waves)","fx::Magma StressBox Stereo"]
-->
# Magma StressBox

**Category:** compressor · **Vendor:** Waves

## What it does

Single-knob dynamics that moves from expansion through a transparent center to compression.

## Usage

- Explore either side of the center while listening in the mix; use Mix to retain transients and adjust Output for comparison.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Main Knob, Input Gain, Output Gain, Mix, On/Off

## Controls read in REAPER

139 automatable parameters; 6 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Ratio: 0.20 to 20.00 (default 1.00)
- Output Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Input Gain: -18.0 db to 18.0 db (default 0.0 db)
- Mix: 0 to 100 (default 100)
- OnOff: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Ratio, 0.20 → 20.00: level −15.4 → +18.6 dB; loud-against-quiet gain +12.8 → −11.7 dB; hits' peak-to-average +1.5 → −4.0 dB
- Output Gain, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB
- Input Gain, -18.0 db → 18.0 db: level −18.0 → +18.0 dB
- No measurable change on this signal: Mix, OnOff

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Magma StressBox Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/mannym-delay
tags: ["plugin-knowledge","plugin::waves/mannym-delay","category::delay","vendor::Waves","fx::VST3: MannyM Delay Stereo (Waves)","fx::MannyM Delay Stereo","fx::MannyM Delay","fx::VST3: MannyM Delay Mono/Stereo (Waves)","fx::MannyM Delay Mono/Stereo"]
-->
# MannyM Delay

**Category:** delay · **Vendor:** Waves

## What it does

Manny Marroquin delay with added reverb, distortion, phaser, and harmonizer for textured repeats.

## Usage

- Establish delay timing and restrained feedback first, then add the extra effects one at a time.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Mode, Delay L, Delay R, Feedback L, Feedback R

## Controls read in REAPER

162 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -18.0 dB to 18.0 dB (default 0.0 dB)
- Delay Left ms: 0 ms to 2000 ms (default 500 ms)
- Delay Left Tempo: 1/64T to Whole (default 1/4)
- Delay Right ms: 0 ms to 2000 ms (default 500 ms)
- Delay Right Tempo: 1/64T to Whole (default 1/4)
- Fdbk Left: 0.0 to 100.0 (default 29.9)
- Fdbk Right: 0.0 to 100.0 (default 29.9)
- Dry/Wet: 0.0 % to 100.0 % (default 100.0 %)
- Delay Link: Off to On (default On)
- Mode: ms to Host (default Host)
- HP: 16 Hz to 21357 Hz (default 16 Hz)
- LP: 16 Hz to 21357 Hz (default 21357 Hz)
- HP/LP Link: Off to On (default Off)
- Verb Size: 1.0 % to 100.0 % (default 54.9 %)
- Verb Level: 0.0 % to 100.0 % (default 50.0 %)
- Verb On/Off: Off to On (default Off)
- Distortion Send: 0.0 % to 100.0 % (default 82.2 %)
- Distortion Width: 0.0 % to 100.0 % (default 0.0 %)
- Distortion Level: 0.0 % to 100.0 % (default 50.0 %)
- Distortion On/Off: Off to On (default Off)
- Doubler Detune: -100 Cents to 100 Cents (default 8 Cents)
- Doubler Level: 0.0 % to 100.0 % (default 50.0 %)
- Doubler On/Off: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −5.7 dB on the quiet noise and −13.7 dB on the loud noise; so it turns loud input down by 7.9 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: +1.2 dB 0.8–2.5 kHz, +1.1 dB 2.5–8 kHz, +1.1 dB above 8 kHz, +1.0 dB 250–800 Hz; 8.6 % harmonic distortion on the 1 kHz sine; output no longer lines up with the input (pitch, time or heavy processing); still sounding 1.9 s after the input stops (reverb, delay or sustain).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -18.0 dB → 18.0 dB: level −18.9 → +0.8 dB; loud-against-quiet gain −3.2 → −7.1 dB
- Delay Left Tempo, 1/64T → Whole: level −4.7 → −188.0 dB; loud-against-quiet gain −7.4 → +171.6 dB; distortion 0.000 → 149 %; 250–800 Hz 0.0 → −43.4 dB; 80–250 Hz 0.0 → −43.3 dB; hits' peak-to-average +1.3 → −2.9 dB; tail 0 → over 1900 ms; highest setting leaves one side silent
- Delay Right Tempo, 1/64T → Whole: level −4.7 → −188.0 dB; loud-against-quiet gain −7.4 → +171.6 dB; distortion 0.000 → 149 %; 250–800 Hz 0.0 → −43.4 dB; 80–250 Hz 0.0 → −43.3 dB; hits' peak-to-average +1.3 → −2.9 dB; tail 0 → over 1900 ms; highest setting leaves one side silent
- Dry/Wet, 0.0 % → 100.0 %: level 0.0 → −5.7 dB; loud-against-quiet gain 0.0 → −7.9 dB; distortion 0.000 → 8.6 %; tail 0 → over 1900 ms
- Output, -18.0 dB → 18.0 dB: level −23.7 → +12.3 dB
- Fdbk Left, 0.0 → 100.0: level −5.9 → −4.5 dB; distortion 5.9 → 27 %; hits' peak-to-average +2.1 → −4.9 dB; tail 400 → over 1900 ms
- No measurable change on this signal: Delay Left ms, Delay Right ms, Mode, Verb Size, Verb Level, Distortion Width, Distortion Level, Doubler Detune, Doubler Level, Phaser Rate, Phaser Level

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MannyM Delay Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/mannym-distortion
tags: ["plugin-knowledge","plugin::waves/mannym-distortion","category::saturator","vendor::Waves","fx::VST3: MannyM Distortion Mono (Waves)","fx::MannyM Distortion Mono","fx::MannyM Distortion","fx::VST3: MannyM Distortion Stereo (Waves)","fx::MannyM Distortion Stereo"]
-->
# MannyM Distortion

**Category:** saturator · **Vendor:** Waves

## What it does

Manny Marroquin distortion with pre-distortion EQ, envelope shaping, and separate direct and distorted levels.

## Usage

- Keep the direct signal audible while adding distortion, then match output level to judge the extra edge.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Input, Direct Level, Drive, Distortion Level

## Controls read in REAPER

146 automatable parameters; 13 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -18.0 dB to 18.0 dB (default 0.0 dB)
- Direct LVL: 0.0 % to 100.0 % (default 100.0 %)
- Drive: 0.0 % to 100.0 % (default 50.0 %)
- Attack: 0.1 ms to 500.0 ms (default 1.0 ms)
- Dist LVL: 0.0 % to 100.0 % (default 62.0 %)
- Release: 5.00 ms to 5000.00 ms (default 31.80 ms)
- Bass: -50.0 to 50.0 (default -50.0)
- Mid: -50.0 to 50.0 (default 0.0)
- Mid Freq: 150 Hz to 5000 Hz (default 1252 Hz)
- Treble: -50.0 to 50.0 (default -15.0)
- LP: 500 Hz to 21000 Hz (default 13015 Hz)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +6.2 dB on the quiet noise and +1.6 dB on the loud noise; so it turns loud input down by 4.6 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −6.3 dB below 80 Hz, −5.3 dB 80–250 Hz, +2.7 dB 0.8–2.5 kHz, +1.9 dB 250–800 Hz; 9.8 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +2.8 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -18.0 dB → 18.0 dB: level −7.2 → +18.8 dB; distortion 17 → 1.6 %; below 80 Hz −9.7 → −0.9 dB; above 8 kHz −3.2 → −0.1 dB; hits' peak-to-average +9.7 → +0.4 dB
- Drive, 0.0 % → 100.0 %: level +0.7 → +6.1 dB; loud-against-quiet gain +0.1 → −4.5 dB; distortion 0.089 → 9.8 %; below 80 Hz −0.8 → −6.4 dB; 80–250 Hz −0.7 → −5.5 dB; hits' peak-to-average +1.1 → +2.6 dB
- Attack, 0.1 ms → 500.0 ms: level +5.4 → +7.9 dB; loud-against-quiet gain −4.0 → −6.0 dB; above 8 kHz −0.5 → −2.2 dB; below 80 Hz −5.6 → −7.2 dB
- Bass, -50.0 → 50.0: level +6.2 → +5.4 dB; below 80 Hz −6.3 → +0.5 dB; 80–250 Hz −5.3 → +1.5 dB; hits' peak-to-average +2.8 → +0.1 dB
- Mid, -50.0 → 50.0: level +5.3 → +6.0 dB; 80–250 Hz 0.0 → −7.6 dB; 0.8–2.5 kHz −1.5 → +5.4 dB
- Treble, -50.0 → 50.0: level +5.9 → +5.3 dB; 250–800 Hz +3.7 → −4.7 dB; 2.5–8 kHz −2.2 → +4.0 dB
- Output, -18.0 dB → 18.0 dB: level −11.8 → +24.1 dB
- Direct LVL, 0.0 % → 100.0 %: level +2.6 → +6.2 dB; loud-against-quiet gain −11.9 → −4.6 dB; distortion 40 → 9.8 %; below 80 Hz −10.4 → −6.3 dB; 80–250 Hz −3.0 → −5.3 dB; hits' peak-to-average −2.0 → +2.8 dB
- Dist LVL, 0.0 % → 100.0 %: level 0.0 → +17.0 dB; loud-against-quiet gain 0.0 → −9.7 dB; distortion 0.000 → 24 %; below 80 Hz 0.0 → −11.1 dB; 80–250 Hz 0.0 → −4.2 dB
- LP, 500 Hz → 21000 Hz: level +1.8 → +7.0 dB; loud-against-quiet gain −1.6 → −5.0 dB; distortion 0.31 → 11 %; 80–250 Hz +0.9 → −6.2 dB; below 80 Hz −2.1 → −7.1 dB
- No measurable change on this signal: Release, Mid Freq

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MannyM Distortion Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/mannym-eq
tags: ["plugin-knowledge","plugin::waves/mannym-eq","category::eq","vendor::Waves","fx::VST3: MannyM EQ Mono (Waves)","fx::MannyM EQ Mono","fx::MannyM EQ","fx::VST3: MannyM EQ Stereo (Waves)","fx::MannyM EQ Stereo"]
-->
# MannyM EQ

**Category:** eq · **Vendor:** Waves

## What it does

Four-band EQ whose frequency choices use curves inspired by different hardware equalizers in Manny Marroquin's collection.

## Usage

- Audition frequency choices individually; curve and gain character can change when switching frequency selections.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** High-pass filter, Band frequency, Band gain

## Controls read in REAPER

152 automatable parameters; 19 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Gain: -10.0 dB to 10.0 dB (default 0.0 dB)
- Band 1 Freq: 50 Hz to 250 Hz (default 140 Hz)
- Band 1 In/Out: Out to In (default In)
- Band 2 Gain: -10.0 dB to 10.0 dB (default 0.0 dB)
- Band 2 Freq: 250 Hz to 1.5k Hz (default 400 Hz)
- Band 2 In/Out: Out to In (default In)
- Band 3 Gain: -10.0 dB to 10.0 dB (default 0.0 dB)
- Band 3 Freq: 800 Hz to 8k Hz (default 3.2k Hz)
- Band 3 In/Out: Out to In (default In)
- Band 4 Gain: -10.0 dB to 10.0 dB (default 0.0 dB)
- Band 4 Freq: 10k Hz to 25k Hz (default 15k Hz)
- Band 4 In/Out: Out to In (default In)
- Band 4 Type: Bell to Shelf (default Bell)
- High Pass: Off Hz to 750 Hz (default Off Hz)
- Low Pass: 1.80k Hz to Off Hz (default Off Hz)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)
- Phase: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB
- Band 1 Gain, -10.0 dB → 10.0 dB: level −2.8 → +6.6 dB; 80–250 Hz −6.9 → +3.2 dB; above 8 kHz +2.7 → −6.7 dB; hits' peak-to-average +7.8 → −2.8 dB
- Band 2 Gain, -10.0 dB → 10.0 dB: level −1.0 → +2.9 dB; 250–800 Hz −4.8 → +4.6 dB; below 80 Hz +1.1 → −3.1 dB
- Band 3 Gain, -10.0 dB → 10.0 dB: level −2.5 → +5.8 dB; 2.5–8 kHz −6.7 → +4.2 dB; below 80 Hz +2.4 → −5.8 dB; hits' peak-to-average −0.4 → +6.1 dB
- Band 4 Gain, -10.0 dB → 10.0 dB: level −1.3 → +4.2 dB; above 8 kHz −7.6 → +5.2 dB; below 80 Hz +1.2 → −4.1 dB; hits' peak-to-average −1.1 → +6.5 dB
- High Pass, Off Hz → 750 Hz: level 0.0 → −3.1 dB; below 80 Hz 0.0 → −42.8 dB; 80–250 Hz 0.0 → −23.0 dB; hits' peak-to-average 0.0 → +14.6 dB
- Low Pass, 1.80k Hz → Off Hz: level −1.9 → 0.0 dB; above 8 kHz −33.1 → 0.0 dB; 2.5–8 kHz −11.3 → 0.0 dB; hits' peak-to-average −1.6 → 0.0 dB
- Output, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB
- No measurable change on this signal: Band 1 Freq, Band 2 Freq, Band 3 Freq, Band 4 Freq, Band 4 Type, Band 1 In/Out, Band 2 In/Out, Band 3 In/Out, Band 4 In/Out

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MannyM EQ Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/mannym-reverb
tags: ["plugin-knowledge","plugin::waves/mannym-reverb","category::reverb","vendor::Waves","fx::VST3: MannyM Reverb Mono (Waves)","fx::MannyM Reverb Mono","fx::MannyM Reverb","fx::VST3: MannyM Reverb Stereo (Waves)","fx::MannyM Reverb Stereo","fx::VST3: MannyM Reverb Mono/Stereo (Waves)","fx::MannyM Reverb Mono/Stereo"]
-->
# MannyM Reverb

**Category:** reverb · **Vendor:** Waves

## What it does

Manny Marroquin reverb palette with six types and three sizes, plus EQ, compression, phaser, and distortion shaping.

## Usage

- Choose type and size first, then adjust time; use the additional effects sparingly for clear vocal tails.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Type, Size, Time, Input

## Controls read in REAPER

145 automatable parameters; 12 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -18.0 dB to 18.0 dB (default 0.0 dB)
- Reverb Amount: Off to 100 (default 100)
- Lows: -50.0 to 50.0 (default 0.0)
- Mids: -50.0 to 50.0 (default 0.0)
- Highs: -50.0 to 50.0 (default 0.0)
- Comp: 0.0 % to 100.0 % (default 0.0 %)
- Phaser: 0.0 % to 100.0 % (default 0.0 %)
- Phaser Rate: 0.00 Hz to 20.0 Hz (default 0.34 Hz)
- Distortion: 0.0 % to 100.0 % (default 0.0 %)
- Dry/Wet: 0.0 % to 100.0 % (default 100.0 %)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −3.5 dB on the quiet noise and −4.0 dB on the loud noise; tone, relative to its overall level: −10.9 dB above 8 kHz, −5.2 dB 2.5–8 kHz, −2.2 dB below 80 Hz, −1.6 dB 250–800 Hz; 6.5 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −4.6 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); still sounding 1.9 s after the input stops (reverb, delay or sustain); stereo side level +8.3 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -18.0 dB → 18.0 dB: level −21.5 → +14.5 dB
- Reverb Amount, Off → 100: level 0.0 → −3.5 dB; distortion 0.005 → 6.5 %; above 8 kHz 0.0 → −10.9 dB; 2.5–8 kHz 0.0 → −5.2 dB; hits' peak-to-average +0.0 → −4.6 dB; tail 0 → over 1900 ms; stereo side 0.0 → +8.3 dB
- Lows, -50.0 → 50.0: level −7.3 → +6.5 dB; below 80 Hz −12.7 → +2.2 dB; 2.5–8 kHz −1.4 → −15.5 dB; hits' peak-to-average −1.0 → −5.8 dB
- Mids, -50.0 → 50.0: level −6.4 → +5.9 dB; 0.8–2.5 kHz −12.1 → +4.0 dB; below 80 Hz +0.5 → −11.3 dB; hits' peak-to-average −5.3 → −1.6 dB
- Highs, -50.0 → 50.0: level −4.7 → +1.4 dB; distortion 3.9 → 12 %; above 8 kHz −24.8 → −0.6 dB; 2.5–8 kHz −14.4 → +1.2 dB; hits' peak-to-average −5.3 → −2.2 dB
- Dry/Wet, 0.0 % → 100.0 %: level 0.0 → −3.5 dB; distortion 0.000 → 6.5 %; above 8 kHz 0.0 → −10.9 dB; 2.5–8 kHz 0.0 → −5.2 dB; hits' peak-to-average 0.0 → −4.6 dB; tail 0 → over 1900 ms; stereo side 0.0 → +8.3 dB
- Output, -18.0 dB → 18.0 dB: level −21.5 → +14.5 dB
- Comp, 0.0 % → 100.0 %: loud-against-quiet gain −0.6 → −8.8 dB
- Phaser, 0.0 % → 100.0 %: level −3.5 → −0.8 dB; loud-against-quiet gain −0.6 → −2.1 dB; above 8 kHz −10.9 → −14.8 dB; 2.5–8 kHz −5.2 → −7.0 dB
- Distortion, 0.0 % → 100.0 %: level −3.5 → +1.6 dB; loud-against-quiet gain −0.6 → −4.6 dB; distortion 6.5 → 26 %; below 80 Hz −2.2 → −9.2 dB; 2.5–8 kHz −5.2 → −10.2 dB
- No measurable change on this signal: Phaser Rate

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MannyM Reverb Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/mannym-tone-shaper
tags: ["plugin-knowledge","plugin::waves/mannym-tone-shaper","category::multiband","vendor::Waves","fx::VST3: MannyM Tone Shaper Mono (Waves)","fx::MannyM Tone Shaper Mono","fx::MannyM Tone Shaper","fx::VST3: MannyM Tone Shaper Stereo (Waves)","fx::MannyM Tone Shaper Stereo"]
-->
# MannyM Tone Shaper

**Category:** multiband · **Vendor:** Waves

## What it does

Four-band parallel compression and EQ character processing that adds processed bands to a direct signal.

## Usage

- Raise one processed band at a time against the direct signal and check that added body does not mask neighboring instruments.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Direct level, Band level, Band type, Band in/out, Width

## Controls read in REAPER

152 automatable parameters; 19 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -18.0 dB to 18.0 dB (default 0.0 dB)
- Direct: -50.0 to 50.0 (default 0.0)
- Direct In/Out: In to Out (default In)
- Low: 0.0 % to 100.0 % (default 0.0 %)
- Low Type: 1 to 3 (default 1)
- Low In/Out: In to Out (default In)
- Low Mid: 0.0 % to 100.0 % (default 0.0 %)
- Low Mid Type: 1 to 3 (default 1)
- Low Mid In/Out: In to Out (default In)
- High Mid: 0.0 % to 100.0 % (default 0.0 %)
- High Mid Type: 1 to 3 (default 1)
- High Mid In/Out: In to Out (default In)
- High: 0.0 % to 100.0 % (default 0.0 %)
- High Type: 1 to 3 (default 1)
- High In/Out: In to Out (default In)
- Width: 0.0 % to 100.0 % (default 0.0 %)
- Width In/Out: In to Out (default In)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.8 dB on the quiet noise and +0.7 dB on the loud noise; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -18.0 dB → 18.0 dB: level −17.2 → +18.5 dB
- Low, 0.0 % → 100.0 %: level +0.8 → +15.0 dB; loud-against-quiet gain −0.1 → −8.6 dB; 250–800 Hz −0.1 → −14.4 dB; 0.8–2.5 kHz +0.2 → −14.1 dB; hits' peak-to-average +0.1 → −7.1 dB; delay 0 → 459 samples
- Low Mid, 0.0 % → 100.0 %: level +0.8 → +16.0 dB; loud-against-quiet gain −0.1 → −9.4 dB; 0.8–2.5 kHz +0.2 → −15.1 dB; above 8 kHz +0.2 → −15.1 dB; hits' peak-to-average +0.1 → +2.3 dB
- High Mid, 0.0 % → 100.0 %: level +0.8 → +15.2 dB; loud-against-quiet gain −0.1 → −7.5 dB; below 80 Hz −0.6 → −15.0 dB; 80–250 Hz 0.0 → −14.3 dB; hits' peak-to-average +0.1 → +10.4 dB
- High, 0.0 % → 100.0 %: level +0.8 → +13.7 dB; loud-against-quiet gain −0.1 → −8.5 dB; below 80 Hz −0.6 → −13.5 dB; 80–250 Hz 0.0 → −12.9 dB; hits' peak-to-average +0.1 → +5.7 dB
- Output, -18.0 dB → 18.0 dB: level −17.2 → +18.8 dB
- Direct, -50.0 → 50.0: level −14.8 → +15.1 dB; 250–800 Hz −1.6 → 0.0 dB
- No measurable change on this signal: Low Type, Low In/Out, Low Mid Type, Low Mid In/Out, High Mid Type, High Mid In/Out, High Type, High In/Out, Width, Width In/Out

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MannyM Tone Shaper Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/mannym-tripled
tags: ["plugin-knowledge","plugin::waves/mannym-tripled","category::multiband","vendor::Waves","fx::VST3: MannyM TripleD Mono (Waves)","fx::MannyM TripleD Mono","fx::MannyM TripleD","fx::VST3: MannyM TripleD Stereo (Waves)","fx::MannyM TripleD Stereo"]
-->
# MannyM TripleD

**Category:** multiband · **Vendor:** Waves

## What it does

Three vocal cleanup processors targeting sibilance, harshness, and boxy frequencies.

## Usage

- Identify the offending region first and use only the needed sections; avoid removing the singer's natural presence.

## Controls read in REAPER

148 automatable parameters; 15 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- DeBoxy Thresh: 0.0 % to 100.0 % (default 0.0 %)
- DeBoxy Freq: 0.0 % to 100.0 % (default 0.0 %)
- DeBoxy Bypass: Off to On (default Off)
- DeBoxy Listen: Off to On (default Off)
- DeHarsh Thresh: 0.0 % to 100.0 % (default 0.0 %)
- DeHarsh Freq: 0.0 % to 100.0 % (default 0.0 %)
- DeHarsh Bypass: Off to On (default Off)
- DeHarsh Listen: Off to On (default Off)
- DeEss Thresh: 0.0 % to 100.0 % (default 0.0 %)
- DeEss Freq: 0.0 % to 100.0 % (default 0.0 %)
- DeEss Bypass: Off to On (default Off)
- DeEss Listen: Off to On (default Off)
- Output Gain: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); output no longer lines up with the input (pitch, time or heavy processing).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Gain, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB; distortion 0.001 → 0.31 %
- DeBoxy Thresh, 0.0 % → 100.0 %: level −0.0 → −1.4 dB; 80–250 Hz 0.0 → −4.8 dB; 250–800 Hz 0.0 → −2.4 dB
- DeHarsh Thresh, 0.0 % → 100.0 %: level −0.0 → −1.7 dB; 0.8–2.5 kHz 0.0 → −7.3 dB; 250–800 Hz 0.0 → −2.5 dB
- DeEss Thresh, 0.0 % → 100.0 %: loud-against-quiet gain +0.0 → −5.9 dB; distortion 0.005 → 0.070 %; hits' peak-to-average −0.1 → +2.8 dB
- Output Gain, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB
- No measurable change on this signal: DeBoxy Freq, DeHarsh Freq, DeEss Freq

**With DeBoxy Thresh at 0.4 %, DeHarsh Thresh at 0.4 %, DeEss Thresh at 0.4 %** (so it works on this signal): level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); output no longer lines up with the input (pitch, time or heavy processing).

- Input Gain, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB; distortion 0.001 → 0.31 %
- Output Gain, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB
- No measurable change on this signal: DeBoxy Freq, DeHarsh Freq, DeEss Freq

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MannyM TripleD Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/maserati-acg
tags: ["plugin-knowledge","plugin::waves/maserati-acg","category::guitar","vendor::Waves","fx::VST3: Maserati ACG Stereo (Waves)","fx::Maserati ACG Stereo","fx::Maserati ACG","fx::VST3: Maserati ACG Mono/Stereo (Waves)","fx::Maserati ACG Mono/Stereo"]
-->
# Maserati ACG

**Category:** guitar · **Vendor:** Waves

## What it does

Tony Maserati acoustic guitar processor with two processing types, tone shaping, and room effects.

## Usage

- Choose ACG 1 or ACG 2 for the performance, set Sensitivity using its indicator, and add room only as needed.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Type, Sensitivity

## Controls read in REAPER

146 automatable parameters; 13 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Meter Switch: Out to In (default Out)
- Sensitivity: -50.0 to 50.0 (default 0.0)
- Punch: 1 to 5 (default 1)
- ACG Type: ACG 1 to ACG 2 (default ACG 1)
- Hi: 1 to 4 (default 2)
- Mid: 1 to 6 (default 2)
- FX: -Inf to 0.0 (default 0.0)
- Dry/Wet: Min to Max (default 40.1)
- PreDelay: Min to Max (default 20.8)
- Excite: Min to Max (default 53.3)
- Output: -12.0 to 12.0 (default 0.0)
- Insert/Send: Insert to Send (default Insert)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +6.2 dB on the quiet noise and +3.1 dB on the loud noise; so it turns loud input down by 3.1 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −6.1 dB 80–250 Hz, −5.3 dB below 80 Hz, −3.4 dB 250–800 Hz, +3.1 dB 2.5–8 kHz; 0.017 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +11.7 dB (peaks sharper or body reduced); rings on for about 100 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Sensitivity, -50.0 → 50.0: level −11.8 → +18.6 dB; loud-against-quiet gain +0.1 → −5.4 dB; hits' peak-to-average +9.9 → +3.0 dB; noise with no input -105 → -85 dBFS
- ACG Type, ACG 1 → ACG 2: level +6.2 → +2.5 dB; loud-against-quiet gain −3.1 → −6.3 dB; below 80 Hz −5.3 → −2.5 dB; 80–250 Hz −6.1 → −3.3 dB; hits' peak-to-average +11.7 → +4.9 dB
- Mid, 1 → 6: level +4.9 → +10.3 dB; loud-against-quiet gain −2.6 → −4.2 dB; below 80 Hz −4.0 → −10.4 dB; 80–250 Hz −4.9 → −11.2 dB; hits' peak-to-average +10.8 → +12.6 dB
- Dry/Wet, Min → Max: level +6.9 → +2.8 dB; hits' peak-to-average +11.9 → +9.2 dB; tail 0 → 220 ms
- Output, -12.0 → 12.0: level −5.8 → +18.1 dB; noise with no input -113 → -89 dBFS
- Hi, 1 → 4: level +4.9 → +9.5 dB; loud-against-quiet gain −2.6 → −4.0 dB; below 80 Hz −4.0 → −9.3 dB; 80–250 Hz −4.9 → −10.0 dB; hits' peak-to-average +10.3 → +12.4 dB
- FX, -Inf → 0.0: level +2.6 → +6.2 dB; hits' peak-to-average +8.8 → +11.7 dB
- Excite, Min → Max: hits' peak-to-average +8.9 → +14.2 dB
- Insert/Send, Insert → Send: level +6.2 → −1.8 dB; loud-against-quiet gain −3.1 → +0.1 dB; 80–250 Hz −6.1 → −0.3 dB; below 80 Hz −5.3 → −0.5 dB; hits' peak-to-average +11.7 → +6.3 dB
- No measurable change on this signal: Punch, PreDelay

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Maserati ACG Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/maserati-b72
tags: ["plugin-knowledge","plugin::waves/maserati-b72","category::bass","vendor::Waves","fx::VST3: Maserati B72 Mono (Waves)","fx::Maserati B72 Mono","fx::Maserati B72","fx::VST3: Maserati B72 Stereo (Waves)","fx::Maserati B72 Stereo","fx::VST3: Maserati B72 Mono/Stereo (Waves)","fx::Maserati B72 Mono/Stereo"]
-->
# Maserati B72

**Category:** bass · **Vendor:** Waves

## What it does

Tony Maserati bass processor with DI and Synth starting modes for weight, tone, and harmonic character.

## Usage

- Choose the mode for the bass source and set Sensitivity before tone shaping; check low-end balance in the full mix.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Type, Sensitivity, Bass, Treble

## Controls read in REAPER

145 automatable parameters; 12 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Sensitivity: -50.0 to 50.0 (default -16.7)
- Bass Type: DI to Synth (default DI)
- Bass: -12.0 dB to 12.0 dB (default 4.5 dB)
- Output DI: -12.0 to 12.0 (default 0.0)
- Output Synth: -12.0 to 12.0 (default 0.0)
- Treble: -12.0 dB to 12.0 dB (default 1.0 dB)
- FX: -Inf to 0.0 (default -Inf)
- Tone: Min to Max (default 15.0)
- FX Out: Min to Max (default 37.5)
- Meter Switch: Out to In (default Out)
- Insert/Send: Insert to Send (default Insert)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +6.9 dB on the quiet noise and −1.3 dB on the loud noise; so it turns loud input down by 8.2 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −3.6 dB 250–800 Hz, +2.8 dB below 80 Hz, −1.3 dB 80–250 Hz, −1.0 dB 0.8–2.5 kHz; 0.098 % harmonic distortion on the 1 kHz sine; adds its own noise or signal with no input (−99 dBFS).

**One control at a time, lowest → highest, the rest at their defaults:**

- Sensitivity, -50.0 → 50.0: level +5.7 → +2.0 dB; loud-against-quiet gain −4.4 → −6.1 dB; distortion 0.041 → 0.49 %
- Bass Type, DI → Synth: level +6.9 → +5.4 dB; loud-against-quiet gain −8.2 → −2.9 dB; distortion 0.098 → 0.98 %; above 8 kHz −0.3 → −6.9 dB; 250–800 Hz −3.6 → +1.2 dB; stereo side +0.2 → +4.5 dB
- Bass, -12.0 dB → 12.0 dB: level +4.6 → +11.2 dB; below 80 Hz −9.9 → +5.6 dB; 0.8–2.5 kHz +2.0 → −5.6 dB; hits' peak-to-average +11.4 → −1.9 dB
- Output DI, -12.0 → 12.0: level −5.1 → +18.9 dB; noise with no input -103 → -89 dBFS
- Output Synth, -12.0 → 12.0: level −5.1 → +18.9 dB; noise with no input -111 → -87 dBFS
- Treble, -12.0 dB → 12.0 dB: level +4.8 → +13.6 dB; distortion 0.061 → 0.15 %; above 8 kHz −11.1 → +4.0 dB; 2.5–8 kHz −10.2 → +3.3 dB; hits' peak-to-average −2.3 → +9.3 dB; noise with no input -103 → -90 dBFS
- Insert/Send, Insert → Send: level +6.9 → 0.0 dB; loud-against-quiet gain −8.2 → 0.0 dB; distortion 0.098 → 0.000 %; 250–800 Hz −3.6 → 0.0 dB; below 80 Hz +2.8 → 0.0 dB; noise with no input -99 → -216 dBFS
- No measurable change on this signal: Tone, FX, FX Out

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Maserati B72 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/maserati-drm
tags: ["plugin-knowledge","plugin::waves/maserati-drm","category::drums","vendor::Waves","fx::VST3: Maserati DRM Mono (Waves)","fx::Maserati DRM Mono","fx::Maserati DRM","fx::VST3: Maserati DRM Stereo (Waves)","fx::Maserati DRM Stereo"]
-->
# Maserati DRM

**Category:** drums · **Vendor:** Waves

## What it does

Tony Maserati drum processor with source-specific drum types intended to bring percussion transients through a dense mix.

## Usage

- Select the actual drum type and set Sensitivity before shaping; compare impact without a loudness advantage.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Type, Sensitivity

## Controls read in REAPER

141 automatable parameters; 8 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Drum Type: BD to Room (default BD)
- Sensitivity: -18.0 dB to 18.0 dB (default -4.1 dB)
- Thump: -12.0 dB to 12.0 dB (default 0.0 dB)
- Snap: Min to Max (default Max)
- Treble: -12.0 dB to 12.0 dB (default 0.0 dB)
- Output: -18.0 dB to 18.0 dB (default 2.0 dB)
- Meter Switch: Out to In (default Out)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.5 dB on the quiet noise and −6.3 dB on the loud noise; so it turns loud input down by 5.8 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.029 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +2.6 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Sensitivity, -18.0 dB → 18.0 dB: level −10.6 → +10.6 dB; loud-against-quiet gain −2.9 → −7.7 dB; hits' peak-to-average +0.8 → +7.8 dB
- Treble, -12.0 dB → 12.0 dB: level −1.2 → +2.4 dB; loud-against-quiet gain −5.2 → −6.6 dB; above 8 kHz −8.7 → +5.4 dB; below 80 Hz +1.6 → −6.9 dB; hits' peak-to-average +0.8 → +10.6 dB
- Output, -18.0 dB → 18.0 dB: level −20.5 → +9.5 dB
- Thump, -12.0 dB → 12.0 dB: level −1.3 → +2.8 dB; below 80 Hz −5.2 → +4.9 dB; 2.5–8 kHz +1.2 → −5.5 dB; hits' peak-to-average +10.1 → −0.6 dB
- Snap, Min → Max: level −2.1 → −0.5 dB; loud-against-quiet gain −0.1 → −5.8 dB; hits' peak-to-average +0.0 → +2.6 dB
- No measurable change on this signal: Drum Type

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Maserati DRM Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/maserati-grp
tags: ["plugin-knowledge","plugin::waves/maserati-grp","category::compressor","vendor::Waves","fx::VST3: Maserati GRP Mono (Waves)","fx::Maserati GRP Mono","fx::Maserati GRP","fx::VST3: Maserati GRP Stereo (Waves)","fx::Maserati GRP Stereo"]
-->
# Maserati GRP

**Category:** compressor · **Vendor:** Waves

## What it does

Tony Maserati group processor combining EQ character and subtle compression for stems, groups, and masters.

## Usage

- Select the matching group type, set Sensitivity, and judge the blend in context rather than pushing for heavy compression.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Group Type, Sensitivity

## Controls read in REAPER

142 automatable parameters; 9 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Type: DrmLive to Master (default DrmLive)
- Sensitivity: -50.0 to 50.0 (default 0.0)
- Lows: -50.0 to 50.0 (default 0.0)
- Mids: -50.0 to 50.0 (default 0.0)
- Highs: -50.0 to 50.0 (default 0.0)
- Compress: 0.0 to 100.0 (default 50.0)
- Output: -50.0 to 50.0 (default 0.0)
- Meter Switch: Out to In (default Out)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +6.6 dB on the quiet noise and +0.1 dB on the loud noise; so it turns loud input down by 6.5 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −1.3 dB 2.5–8 kHz, −1.1 dB above 8 kHz; 0.33 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- Type, DrmLive → Master: level +6.6 → +9.3 dB; loud-against-quiet gain −6.5 → −1.9 dB; distortion 0.33 → 0.002 %; above 8 kHz −1.1 → +2.3 dB; 250–800 Hz +0.5 → −1.1 dB; hits' peak-to-average −0.0 → −2.9 dB; noise with no input -150 → -99 dBFS
- Sensitivity, -50.0 → 50.0: level −5.3 → +11.9 dB; loud-against-quiet gain −0.0 → −9.5 dB; distortion 0.13 → 0.62 %
- Lows, -50.0 → 50.0: level +5.8 → +8.2 dB; below 80 Hz −1.8 → +3.1 dB; above 8 kHz −0.3 → −2.7 dB; hits' peak-to-average +4.8 → −4.1 dB
- Mids, -50.0 → 50.0: level +5.8 → +8.1 dB; 0.8–2.5 kHz −3.3 → +3.2 dB; above 8 kHz −0.3 → −2.6 dB
- Highs, -50.0 → 50.0: level +6.0 → +7.8 dB; above 8 kHz −5.5 → +2.7 dB; 2.5–8 kHz −2.5 → −0.6 dB; hits' peak-to-average −3.0 → +1.2 dB
- Compress, 0.0 → 100.0: level +6.6 → +3.9 dB; loud-against-quiet gain −5.2 → −7.3 dB; hits' peak-to-average −1.2 → +3.0 dB
- Output, -50.0 → 50.0: level −5.4 → +18.6 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Maserati GRP Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/maserati-gti
tags: ["plugin-knowledge","plugin::waves/maserati-gti","category::guitar","vendor::Waves","fx::VST3: Maserati GTi Stereo (Waves)","fx::Maserati GTi Stereo","fx::Maserati GTi","fx::VST3: Maserati GTi Mono/Stereo (Waves)","fx::Maserati GTi Mono/Stereo"]
-->
# Maserati GTi

**Category:** guitar · **Vendor:** Waves

## What it does

Tony Maserati electric guitar tone processor with clean, heavy, rhythm, chorus, and flange treatments.

## Usage

- Start with the type closest to the recorded guitar and preserve the original attack while adding the chosen character.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Type, Sensitivity

## Controls read in REAPER

153 automatable parameters; 20 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Guitar Type: Clean to Soft Flange (default Clean)
- Sensitivity: -50.0 to 50.0 (default 0.0)
- Presence 1: -50.0 to 50.0 (default 22.1)
- Presence 2: 1 to 4 (default 2)
- Tame: Min to Max (default 46.3)
- FX: -Inf to 0.0 (default 0.0)
- Delay: 300 ms to 1000 ms (default 500 ms)
- Mix: Min to Max (default 30.0)
- Press: Min to Max (default 30.6)
- Width: Min to Max (default 93.0)
- Depth: Min to Max (default 30.0)
- Vibro: Min to Max (default 28.0)
- Range: Min to Max (default 19.6)
- Chorus: On to Off (default Off)
- Rate: Min to Max (default 4.0)
- Output 1: Min to Max (default 36.1)
- Output 2: -12.0 dB to 12.0 dB (default -1.5 dB)
- Meter Switch: Out to In (default Out)
- Insert/Send: Insert to Send (default Insert)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +14.1 dB on the quiet noise and +4.5 dB on the loud noise; so it turns loud input down by 9.7 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −8.1 dB below 80 Hz, +4.2 dB 0.8–2.5 kHz, −4.2 dB above 8 kHz, −2.6 dB 80–250 Hz; 0.13 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −4.1 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); adds its own noise or signal with no input (−94 dBFS).

**One control at a time, lowest → highest, the rest at their defaults:**

- Guitar Type, Clean → Soft Flange: level +14.1 → +3.9 dB; loud-against-quiet gain −9.7 → −5.8 dB; distortion 0.13 → 0.013 %; above 8 kHz −4.2 → +1.0 dB; below 80 Hz −8.1 → −3.4 dB; hits' peak-to-average −4.1 → +5.4 dB
- Sensitivity, -50.0 → 50.0: level −13.0 → +16.9 dB; loud-against-quiet gain +11.1 → −11.3 dB; distortion 0.11 → 0.26 %; hits' peak-to-average −0.3 → −7.9 dB
- Presence 1, -50.0 → 50.0: level +10.3 → +15.7 dB; loud-against-quiet gain −6.6 → −10.5 dB; distortion 0.002 → 0.19 %; below 80 Hz −2.4 → −13.6 dB; above 8 kHz +1.0 → −9.3 dB
- Output 1, Min → Max: level +7.6 → +19.3 dB; loud-against-quiet gain −9.6 → −12.1 dB; below 80 Hz −8.1 → −4.2 dB; 80–250 Hz −2.6 → −0.1 dB; hits' peak-to-average +2.2 → −9.4 dB; noise with no input -100 → -82 dBFS
- Tame, Min → Max: level +14.4 → +13.9 dB; loud-against-quiet gain −8.6 → −10.0 dB; distortion 0.059 → 0.15 %; hits' peak-to-average −5.2 → −3.7 dB
- No measurable change on this signal: Presence 2, Delay, Mix, Press, Width, Depth, Range, Rate, Output 2, FX, Vibro, Chorus

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Maserati GTi Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/maserati-hmx
tags: ["plugin-knowledge","plugin::waves/maserati-hmx","category::delay","vendor::Waves","fx::VST3: Maserati HMX Stereo (Waves)","fx::Maserati HMX Stereo","fx::Maserati HMX","fx::VST3: Maserati HMX Mono/Stereo (Waves)","fx::Maserati HMX Mono/Stereo"]
-->
# Maserati HMX

**Category:** delay · **Vendor:** Waves

## What it does

Tony Maserati keyboard and string enhancement with Modal harmonic/chorus character and Tony Maserati keyboard and string enhancement with Modal harmonic/chorus character and Bounce spatial delay treatment.

## Usage

- Use Modal for added harmonic presence or Bounce for movement; keep the effect low enough to preserve the part's role.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Mode, Sensitivity

## Controls read in REAPER

149 automatable parameters; 16 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Harmonic Type: Modal to Bounce (default Modal)
- Sensitivity: -50.0 to 50.0 (default 0.0)
- Presence: Min to Max (default 34.0)
- Size Modal: Min to Max (default 26.4)
- Size Bounce: Min to Max (default 15.2)
- Amount: 0.0 to 100.0 (default 62.5)
- Dly Mix: Min to Max (default 62.5)
- Spread: Min to Max (default 88.3)
- Tempo: 60.0 BPM to 180.0 BPM (default 120.0 BPM)
- Output 1: -12.0 dB to 12.0 dB (default 2.0 dB)
- Output 2: -24.0 to 0.0 (default 0.0)
- Wet: Min to Max (default 40.0)
- FX: -Inf to 0.0 (default 0.0)
- Tempo Sync: Manual to Auto (default Auto)
- Meter Switch: Out to In (default Out)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +3.9 dB on the quiet noise and −1.9 dB on the loud noise; so it turns loud input down by 5.8 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −8.7 dB below 80 Hz, −4.3 dB 250–800 Hz, −3.6 dB 80–250 Hz, +2.6 dB 2.5–8 kHz; 0.14 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +1.8 dB (peaks sharper or body reduced); rings on for about 1030 ms after the input stops; stereo side level +4.1 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Harmonic Type, Modal → Bounce: level +3.9 → +1.6 dB; loud-against-quiet gain −5.8 → −0.0 dB; distortion 0.14 → 1.8 %; below 80 Hz −8.7 → −1.6 dB; 250–800 Hz −4.3 → −1.5 dB; stereo side +4.1 → +0.8 dB
- Sensitivity, -50.0 → 50.0: level −13.5 → +11.7 dB; loud-against-quiet gain −0.0 → −9.5 dB; hits' peak-to-average +0.6 → +4.6 dB; tail 1070 → 890 ms
- Size Modal, Min → Max: distortion 0.11 → 0.24 %
- Amount, 0.0 → 100.0: level +3.6 → +5.3 dB; distortion 0.032 → 0.36 %; below 80 Hz −9.3 → −7.2 dB; tail 630 → 1290 ms
- Output 1, -12.0 dB → 12.0 dB: level −10.1 → +13.9 dB; noise with no input -122 → -100 dBFS
- Output 2, -24.0 → 0.0: silent at its lowest setting
- Spread, Min → Max: level +2.8 → +5.8 dB; below 80 Hz −7.5 → −9.3 dB; above 8 kHz +1.7 → 0.0 dB; hits' peak-to-average +3.6 → +0.0 dB; stereo side +2.4 → +5.7 dB
- FX, -Inf → 0.0: silent at its lowest setting
- No measurable change on this signal: Presence, Size Bounce, Dly Mix, Tempo, Tempo Sync

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Maserati HMX Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/maserati-vx1
tags: ["plugin-knowledge","plugin::waves/maserati-vx1","category::vocal","vendor::Waves","fx::VST3: Maserati VX1 Stereo (Waves)","fx::Maserati VX1 Stereo","fx::Maserati VX1","fx::VST3: Maserati VX1 Mono/Stereo (Waves)","fx::Maserati VX1 Mono/Stereo"]
-->
# Maserati VX1

**Category:** vocal · **Vendor:** Waves

## What it does

Tony Maserati vocal enhancement with three contour treatments combining vocal control and different room characters.

## Usage

- Audition contours against the song's pace and set Sensitivity before adding the spatial treatment.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Contour, Sensitivity

## Controls read in REAPER

148 automatable parameters; 15 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Sensitivity: -50.0 to 50.0 (default -10.4)
- Bass: -50.0 to 50.0 (default 0.0)
- Compress: Min to Max (default 31.3)
- Air: 1 to 6 (default 3)
- Treble: -50.0 to 50.0 (default 0.0)
- Output: -12.0 dB to 12.0 dB (default -4.0 dB)
- Vocal Type: Contour 1 to Contour 3 (default Contour 1)
- FX: -Inf to 0.0 (default -Inf)
- Dly: 100.0 to 1000.0 (default 517.0)
- Dly Mix: Min to Max (default 75.0)
- Decay: Min to Max (default 71.1)
- Vrb Tone: -12.0 dB to 12.0 dB (default -5.0 dB)
- Meter Switch: Out to In (default Out)
- Insert/Send: Insert to Send (default Insert)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +3.1 dB on the quiet noise and −1.5 dB on the loud noise; so it turns loud input down by 4.6 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −15.8 dB below 80 Hz, −5.8 dB 80–250 Hz, +3.7 dB 2.5–8 kHz, −2.9 dB 250–800 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +8.1 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Sensitivity, -50.0 → 50.0: level −5.2 → +11.3 dB; loud-against-quiet gain −1.6 → −7.2 dB; distortion 0.000 → 23 %; below 80 Hz −15.8 → −13.8 dB; 80–250 Hz −5.8 → −3.8 dB; hits' peak-to-average +10.6 → −2.5 dB
- Bass, -50.0 → 50.0: level +3.2 → +6.2 dB; below 80 Hz −24.8 → −9.9 dB; 80–250 Hz −14.8 → +0.1 dB; hits' peak-to-average +13.3 → −0.5 dB
- Compress, Min → Max: level −2.5 → +9.7 dB; loud-against-quiet gain −1.2 → −10.9 dB; hits' peak-to-average +13.1 → −1.7 dB
- Treble, -50.0 → 50.0: level −0.1 → +10.1 dB; 250–800 Hz +1.5 → −11.0 dB; 80–250 Hz −2.5 → −12.9 dB; hits' peak-to-average +1.3 → +13.3 dB
- Output, -12.0 dB → 12.0 dB: level −4.9 → +19.1 dB
- Vocal Type, Contour 1 → Contour 3: level +3.1 → +7.3 dB; loud-against-quiet gain −4.6 → −10.7 dB; distortion 0.000 → 0.10 %; below 80 Hz −15.8 → −5.5 dB; 80–250 Hz −5.8 → −3.6 dB; noise with no input -216 → -79 dBFS
- FX, -Inf → 0.0: distortion 0.000 → 0.46 %; tail 0 → 1800 ms
- Insert/Send, Insert → Send: level +3.1 → −2.9 dB; loud-against-quiet gain −4.6 → −0.4 dB; distortion 0.000 → 4.6 %; below 80 Hz −15.8 → −2.1 dB; above 8 kHz +2.2 → −9.7 dB; hits' peak-to-average +8.1 → −5.4 dB; tail 0 → over 1900 ms; stereo side 0.0 → +9.3 dB
- No measurable change on this signal: Air, Dly Mix, Decay, Vrb Tone, Dly

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Maserati VX1 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/maxxbass
tags: ["plugin-knowledge","plugin::waves/maxxbass","category::other","vendor::Waves","fx::VST3: MaxxBass Mono (Waves)","fx::MaxxBass Mono","fx::MaxxBass","fx::VST3: MaxxBass Stereo (Waves)","fx::MaxxBass Stereo"]
-->
# MaxxBass

**Category:** other · **Vendor:** Waves

## What it does

Bass enhancement that generates upper harmonics of low-frequency material to strengthen perceived bass on limited speakers.

## Usage

- Check on both small speakers and a full-range system; balance generated harmonics with the original bass rather than simply making the track louder.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Frequency, Original Bass, MaxxBass, Decay

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input gain: -inf dB to 12.0 dB (default 0.0 dB)
- Orig Bass gain: -inf dB to 12.0 dB (default 0.0 dB)
- Ratio: 1.00:1 to 4.00:1 (default 1.00:1)
- Harmonics gain: -inf dB to 12.0 dB (default -inf dB)
- Harmonics Decay: -24.0 dB to -9.0 dB (default -15.0 dB)
- Response: 10.0 ms to 30.0 ms (default 20.0 ms)
- Monitor: Audio to OrigBass (default Audio)
- Highpass: 6dB/Octave to 24dB/Octave (default 12dB/Octave)
- Frequency: 32 Hz to 256 Hz (default 80 Hz)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input gain, -inf dB → 12.0 dB: silent at its lowest setting
- Orig Bass gain, -inf dB → 12.0 dB: level −0.9 → +5.7 dB; below 80 Hz −9.3 → +5.9 dB; 250–800 Hz +0.9 → −5.7 dB; hits' peak-to-average +6.8 → −5.0 dB; delay 0 → 199 samples
- Harmonics gain, -inf dB → 12.0 dB: level 0.0 → +4.3 dB; loud-against-quiet gain 0.0 → −1.0 dB; 0.8–2.5 kHz 0.0 → −4.3 dB; 2.5–8 kHz 0.0 → −4.3 dB; hits' peak-to-average −0.7 → −3.9 dB; delay 0 → 283 samples
- No measurable change on this signal: Ratio, Harmonics Decay, Response, Highpass, Frequency

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MaxxBass Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/maxxvolume
tags: ["plugin-knowledge","plugin::waves/maxxvolume","category::gate","vendor::Waves","fx::VST3: MaxxVolume Mono (Waves)","fx::MaxxVolume Mono","fx::MaxxVolume","fx::VST3: MaxxVolume Stereo (Waves)","fx::MaxxVolume Stereo"]
-->
# MaxxVolume

**Category:** gate · **Vendor:** Waves

## What it does

Dynamics processor combining low-level upward compression, high-level compression, a gate, and a long-term leveler.

## Usage

- Use only the sections needed; upward compression can expose room noise, so check quiet passages as well as peaks.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Low Level Threshold, Low Level Gain, Gate, Leveler, High Level Threshold, High Level Gain

## Controls read in REAPER

145 automatable parameters; 12 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Low Level Thresh: -96.0 dB to 0.0 dB (default -96.0 dB)
- Low Level Gain: 0.0 dB to 48.0 dB (default 15.0 dB)
- Gate: -96.0 dB to 0.0 dB (default -96.0 dB)
- Leveler: -48.0 dB to 0.0 dB (default -25.0 dB)
- High Level Thresh: -48.0 dB to 0.0 dB (default 0.0 dB)
- High Level Gain: -48.0 dB to 0.0 dB (default 0.0 dB)
- Leveler On: Off to On (default Off)
- Gate On: Off to On (default Off)
- High Level Thresh On: Off to On (default Off)
- Low Level Thresh On: Off to On (default Off)
- ARC Type: Soft to Loud (default Soft)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- High Level Gain, -48.0 dB → 0.0 dB: level −48.0 → 0.0 dB
- Leveler On, Off → On: level 0.0 → −5.3 dB; loud-against-quiet gain 0.0 → −6.3 dB
- No measurable change on this signal: Low Level Thresh, Low Level Gain, Leveler, High Level Thresh, High Level Thresh On, Low Level Thresh On, ARC Type, Gate, Gate On

**With Low Level Thresh at -24.3 dB, High Level Thresh at -23.9 dB, High Level Thresh On at about a third of its travel, Low Level Thresh On at about a third of its travel** (so it works on this signal): passes the signal unchanged (difference below −80 dB).

- High Level Gain, -48.0 dB → 0.0 dB: level −48.0 → 0.0 dB
- Leveler On, Off → On: level 0.0 → −5.3 dB; loud-against-quiet gain 0.0 → −6.3 dB
- No measurable change on this signal: Low Level Gain, Leveler, ARC Type

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MaxxVolume Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/mdmx-fuzz
tags: ["plugin-knowledge","plugin::waves/mdmx-fuzz","category::saturator","vendor::Waves","fx::VST3: MDMX Fuzz Mono (Waves)","fx::MDMX Fuzz Mono","fx::MDMX Fuzz","fx::VST3: MDMX Fuzz Stereo (Waves)","fx::MDMX Fuzz Stereo"]
-->
# MDMX Fuzz

**Category:** saturator · **Vendor:** Waves

## What it does

Aggressive MDMX distortion with octave tracking, dynamics processing, and distortion color shaping.

## Usage

- Begin with a restrained preset and blend the effect gradually; check how octave processing changes the low end.

## Controls read in REAPER

154 automatable parameters; 21 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- M/S Input: -24.0 dB to 24.0 dB (default 0.0 dB)
- Input: -24.0 dB to 24.0 dB (default 0.0 dB)
- Output: -24.0 dB to 24.0 dB (default 0.0 dB)
- Mix: 0.0 to 100.0 (default 100.0)
- Stereo Mode: Stereo to Sides (default Stereo)
- Blend: 0.0 to 100.0 (default 0.0)
- Gain: -24.0 dB to 16.0 dB (default 0.0 dB)
- HD: Off to On (default Off)
- Temperature: 0.0 to 100.0 (default 50.0)
- Threshold: 0.0 to 100.0 (default 100.0)
- Low Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Low-Mid Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- High-Mid Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- High Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Low Cut: Off to 24 dB (default Off)
- Punch Mode: Mild to Extreme (default Mild)
- Type: A to B (default A)
- Low-Mid Freq: A to C (default A)
- High-Mid Freq: A to C (default A)
- Punch/Rider: Punch to Rider (default Punch)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +21.0 dB on the quiet noise and +16.8 dB on the loud noise; so it turns loud input down by 4.1 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 23 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −8.5 dB (peaks reduced or body raised); rings on for about 330 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -24.0 dB → 24.0 dB: level −3.0 → +30.5 dB; loud-against-quiet gain 0.0 → −11.6 dB; distortion 0.000 → 45 %; hits' peak-to-average −0.0 → −13.4 dB; tail 110 → 460 ms; stereo side 0.0 → +2.4 dB
- Output, -24.0 dB → 24.0 dB: level −3.0 → +44.8 dB; loud-against-quiet gain −4.1 → −6.2 dB; clipped the test at one end (over +24 dBFS)
- Mix, 0.0 → 100.0: level 0.0 → +21.0 dB; loud-against-quiet gain 0.0 → −4.1 dB; distortion 0.000 → 23 %; hits' peak-to-average 0.0 → −8.5 dB; tail 0 → 330 ms
- Stereo Mode, Stereo → Sides: level +21.0 → +12.7 dB; loud-against-quiet gain −4.1 → −0.5 dB; distortion 23 → 0.000 %; below 80 Hz 0.0 → −12.7 dB; 80–250 Hz 0.0 → −12.7 dB; hits' peak-to-average −8.5 → 0.0 dB; tail 330 → 0 ms; stereo side 0.0 → +21.0 dB
- Gain, -24.0 dB → 16.0 dB: level +21.0 → +25.4 dB; loud-against-quiet gain −4.1 → −7.5 dB; hits' peak-to-average −8.5 → −10.2 dB
- No measurable change on this signal: M/S Input, Blend, Threshold, Low Gain, Low-Mid Gain, High-Mid Gain, High Gain, Low Cut, Punch Mode, Type, Low-Mid Freq, High-Mid Freq

**With Threshold at 0.4** (so it works on this signal): level +21.0 dB on the quiet noise and +16.8 dB on the loud noise; so it turns loud input down by 4.1 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 23 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −8.5 dB (peaks reduced or body raised); rings on for about 330 ms after the input stops.

- Output, -24.0 dB → 24.0 dB: level −3.0 → +44.8 dB; loud-against-quiet gain −4.1 → −6.2 dB; clipped the test at one end (over +24 dBFS)
- Mix, 0.0 → 100.0: level 0.0 → +21.0 dB; loud-against-quiet gain 0.0 → −4.1 dB; distortion 0.000 → 23 %; hits' peak-to-average 0.0 → −8.5 dB; tail 0 → 330 ms
- Gain, -24.0 dB → 16.0 dB: level +21.0 → +25.4 dB; loud-against-quiet gain −4.1 → −7.5 dB; hits' peak-to-average −8.5 → −10.2 dB
- No measurable change on this signal: Low Gain, Low-Mid Gain

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MDMX Fuzz Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/mdmx-overdrive
tags: ["plugin-knowledge","plugin::waves/mdmx-overdrive","category::saturator","vendor::Waves","fx::VST3: MDMX OverDrive Mono (Waves)","fx::MDMX OverDrive Mono","fx::MDMX OverDrive","fx::VST3: MDMX OverDrive Stereo (Waves)","fx::MDMX OverDrive Stereo"]
-->
# MDMX OverDrive

**Category:** saturator · **Vendor:** Waves

## What it does

MDMX overdrive module offering distortion and dynamics with less coloration than the

## Usage

- Set drive in the full mix and keep enough clean attack for the instrument to remain defined.

## Controls read in REAPER

154 automatable parameters; 21 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- M/S Input: -24.0 dB to 24.0 dB (default 0.0 dB)
- Input: -24.0 dB to 24.0 dB (default 0.0 dB)
- Output: -24.0 dB to 24.0 dB (default 0.0 dB)
- Mix: 0.0 to 100.0 (default 100.0)
- Stereo Mode: Stereo to Sides (default Stereo)
- Blend: 0.0 to 100.0 (default 0.0)
- Gain: 0.0 dB to 16.0 dB (default 10.0 dB)
- HD: Off to On (default Off)
- Temperature: 0.0 to 100.0 (default 50.0)
- Threshold: 0.0 to 100.0 (default 100.0)
- Low Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Low-Mid Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- High-Mid Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- High Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Low Cut: Off to 24 dB (default Off)
- Punch Mode: Mild to Extreme (default Mild)
- Type: A to B (default A)
- Low-Mid Freq: A to C (default A)
- High-Mid Freq: A to C (default A)
- Punch/Rider: Punch to Rider (default Punch)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +22.3 dB on the quiet noise and +17.2 dB on the loud noise; so it turns loud input down by 5.1 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 27 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −9.0 dB (peaks reduced or body raised); rings on for about 350 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -24.0 dB → 24.0 dB: level −1.6 → +30.6 dB; loud-against-quiet gain 0.0 → −11.6 dB; distortion 0.000 → 45 %; below 80 Hz 0.0 → −1.5 dB; 80–250 Hz 0.0 → −1.5 dB; hits' peak-to-average −0.0 → −13.4 dB; stereo side 0.0 → +2.5 dB
- Output, -24.0 dB → 24.0 dB: level −1.7 → +46.0 dB; loud-against-quiet gain −5.1 → −7.1 dB; clipped the test at one end (over +24 dBFS)
- Mix, 0.0 → 100.0: level 0.0 → +22.3 dB; loud-against-quiet gain 0.0 → −5.1 dB; distortion 0.000 → 27 %; hits' peak-to-average 0.0 → −9.0 dB; tail 0 → 350 ms
- Stereo Mode, Stereo → Sides: level +22.3 → +14.0 dB; loud-against-quiet gain −5.1 → −0.7 dB; distortion 27 → 0.000 %; below 80 Hz 0.0 → −14.0 dB; 80–250 Hz 0.0 → −14.0 dB; hits' peak-to-average −9.0 → 0.0 dB; tail 350 → 0 ms; stereo side 0.0 → +22.4 dB
- Gain, 0.0 dB → 16.0 dB: level +21.0 → +25.4 dB; loud-against-quiet gain −4.1 → −7.5 dB; hits' peak-to-average −8.5 → −10.2 dB
- No measurable change on this signal: M/S Input, Blend, Threshold, Low Gain, Low-Mid Gain, High-Mid Gain, High Gain, Low Cut, Punch Mode, Type, Low-Mid Freq, High-Mid Freq

**With Threshold at 0.4** (so it works on this signal): level +22.3 dB on the quiet noise and +17.2 dB on the loud noise; so it turns loud input down by 5.1 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 27 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −9.0 dB (peaks reduced or body raised); rings on for about 350 ms after the input stops.

- Output, -24.0 dB → 24.0 dB: level −1.7 → +46.0 dB; loud-against-quiet gain −5.1 → −7.1 dB; clipped the test at one end (over +24 dBFS)
- Mix, 0.0 → 100.0: level 0.0 → +22.3 dB; loud-against-quiet gain 0.0 → −5.1 dB; distortion 0.000 → 27 %; hits' peak-to-average 0.0 → −9.0 dB; tail 0 → 350 ms
- Gain, 0.0 dB → 16.0 dB: level +21.0 → +25.4 dB; loud-against-quiet gain −4.1 → −7.5 dB; hits' peak-to-average −8.5 → −10.2 dB
- No measurable change on this signal: Low Gain, Low-Mid Gain

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MDMX OverDrive Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/mdmx-screamer
tags: ["plugin-knowledge","plugin::waves/mdmx-screamer","category::saturator","vendor::Waves","fx::VST3: MDMX Screamer Mono (Waves)","fx::MDMX Screamer Mono","fx::MDMX Screamer","fx::VST3: MDMX Screamer Stereo (Waves)","fx::MDMX Screamer Stereo"]
-->
# MDMX Screamer

**Category:** saturator · **Vendor:** Waves

## What it does

Straightforward MDMX overdrive ranging from subtle drive to stronger distortion while retaining source character.

## Usage

- Raise the drive gradually and compare at matched level; check that the part still has clear note definition.

## Controls read in REAPER

144 automatable parameters; 11 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- M/S Input: -24.0 dB to 24.0 dB (default 0.0 dB)
- Input: -24.0 dB to 24.0 dB (default 0.0 dB)
- Output: -24.0 dB to 24.0 dB (default 0.0 dB)
- Mix: 0.0 to 100.0 (default 100.0)
- Stereo Mode: Stereo to Sides (default Stereo)
- HD: Off to On (default Off)
- Gain: 0.0 dB to 16.0 dB (default 10.0 dB)
- Temperature: 0.0 to 100.0 (default 50.0)
- Tone: 0.0 to 100.0 (default 50.0)
- Boost: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +6.4 dB on the quiet noise and +6.4 dB on the loud noise; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); rings on for about 110 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -24.0 dB → 24.0 dB: level −17.6 → +27.9 dB; loud-against-quiet gain 0.0 → −9.5 dB; distortion 0.000 → 39 %; hits' peak-to-average −0.0 → −11.3 dB; tail 120 → 350 ms
- Output, -24.0 dB → 24.0 dB: level −17.6 → +30.4 dB; clipped the test at one end (over +24 dBFS)
- Mix, 0.0 → 100.0: level 0.0 → +6.4 dB
- Stereo Mode, Stereo → Sides: level +6.4 → +1.7 dB; below 80 Hz 0.0 → −1.7 dB; 80–250 Hz 0.0 → −1.7 dB; stereo side 0.0 → +6.4 dB
- Gain, 0.0 dB → 16.0 dB: level +5.0 → +10.0 dB
- Boost, Off → On: level +6.4 → +14.1 dB; hits' peak-to-average −0.0 → −4.7 dB
- Temperature, 0.0 → 100.0: level −3.6 → +13.4 dB; hits' peak-to-average −0.0 → −4.1 dB
- No measurable change on this signal: M/S Input, Tone, HD

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MDMX Screamer Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/metafilter
tags: ["plugin-knowledge","plugin::waves/metafilter","category::filter","vendor::Waves","fx::VST3: MetaFilter Mono (Waves)","fx::MetaFilter Mono","fx::MetaFilter","fx::VST3: MetaFilter Stereo (Waves)","fx::MetaFilter Stereo","fx::VST3: MetaFilter Mono/Stereo (Waves)","fx::MetaFilter Mono/Stereo"]
-->
# MetaFilter

**Category:** filter · **Vendor:** Waves

## What it does

Creative filter with sequencer, LFO, and envelope modulation plus a dedicated delay effect.

## Usage

- Choose the filter type first, then add one modulation source; keep resonance and delay feedback controlled.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Filter Type, Cutoff, Resonance, Sequencer, LFO, Envelope Follower

## Controls read in REAPER

193 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Follow Mode: Input to SideChain (default Input)
- Filter Slope: 12 to 24 (default 12)
- Route: Pre to Fbk (default Pre)
- Delay Mix: -100.0 to 100.0 (default -100.0)
- Mix: -100.0 to 100.0 (default 100.0)
- Lfo Del: -100.0 to 100.0 (default 0.0)
- Seq Del: -100.0 to 100.0 (default 0.0)
- Follow Del: -100.0 to 100.0 (default 0.0)
- Right Rate: 100% to 200% (default 100%)
- Delay Fb: 0.0 to 100.0 (default 30.0)
- Lfo Freq: -100.0 to 100.0 (default 0.0)
- Seq Freq: -100.0 to 100.0 (default 0.0)
- Follow Freq: -100.0 to 100.0 (default 0.0)
- Vcf Freq: 30.0 to 18000.0 (default 18000.0)
- Vcf Gain: -80.0 to 0.0 (default 0.0)
- Comb ms: 11.0 to 28.0 (default 28.0)
- Lfo Sync: Off to On (default On)
- Delay Sync: Off to On (default On)
- Kbd: Off to On (default Off)
- Lfo Shape: Sin to S&H (default Sin)
- Lfo Rate: 0.1 to 100.0 (default 4.0)
- Lfo Sync Rate: 4/1 to 1/32 (default 1/12)
- Delay Rate: 50.0 to 1000.0 (default 415.2)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone, relative to its overall level: −1.0 dB below 80 Hz; 0.15 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- Delay Mix, -100.0 → 100.0: level −0.1 → −6.3 dB; distortion 0.15 → 1.7 %; tail 0 → 1250 ms
- Mix, -100.0 → 100.0: distortion 0.001 → 0.15 %
- Lfo Freq, -100.0 → 100.0: hits' peak-to-average +1.0 → −1.3 dB
- Follow Freq, -100.0 → 100.0: level −0.8 → −0.1 dB; loud-against-quiet gain −11.6 → −0.1 dB; distortion 57 → 0.15 %; above 8 kHz −17.2 → −0.7 dB; 2.5–8 kHz −1.2 → +0.4 dB; hits' peak-to-average +3.7 → +1.0 dB
- Vcf Freq, 30.0 → 18000.0: level −11.3 → −0.1 dB; distortion 1.1 → 0.15 %; 2.5–8 kHz −60.0 → +0.4 dB; above 8 kHz −55.8 → −0.7 dB; hits' peak-to-average −0.7 → +1.0 dB; delay 164 → 0 samples
- No measurable change on this signal: Follow Mode, Follow Del, Right Rate, Delay Fb, Seq Freq, Vcf Gain, Delay Sync, Lfo Shape, Lfo Rate, Lfo Sync Rate, Delay Rate, Delay Sync Rate

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MetaFilter Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/metaflanger
tags: ["plugin-knowledge","plugin::waves/metaflanger","category::modulation","vendor::Waves","fx::VST3: MetaFlanger Mono (Waves)","fx::MetaFlanger Mono","fx::MetaFlanger","fx::VST3: MetaFlanger Stereo (Waves)","fx::MetaFlanger Stereo","fx::VST3: MetaFlanger Mono/Stereo (Waves)","fx::MetaFlanger Mono/Stereo"]
-->
# MetaFlanger

**Category:** modulation · **Vendor:** Waves

## What it does

LFO-driven short-delay modulation for flanging, phaser-like movement, and chorus effects.

## Usage

- Start with a subtle mix and depth, then change delay time to find the character without overwhelming the source.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Delay, Rate, Depth, Mix

## Controls read in REAPER

151 automatable parameters; 18 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Delay: 0.1 ms to 50.0 ms (default 2.2 ms)
- Depth: 0 % to 100 % (default 100 %)
- Rate: 0.00 Hz to 20.0 Hz (default 0.20 Hz)
- Mix: 0 % to 100 % (default 50 %)
- Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- FeedBack: 0 % to 100 % (default 50 %)
- WaveForm: Sine to Triangle (default Sine)
- Inv Mix: Off to On (default Off)
- Link Depth: Off to On (default Off)
- Filter Type: Low-Pass to Hi-Pass (default Hi-Pass)
- Filter Freq: 0.1k to 20k (default 1.0k)
- Inv Feedback: Off to On (default Off)
- Stereo: 0 to 180 (default 0)
- Filter On/Off: Off to On (default Off)
- Tape Delay: Off to On (default Off)
- Stop: Off to On (default Off)
- Sync On/Off: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.3 dB on the quiet noise and +2.1 dB on the loud noise; so it turns loud input up by 1.8 dB more than quiet input (expansion or gating); tone, relative to its overall level: −2.1 dB 80–250 Hz, +1.5 dB below 80 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +1.5 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Delay, 0.1 ms → 50.0 ms: level +3.3 → +0.5 dB; loud-against-quiet gain +0.7 → −0.4 dB; 0.8–2.5 kHz −4.8 → +0.2 dB; 2.5–8 kHz −4.3 → −0.2 dB; tail 0 → 570 ms
- Depth, 0 % → 100 %: level +1.1 → +0.3 dB; loud-against-quiet gain 0.0 → +1.8 dB; 80–250 Hz −5.3 → −2.1 dB; below 80 Hz +3.2 → +1.5 dB; delay 97 → 0 samples
- Rate, 0.00 Hz → 20.0 Hz: distortion 0.000 → 4.5 %; 80–250 Hz −5.3 → −0.4 dB; above 8 kHz −0.4 → −2.3 dB; hits' peak-to-average +0.7 → −0.9 dB; delay 97 → 0 samples
- Mix, 0 % → 100 %: level 0.0 → +0.7 dB; loud-against-quiet gain 0.0 → +1.4 dB; above 8 kHz 0.0 → −2.1 dB; delay 0 → 188 samples
- Gain, -12.0 dB → 12.0 dB: level −11.7 → +12.3 dB
- FeedBack, 0 % → 100 %: level −0.1 → +8.0 dB; loud-against-quiet gain +0.8 → −2.1 dB; below 80 Hz +1.7 → −11.4 dB; above 8 kHz −0.9 → −9.2 dB; hits' peak-to-average +0.2 → −8.1 dB; tail 0 → over 1900 ms
- Inv Mix, Off → On: loud-against-quiet gain +1.8 → −0.5 dB; 80–250 Hz −2.1 → +0.6 dB; below 80 Hz +1.5 → −0.1 dB; hits' peak-to-average +1.5 → −0.9 dB
- Inv Feedback, Off → On: loud-against-quiet gain +1.8 → +0.2 dB; 80–250 Hz −2.1 → −0.5 dB
- Tape Delay, Off → On: level +0.3 → +0.9 dB; delay 0 → 97 samples
- WaveForm, Sine → Triangle: 80–250 Hz −2.1 → −3.6 dB
- Stereo, 0 → 180: level +0.3 → +1.8 dB; loud-against-quiet gain +1.8 → −0.5 dB; 0.8–2.5 kHz +0.5 → −3.1 dB; 2.5–8 kHz +0.2 → −2.9 dB; stereo side +0.2 → +4.7 dB; left/right balance −0.1 → −2.8 dB
- Filter On/Off, Off → On: level +0.3 → −0.5 dB
- Stop, Off → On: level +0.3 → +1.1 dB; loud-against-quiet gain +1.8 → 0.0 dB; 80–250 Hz −2.1 → −5.3 dB; below 80 Hz +1.5 → +3.2 dB; delay 0 → 97 samples
- Sync On/Off, Off → On: level +0.3 → +1.9 dB; loud-against-quiet gain +1.8 → −1.5 dB; 80–250 Hz −2.1 → +1.3 dB; below 80 Hz +1.5 → +3.7 dB
- No measurable change on this signal: Filter Type, Filter Freq

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: MetaFlanger Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).
