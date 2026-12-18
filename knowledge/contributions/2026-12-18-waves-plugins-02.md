<!-- reaper-mcp plugin contribution. Each record below becomes a built-in LoreKit record once the maintainer publishes it. -->

<!-- lorekit-record
key: plugins::waves/cla-drums
tags: ["plugin-knowledge","plugin::waves/cla-drums","category::multi-effect","vendor::Waves","fx::VST3: CLA Drums Stereo (Waves)","fx::CLA Drums Stereo","fx::CLA Drums","fx::VST3: CLA Drums Mono/Stereo (Waves)","fx::CLA Drums Mono/Stereo"]
-->
# CLA Drums

**Category:** multi-effect · **Vendor:** Waves

## What it does

Chris Lord-Alge drum processor with drum-type selection and integrated tone, dynamics and ambience controls.

## Usage

- Choose the appropriate drum type, set sensitivity, then balance attack and ambience in the full kit.

## Controls read in REAPER

151 automatable parameters; 17 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Drum Mode: Kick to Cowbell (default Kick)
- Sensitivity: -10.0 dB to 10.0 dB (default 0.0 dB)
- Phase Reverse: Off to On (default Off)
- Bass: -10.0 to 10.0 (default 0.0)
- Bass Color: Bypass to Upper (default Sub)
- Treble: -10.0 to 10.0 (default 0.0)
- Treble Color: Bypass to Roof (default Bite)
- Compress: -10.0 to 10.0 (default 0.0)
- Compress Color: Bypass to Wall (default Push)
- Reverb: -10.0 to 10.0 (default 0.0)
- Reverb Color: Mute to Hall (default Studio)
- Gate: -10.0 to 10.0 (default 0.0)
- Gate Color: Bypass to Hard (default Soft)
- Delay: -10.0 to 10.0 (default 0.0)
- Delay Color: Mute to Quarter (default 16)
- Output: -10.0 dB to 10.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.5 dB on the quiet noise and −4.6 dB on the loud noise; so it turns loud input down by 4.2 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −12.1 dB 250–800 Hz, −4.3 dB 80–250 Hz, +3.9 dB above 8 kHz, −2.0 dB 0.8–2.5 kHz; 0.017 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- Drum Mode, Kick → Cowbell: level −0.5 → −1.9 dB; distortion 0.017 → 0.16 %; 250–800 Hz −12.1 → 0.0 dB; 80–250 Hz −4.3 → −0.1 dB; hits' peak-to-average +0.4 → +3.9 dB
- Sensitivity, -10.0 dB → 10.0 dB: level −10.2 → +6.1 dB; loud-against-quiet gain −0.6 → −5.9 dB; hits' peak-to-average −0.8 → +2.4 dB
- Bass, -10.0 → 10.0: level −1.3 → +2.3 dB; below 80 Hz −4.3 → +4.6 dB; above 8 kHz +4.9 → +0.3 dB; hits' peak-to-average +8.0 → −2.8 dB; stereo side 0.0 → +1.6 dB
- Treble, -10.0 → 10.0: level −3.5 → +4.5 dB; loud-against-quiet gain −2.8 → −5.7 dB; below 80 Hz +4.1 → −6.8 dB; 80–250 Hz −1.0 → −11.2 dB; hits' peak-to-average −2.6 → +8.6 dB
- Compress, -10.0 → 10.0: loud-against-quiet gain −1.2 → −5.8 dB; hits' peak-to-average −0.7 → +1.6 dB
- Compress Color, Bypass → Wall: level −1.9 → +1.7 dB; loud-against-quiet gain +0.1 → −8.9 dB; distortion 0.004 → 0.37 %; hits' peak-to-average −1.2 → +4.9 dB
- Reverb, -10.0 → 10.0: level −0.5 → +0.1 dB
- Reverb Color, Mute → Hall: distortion 0.017 → 0.29 %; tail 0 → 720 ms
- Output, -10.0 dB → 10.0 dB: level −10.5 → +9.5 dB
- Gate, -10.0 → 10.0: level −0.5 → −14.8 dB; loud-against-quiet gain −4.2 → +9.7 dB; distortion 0.017 → 0.16 %; hits' peak-to-average +1.0 → −0.6 dB
- No measurable change on this signal: Bass Color, Treble Color, Gate Color, Delay, Delay Color, Phase Reverse

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA Drums Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cla-echosphere
tags: ["plugin-knowledge","plugin::waves/cla-echosphere","category::delay","vendor::Waves","fx::VST3: CLA EchoSphere Stereo (Waves)","fx::CLA EchoSphere Stereo","fx::CLA EchoSphere","fx::VST3: CLA EchoSphere Mono/Stereo (Waves)","fx::CLA EchoSphere Mono/Stereo"]
-->
# CLA EchoSphere

**Category:** delay · **Vendor:** Waves

## What it does

Combines Chris Lord-Alge-style slap delay, plate reverb and modulation with serial or parallel processing.

## Usage

- Begin with the slap, then add plate return gradually so consonants and rhythmic attacks remain clear.

## Controls read in REAPER

162 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -12.0 dB to 12.0 dB (default 0.0 dB)
- Output: -12.0 dB to 12.0 dB (default 0.0 dB)
- Mix: 0.0 % to 100.0 % (default 50.0 %)
- SlapSolo: Off to On (default Off)
- SlapMute: Muted to Unmuted (default Unmuted)
- SlapLevel: -INF dB to 10.0 dB (default 0.0 dB)
- SlapHP: 16.0 Hz to 350.0 Hz (default 16.0 Hz)
- SlapLP: 21.0 KHz to 3.0 KHz (default 21.0 KHz)
- PlateSolo: Off to On (default Off)
- PlateMute: Muted to Unmuted (default Unmuted)
- PlateLevel: -INF dB to 10.0 dB (default 0.0 dB)
- PlateHP: 16.0 Hz to 500.0 Hz (default 16.0 Hz)
- PlateLP: 21.0 KHz to 1.0 KHz (default 21.0 KHz)
- MasterDlyMod: 0.0 to 100.0 (default 0.0)
- SlapVSO: 7.5 to 30 (default 15)
- SlapTime: 0 ms to 6395 ms (default 229 ms)
- SlapFbk: 0.0 % to 100.0 % (default 17.7 %)
- SlapSyn OnOff: Off to On (default Off)
- SlapSyn: 1/16 Triplet to 1 (default 1/8)
- ReverbMod: 0.0 to 100.0 (default 0.0)
- PlatePrD: 0.0 ms to 1000.0 ms (default 150.0 ms)
- PlateRT: 0.1 Sec to 20.0 Sec (default 2.0 Sec)
- PlateRTLow: 0.25 to 4 (default 0.25)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.6 dB on the quiet noise and +0.5 dB on the loud noise; tone flat within 1 dB in every band; 0.27 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +1.1 dB (peaks sharper or body reduced); rings on for about 680 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -12.0 dB → 12.0 dB: level −11.4 → +12.3 dB; loud-against-quiet gain −0.1 → −6.6 dB; distortion 0.27 → 31 %; hits' peak-to-average +1.1 → −10.4 dB; tail 680 → 1150 ms
- Output, -12.0 dB → 12.0 dB: level −10.4 → +11.6 dB
- Mix, 0.0 % → 100.0 %: level +0.0 → −2.3 dB; distortion 0.000 → 1.2 %; above 8 kHz 0.0 → −29.3 dB; 2.5–8 kHz 0.0 → −7.4 dB; hits' peak-to-average 0.0 → −1.8 dB; tail 0 → 1050 ms; stereo side 0.0 → +5.2 dB
- SlapLevel, -INF dB → 10.0 dB: level +0.4 → +1.9 dB; below 80 Hz −0.2 → +1.6 dB; above 8 kHz −0.3 → −1.8 dB
- PlateLevel, -INF dB → 10.0 dB: level +0.3 → +4.4 dB; distortion 0.084 → 1.2 %; above 8 kHz −0.2 → −4.3 dB; 2.5–8 kHz −0.2 → −3.2 dB; tail 480 → 1050 ms; stereo side 0.0 → +4.9 dB
- SlapTime, 0 ms → 6395 ms: level +1.0 → +0.4 dB; 250–800 Hz −1.2 → +0.4 dB; below 80 Hz +1.4 → −0.2 dB; tail 610 → over 1900 ms
- PlateRTLow, 0.25 → 4: level +0.6 → +1.9 dB; hits' peak-to-average +1.1 → −1.0 dB; tail 680 → over 1900 ms; stereo side +0.7 → +3.4 dB
- PlateRTHigh, 0.25 → 4: distortion 0.12 → 0.78 %; tail 630 → 1230 ms
- slap_out_level, -48.0 dB → 10.0 dB: level +0.4 → +1.9 dB; below 80 Hz −0.2 → +1.6 dB; above 8 kHz −0.3 → −1.8 dB
- PlateMute, Muted → Unmuted: distortion 0.084 → 0.27 %; tail 480 → 680 ms
- PlateLP, 21.0 KHz → 1.0 KHz: distortion 0.27 → 0.084 %
- No measurable change on this signal: ReverbMod, slap_plate_level, SlapMute, SlapHP, SlapLP, PlateHP

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA EchoSphere Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cla-effects
tags: ["plugin-knowledge","plugin::waves/cla-effects","category::multi-effect","vendor::Waves","fx::VST3: CLA Effects Stereo (Waves)","fx::CLA Effects Stereo","fx::CLA Effects","fx::VST3: CLA Effects Mono/Stereo (Waves)","fx::CLA Effects Mono/Stereo"]
-->
# CLA Effects

**Category:** multi-effect · **Vendor:** Waves

## What it does

Chris Lord-Alge effects processor combining tonal coloration, distortion and spatial effects in a compact mixing workflow.

## Usage

- Adjust sensitivity first and bring in one effect layer at a time while monitoring the dry/effect balance.

## Controls read in REAPER

151 automatable parameters; 17 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Send Delay: Hold/Throw to Off (default Off)
- Sensitivity: -10.0 dB to 10.0 dB (default 0.0 dB)
- EQ Color: Bypass to Telephone (default Top)
- EQ: -10.0 to 10.0 (default 0.0)
- Distortion Color: Bypass to Fuzz (default Drive)
- Distortion: -10.0 to 10.0 (default 0.0)
- Reverb Color: Mute to Canyon (default Room)
- Reverb: -10.0 to 10.0 (default 0.0)
- Short Delay Color: Mute to Dot Eight (default Slap)
- Short Delay: -10.0 to 10.0 (default 0.0)
- Long Delay Color: Mute to Full (default Quarter)
- Long Delay: -10.0 to 10.0 (default 0.0)
- Pitch Color: Mute to Mr. Wide (default Tape Phase)
- Pitch: -10.0 to 10.0 (default 0.0)
- Output: -10.0 dB to 10.0 dB (default 0.0 dB)
- Direct: On to Off (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +10.8 dB on the quiet noise and +2.0 dB on the loud noise; so it turns loud input down by 8.8 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −28.1 dB above 8 kHz, −17.7 dB below 80 Hz, −8.0 dB 80–250 Hz, +5.3 dB 0.8–2.5 kHz; 17 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +3.8 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Send Delay, Hold/Throw → Off: tail 1720 → 90 ms
- Sensitivity, -10.0 dB → 10.0 dB: level +4.0 → +13.8 dB; loud-against-quiet gain −4.6 → −10.4 dB; distortion 5.2 → 27 %; above 8 kHz −28.2 → −26.7 dB; hits' peak-to-average +9.2 → −2.1 dB
- EQ Color, Bypass → Telephone: level +10.8 → +10.2 dB; loud-against-quiet gain −8.8 → −10.8 dB; below 80 Hz −17.7 → −63.9 dB; above 8 kHz −28.1 → −73.6 dB; hits' peak-to-average +3.8 → +8.4 dB; delay 2 → 28 samples
- Distortion Color, Bypass → Fuzz: level +3.4 → +9.2 dB; loud-against-quiet gain −6.2 → −10.2 dB; distortion 0.014 → 28 %; above 8 kHz −0.2 → −26.0 dB; below 80 Hz −0.5 → −17.3 dB
- Reverb Color, Mute → Canyon: tail 70 → over 1900 ms
- Reverb, -10.0 → 10.0: level +10.8 → +11.8 dB; stereo side +0.3 → +2.2 dB
- Short Delay Color, Mute → Dot Eight: tail 90 → 1840 ms
- Short Delay, -10.0 → 10.0: level +10.8 → +12.0 dB; stereo side +0.2 → +2.6 dB
- Pitch, -10.0 → 10.0: level +10.5 → +14.4 dB; hits' peak-to-average +2.4 → +6.8 dB
- Output, -10.0 dB → 10.0 dB: level +0.8 → +20.8 dB
- EQ, -10.0 → 10.0: level +7.0 → +10.2 dB; loud-against-quiet gain −7.1 → −10.0 dB; distortion 8.2 → 35 %; below 80 Hz −11.4 → −25.7 dB; above 8 kHz −36.8 → −23.0 dB; hits' peak-to-average +1.8 → +6.3 dB
- Distortion, -10.0 → 10.0: level +5.0 → +14.9 dB; loud-against-quiet gain −6.9 → −11.1 dB; distortion 1.3 → 28 %; above 8 kHz −28.2 → −25.8 dB; hits' peak-to-average +8.8 → −4.6 dB
- Direct, On → Off: level +10.8 → +1.7 dB; above 8 kHz −28.1 → −30.2 dB; hits' peak-to-average +3.8 → +1.6 dB; stereo side +0.4 → +2.8 dB
- No measurable change on this signal: Long Delay Color, Long Delay, Pitch Color

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA Effects Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cla-epic
tags: ["plugin-knowledge","plugin::waves/cla-epic","category::delay","vendor::Waves","fx::VST3: CLA Epic Stereo (Waves)","fx::CLA Epic Stereo","fx::CLA Epic","fx::VST3: CLA Epic Mono/Stereo (Waves)","fx::CLA Epic Mono/Stereo"]
-->
# CLA Epic

**Category:** delay · **Vendor:** Waves

## What it does

Combines four delay modules and four reverb modules based on Chris Lord-Alge's studio effects, with configurable delay-to-reverb routing.

## Usage

- Begin with one delay and one reverb route, then add layers only if the arrangement needs more depth.

## Controls read in REAPER

262 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -12.0 dB to 12.0 dB (default 0.0 dB)
- Output: -12.0 dB to 12.0 dB (default 0.0 dB)
- Mix: 0.0 % to 100.0 % (default 30.0 %)
- SlapSolo: Off to On (default Off)
- SlapMute: Muted to Unmuted (default Muted)
- SlapLevel: -INF dB to 10.0 dB (default 0.0 dB)
- SlapHP: 16.0 Hz to 350.0 Hz (default 16.0 Hz)
- SlapLP: 21.0 KHz to 3.0 KHz (default 21.0 KHz)
- TapeSolo: Off to On (default Off)
- TapeMute: Muted to Unmuted (default Unmuted)
- TapeLevel: -INF dB to 10.0 dB (default 0.0 dB)
- TapeHP: 16.0 Hz to 350.0 Hz (default 16.0 Hz)
- TapeLP: 21.0 KHz to 3.0 KHz (default 21.0 KHz)
- ThrowSolo: Off to On (default Off)
- ThrowMute: Muted to Unmuted (default Muted)
- ThrowLevel: -INF dB to 10.0 dB (default 0.0 dB)
- ThrowHP: 16.0 Hz to 350.0 Hz (default 16.0 Hz)
- ThrowLP: 21.0 KHz to 3.0 KHz (default 21.0 KHz)
- CrowdSolo: Off to On (default Off)
- CrowdMute: Muted to Unmuted (default Muted)
- CrowdLevel: -INF dB to 10.0 dB (default 0.0 dB)
- CrowdHP: 16.0 Hz to 350.0 Hz (default 16.0 Hz)
- CrowdLP: 21.0 KHz to 3.0 KHz (default 21.0 KHz)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.6 dB on the quiet noise and +0.6 dB on the loud noise; tone flat within 1 dB in every band; 1.1 % harmonic distortion on the 1 kHz sine; rings on for about 760 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -12.0 dB → 12.0 dB: level −11.4 → +12.3 dB; loud-against-quiet gain 0.0 → −6.6 dB; distortion 0.37 → 31 %; hits' peak-to-average +0.7 → −9.7 dB; tail 760 → 1040 ms
- Output, -12.0 dB → 12.0 dB: level −10.4 → +11.6 dB
- Mix, 0.0 % → 100.0 %: level +0.0 → −3.3 dB; distortion 0.000 → 11 %; above 8 kHz 0.0 → −12.6 dB; below 80 Hz 0.0 → −4.4 dB; hits' peak-to-average 0.0 → −2.0 dB; tail 0 → 1260 ms; stereo side 0.0 → +3.9 dB
- TapeLevel, -INF dB → 10.0 dB: distortion 0.038 → 3.2 %; tail 320 → 1010 ms
- PlateLevel, -INF dB → 10.0 dB: level +0.6 → +1.3 dB; stereo side 0.0 → +1.6 dB
- PlateRTLow, 0.25 → 4: tail 760 → over 1900 ms
- PlateRTHigh, 0.25 → 4: tail 760 → 1000 ms
- No measurable change on this signal: SlapLevel, ThrowLevel, CrowdLevel, RoomLevel, HallLevel, SpaceLevel, SlapTime, ReverbMod, RoomRTLow, RoomRTHigh

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA Epic Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cla-guitars
tags: ["plugin-knowledge","plugin::waves/cla-guitars","category::multi-effect","vendor::Waves","fx::VST3: CLA Guitars Stereo (Waves)","fx::CLA Guitars Stereo","fx::CLA Guitars","fx::VST3: CLA Guitars Mono/Stereo (Waves)","fx::CLA Guitars Mono/Stereo"]
-->
# CLA Guitars

**Category:** multi-effect · **Vendor:** Waves

## What it does

Chris Lord-Alge guitar processor with tonal shaping, dynamics and space controls for guitar mixing.

## Usage

- Choose a guitar character and set sensitivity before blending ambience; check the part against bass and vocals.

## Controls read in REAPER

151 automatable parameters; 17 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Guitar Mode: Clean to Bypass (default Clean)
- ReAmp: Off to On (default Off)
- Sensitivity: -10.0 dB to 10.0 dB (default 0.0 dB)
- Bass: -10.0 to 10.0 (default 0.0)
- Bass Color: Bypass to Upper (default Sub)
- Treble: -10.0 to 10.0 (default 0.0)
- Treble Color: Bypass to Roof (default Bite)
- Compress: -10.0 to 10.0 (default 0.0)
- Compress Color: Bypass to Wall (default Push)
- Reverb: -10.0 to 10.0 (default 0.0)
- Reverb Color: Mute to Arena (default Club)
- Delay: -10.0 to 10.0 (default 0.0)
- Delay Color: Mute to Quarter (default Eight)
- Pitch: -10.0 to 10.0 (default 0.0)
- Pitch Color: Mute to Spreader (default Stereo)
- Output: -10.0 dB to 10.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +7.5 dB on the quiet noise and +1.2 dB on the loud noise; so it turns loud input down by 6.4 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −5.1 dB below 80 Hz, −3.8 dB 80–250 Hz, +3.6 dB above 8 kHz, −2.1 dB 250–800 Hz; 0.52 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +7.0 dB (peaks sharper or body reduced); rings on for about 1210 ms after the input stops; adds its own noise or signal with no input (−98 dBFS).

**One control at a time, lowest → highest, the rest at their defaults:**

- Guitar Mode, Clean → Bypass: level +7.5 → +10.1 dB; loud-against-quiet gain −6.4 → −8.0 dB; below 80 Hz −5.1 → −1.1 dB; 80–250 Hz −3.8 → −0.6 dB; hits' peak-to-average +7.0 → +5.3 dB; noise with no input -98 → -121 dBFS
- Sensitivity, -10.0 dB → 10.0 dB: level −2.2 → +12.3 dB; loud-against-quiet gain −0.7 → −8.6 dB; hits' peak-to-average +5.6 → +10.2 dB; tail 1460 → 970 ms
- Bass, -10.0 → 10.0: level +7.3 → +8.1 dB; below 80 Hz −9.8 → −0.9 dB; 80–250 Hz −5.8 → −2.1 dB; hits' peak-to-average +9.9 → +4.3 dB
- Treble, -10.0 → 10.0: level +5.3 → +10.1 dB; loud-against-quiet gain −5.1 → −7.7 dB; below 80 Hz −2.6 → −8.9 dB; 80–250 Hz −1.4 → −7.6 dB; hits' peak-to-average +3.3 → +12.3 dB; tail 1220 → 970 ms
- Compress, -10.0 → 10.0: level −1.7 → +12.2 dB; loud-against-quiet gain −1.1 → −8.3 dB; hits' peak-to-average +5.6 → +9.0 dB; tail 1460 → 1210 ms; noise with no input -107 → -90 dBFS
- Compress Color, Bypass → Wall: level −2.6 → +0.9 dB
- Delay, -10.0 → 10.0: level +7.5 → +8.6 dB; distortion 0.13 → 2.0 %; tail 710 → 1720 ms; stereo side +1.2 → +3.2 dB
- Delay Color, Mute → Quarter: distortion 0.026 → 1.2 %; tail 0 → 1720 ms
- Pitch, -10.0 → 10.0: level +7.1 → +11.4 dB; below 80 Hz −4.4 → −9.4 dB; 80–250 Hz −3.5 → −6.6 dB; hits' peak-to-average +7.1 → +9.8 dB; tail 1210 → 970 ms; stereo side +0.4 → +5.6 dB
- Output, -10.0 dB → 10.0 dB: level −2.5 → +17.5 dB; noise with no input -108 → -88 dBFS
- ReAmp, Off → On: level +7.5 → +11.1 dB; loud-against-quiet gain −6.4 → −8.8 dB; distortion 0.52 → 1.1 %; above 8 kHz +3.6 → −14.4 dB; 250–800 Hz −2.1 → −9.2 dB; tail 1210 → 1460 ms; stereo side +1.4 → +7.7 dB; left/right balance +0.0 → −2.4 dB
- No measurable change on this signal: Bass Color, Treble Color, Reverb, Reverb Color, Pitch Color

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA Guitars Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cla-mixdown
tags: ["plugin-knowledge","plugin::waves/cla-mixdown","category::mastering","vendor::Waves","fx::VST3: CLA MixDown Mono (Waves)","fx::CLA MixDown Mono","fx::CLA MixDown","fx::VST3: CLA MixDown Stereo (Waves)","fx::CLA MixDown Stereo"]
-->
# CLA MixDown

**Category:** mastering · **Vendor:** Waves

## What it does

Mix-bus processor using four main faders to combine tonal balance, compression and drive in Chris Lord-Alge's style.

## Usage

- Mix through restrained settings and compare at equal level before increasing bus compression or drive.

## Controls read in REAPER

149 automatable parameters; 16 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -12.0 dB to 12.0 dB (default 0.0 dB)
- Bass: -10.0 to 10.0 (default 0.0)
- Bass On/Off: Off to On (default On)
- Treble: -10.0 to 10.0 (default 0.0)
- Treble On/Off: Off to On (default On)
- Glue: -10.0 to 10.0 (default 0.0)
- Glue Type: 1 to 2 (default 1)
- Glue On/Off: Off to On (default On)
- Drive: -10.0 to 10.0 (default 0.0)
- Drive On/Off: Off to On (default On)
- Output: -12.0 dB to 12.0 dB (default 0.0 dB)
- Meter Selector: In to Out (default Gr)
- VU Calibration Left: 8 to 24 (default 18)
- VU Calibration Right: 8 to 24 (default 18)
- Link I/O: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +3.3 dB on the quiet noise and +1.3 dB on the loud noise; so it turns loud input down by 1.9 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −2.1 dB above 8 kHz; 0.14 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -12.0 dB → 12.0 dB: level −8.5 → +13.3 dB; loud-against-quiet gain −0.2 → −5.0 dB; distortion 0.15 → 8.1 %; hits' peak-to-average −0.4 → −6.8 dB
- Bass, -10.0 → 10.0: level +0.9 → +5.2 dB; above 8 kHz −0.1 → −4.0 dB; 2.5–8 kHz +1.0 → −2.4 dB; hits' peak-to-average +2.8 → −3.1 dB
- Bass On/Off, Off → On: level +1.6 → +3.3 dB; above 8 kHz −0.6 → −2.1 dB; hits' peak-to-average +2.5 → +0.3 dB
- Treble, -10.0 → 10.0: level +2.4 → +4.7 dB; 2.5–8 kHz −2.9 → +1.8 dB; 0.8–2.5 kHz −1.3 → +1.4 dB
- Drive, -10.0 → 10.0: distortion 0.016 → 3.0 %; hits' peak-to-average +0.6 → −5.5 dB
- Drive On/Off, Off → On: distortion 0.003 → 0.14 %
- Output, -12.0 dB → 12.0 dB: level −8.7 → +15.3 dB
- Glue, -10.0 → 10.0: level +1.9 → +0.3 dB; loud-against-quiet gain −0.3 → −3.7 dB; hits' peak-to-average −0.3 → +1.2 dB
- Glue On/Off, Off → On: level +1.9 → +3.3 dB; loud-against-quiet gain −0.0 → −1.9 dB
- No measurable change on this signal: Treble On/Off, Glue Type, VU Calibration Left, VU Calibration Right

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA MixDown Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cla-mixhub
tags: ["plugin-knowledge","plugin::waves/cla-mixhub","category::channel-strip","vendor::Waves","fx::VST3: CLA MixHub Mono (Waves)","fx::CLA MixHub Mono","fx::CLA MixHub","fx::VST3: CLA MixHub Stereo (Waves)","fx::CLA MixHub Stereo"]
-->
# CLA MixHub

**Category:** channel-strip · **Vendor:** Waves

## What it does

Models Chris Lord-Alge console channel processing and lets multiple inserted channel strips be controlled in eight-channel buckets.

## Usage

- Set each track's input gain before EQ/dynamics, and organize related tracks into a bucket for contextual adjustment.

## Controls read in REAPER

1561 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Change Notify Insert: -3.0 to 32767.0 (default -3.0)
- Pre:On/Off: Off to On (default Off)
- Pre:Link: Off to On (default On)
- Pre:Line: -20.0 dB to 20.0 dB (default 0.0 dB)
- Pre:Line R: -20.0 dB to 20.0 dB (default 0.0 dB)
- Pre:Mic: 0.0 dB to 50.0 dB (default 0.0 dB)
- Pre:Mic R: 0.0 dB to 50.0 dB (default 0.0 dB)
- Pre:Analog: Off to On (default On)
- Pre:Analog R: Off to On (default On)
- Pre:Noise: Off to On (default Off)
- Pre:Noise R: Off to On (default Off)
- Pre:Phase: Off to On (default Off)
- Pre:Phase R: Off to On (default Off)
- Pre:-20dB: Off to -20 (default Off)
- Pre:-20dB R: Off to -20 (default Off)
- Pre:LP Cutoff Frq: 21.0 kHz to 3.0 kHz (default 21.0 kHz)
- Pre:LP Cutoff Frq R: 21.0 kHz to 3.0 kHz (default 21.0 kHz)
- Pre:LP On/Off: Off to On (default Off)
- Pre:HP Cutoff Frq: 16.0 Hz to 350.0 Hz (default 16.0 Hz)
- Pre:HP Cutoff Frq R: 16.0 Hz to 350.0 Hz (default 16.0 Hz)
- Pre:HP On/Off: Off to On (default Off)
- Pre:ST Mode: Stereo to MS (default Stereo)
- Pre:LP On/Off R: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Pre:LP Cutoff Frq, 21.0 kHz → 3.0 kHz: level −0.0 → −1.5 dB; above 8 kHz 0.0 → −21.1 dB; 2.5–8 kHz 0.0 → −4.5 dB; hits' peak-to-average +0.0 → −2.0 dB
- Pre:LP Cutoff Frq R, 21.0 kHz → 3.0 kHz: level −0.0 → −1.5 dB; above 8 kHz 0.0 → −21.1 dB; 2.5–8 kHz 0.0 → −4.5 dB; hits' peak-to-average +0.0 → −2.0 dB
- Pre:HP Cutoff Frq, 16.0 Hz → 350.0 Hz: level −0.0 → −3.3 dB; below 80 Hz 0.0 → −47.0 dB; 80–250 Hz 0.0 → −18.4 dB; hits' peak-to-average +0.0 → +14.6 dB
- Pre:HP Cutoff Frq R, 16.0 Hz → 350.0 Hz: level −0.0 → −3.3 dB; below 80 Hz 0.0 → −47.0 dB; 80–250 Hz 0.0 → −18.4 dB; hits' peak-to-average +0.0 → +14.6 dB
- Eq:LF Gain, -15.0 db → 15.0 db: level −4.1 → −0.0 dB; below 80 Hz −12.3 → 0.0 dB; 80–250 Hz −10.8 → 0.0 dB; hits' peak-to-average +11.6 → +0.0 dB
- Eq:LF Gain R, -15.0 db → 15.0 db: level −4.1 → +12.1 dB; below 80 Hz −12.3 → +4.4 dB; above 8 kHz +4.0 → −12.1 dB; hits' peak-to-average +11.6 → −2.2 dB
- Eq:LMF Gain, -15.0 db → 15.0 db: level −2.4 → +7.3 dB; 0.8–2.5 kHz −7.1 → +5.0 dB; below 80 Hz +2.2 → −7.2 dB; hits' peak-to-average −0.6 → +3.8 dB
- Eq:LMF Gain R, -15.0 db → 15.0 db: level −2.4 → +7.3 dB; 0.8–2.5 kHz −7.1 → +5.0 dB; below 80 Hz +2.2 → −7.2 dB; hits' peak-to-average −0.6 → +3.8 dB
- Eq:HMF Gain, -15.0 db → 15.0 db: level −2.1 → +7.5 dB; 2.5–8 kHz −10.5 → +6.3 dB; below 80 Hz +2.1 → −7.5 dB; hits' peak-to-average −0.6 → +8.2 dB
- No measurable change on this signal: Pre:ST Mode, Eq:ST Mode, Eq:LF Frequency, Eq:LF Frequency R, Eq:LMF Frequency, Eq:LMF Frequency R, Eq:HMF Frequency, Eq:HMF Frequency R

**With Dyn:Comp Threshold at -19.90 dB, Dyn:Comp Threshold R at -19.90 dB, Dyn:Ratio at about a third of its travel, Dyn:Ratio R at about a third of its travel** (so it works on this signal): level +2.5 dB on the quiet noise and −2.6 dB on the loud noise; so it turns loud input down by 5.1 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.071 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +2.1 dB (peaks sharper or body reduced).

- Eq:LF Gain, -15.0 db → 15.0 db: level −0.4 → +9.9 dB; loud-against-quiet gain −4.5 → −6.5 dB; above 8 kHz +3.9 → −12.4 dB; below 80 Hz −12.3 → +3.9 dB; hits' peak-to-average +11.7 → +3.1 dB
- Eq:LF Gain R, -15.0 db → 15.0 db: level −0.4 → +9.9 dB; loud-against-quiet gain −4.5 → −6.5 dB; above 8 kHz +3.9 → −12.4 dB; below 80 Hz −12.3 → +3.9 dB; hits' peak-to-average +11.7 → +3.1 dB
- Eq:LMF Gain, -15.0 db → 15.0 db: level +0.9 → +7.0 dB; loud-against-quiet gain −4.8 → −6.0 dB; distortion 0.031 → 0.13 %; 0.8–2.5 kHz −7.2 → +4.8 dB; below 80 Hz +2.1 → −7.4 dB; hits' peak-to-average +1.2 → +5.8 dB
- Eq:LMF Gain R, -15.0 db → 15.0 db: level +0.9 → +7.0 dB; loud-against-quiet gain −4.8 → −6.0 dB; distortion 0.031 → 0.13 %; 0.8–2.5 kHz −7.2 → +4.8 dB; below 80 Hz +2.1 → −7.4 dB; hits' peak-to-average +1.2 → +5.8 dB
- Eq:HMF Gain, -15.0 db → 15.0 db: level +1.3 → +6.8 dB; loud-against-quiet gain −4.7 → −6.0 dB; 2.5–8 kHz −10.5 → +6.0 dB; below 80 Hz +2.0 → −7.8 dB; hits' peak-to-average +1.4 → +9.9 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA MixHub Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cla-mixhub-lite
tags: ["plugin-knowledge","plugin::waves/cla-mixhub-lite","category::channel-strip","vendor::Waves","fx::VST3: CLA MixHub Lite Mono (Waves)","fx::CLA MixHub Lite Mono","fx::CLA MixHub Lite","fx::VST3: CLA MixHub Lite Stereo (Waves)","fx::CLA MixHub Lite Stereo"]
-->
# CLA MixHub Lite

**Category:** channel-strip · **Vendor:** Waves

## What it does

Models Chris Lord-Alge console channel processing and lets multiple inserted channel strips be controlled in eight-channel buckets.

## Usage

- Set each track's input gain before EQ/dynamics, and organize related tracks into a bucket for contextual adjustment.

## Controls read in REAPER

1561 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Change Notify Insert: -3.0 to 32767.0 (default -3.0)
- Pre:On/Off: Off to On (default Off)
- Pre:Link: Off to On (default On)
- Pre:Line: -20.0 dB to 20.0 dB (default 0.0 dB)
- Pre:Line R: -20.0 dB to 20.0 dB (default 0.0 dB)
- Pre:Mic: 0.0 dB to 50.0 dB (default 0.0 dB)
- Pre:Mic R: 0.0 dB to 50.0 dB (default 0.0 dB)
- Pre:Analog: Off to On (default On)
- Pre:Analog R: Off to On (default On)
- Pre:Noise: Off to On (default Off)
- Pre:Noise R: Off to On (default Off)
- Pre:Phase: Off to On (default Off)
- Pre:Phase R: Off to On (default Off)
- Pre:-20dB: Off to -20 (default Off)
- Pre:-20dB R: Off to -20 (default Off)
- Pre:LP Cutoff Frq: 21.0 kHz to 3.0 kHz (default 21.0 kHz)
- Pre:LP Cutoff Frq R: 21.0 kHz to 3.0 kHz (default 21.0 kHz)
- Pre:LP On/Off: Off to On (default Off)
- Pre:HP Cutoff Frq: 16.0 Hz to 350.0 Hz (default 16.0 Hz)
- Pre:HP Cutoff Frq R: 16.0 Hz to 350.0 Hz (default 16.0 Hz)
- Pre:HP On/Off: Off to On (default Off)
- Pre:ST Mode: Stereo to MS (default Stereo)
- Pre:LP On/Off R: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Pre:LP Cutoff Frq, 21.0 kHz → 3.0 kHz: level −0.0 → −1.5 dB; above 8 kHz 0.0 → −21.1 dB; 2.5–8 kHz 0.0 → −4.5 dB; hits' peak-to-average +0.0 → −2.0 dB
- Pre:LP Cutoff Frq R, 21.0 kHz → 3.0 kHz: level −0.0 → −1.5 dB; above 8 kHz 0.0 → −21.1 dB; 2.5–8 kHz 0.0 → −4.5 dB; hits' peak-to-average +0.0 → −2.0 dB
- Pre:HP Cutoff Frq, 16.0 Hz → 350.0 Hz: level −0.0 → −3.3 dB; below 80 Hz 0.0 → −47.0 dB; 80–250 Hz 0.0 → −18.4 dB; hits' peak-to-average +0.0 → +14.6 dB
- Pre:HP Cutoff Frq R, 16.0 Hz → 350.0 Hz: level −0.0 → −3.3 dB; below 80 Hz 0.0 → −47.0 dB; 80–250 Hz 0.0 → −18.4 dB; hits' peak-to-average +0.0 → +14.6 dB
- Eq:LF Gain, -15.0 db → 15.0 db: level −4.1 → +12.1 dB; below 80 Hz −12.3 → +4.4 dB; above 8 kHz +4.0 → −12.1 dB; hits' peak-to-average +11.6 → −2.2 dB
- Eq:LF Gain R, -15.0 db → 15.0 db: level −4.1 → +12.1 dB; below 80 Hz −12.3 → +4.4 dB; above 8 kHz +4.0 → −12.1 dB; hits' peak-to-average +11.6 → −2.2 dB
- Eq:LMF Gain, -15.0 db → 15.0 db: level −2.4 → +7.3 dB; 0.8–2.5 kHz −7.1 → +5.0 dB; below 80 Hz +2.2 → −7.2 dB; hits' peak-to-average −0.6 → +3.8 dB
- Eq:LMF Gain R, -15.0 db → 15.0 db: level −2.4 → +7.3 dB; 0.8–2.5 kHz −7.1 → +5.0 dB; below 80 Hz +2.2 → −7.2 dB; hits' peak-to-average −0.6 → +3.8 dB
- Eq:HMF Gain, -15.0 db → 15.0 db: level −2.1 → +7.5 dB; 2.5–8 kHz −10.5 → +6.3 dB; below 80 Hz +2.1 → −7.5 dB; hits' peak-to-average −0.6 → +8.2 dB
- No measurable change on this signal: Pre:ST Mode, Eq:ST Mode, Eq:LF Frequency, Eq:LF Frequency R, Eq:LMF Frequency, Eq:LMF Frequency R, Eq:HMF Frequency, Eq:HMF Frequency R

**With Dyn:Comp Threshold at -19.90 dB, Dyn:Comp Threshold R at -19.90 dB, Dyn:Ratio at about a third of its travel, Dyn:Ratio R at about a third of its travel** (so it works on this signal): level +2.5 dB on the quiet noise and −2.6 dB on the loud noise; so it turns loud input down by 5.1 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.071 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +2.1 dB (peaks sharper or body reduced).

- Eq:LF Gain, -15.0 db → 15.0 db: level −0.4 → +9.9 dB; loud-against-quiet gain −4.5 → −6.5 dB; above 8 kHz +3.9 → −12.4 dB; below 80 Hz −12.3 → +3.9 dB; hits' peak-to-average +11.7 → +3.1 dB
- Eq:LF Gain R, -15.0 db → 15.0 db: level −0.4 → +2.5 dB; below 80 Hz −12.3 → −0.1 dB; 80–250 Hz −10.9 → −0.1 dB; hits' peak-to-average +11.7 → +2.1 dB
- Eq:LMF Gain, -15.0 db → 15.0 db: level +0.9 → +7.0 dB; loud-against-quiet gain −4.8 → −6.0 dB; distortion 0.031 → 0.13 %; 0.8–2.5 kHz −7.2 → +4.8 dB; below 80 Hz +2.1 → −7.4 dB; hits' peak-to-average +1.2 → +5.8 dB
- Eq:LMF Gain R, -15.0 db → 15.0 db: level +0.9 → +7.0 dB; loud-against-quiet gain −4.8 → −6.0 dB; distortion 0.031 → 0.13 %; 0.8–2.5 kHz −7.2 → +4.8 dB; below 80 Hz +2.1 → −7.4 dB; hits' peak-to-average +1.2 → +5.8 dB
- Eq:HMF Gain, -15.0 db → 15.0 db: level +1.3 → +6.8 dB; loud-against-quiet gain −4.7 → −6.0 dB; 2.5–8 kHz −10.5 → +6.0 dB; below 80 Hz +2.0 → −7.8 dB; hits' peak-to-average +1.4 → +9.9 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual (https://www.waves.com/plugins/cla-mixhub) for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA MixHub Lite Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cla-nx
tags: ["plugin-knowledge","plugin::waves/cla-nx","category::monitoring","vendor::Waves","fx::VST3: CLA Nx Stereo (Waves)","fx::CLA Nx Stereo","fx::CLA Nx"]
-->
# CLA Nx

**Category:** monitoring · **Vendor:** Waves

## What it does

Waves Nx headphone-monitoring model of Chris Lord-Alge's

## Usage

- Use in a dedicated headphone monitor path, configure head/headphone settings, and bypass during export.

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
- Monitor: CLA-10 to Boombox (default CLA-10)
- Headphone EQ On/Off: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone, relative to its overall level: −2.7 dB 0.8–2.5 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −3.2 dB (peaks reduced or body raised); rings on for about 180 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Level, -24.0 dB → 6.0 dB: level −24.0 → +6.0 dB
- L - Mute, Off → On: level −0.0 → −3.5 dB; 0.8–2.5 kHz −2.7 → −4.8 dB; 80–250 Hz +0.8 → −1.0 dB; hits' peak-to-average −3.2 → +1.4 dB; stereo side −0.6 → +6.1 dB; left/right balance −0.1 → −4.5 dB
- R - Mute, Off → On: level −0.0 → −3.6 dB; below 80 Hz +0.9 → −1.0 dB; 80–250 Hz +0.8 → −1.0 dB; hits' peak-to-average −3.2 → +1.4 dB; stereo side −0.6 → +6.0 dB; left/right balance −0.1 → +4.6 dB
- Ambience, 60 % → 160 %: level −0.6 → +1.0 dB; hits' peak-to-average −1.5 → −4.5 dB
- Headphone EQ On/Off, Off → On: level −0.0 → +1.4 dB; 250–800 Hz −0.6 → −4.8 dB; below 80 Hz +0.9 → +4.8 dB; hits' peak-to-average −3.2 → −5.0 dB
- No measurable change on this signal: Rotate

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA Nx Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cla-unplugged
tags: ["plugin-knowledge","plugin::waves/cla-unplugged","category::multi-effect","vendor::Waves","fx::VST3: CLA Unplugged Stereo (Waves)","fx::CLA Unplugged Stereo","fx::CLA Unplugged","fx::VST3: CLA Unplugged Mono/Stereo (Waves)","fx::CLA Unplugged Mono/Stereo"]
-->
# CLA Unplugged

**Category:** multi-effect · **Vendor:** Waves

## What it does

Chris Lord-Alge processor for acoustic sources, combining tone, compression and two reverb paths.

## Usage

- Set input sensitivity and add ambience gradually, listening for loss of articulation in acoustic instruments.

## Controls read in REAPER

154 automatable parameters; 20 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Sensitivity: -10.0 dB to 10.0 dB (default 0.0 dB)
- Bass: -10.0 to 10.0 (default 0.0)
- Bass Color: Bypass to Upper (default Sub)
- Treble: -10.0 to 10.0 (default 0.0)
- Treble Color: Bypass to Roof (default Bite)
- Compress: -10.0 to 10.0 (default 0.0)
- Compress Color: Bypass to Wall (default Push)
- Reverb 1: -10.0 to 10.0 (default 0.0)
- Reverb 1 Color: Mute to Chamber (default Room)
- PreDelay 1 On: Off to On (default Off)
- PreDelay 1: 64T to 4 (default 16)
- Reverb 2: -10.0 to 10.0 (default 0.0)
- Reverb 2 Color: Mute to Canyon (default Tight)
- PreDelay 2 On: Off to On (default Off)
- PreDelay 2: 64T to 4 (default 16)
- Delay: -10.0 to 10.0 (default 0.0)
- Delay Color: Mute to Quarter (default Slap)
- Output: -10.0 dB to 10.0 dB (default 0.0 dB)
- Direct: On to Off (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +2.4 dB on the quiet noise and −2.1 dB on the loud noise; so it turns loud input down by 4.6 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.37 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +1.5 dB (peaks sharper or body reduced); rings on for about 820 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Sensitivity, -10.0 dB → 10.0 dB: level −7.5 → +9.2 dB; loud-against-quiet gain −0.1 → −9.6 dB; hits' peak-to-average −0.2 → +3.0 dB
- Bass, -10.0 → 10.0: level +1.5 → +5.9 dB; loud-against-quiet gain −3.9 → −7.2 dB; below 80 Hz −8.6 → +4.5 dB; 0.8–2.5 kHz +1.7 → −3.8 dB; hits' peak-to-average +6.1 → +0.5 dB; tail 860 → 710 ms
- Treble, -10.0 → 10.0: level −0.2 → +8.2 dB; loud-against-quiet gain −2.6 → −9.0 dB; distortion 0.22 → 0.47 %; 80–250 Hz +3.5 → −7.2 dB; above 8 kHz −7.9 → +2.5 dB; hits' peak-to-average −1.2 → +10.5 dB
- Compress, -10.0 → 10.0: level −2.8 → +8.4 dB; loud-against-quiet gain −1.0 → −9.3 dB; hits' peak-to-average −0.2 → +2.8 dB
- Compress Color, Bypass → Wall: level +0.4 → −1.1 dB
- Reverb 1, -10.0 → 10.0: level +2.4 → +3.2 dB; stereo side +0.6 → +2.1 dB
- Reverb 1 Color, Mute → Chamber: tail 830 → over 1900 ms
- Reverb 2, -10.0 → 10.0: level +2.4 → +3.6 dB; distortion 0.32 → 0.67 %; below 80 Hz −0.5 → −2.4 dB; tail 580 → 1230 ms; stereo side +0.5 → +2.9 dB
- Reverb 2 Color, Mute → Canyon: tail 540 → over 1900 ms
- Delay, -10.0 → 10.0: level +2.4 → +3.5 dB; hits' peak-to-average +1.6 → +0.1 dB; stereo side +0.5 → +2.8 dB
- Delay Color, Mute → Quarter: tail 820 → 1720 ms
- No measurable change on this signal: Bass Color, Treble Color, PreDelay 1 On, PreDelay 1, PreDelay 2 On, PreDelay 2

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA Unplugged Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cla-vocals
tags: ["plugin-knowledge","plugin::waves/cla-vocals","category::multi-effect","vendor::Waves","fx::VST3: CLA Vocals Stereo (Waves)","fx::CLA Vocals Stereo","fx::CLA Vocals","fx::VST3: CLA Vocals Mono/Stereo (Waves)","fx::CLA Vocals Mono/Stereo"]
-->
# CLA Vocals

**Category:** multi-effect · **Vendor:** Waves

## What it does

Chris Lord-Alge vocal processor combining tone, compression, reverb, delay and pitch-based widening sections.

## Usage

- Set sensitivity on the loudest phrase and blend time effects below the level that obscures diction.

## Controls read in REAPER

149 automatable parameters; 15 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Sensitivity: -10.0 dB to 10.0 dB (default 0.0 dB)
- Bass: -10.0 to 10.0 (default 0.0)
- Bass Color: Bypass to Upper (default Sub)
- Treble: -10.0 to 10.0 (default 0.0)
- Treble Color: Bypass to Roof (default Bite)
- Compress: -10.0 to 10.0 (default 0.0)
- Compress Color: Bypass to Wall (default Push)
- Reverb: -10.0 to 10.0 (default 0.0)
- Reverb Color: Mute to Chamber (default Tight)
- Delay: -10.0 to 10.0 (default 0.0)
- Delay Color: Mute to Quarter (default Slap)
- Pitch: -10.0 to 10.0 (default 0.0)
- Pitch Color: Mute to Spreader (default Stereo)
- Output: -10.0 dB to 10.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +1.7 dB on the quiet noise and +1.3 dB on the loud noise; tone, relative to its overall level: −1.7 dB below 80 Hz; 0.15 % harmonic distortion on the 1 kHz sine; rings on for about 320 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Sensitivity, -10.0 dB → 10.0 dB: level −8.3 → +11.5 dB; loud-against-quiet gain +0.0 → −7.2 dB; distortion 0.060 → 0.30 %
- Bass, -10.0 → 10.0: level −0.1 → +7.6 dB; loud-against-quiet gain −0.2 → −3.5 dB; below 80 Hz −10.8 → +4.3 dB; 2.5–8 kHz +2.1 → −5.9 dB; hits' peak-to-average +6.9 → −3.3 dB; tail 230 → 390 ms
- Bass Color, Bypass → Upper: level +1.9 → +1.1 dB; below 80 Hz −0.4 → −4.7 dB
- Treble, -10.0 → 10.0: level +0.1 → +7.0 dB; loud-against-quiet gain −0.3 → −3.2 dB; 2.5–8 kHz −6.0 → +5.3 dB; below 80 Hz −0.1 → −7.0 dB; hits' peak-to-average −1.3 → +3.7 dB
- Compress, -10.0 → 10.0: level −3.6 → +9.0 dB; loud-against-quiet gain −0.0 → −4.7 dB; distortion 0.076 → 0.29 %; noise with no input -112 → -99 dBFS
- Compress Color, Bypass → Wall: level +0.4 → +7.0 dB; loud-against-quiet gain +0.0 → −3.6 dB; distortion 0.037 → 0.30 %
- Reverb, -10.0 → 10.0: level +1.5 → +3.3 dB; above 8 kHz −0.7 → −2.3 dB; hits' peak-to-average −0.5 → −2.0 dB; tail 190 → 550 ms; stereo side +1.0 → +3.1 dB
- Reverb Color, Mute → Chamber: distortion 0.16 → 0.63 %; tail 0 → over 1900 ms
- Delay Color, Mute → Quarter: distortion 0.15 → 0.42 %; tail 320 → 1710 ms
- Pitch, -10.0 → 10.0: level +1.4 → +4.8 dB; below 80 Hz −1.2 → −5.3 dB; 80–250 Hz +0.4 → −2.0 dB; hits' peak-to-average −1.1 → +4.0 dB; stereo side +0.4 → +5.2 dB
- Output, -10.0 dB → 10.0 dB: level −8.3 → +11.7 dB; noise with no input -116 → -97 dBFS
- No measurable change on this signal: Treble Color, Delay, Pitch Color

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA Vocals Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/clarity-vx
tags: ["plugin-knowledge","plugin::waves/clarity-vx","category::restoration","vendor::Waves","fx::VST3: Clarity Vx Mono (Waves)","fx::Clarity Vx Mono","fx::Clarity Vx","fx::VST3: Clarity Vx Stereo (Waves)","fx::Clarity Vx Stereo"]
-->
# Clarity Vx

**Category:** restoration · **Vendor:** Waves

## What it does

Neural-network background-noise reduction optimized for vocal and dialogue recordings, with simple main processing control.

## Usage

- Use early in the chain and back off reduction if breaths, consonants or voice texture become unnatural.

## Controls read in REAPER

138 automatable parameters; 4 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Ambience / Voice: 0.0 to 100.0 (default 0.0)
- Analysis: Double to Single (default Single)
- Output Width: 0.0 to 100.0 (default 100.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Output Width, 0.0 → 100.0: level −0.7 → 0.0 dB; stereo side −52.1 → 0.0 dB
- Ambience / Voice, 0.0 → 100.0: level 0.0 → −41.7 dB; loud-against-quiet gain 0.0 → −13.4 dB; below 80 Hz 0.0 → −63.7 dB; above 8 kHz 0.0 → −56.0 dB; hits' peak-to-average 0.0 → −14.7 dB; stereo side 0.0 → −4.1 dB
- No measurable change on this signal: Analysis

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Clarity Vx Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/clarity-vx-dereverb
tags: ["plugin-knowledge","plugin::waves/clarity-vx-dereverb","category::restoration","vendor::Waves","fx::VST3: Clarity Vx - DeReverb Mono (Waves)","fx::Clarity Vx - DeReverb Mono","fx::Clarity Vx - DeReverb","fx::VST3: Clarity Vx - DeReverb Stereo (Waves)","fx::Clarity Vx - DeReverb Stereo"]
-->
# Clarity Vx - DeReverb

**Category:** restoration · **Vendor:** Waves

## What it does

Neural-network processor that reduces recorded or baked-in reverb around vocals and dialogue using a main reduction control.

## Usage

- Insert early in the chain, before Clarity denoising when both are used, and avoid over-drying the voice.

## Controls read in REAPER

138 automatable parameters; 4 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Main Knob: 0.0 to 100.0 (default 0.0)
- Analysis/Width: Single Stereo to Single Mono (default Single Stereo)
- Presence: 0 % to 100 % (default 50 %)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Analysis/Width, Single Stereo → Single Mono: level 0.0 → −0.7 dB; stereo side 0.0 → −52.1 dB
- Main Knob, 0.0 → 100.0: level 0.0 → −4.5 dB; loud-against-quiet gain 0.0 → +1.6 dB; above 8 kHz 0.0 → −16.2 dB; 80–250 Hz 0.0 → +2.9 dB
- No measurable change on this signal: Presence

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Clarity Vx - DeReverb Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/clarity-vx-dereverb-pro
tags: ["plugin-knowledge","plugin::waves/clarity-vx-dereverb-pro","category::restoration","vendor::Waves","fx::VST3: Clarity Vx - DeReverb Pro Mono (Waves)","fx::Clarity Vx - DeReverb Pro Mono","fx::Clarity Vx - DeReverb Pro","fx::VST3: Clarity Vx - DeReverb Pro Stereo (Waves)","fx::Clarity Vx - DeReverb Pro Stereo"]
-->
# Clarity Vx - DeReverb Pro

**Category:** restoration · **Vendor:** Waves

## What it does

Neural-network voice dereverberation with advanced frequency-region and processing controls for detailed vocal/dialog cleanup.

## Usage

- Place before heavy vocal processing and reduce reverb only until the voice remains natural; audition what is removed.

## Controls read in REAPER

178 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Main Knob: 0.0 to 100.0 (default 0.0)
- Difference: Off to On (default Off)
- Global Bypass: Off to On (default Off)
- Auto Reset: Off to On (default Off)
- Analysis/Width: Single Stereo to Single Mono (default Single Stereo)
- Strength Multiplier: 1.0 to 4.0 (default 1.0)
- Tail Smoothing: 0 ms to 1000 ms (default 0 ms)
- Presence: 0 % to 100 % (default 50 %)
- Band 1 On / Off: Off to On (default On)
- Band 1 Frq: 16 Hz to 21357 Hz (default 45 Hz)
- Band 1 Strength: 0 % to 200 % (default 100 %)
- Band 1 Q: 0.4 to 7.0 (default 0.7)
- Band 1 Solo: Off to On (default Off)
- Band 2 On / Off: Off to On (default On)
- Band 2 Frq: 16 Hz to 21357 Hz (default 125 Hz)
- Band 2 Strength: 0 % to 200 % (default 100 %)
- Band 2 Q: 0.4 to 7.0 (default 0.7)
- Band 2 Solo: Off to On (default Off)
- Band 3 On / Off: Off to On (default On)
- Band 3 Frq: 16 Hz to 21357 Hz (default 325 Hz)
- Band 3 Strength: 0 % to 200 % (default 100 %)
- Band 3 Q: 0.4 to 7.0 (default 0.7)
- Band 3 Solo: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Analysis/Width, Single Stereo → Single Mono: level 0.0 → −0.7 dB; stereo side 0.0 → −52.1 dB
- Output Volume Left, -Inf → 24.0 dB: silent at its lowest setting
- Output Volume Right, -Inf → 24.0 dB: silent at its lowest setting
- Output Width, 0.0 → 100.0: level −0.7 → 0.0 dB; stereo side −52.1 → 0.0 dB
- Main Knob, 0.0 → 100.0: level 0.0 → −4.2 dB; loud-against-quiet gain 0.0 → +1.4 dB; above 8 kHz 0.0 → −14.1 dB; 80–250 Hz 0.0 → +2.7 dB
- Difference, Off → On: silent at its highest setting
- No measurable change on this signal: Presence, Strength Multiplier, Tail Smoothing, Band 1 On / Off, Band 1 Frq, Band 1 Strength, Band 1 Q, Band 2 On / Off, Band 2 Frq, Band 2 Strength, Band 2 Q

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Clarity Vx - DeReverb Pro Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/clarity-vx-pro
tags: ["plugin-knowledge","plugin::waves/clarity-vx-pro","category::restoration","vendor::Waves","fx::VST3: Clarity Vx Pro Mono (Waves)","fx::Clarity Vx Pro Mono","fx::Clarity Vx Pro","fx::VST3: Clarity Vx Pro Stereo (Waves)","fx::Clarity Vx Pro Stereo"]
-->
# Clarity Vx Pro

**Category:** restoration · **Vendor:** Waves

## What it does

Neural-network voice/background separation with advanced band controls, sensitivity and reflection handling.

## Usage

- Audition removed ambience and adjust processing by region when broad noise reduction damages consonants.

## Controls read in REAPER

186 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Ambience / Voice: -100.0 to 100.0 (default 0.0)
- Analysis: Double to Single (default Single)
- Sensitivity: Normal to High (default Normal)
- Reflections: 0.0 ms to 1000.0 ms (default 0.0 ms)
- Master Process On/Off: Off to On (default On)
- Ambience Gate Mix: 0.0 % to 100.0 % (default 0.0 %)
- Threshold Close dB: -90.0 dB to 0.0 dB (default -37.0 dB)
- Threshold Open dB: -90.0 dB to 0.0 dB (default -32.0 dB)
- Attack: 0.0 ms to 500.0 ms (default 15.0 ms)
- Release: 0.0 ms to 500.0 ms (default 15.0 ms)
- Band 1 Process: 0.0 % to 100.0 % (default 100.0 %)
- Band 1 Solo: Solo1 OFF to Solo1 ON (default Solo1 OFF)
- Band 1 Bypass: Byp1 OFF to Byp1 ON (default Byp1 OFF)
- Band 1 Gain: -Inf dB to 24.0 dB (default 0.0 dB)
- Band 1 Delta: Delta1 OFF to Delta1 ON (default Delta1 OFF)
- Crossover Low: 20 Hz to 20000 Hz (default 80 Hz)
- Band 2 Process: 0.0 % to 100.0 % (default 100.0 %)
- Band 2 Solo: Solo2 OFF to Solo2 ON (default Solo2 OFF)
- Band 2 Bypass: Byp2 OFF to Byp2 ON (default Byp2 OFF)
- Band 2 Gain: -Inf dB to 24.0 dB (default 0.0 dB)
- Band 2 Delta: Delta2 OFF to Delta2 ON (default Delta2 OFF)
- Crossover Mid: 20 Hz to 20000 Hz (default 300 Hz)
- Band 3 Process: 0.0 % to 100.0 % (default 100.0 %)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Ambience Gate Mix, 0.0 % → 100.0 %: level 0.0 → −47.8 dB; loud-against-quiet gain 0.0 → −28.4 dB; below 80 Hz 0.0 → −51.0 dB; above 8 kHz 0.0 → −32.9 dB; hits' peak-to-average 0.0 → −14.7 dB; stereo side 0.0 → −3.2 dB
- Band 1 Gain, -Inf dB → 24.0 dB: level −0.6 → +14.8 dB; 250–800 Hz +0.6 → −14.8 dB; 0.8–2.5 kHz +0.6 → −14.8 dB; hits' peak-to-average +4.9 → −0.1 dB
- Band 2 Gain, -Inf dB → 24.0 dB: level −1.3 → +17.7 dB; 80–250 Hz −33.2 → +6.3 dB; 0.8–2.5 kHz +1.3 → −17.7 dB; hits' peak-to-average +8.2 → −3.7 dB
- Band 3 Gain, -Inf dB → 24.0 dB: level −0.9 → +16.8 dB; 250–800 Hz −12.1 → +6.9 dB; below 80 Hz +0.9 → −16.8 dB; hits' peak-to-average +0.3 → +4.3 dB
- Band 4 Gain, -Inf dB → 24.0 dB: level −0.9 → +16.6 dB; distortion 0.18 → 0.000 %; below 80 Hz +0.9 → −16.6 dB; 80–250 Hz +0.9 → −16.6 dB; hits' peak-to-average −0.1 → +12.0 dB
- Output Volume Left, -Inf → 24.0 dB: silent at its lowest setting
- Output Volume Right, -Inf → 24.0 dB: silent at its lowest setting
- Output Width, 0.0 → 100.0: level −0.7 → 0.0 dB; stereo side −52.1 → 0.0 dB
- No measurable change on this signal: Sensitivity, Threshold Close dB, Threshold Open dB, Attack, Release, Crossover Low, Crossover Mid, Crossover High, Crossover High 2

**With Threshold Close dB at -24.3 dB, Threshold Open dB at -24.3 dB** (so it works on this signal): passes the signal unchanged (difference below −80 dB).

- Ambience Gate Mix, 0.0 % → 100.0 %: level 0.0 → −17.4 dB; loud-against-quiet gain 0.0 → −38.9 dB; below 80 Hz 0.0 → −51.1 dB; 0.8–2.5 kHz 0.0 → −46.8 dB; hits' peak-to-average 0.0 → −14.7 dB; stereo side 0.0 → +1.5 dB
- Band 1 Gain, -Inf dB → 24.0 dB: level −0.6 → +14.8 dB; 250–800 Hz +0.6 → −14.8 dB; 0.8–2.5 kHz +0.6 → −14.8 dB; hits' peak-to-average +4.8 → −0.0 dB
- Band 2 Gain, -Inf dB → 24.0 dB: level −1.3 → +17.7 dB; 80–250 Hz −33.3 → +6.3 dB; 0.8–2.5 kHz +1.3 → −17.7 dB; hits' peak-to-average +8.0 → −3.7 dB
- No measurable change on this signal: Attack, Release

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Clarity Vx Pro Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/clavinet
tags: ["plugin-knowledge","plugin::waves/clavinet","category::instrument","vendor::Waves","fx::VST3i: Clavinet Stereo (Waves)","fx::Clavinet Stereo","fx::Clavinet"]
-->
# Clavinet

**Category:** instrument · **Vendor:** Waves

## What it does

Sample-based clavinet instrument capturing the string-and-pickup keyboard sound, with tone, amp and effects shaping.

## Usage

- Choose the core pickup/tone balance first, then add rhythmic modulation to suit the part.

## Controls read in REAPER

166 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Tune: -100 to 100 (default 0)
- Wah Direction: Up to Down (default Up)
- Wah Range: 0.0 to 100.0 (default 35.1)
- Wah Speed: 0.0 to 100.0 (default 60.0)
- Wah Sens: 0.0 to 100.0 (default 80.0)
- Limiter On/off: Off to On (default Off)
- Mute: Un-Muted to Muted (default Un-Muted)
- Fx On/off: Off to On (default On)
- Reverb On/off: Off to On (default Off)
- Chorus On/off: Off to On (default Off)
- Phaser On/off: Off to On (default Off)
- Wah On/off: Off to On (default Off)
- Phaser Rate: 1/32T to 22.00 (default 0.18)
- Mic Type: Cond to Dyn (default Cond)
- Comp: 0.0% to 100.0% (default 0.0%)
- Amp Drive: 0.0% to 100.0% (default 0.0%)
- Amp On/off: Off to On (default Off)
- Bass: -50.0 to 50.0 (default 0.0)
- Mid: -50.0 to 50.0 (default 0.0)
- Treble: -50.0 to 50.0 (default 0.0)
- Vel Curve: -50.0 to 50.0 (default 0.0)
- Main: 0.0 to 100.0 (default 90.0)
- Reverb Predelay: 0 ms to 500 ms (default 0 ms)
- Key Up: 0.0 to 100.0 (default 12.0)

## Measured in REAPER

One instance playing a MIDI part (C4, C2, C6, then a C–G–E chord, one second each at velocity 100), rendered at 44.1 kHz.

**As loaded:** makes no sound from MIDI notes as loaded (it needs a sample, patch or library first, or other notes).

**Fed the audio test signal instead of notes:** passes the audio through unchanged.

**One control at a time, lowest → highest:**

- Still silent at both ends of: Tune, Wah Range, Wah Speed, Wah Sens, Reverb On/off, Phaser Rate, Mic Type, Amp Drive, Bass, Mid, Treble

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: Clavinet Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/codex
tags: ["plugin-knowledge","plugin::waves/codex","category::instrument","vendor::Waves","fx::VST3i: CODEX Stereo (Waves)","fx::CODEX Stereo","fx::CODEX"]
-->
# CODEX

**Category:** instrument · **Vendor:** Waves

## What it does

Polyphonic wavetable synthesizer using granular wavetable generation, modulation, filtering and integrated effects.

## Usage

- Start from a simple patch and limit polyphony if layered sounds cause excessive CPU use.

## Controls read in REAPER

307 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Osc2 Formant: -100.0 to 100.0 (default 37.0)
- Retrigger: Off to On (default Off)
- Osc2 End: 1 to 64 (default 64)
- Osc2 Start: 1.0 to 64.0 (default 1.0)
- Osc2 Rate: Off to 100.0 (default 51.1)
- Osc2 Rate Sync: Off to 1/32 (default Off)
- Osc1 Rate: Off to 100.0 (default 42.6)
- Osc1 Rate Sync: Off to 1/32 (default Off)
- Osc1 Start: 1.0 to 64.0 (default 6.0)
- Osc1 End: 1 to 64 (default 1)
- Mono: Off to On (default Off)
- Osc1 Formant: -100.0 to 100.0 (default -6.0)
- Seq Retrigger: Off to On (default Off)
- Hold: Off to On (default Off)
- Osc2 Resolution: 0.0 to 100.0 (default 100.0)
- Osc1 Resolution: 0.0 to 100.0 (default 35.4)
- Osc1 Mid: 1 to 64 (default 60)
- Osc1 Table: F01_ClassicRes to F64_Nothing (default F36_Marinada)
- VCA Punch: Off to On (default Off)
- Mod6 On/Off: Off to On (default On)
- Mod5 On/Off: Off to On (default On)
- Mod4 On/Off: Off to On (default On)
- Mod3 On/Off: Off to On (default On)
- Mod2 On/Off: Off to On (default On)

## Measured in REAPER

One instance playing a MIDI part (C4, C2, C6, then a C–G–E chord, one second each at velocity 100), rendered at 44.1 kHz.

**As loaded:** sounds on C2 (−25 dBFS RMS), C4 (−18 dBFS RMS), C6 (−19 dBFS RMS), the chord (−13 dBFS RMS); peak -0.4 dBFS; strongest partial does not follow the played note (drum, noise or fixed-pitch sound); reaches full level about 10 ms after the note starts; holds its level while the note is held; still sounding 1.9 s after the notes end; stereo output (side −6 dB against the middle).

**Fed the audio test signal instead of notes:** passes the audio through unchanged.

**One control at a time, lowest → highest:**

- Osc2 Rate, Off → 100.0: brightness (spectral centre) 2343 → 2981 Hz; attack 225 → 200 ms
- Osc2 Resolution, 0.0 → 100.0: brightness (spectral centre) 4099 → 2835 Hz; attack 225 → 10 ms
- Osc1 Resolution, 0.0 → 100.0: level -12 → -13 dBFS
- No measurable change on these notes: Osc2 Rate Sync, Osc1 Rate, Osc1 Rate Sync, Osc1 Mid, VCA Punch, Osc2 Type, Osc1 Type, Arp Rate

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: CODEX Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cosmos-sample-finder
tags: ["plugin-knowledge","plugin::waves/cosmos-sample-finder","category::utility","vendor::Waves","fx::VST3i: COSMOS Sample Finder Stereo (Waves)","fx::COSMOS Sample Finder Stereo","fx::COSMOS Sample Finder"]
-->
# COSMOS Sample Finder

**Category:** utility · **Vendor:** Waves

## What it does

Analyzes local audio samples and organizes them by characteristics such as instrument, BPM, key and loop type, with

## Usage

- Index only the folders you need, then verify suggested tags and preview samples before using them.

## Controls read in REAPER

133 automatable parameters, none of them a control of its own with a readable value: it is set in its own window.

## Measured in REAPER

One instance playing a MIDI part (C4, C2, C6, then a C–G–E chord, one second each at velocity 100), rendered at 44.1 kHz.

**As loaded:** makes no sound from MIDI notes as loaded (it needs a sample, patch or library first, or other notes).

**Fed the audio test signal instead of notes:** passes the audio through unchanged.

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: COSMOS Sample Finder Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cr8-sampler
tags: ["plugin-knowledge","plugin::waves/cr8-sampler","category::instrument","vendor::Waves","fx::VST3i: CR8 Sampler Stereo (Waves)","fx::CR8 Sampler Stereo","fx::CR8 Sampler"]
-->
# CR8 Sampler

**Category:** instrument · **Vendor:** Waves

## What it does

Creative sampler supporting stacked samples, synchronized loops, one-shots and sound-shaping modulation.

## Usage

- Check sample start/end and loop boundaries first, then add layers without losing headroom.

## Controls read in REAPER

516 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Global Tune: -24 Semitones to 24 Semitones (default 0 Semitones)
- Global Fine Tune: -100 Cents to 100 Cents (default 0 Cents)
- Global Bend Range: 0 Semitones to 48 Semitones (default 4 Semitones)
- Global Voices: 1 to 16 (default 8)
- Global Glide Time: 0.1 ms to 5000.0 ms (default 99.5 ms)
- Global Output: -80.0 dB to 12.0 dB (default 0.0 dB)
- ADSR1 Attack: 0.1 ms to 10000.0 ms (default 1.5 ms)
- ADSR1 Attack Curve: 0.1 to 10.0 (default 0.5)
- ADSR1 Decay: 0.1 ms to 10000.0 ms (default 50.1 ms)
- ADSR1 Decay Curve: 0.1 to 10.0 (default 0.5)
- ADSR1 Sustain: 0.000 to 1.000 (default 1.000)
- ADSR1 Release: 0.1 ms to 10000.0 ms (default 5.0 ms)
- ADSR1 Release Curve: 0.1 to 10.0 (default 0.5)
- ADSR1 Legato: On to Off (default Off)
- ADSR1 Velocity: -100 % to 100 % (default 40 %)
- ADSR2 Attack: 0.1 ms to 10000.0 ms (default 1.5 ms)
- ADSR2 Attack Curve: 0.1 to 10.0 (default 0.5)
- ADSR2 Decay: 0.1 ms to 10000.0 ms (default 50.1 ms)
- ADSR2 Decay Curve: 0.1 to 10.0 (default 0.5)
- ADSR2 Sustain: 0.000 to 1.000 (default 1.000)
- ADSR2 Release: 0.1 ms to 10000.0 ms (default 5.0 ms)
- ADSR2 Release Curve: 0.1 to 10.0 (default 0.5)
- ADSR2 Legato: On to Off (default Off)
- ADSR2 Velocity: -100 % to 100 % (default 40 %)

## Measured in REAPER

One instance playing a MIDI part (C4, C2, C6, then a C–G–E chord, one second each at velocity 100), rendered at 44.1 kHz.

**As loaded:** makes no sound from MIDI notes as loaded (it needs a sample, patch or library first, or other notes).

**Fed the audio test signal instead of notes:** passes the audio through unchanged.

**One control at a time, lowest → highest:**

- Still silent at both ends of: Global Tune, Global Fine Tune, Global Bend Range, Global Glide Time, Global Output, ADSR1 Attack, ADSR1 Attack Curve, ADSR1 Decay, ADSR1 Decay Curve, ADSR1 Sustain, ADSR1 Release

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: CR8 Sampler Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/curves-aq
tags: ["plugin-knowledge","plugin::waves/curves-aq","category::eq","vendor::Waves","fx::VST3: Curves AQ Mono (Waves)","fx::Curves AQ Mono","fx::Curves AQ","fx::VST3: Curves AQ Stereo (Waves)","fx::Curves AQ Stereo"]
-->
# Curves AQ

**Category:** eq · **Vendor:** Waves

## What it does

Learns audio content and proposes tailored spectral target curves, combining static/dynamic EQ with tonal and sidechain unmasking controls.

## Usage

- Learn from a representative passage, compare candidate curves, and reduce processing strength when the original already fits the mix.

## Controls read in REAPER

236 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input Gain: -Inf to 24.0dB (default 0.0dB)
- Output Gain: -Inf to 24.0dB (default 0.0dB)
- Limiter On/Off: Off to On (default On)
- Tilt Gain: -16 dB to 16 dB (default 0 dB)
- Tilt Type: ALL to Brink (default ALL)
- Tilt Frequency: 300 Hz to 3000 Hz (default 1000 Hz)
- Shape: 0.0 % to 100.0 % (default 0.0 %)
- Cut Global Mix: 0 to 100 (default 100)
- Boost Global Mix: 0 to 100 (default 100)
- Main Knob: 0 Percent to 100 Percent (default 50 Percent)
- Delta/Diff Cut: Off to On (default Off)
- Delta/Diff Boost: Off to On (default Off)
- Precision: 0.0 to 100.0 (default 30.0)
- Attack: 0.0 ms to 1000.0 ms (default 50.0 ms)
- Release: 0.0 ms to 1000.0 ms (default 100.0 ms)
- Stereo Mode: Link to M/S (default Link)
- Make Up Gain On/Off: Off to On (default On)
- Mix: 0.0% to 100.0% (default 100.0%)
- HPF Frequency: 20 Hz to 20000 Hz (default 20 Hz)
- LPF Frequency: 20 Hz to 20000 Hz (default 20000 Hz)
- Offset: -100 to 100 (default 0)
- Phase Flip: Off to On (default Off)
- HP Slope: 24 dB/Oct to 72 dB/Oct (default 48 dB/Oct)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.1 dB on the quiet noise and −0.1 dB on the loud noise; tone, relative to its overall level: −1.4 dB above 8 kHz, −1.1 dB 2.5–8 kHz, +1.0 dB below 80 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +2.8 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Gain, -Inf → 24.0dB: silent at its lowest setting
- Output Gain, -Inf → 24.0dB: silent at its lowest setting
- Tilt Gain, -16 dB → 16 dB: level +1.1 → +0.1 dB; above 8 kHz −7.6 → +3.8 dB; 2.5–8 kHz −6.9 → +1.9 dB; hits' peak-to-average +0.8 → +4.3 dB
- Cut Global Mix, 0 → 100: hits' peak-to-average +0.7 → +2.8 dB
- Attack, 0.0 ms → 1000.0 ms: hits' peak-to-average +3.6 → +0.7 dB
- Make Up Gain On/Off, Off → On: level −0.7 → +0.2 dB
- Mix, 0.0% → 100.0%: hits' peak-to-average 0.0 → +3.0 dB
- HPF Frequency, 20 Hz → 20000 Hz: level +0.1 → −2.3 dB; distortion 0.001 → 795 %; below 80 Hz +0.9 → −116.2 dB; 80–250 Hz +0.9 → −110.8 dB; hits' peak-to-average +2.8 → +14.2 dB
- LPF Frequency, 20 Hz → 20000 Hz: level −11.6 → +0.2 dB; loud-against-quiet gain −2.0 → −0.1 dB; distortion 82 → 0.001 %; 250–800 Hz −96.6 → +0.4 dB; 0.8–2.5 kHz −91.3 → −0.3 dB; hits' peak-to-average −3.0 → +2.8 dB
- No measurable change on this signal: Tilt Type, Tilt Frequency, Shape, Boost Global Mix, Release, Stereo Mode, Node 1 Frequency, Node 2 Frequency

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Curves AQ Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/curves-aq-live
tags: ["plugin-knowledge","plugin::waves/curves-aq-live","category::eq","vendor::Waves","fx::VST3: Curves AQ Live Mono (Waves)","fx::Curves AQ Live Mono","fx::Curves AQ Live","fx::VST3: Curves AQ Live Stereo (Waves)","fx::Curves AQ Live Stereo"]
-->
# Curves AQ Live

**Category:** eq · **Vendor:** Waves

## What it does

Zero-latency Curves AQ adaptive equalizer component with static/dynamic processing and Curve Freeze. Unlike the main component, it has no suggested target curves, limiter or balance control; instrument category is selected manually.

## Usage

- Select the instrument category manually and work from the input curve; use Curve Freeze to prevent changes during pauses.

## Learned notes

**Documented controls (names from the manual, not parameter indices):** Instrument category, Global Processing Amount, Dynamic/Static, Tilt, Offset, Curve Freeze

## Controls read in REAPER

234 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input Gain: -Inf to 24.0dB (default 0.0dB)
- Output Gain: -Inf to 24.0dB (default 0.0dB)
- Tilt Gain: -16 dB to 16 dB (default 0 dB)
- Tilt Type: ALL to Brink (default ALL)
- Tilt Frequency: 300 Hz to 3000 Hz (default 1000 Hz)
- Shape: 0.0 % to 100.0 % (default 0.0 %)
- Cut Global Mix: 0 to 100 (default 100)
- Boost Global Mix: 0 to 100 (default 100)
- Main Knob: 0 Percent to 100 Percent (default 50 Percent)
- Delta/Diff Cut: Off to On (default Off)
- Delta/Diff Boost: Off to On (default Off)
- Precision: 0.0 to 100.0 (default 30.0)
- Attack: 0.0 ms to 1000.0 ms (default 50.0 ms)
- Release: 0.0 ms to 1000.0 ms (default 100.0 ms)
- Make Up Gain On/Off: Off to On (default On)
- Mix: 0.0% to 100.0% (default 100.0%)
- HPF Frequency: 20 Hz to 20000 Hz (default 20 Hz)
- LPF Frequency: 20 Hz to 20000 Hz (default 20000 Hz)
- Offset: -100 to 100 (default 0)
- Phase Flip: Off to On (default Off)
- HP Slope: 24 dB/Oct to 72 dB/Oct (default 48 dB/Oct)
- LP Slope: 24 dB/Oct to 72 dB/Oct (default 48 dB/Oct)
- Node 1 On/Off: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone, relative to its overall level: −1.4 dB above 8 kHz, +1.1 dB below 80 Hz, −1.1 dB 2.5–8 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +3.1 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Gain, -Inf → 24.0dB: silent at its lowest setting
- Output Gain, -Inf → 24.0dB: silent at its lowest setting
- Tilt Gain, -16 dB → 16 dB: level +0.9 → +0.3 dB; above 8 kHz −7.2 → +3.6 dB; 2.5–8 kHz −6.7 → +1.8 dB; hits' peak-to-average +1.3 → +4.8 dB
- Cut Global Mix, 0 → 100: hits' peak-to-average +1.0 → +3.2 dB
- Attack, 0.0 ms → 1000.0 ms: hits' peak-to-average +3.5 → +1.5 dB
- Release, 0.0 ms → 1000.0 ms: level +0.3 → −0.3 dB; hits' peak-to-average +1.4 → +3.0 dB
- Make Up Gain On/Off, Off → On: level −0.7 → −0.0 dB
- Mix, 0.0% → 100.0%: hits' peak-to-average 0.0 → +3.1 dB
- HPF Frequency, 20 Hz → 20000 Hz: level +0.0 → −2.6 dB; distortion 0.001 → 1541 %; below 80 Hz +1.0 → −115.7 dB; 80–250 Hz +1.0 → −109.9 dB; hits' peak-to-average +3.1 → +14.4 dB
- LPF Frequency, 20 Hz → 20000 Hz: level −11.5 → −0.1 dB; loud-against-quiet gain −2.1 → −0.1 dB; distortion 74 → 0.001 %; 250–800 Hz −96.4 → +0.3 dB; 0.8–2.5 kHz −91.4 → −0.4 dB; hits' peak-to-average −2.5 → +3.2 dB
- No measurable change on this signal: Tilt Type, Tilt Frequency, Shape, Boost Global Mix, Node 1 Frequency, Node 2 Frequency, Node 3 Frequency

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Curves AQ Live Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/curves-equator
tags: ["plugin-knowledge","plugin::waves/curves-equator","category::eq","vendor::Waves","fx::VST3: Curves Equator Mono (Waves)","fx::Curves Equator Mono","fx::Curves Equator","fx::VST3: Curves Equator Stereo (Waves)","fx::Curves Equator Stereo"]
-->
# Curves Equator

**Category:** eq · **Vendor:** Waves

## What it does

Adaptive resonance suppression and frequency unmasking based on an adjustable or captured threshold curve.

## Usage

- Capture representative material and monitor the delta signal to avoid removing desirable instrument tone.

## Controls read in REAPER

262 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Delta/Diff: Off to On (default Off)
- Main Knob: -40.0 to 40.0 (default 10.0)
- Main Knob Sidechain: -40.0 to 40.0 (default 10.0)
- Tilt: -16 dB to 16 dB (default 0 dB)
- Tilt Frequency: 300 Hz to 3000 Hz (default 1000 Hz)
- Precision: 0.0 to 100.0 (default 30.0)
- Attack: 0.0 ms to 1000.0 ms (default 30.0 ms)
- Release: 0.0 ms to 1000.0 ms (default 30.0 ms)
- Stereo Mode: Link to M/S (default Link)
- Mix: 0.0% to 100.0% (default 100.0%)
- Make Up Gain On/Off: Off to On (default On)
- Limiter On/Off: Off to On (default On)
- Curve Smoothing: 0 to 100 (default 0)
- Threshold Rider On/Off: Off to On (default Off)
- Sensitivity: 0.0 to 100.0 (default 10.0)
- Band 1 Cut: 200 % to 0 % (default 100 %)
- Band 2 Cut: 200 % to 0 % (default 100 %)
- Band 3 Cut: 200 % to 0 % (default 100 %)
- Band 4 Cut: 200 % to 0 % (default 100 %)
- Shape: 0.0 % to 100.0 % (default 0.0 %)
- Shape Curves: PINK to FLAT (default PINK)
- Input Gain: -Inf to 24.0dB (default 0.0dB)
- Output Gain: -Inf to 24.0dB (default 0.0dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Gain, -Inf → 24.0dB: silent at its lowest setting
- Output Gain, -Inf → 24.0dB: silent at its lowest setting
- No measurable change on this signal: Tilt Frequency, Attack, Release, Stereo Mode, Mix, Make Up Gain On/Off, Threshold Rider On/Off, Sensitivity, Band 1 Cut, Band 2 Cut, Band 3 Cut, Band 4 Cut, Shape, Shape Curves, Node 1 Frequency

**With Threshold Rider On/Off at about a third of its travel** (so it works on this signal): level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

- Make Up Gain On/Off, Off → On: level −0.6 → −0.1 dB
- Input Gain, -Inf → 24.0dB: silent at its lowest setting
- No measurable change on this signal: Attack, Release, Mix

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Curves Equator Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/curves-equator-live
tags: ["plugin-knowledge","plugin::waves/curves-equator-live","category::eq","vendor::Waves","fx::VST3: Curves Equator Live Mono (Waves)","fx::Curves Equator Live Mono","fx::Curves Equator Live","fx::VST3: Curves Equator Live Stereo (Waves)","fx::Curves Equator Live Stereo"]
-->
# Curves Equator Live

**Category:** eq · **Vendor:** Waves

## What it does

Adaptive resonance suppression and frequency unmasking based on an adjustable or captured threshold curve. Live offers zero latency and Curve Freeze but omits the main component stereo-balance control and limiter.

## Usage

- Capture representative material and monitor the delta signal to avoid removing desirable instrument tone.

## Controls read in REAPER

260 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Delta/Diff: Off to On (default Off)
- Main Knob: -40.0 to 40.0 (default 10.0)
- Main Knob Sidechain: -40.0 to 40.0 (default 10.0)
- Tilt: -16 dB to 16 dB (default 0 dB)
- Tilt Frequency: 300 Hz to 3000 Hz (default 1000 Hz)
- Precision: 0.0 to 100.0 (default 30.0)
- Attack: 0.0 ms to 1000.0 ms (default 30.0 ms)
- Release: 0.0 ms to 1000.0 ms (default 30.0 ms)
- Mix: 0.0% to 100.0% (default 100.0%)
- Make Up Gain On/Off: Off to On (default On)
- Curve Smoothing: 0 to 100 (default 0)
- Threshold Rider On/Off: Off to On (default Off)
- Sensitivity: 0.0 to 100.0 (default 10.0)
- Band 1 Cut: 200 % to 0 % (default 100 %)
- Band 2 Cut: 200 % to 0 % (default 100 %)
- Band 3 Cut: 200 % to 0 % (default 100 %)
- Band 4 Cut: 200 % to 0 % (default 100 %)
- Shape: 0.0 % to 100.0 % (default 0.0 %)
- Shape Curves: PINK to FLAT (default PINK)
- Input Gain: -Inf to 24.0dB (default 0.0dB)
- Output Gain: -Inf to 24.0dB (default 0.0dB)
- Band 1 Solo: Off to On (default Off)
- Band 2 Solo: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Gain, -Inf → 24.0dB: silent at its lowest setting
- Output Gain, -Inf → 24.0dB: silent at its lowest setting
- No measurable change on this signal: Tilt Frequency, Attack, Release, Mix, Make Up Gain On/Off, Threshold Rider On/Off, Sensitivity, Band 1 Cut, Band 2 Cut, Band 3 Cut, Band 4 Cut, Shape, Shape Curves, Node 1 Frequency, Node 1 Gain

**With Threshold Rider On/Off at about a third of its travel** (so it works on this signal): level −0.1 dB on the quiet noise and −0.0 dB on the loud noise; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

- Input Gain, -Inf → 24.0dB: silent at its lowest setting
- No measurable change on this signal: Attack, Release, Mix, Make Up Gain On/Off

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Curves Equator Live Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/curves-resolve
tags: ["plugin-knowledge","plugin::waves/curves-resolve","category::eq","vendor::Waves","fx::VST3: Curves Resolve Mono (Waves)","fx::Curves Resolve Mono","fx::Curves Resolve","fx::VST3: Curves Resolve Stereo (Waves)","fx::Curves Resolve Stereo"]
-->
# Curves Resolve

**Category:** eq · **Vendor:** Waves

## What it does

Sidechain-driven spectral unmasking processor with dynamic or learned/steady reduction workflows.

## Usage

- Insert on the competing backing source and feed the priority source to its sidechain; use only enough reduction to create space.

## Controls read in REAPER

170 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Delta/Diff: Off to On (default Off)
- Freeze: Off to On (default Off)
- Tilt Gain: -16 dB to 16 dB (default 0 dB)
- Tilt Frequency: 300 Hz to 3000 Hz (default 1000 Hz)
- Tilt Type: Tilt to Lo-Tilt (default Tilt)
- HP Slope: 24 dB/Oct to 72 dB/Oct (default 48 dB/Oct)
- LP Slope: 24 dB/Oct to 72 dB/Oct (default 48 dB/Oct)
- HPF Frequency: 20 Hz to 20000 Hz (default 20 Hz)
- LPF Frequency: 20 Hz to 20000 Hz (default 20000 Hz)
- Band 1 Process: 200 % to 0 % (default 100 %)
- Band 2 Process: 200 % to 0 % (default 100 %)
- Band 3 Process: 200 % to 0 % (default 100 %)
- Band 4 Process: 200 % to 0 % (default 100 %)
- Precision: 0.0 to 100.0 (default 30.0)
- Attack: 0.0 ms to 1000.0 ms (default 30.0 ms)
- Release: 0.0 ms to 1000.0 ms (default 30.0 ms)
- Stereo Mode: Link to M/S (default Link)
- Make Up Gain On/Off: Off to On (default Off)
- Limiter On/Off: Off to On (default On)
- Sidechain Audition: Off to On (default Off)
- Input Gain: -Inf to 24.0dB (default 0.0dB)
- Output Gain: -Inf to 24.0dB (default 0.0dB)
- Band 1 Solo: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Gain, -Inf → 24.0dB: silent at its lowest setting
- Output Gain, -Inf → 24.0dB: silent at its lowest setting
- No measurable change on this signal: Tilt Gain, Tilt Frequency, Tilt Type, HPF Frequency, LPF Frequency, Attack, Release, Stereo Mode, Make Up Gain On/Off, Follow Sidechain, Freeze, HP Slope, LP Slope, Band 1 Process, Band 2 Process

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Curves Resolve Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/curves-resolve-live
tags: ["plugin-knowledge","plugin::waves/curves-resolve-live","category::eq","vendor::Waves","fx::VST3: Curves Resolve Live Mono (Waves)","fx::Curves Resolve Live Mono","fx::Curves Resolve Live","fx::VST3: Curves Resolve Live Stereo (Waves)","fx::Curves Resolve Live Stereo"]
-->
# Curves Resolve Live

**Category:** eq · **Vendor:** Waves

## What it does

Sidechain-driven spectral unmasking processor with dynamic or learned/steady reduction workflows. Live has Process Channel selection for linked or selected sidechain content and omits the stereo Balance control.

## Usage

- Insert on the competing backing source and feed the priority source to its sidechain; use only enough reduction to create space.

## Learned notes

**Gotchas:** Live component channel-selection and Balance differences are verified; its exact latency and any further omissions were not established from the installed manual.

## Controls read in REAPER

167 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Delta/Diff: Off to On (default Off)
- Freeze: Off to On (default Off)
- Tilt Gain: -16 dB to 16 dB (default 0 dB)
- Tilt Frequency: 300 Hz to 3000 Hz (default 1000 Hz)
- Tilt Type: Tilt to Lo-Tilt (default Tilt)
- HP Slope: 24 dB/Oct to 72 dB/Oct (default 48 dB/Oct)
- LP Slope: 24 dB/Oct to 72 dB/Oct (default 48 dB/Oct)
- HPF Frequency: 20 Hz to 20000 Hz (default 20 Hz)
- LPF Frequency: 20 Hz to 20000 Hz (default 20000 Hz)
- Band 1 Process: 200 % to 0 % (default 100 %)
- Band 2 Process: 200 % to 0 % (default 100 %)
- Band 3 Process: 200 % to 0 % (default 100 %)
- Band 4 Process: 200 % to 0 % (default 100 %)
- Precision: 0.0 to 100.0 (default 30.0)
- Attack: 0.0 ms to 1000.0 ms (default 30.0 ms)
- Release: 0.0 ms to 1000.0 ms (default 30.0 ms)
- Make Up Gain On/Off: Off to On (default Off)
- Sidechain Audition: Off to On (default Off)
- Input Gain: -Inf to 24.0dB (default 0.0dB)
- Output Gain: -Inf to 24.0dB (default 0.0dB)
- Band 1 Solo: Off to On (default Off)
- Band 2 Solo: Off to On (default Off)
- Band 3 Solo: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Gain, -Inf → 24.0dB: silent at its lowest setting
- Output Gain, -Inf → 24.0dB: silent at its lowest setting
- No measurable change on this signal: Tilt Gain, Tilt Frequency, Tilt Type, HPF Frequency, LPF Frequency, Attack, Release, Make Up Gain On/Off, Follow Sidechain, Freeze, HP Slope, LP Slope, Band 1 Process, Band 2 Process, Band 3 Process

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Curves Resolve Live Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/dbx-160
tags: ["plugin-knowledge","plugin::waves/dbx-160","category::compressor","vendor::Waves","fx::VST3: dbx-160 Mono (Waves)","fx::dbx-160 Mono","fx::dbx-160","fx::VST3: dbx-160 Stereo (Waves)","fx::dbx-160 Stereo"]
-->
# dbx-160

**Category:** compressor · **Vendor:** Waves

## What it does

Models the dbx 160 VCA compressor's level detection, gain reduction and characteristic punch, with expanded plugin controls.

## Usage

- Use measured threshold reduction and level-matched comparison to preserve low-end body and attacks.

## Controls read in REAPER

149 automatable parameters; 16 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input L/M: -20.0 dB to 20.0 dB (default 0.0 dB)
- Input R/S: -20.0 dB to 20.0 dB (default 0.0 dB)
- Threshold L/M: 0.010 to 3.000 (default 1.000)
- Threshold R/S: 0.010 to 3.000 (default 1.000)
- Compression L/M: 1.00 to inf (default 4.00)
- Compression R/S: 1.00 to inf (default 4.00)
- Output L: -20.0 to 20.0 (default 0.0)
- Output R: -20.0 to 20.0 (default 0.0)
- Mix L/M: 0.0% to 100.0% (default 100.0%)
- Mix R/S: 0.0% to 100.0% (default 100.0%)
- SC-HP L: Off to On (default Off)
- SC-HP R: Off to On (default Off)
- Noise: Off to 100.0 (default Off)
- Comp Mode: STEREO to MS (default STEREO)
- Monitor: LEFT to RIGHT (default STEREO)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.3 dB on the quiet noise and −4.2 dB on the loud noise; so it turns loud input down by 4.5 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.051 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +1.9 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input L/M, -20.0 dB → 20.0 dB: level −19.7 → +9.8 dB; loud-against-quiet gain 0.0 → −8.7 dB; distortion 0.022 → 0.052 %; hits' peak-to-average +0.1 → +11.7 dB
- Input R/S, -20.0 dB → 20.0 dB: level −19.7 → +9.8 dB; loud-against-quiet gain 0.0 → −8.7 dB; distortion 0.022 → 0.052 %; hits' peak-to-average +0.1 → +11.7 dB
- Threshold L/M, 0.010 → 3.000: level −26.0 → +0.3 dB; loud-against-quiet gain −8.8 → 0.0 dB; hits' peak-to-average +18.7 → +0.1 dB
- Threshold R/S, 0.010 → 3.000: level −26.0 → +0.3 dB; loud-against-quiet gain −8.8 → 0.0 dB; hits' peak-to-average +18.7 → +0.1 dB
- Compression L/M, 1.00 → inf: loud-against-quiet gain −0.1 → −6.0 dB; hits' peak-to-average +0.1 → +2.3 dB
- Compression R/S, 1.00 → inf: loud-against-quiet gain −0.1 → −6.0 dB; hits' peak-to-average +0.1 → +2.3 dB
- Output L, -20.0 → 20.0: level −19.7 → +20.3 dB; noise with no input -216 → -99 dBFS
- Output R, -20.0 → 20.0: level −19.7 → +20.3 dB; noise with no input -216 → -99 dBFS
- Mix L/M, 0.0% → 100.0%: loud-against-quiet gain 0.0 → −4.5 dB; hits' peak-to-average +0.1 → +1.9 dB
- Mix R/S, 0.0% → 100.0%: loud-against-quiet gain 0.0 → −4.5 dB; hits' peak-to-average +0.1 → +1.9 dB
- Comp Mode, STEREO → MS: loud-against-quiet gain −4.5 → −2.4 dB
- Noise, Off → 100.0: tail 0 → over 1900 ms; noise with no input -118 → -75 dBFS
- No measurable change on this signal: SC-HP L, SC-HP R

**With Threshold L/M at 0.010, Threshold R/S at 0.010** (so it works on this signal): level −26.0 dB on the quiet noise and −34.8 dB on the loud noise; so it turns loud input down by 8.8 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.042 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +18.7 dB (peaks sharper or body reduced).

- Output L, -20.0 → 20.0: level −46.0 → −6.0 dB; noise with no input -216 → -98 dBFS
- Output R, -20.0 → 20.0: level −46.0 → −6.0 dB; noise with no input -216 → -98 dBFS
- Mix L/M, 0.0% → 100.0%: level −0.1 → −26.0 dB; loud-against-quiet gain 0.0 → −8.8 dB; hits' peak-to-average +0.1 → +18.7 dB
- Mix R/S, 0.0% → 100.0%: level −0.1 → −26.0 dB; loud-against-quiet gain 0.0 → −8.8 dB; hits' peak-to-average +0.1 → +18.7 dB
- Input L/M, -20.0 dB → 20.0 dB: level −31.3 → −20.8 dB; hits' peak-to-average +11.5 → +18.9 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: dbx-160 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/debreath
tags: ["plugin-knowledge","plugin::waves/debreath","category::restoration","vendor::Waves","fx::VST3: DeBreath Mono (Waves)","fx::DeBreath Mono","fx::DeBreath"]
-->
# DeBreath

**Category:** restoration · **Vendor:** Waves

## What it does

Detects breath segments by template matching and separates breath/vocal paths for controlled attenuation and room-tone replacement.

## Usage

- Monitor the detected breath path and retain some natural breaths rather than removing every inhale.

## Controls read in REAPER

141 automatable parameters; 8 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Energy: -64.0 dB to 0.0 dB (default -30.0 dB)
- Breath: 0.0 % to 100.0 % (default 50.0 %)
- Reduction: -Inf dB to 0.0 dB (default -Inf dB)
- Fade Out: 0.1 ms to 200.0 ms (default 5.0 ms)
- Fade In: 0.1 ms to 200.0 ms (default 5.0 ms)
- Monitor: Voice to Breath (default Voice)
- Room Tone: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); stereo side level −52.1 dB against the middle (narrower).

**One control at a time, lowest → highest, the rest at their defaults:**

- Energy, -64.0 dB → 0.0 dB: level −0.1 → −4.4 dB; loud-against-quiet gain +0.1 → −195.5 dB; below 80 Hz +0.2 → +2.6 dB; 80–250 Hz +0.8 → +2.9 dB
- No measurable change on this signal: Room Tone, Breath, Reduction, Fade Out, Fade In

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: DeBreath Mono (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/deesser
tags: ["plugin-knowledge","plugin::waves/deesser","category::de-esser","vendor::Waves","fx::VST3: DeEsser Mono (Waves)","fx::DeEsser Mono","fx::DeEsser","fx::VST3: DeEsser Stereo (Waves)","fx::DeEsser Stereo"]
-->
# DeEsser

**Category:** de-esser · **Vendor:** Waves

## What it does

Frequency-selective sibilance reduction with detector filtering, split/wide processing and sidechain audition.

## Usage

- Solo the sidechain to identify sibilants, then lower threshold only enough to reduce harshness without a lisp.

## Controls read in REAPER

139 automatable parameters; 6 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Threshold: -80.0 dB to 0.0 dB (default 0.0 dB)
- Freq: 2000 Hz to 16000 Hz (default 5506 Hz)
- SideChain: BandPass to HighPass (default HighPass)
- Audio: Split to Wideband (default Split)
- Monitor: Output to SideChain (default Output)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Threshold, -80.0 dB → 0.0 dB: level −1.9 → 0.0 dB; above 8 kHz −15.9 → 0.0 dB; 2.5–8 kHz −6.1 → 0.0 dB
- No measurable change on this signal: Freq, SideChain, Audio

**With Threshold at -24.1 dB** (so it works on this signal): level 0.0 dB on the quiet noise and −1.3 dB on the loud noise; so it turns loud input down by 1.3 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

- Freq, 2000 Hz → 16000 Hz: loud-against-quiet gain −2.4 → −0.2 dB
- Audio, Split → Wideband: loud-against-quiet gain −1.3 → −5.5 dB; hits' peak-to-average −0.7 → +1.4 dB
- No measurable change on this signal: SideChain

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: DeEsser Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/doppler
tags: ["plugin-knowledge","plugin::waves/doppler","category::stereo-imager","vendor::Waves","fx::VST3: Doppler Stereo (Waves)","fx::Doppler Stereo","fx::Doppler","fx::VST3: Doppler Mono/Stereo (Waves)","fx::Doppler Mono/Stereo"]
-->
# Doppler

**Category:** stereo-imager · **Vendor:** Waves

## What it does

Creates a passing-source Doppler effect with trajectory-dependent pitch, level and air-damping behavior.

## Usage

- Match the travel time and trajectory to the sound event, then check peak level during the closest pass.

## Controls read in REAPER

158 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Start X: -100.0 to 100.0 (default -99.8)
- Start Y: 0.0 to 100.0 (default 7.5)
- End X: -100.0 to 100.0 (default 77.4)
- End Y: 0.0 to 100.0 (default 63.4)
- Bend: -1.00 to 2.00 (default -0.75)
- Track Time: 0.5 Sec to 60.0 Sec (default 10.0 Sec)
- Center Time: 0.5 Sec to 60.0 Sec (default 3.4 Sec)
- Direction: Right to Left to Left to Right (default Right to Left)
- Master Gain: 0 % to 200 % (default 100 %)
- Bypass Gain: Off to On (default Off)
- Master Pan: 0 % to 200 % (default 200 %)
- Bypass Pan: Off to On (default Off)
- Master Pitch: 0 % to 200 % (default 140 %)
- Bypass Pitch: Off to On (default Off)
- Master Air Damp: 0 % to 200 % (default 200 %)
- Bypass Air Damp: Off to On (default Off)
- Master Reverb: 0 % to 200 % (default 10 %)
- Bypass Reverb: Off to On (default Off)
- Out Gain: -12.0 dB to 12.0 dB (default 0.0 dB)
- Trigger Mode: Continuous to Trigger (default Trigger)
- Manual Pad: 0 to 1 (default 1)
- Energy Trig: Off to On (default On)
- Reverb time: 0.10 Sec to 10.00 Sec (default 0.50 Sec)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −15.9 dB on the quiet noise and −6.8 dB on the loud noise; so it turns loud input up by 9.1 dB more than quiet input (expansion or gating); tone, relative to its overall level: −20.0 dB above 8 kHz, −8.7 dB 2.5–8 kHz, −2.8 dB 0.8–2.5 kHz, −2.2 dB below 80 Hz; 0.030 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +2.8 dB (peaks sharper or body reduced); output no longer lines up with the input (pitch, time or heavy processing); rings on for about 320 ms after the input stops; stereo side level +8.1 dB against the middle (wider); left/right balance moved −6.6 dB.

**One control at a time, lowest → highest, the rest at their defaults:**

- Track Time, 0.5 Sec → 60.0 Sec: level −9.5 → −20.3 dB; distortion 116 → 0.56 %; above 8 kHz −8.7 → −22.5 dB; 2.5–8 kHz −3.0 → −10.2 dB; hits' peak-to-average +4.6 → +2.5 dB; left/right balance +1.4 → −6.4 dB
- Center Time, 0.5 Sec → 60.0 Sec: level −15.9 → −20.2 dB; loud-against-quiet gain +9.1 → +1.0 dB; distortion 0.031 → 14 %; below 80 Hz −2.2 → +0.2 dB; above 8 kHz −20.0 → −22.4 dB
- Master Gain, 0 % → 200 %: level −2.8 → −26.6 dB; loud-against-quiet gain +1.0 → +15.6 dB; above 8 kHz −18.8 → −22.8 dB; 2.5–8 kHz −7.6 → −10.1 dB; hits' peak-to-average +1.6 → +3.7 dB; left/right balance −7.7 → −3.7 dB
- Master Pitch, 0 % → 200 %: distortion 0.002 → 0.050 %; tail 100 → 400 ms
- Master Air Damp, 0 % → 200 %: level −14.4 → −15.9 dB; above 8 kHz −4.3 → −20.0 dB; 2.5–8 kHz −2.7 → −8.7 dB
- Master Reverb, 0 % → 200 %: level −16.3 → −1.2 dB; loud-against-quiet gain +9.4 → +3.1 dB; distortion 0.029 → 0.074 %; above 8 kHz −19.7 → −26.5 dB; below 80 Hz −2.2 → −0.7 dB; hits' peak-to-average +2.8 → −0.1 dB; tail 120 → 470 ms; left/right balance −7.5 → +0.3 dB
- Out Gain, -12.0 dB → 12.0 dB: level −27.9 → −3.9 dB
- Trigger Mode, Continuous → Trigger: level −13.0 → −15.9 dB; loud-against-quiet gain +10.2 → +9.1 dB; distortion 4.8 → 0.030 %; above 8 kHz −18.0 → −20.0 dB
- Reverb time, 0.10 Sec → 10.00 Sec: level −16.2 → −15.5 dB; distortion 0.029 → 2.2 %; tail 120 → over 1900 ms; left/right balance −7.5 → −5.8 dB
- Start X, -100.0 → 100.0: level −15.9 → −3.7 dB; loud-against-quiet gain +9.1 → −0.4 dB; distortion 0.030 → 0.94 %; below 80 Hz −2.2 → −0.1 dB; above 8 kHz −20.0 → −22.0 dB
- Start Y, 0.0 → 100.0: level −16.3 → −13.5 dB; loud-against-quiet gain +9.2 → +7.9 dB
- End X, -100.0 → 100.0: level −3.5 → −17.8 dB; loud-against-quiet gain −0.6 → +9.6 dB; distortion 1.1 → 0.042 %; below 80 Hz +1.1 → −2.2 dB; above 8 kHz −22.4 → −20.1 dB; tail 470 → 320 ms; left/right balance +8.0 → −6.4 dB
- End Y, 0.0 → 100.0: level −32.8 → −12.6 dB; loud-against-quiet gain +5.4 → +7.7 dB; distortion 0.069 → 0.024 %; above 8 kHz −22.9 → −20.0 dB; hits' peak-to-average −1.0 → +2.6 dB; left/right balance −0.4 → −7.0 dB
- Bend, -1.00 → 2.00: level −24.5 → −3.4 dB; loud-against-quiet gain +9.9 → −1.7 dB; distortion 0.076 → 1.8 %; below 80 Hz −2.0 → +0.2 dB; 80–250 Hz −0.8 → +0.7 dB; left/right balance −4.5 → −8.2 dB
- No measurable change on this signal: Reverb Bright

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Doppler Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/dorrough
tags: ["plugin-knowledge","plugin::waves/dorrough","category::analyzer","vendor::Waves","fx::VST3: Dorrough Mono (Waves)","fx::Dorrough Mono","fx::Dorrough","fx::VST3: Dorrough Stereo (Waves)","fx::Dorrough Stereo"]
-->
# Dorrough

**Category:** analyzer · **Vendor:** Waves

## What it does

Models Dorrough audio meters showing peak and average level together; surround components meter multichannel signals.

## Usage

- Observe the gap between peak and average to judge dynamics and verify every relevant channel has headroom.

## Controls read in REAPER

145 automatable parameters; 9 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Display Style: Vertical to Arc (default Vertical)
- Display Size: S to XL (default L)
- Delay: 0 Samples to 50000 Samples (default 0 Samples)
- Peak Auto: Off to On (default Off)
- Peak Hold: Off to On (default Off)
- Overs Display: Off to On (default Off)
- Phase Mode: Off to On (default Off)
- Left/Right Mode: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: Delay, Phase Mode, Left/Right Mode, Peak Auto, Peak Hold

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Dorrough Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/dorrough360
tags: ["plugin-knowledge","plugin::waves/dorrough360","category::analyzer","vendor::Waves","fx::VST3: Dorrough360 5.0 (Waves) (5ch)","fx::Dorrough360 5.0","fx::Dorrough360","fx::VST3: Dorrough360 5.1 (Waves) (6ch)","fx::Dorrough360 5.1"]
-->
# Dorrough360

**Category:** analyzer · **Vendor:** Waves

## What it does

Models Dorrough audio meters showing peak and average level together; surround components meter multichannel signals. The component name specifies its 5.0 channel layout. Models Dorrough audio meters showing peak and average level together; surround components meter multichannel signals. The component name specifies its 5.1 channel layout.

## Usage

- Observe the gap between peak and average to judge dynamics and verify every relevant channel has headroom.

## Controls read in REAPER

148 automatable parameters; 12 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Display Style: Vertical to Arc (default Vertical)
- Display Size: S to XL (default L)
- Delay: 0 Samples to 50000 Samples (default 0 Samples)
- Peak Auto: Off to On (default Off)
- Peak Hold: Off to On (default Off)
- Overs Display: Off to On (default Off)
- Surround Format: DTS to Film (default DTS)
- SumDiff1: L vs R to Ls+Rs vs C (default L vs R)
- SumDiff2: L vs R to Ls+Rs vs C (default Ls vs Rs)
- Phase1: L vs R to Ls vs Rs (default L vs R)
- Phase2: L vs R to Ls vs Rs (default Ls vs Rs)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: Delay, Peak Auto, Peak Hold, Surround Format, SumDiff1, SumDiff2, Phase1, Phase2

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Dorrough360 5.0 (Waves) (5ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/doubler2
tags: ["plugin-knowledge","plugin::waves/doubler2","category::modulation","vendor::Waves","fx::VST3: Doubler2 Mono (Waves)","fx::Doubler2 Mono","fx::Doubler2","fx::VST3: Doubler2 Stereo (Waves)","fx::Doubler2 Stereo","fx::VST3: Doubler2 Mono/Stereo (Waves)","fx::Doubler2 Mono/Stereo"]
-->
# Doubler2

**Category:** modulation · **Vendor:** Waves

## What it does

Creates two additional voices with independent gain, pan, delay and pitch detuning for thickening and widening.

## Usage

- Keep generated voices quieter than the dry source and check mono cancellation.

## Controls read in REAPER

168 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Master Gain: -24.0 dB to 0.0 dB (default 0.0 dB)
- Feedback HiPass: 16 Hz to 21357 Hz (default 16 Hz)
- ResetLFO: 0 to 1 (default 0)
- Range: 80Hz to 20Hz (default 80Hz)
- AlignDirect: No to Yes (default No)
- Direct OnOff: Off to On (default On)
- Direct Gain: -48.0 dB to 0.0 dB (default 0.0 dB)
- Direct Pan: -45.0 Deg to 45.0 Deg (default 0.0 Deg)
- EQLowOnOff: Off to On (default On)
- EQLowGain: -88.0 dB to 12.0 dB (default 0.0 dB)
- EQLowFrq: 16 Hz to 21357 Hz (default 101 Hz)
- EQHighOnOff: Off to On (default On)
- EQHighGain: -88.0 dB to 12.0 dB (default 4.1 dB)
- EQHighFrq: 16 Hz to 21357 Hz (default 1306 Hz)
- Voice1 OnOff: Off to On (default On)
- Voice1 Gain: -48.0 dB to 0.0 dB (default -6.0 dB)
- Voice1 Pan: -45.0 Deg to 45.0 Deg (default -45.0 Deg)
- Voice1 Delay: 0.0 ms to 100.0 ms (default 9.4 ms)
- Voice1 Feedback: 0 % to 100 % (default 0 %)
- Voice1 Octaver: Off to On (default Off)
- Voice1 Detune: -100 Cents to 100 Cents (default 6 Cents)
- Voice1 Depth: -200 Cents to 200 Cents (default 0 Cents)
- Voice1 Rate: 0.1 to 400.0 (default 1.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +1.2 dB on the quiet noise and +1.2 dB on the loud noise; tone, relative to its overall level: −1.0 dB 80–250 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +2.3 dB (peaks sharper or body reduced); stereo side level +2.9 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Master Gain, -24.0 dB → 0.0 dB: level −22.8 → +1.2 dB
- Direct Gain, -48.0 dB → 0.0 dB: level −4.8 → +1.2 dB; below 80 Hz −4.9 → −0.8 dB; 80–250 Hz −3.7 → −1.0 dB; stereo side +8.2 → +2.9 dB
- EQLowGain, -88.0 dB → 12.0 dB: level +1.1 → +2.5 dB; 250–800 Hz −0.5 → −2.0 dB; hits' peak-to-average −0.2 → +1.5 dB; stereo side +2.3 → +5.4 dB
- EQHighGain, -88.0 dB → 12.0 dB: level +0.5 → +3.1 dB; 80–250 Hz −0.3 → −3.1 dB; below 80 Hz −0.2 → −2.8 dB; hits' peak-to-average +2.1 → +6.5 dB; stereo side +1.8 → +4.9 dB
- EQHighFrq, 16 Hz → 21357 Hz: level +1.9 → +0.8 dB; tail 0 → 1610 ms; stereo side +3.9 → +2.4 dB
- Voice1 Gain, -48.0 dB → 0.0 dB: level +0.6 → +2.5 dB; 80–250 Hz −0.4 → −1.9 dB; hits' peak-to-average +0.6 → +5.0 dB; stereo side +1.7 → +4.6 dB; left/right balance −1.2 → +2.4 dB
- Voice1 Delay, 0.0 ms → 100.0 ms: hits' peak-to-average +2.9 → +0.1 dB
- Voice1 Feedback, 0 % → 100 %: level +1.2 → +8.0 dB; distortion 0.000 → 4.1 %; below 80 Hz −0.8 → −7.0 dB; above 8 kHz −0.3 → −6.5 dB; tail 0 → over 1900 ms; stereo side +2.9 → +7.0 dB; left/right balance −0.0 → +9.3 dB
- Voice1 Detune, -100 Cents → 100 Cents: hits' peak-to-average +1.1 → +3.6 dB
- Voice2 Gain, -48.0 dB → 0.0 dB: level +0.6 → +2.5 dB; stereo side +1.7 → +4.6 dB; left/right balance +1.1 → −2.4 dB
- No measurable change on this signal: Feedback HiPass, Range, EQLowOnOff, EQLowFrq, EQHighOnOff, Voice1 Depth, Voice1 Rate

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Doubler2 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/doubler4
tags: ["plugin-knowledge","plugin::waves/doubler4","category::modulation","vendor::Waves","fx::VST3: Doubler4 Mono (Waves)","fx::Doubler4 Mono","fx::Doubler4","fx::VST3: Doubler4 Stereo (Waves)","fx::Doubler4 Stereo","fx::VST3: Doubler4 Mono/Stereo (Waves)","fx::Doubler4 Mono/Stereo"]
-->
# Doubler4

**Category:** modulation · **Vendor:** Waves

## What it does

Creates four additional voices with independent gain, pan, delay and pitch detuning for layered doubling.

## Usage

- Add voices gradually and check mono compatibility before relying on the widened image.

## Controls read in REAPER

186 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Master Gain: -24.0 dB to 0.0 dB (default 0.0 dB)
- Feedback HiPass: 16 Hz to 21357 Hz (default 16 Hz)
- ResetLFO: 0 to 1 (default 0)
- Range: 80Hz to 20Hz (default 80Hz)
- AlignDirect: No to Yes (default No)
- Direct OnOff: Off to On (default On)
- Direct Gain: -48.0 dB to 0.0 dB (default 0.0 dB)
- Direct Pan: -45.0 Deg to 45.0 Deg (default 0.0 Deg)
- EQLowOnOff: Off to On (default On)
- EQLowGain: -88.0 dB to 12.0 dB (default 0.0 dB)
- EQLowFrq: 16 Hz to 21357 Hz (default 101 Hz)
- EQHighOnOff: Off to On (default On)
- EQHighGain: -88.0 dB to 12.0 dB (default 4.1 dB)
- EQHighFrq: 16 Hz to 21357 Hz (default 1306 Hz)
- Voice1 OnOff: Off to On (default On)
- Voice1 Gain: -48.0 dB to 0.0 dB (default -6.0 dB)
- Voice1 Pan: -45.0 Deg to 45.0 Deg (default -45.0 Deg)
- Voice1 Delay: 0.0 ms to 100.0 ms (default 9.4 ms)
- Voice1 Feedback: 0 % to 100 % (default 0 %)
- Voice1 Octaver: Off to On (default Off)
- Voice1 Detune: -100 Cents to 100 Cents (default 6 Cents)
- Voice1 Depth: -200 Cents to 200 Cents (default 0 Cents)
- Voice1 Rate: 0.1 to 400.0 (default 1.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +1.1 dB on the quiet noise and +1.2 dB on the loud noise; tone, relative to its overall level: −1.0 dB below 80 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +1.7 dB (peaks sharper or body reduced); stereo side level +2.8 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Master Gain, -24.0 dB → 0.0 dB: level −22.9 → +1.1 dB
- Direct Gain, -48.0 dB → 0.0 dB: level −4.9 → +1.1 dB; below 80 Hz −5.9 → −1.0 dB; 80–250 Hz −3.5 → −0.9 dB; stereo side +8.2 → +2.8 dB
- EQLowGain, -88.0 dB → 12.0 dB: level +1.1 → +2.3 dB; hits' peak-to-average −0.1 → +1.5 dB; stereo side +2.3 → +5.5 dB
- EQHighGain, -88.0 dB → 12.0 dB: level +0.5 → +3.1 dB; 80–250 Hz −0.2 → −2.9 dB; below 80 Hz −0.3 → −2.9 dB; hits' peak-to-average +1.9 → +6.5 dB; stereo side +1.8 → +4.9 dB
- EQHighFrq, 16 Hz → 21357 Hz: level +1.8 → +0.8 dB; tail 0 → 1630 ms; stereo side +3.8 → +2.3 dB
- Voice1 Gain, -48.0 dB → 0.0 dB: level +0.6 → +2.5 dB; 80–250 Hz −0.3 → −1.8 dB; hits' peak-to-average +0.1 → +4.5 dB; stereo side +1.7 → +4.5 dB; left/right balance −1.2 → +2.4 dB
- Voice1 Delay, 0.0 ms → 100.0 ms: hits' peak-to-average +2.5 → −0.4 dB
- Voice1 Feedback, 0 % → 100 %: level +1.1 → +10.5 dB; distortion 0.000 → 5.0 %; below 80 Hz −1.0 → −10.6 dB; above 8 kHz −0.3 → −8.4 dB; hits' peak-to-average +1.7 → −1.6 dB; tail 0 → over 1900 ms; stereo side +2.8 → +7.6 dB
- Voice1 Detune, -100 Cents → 100 Cents: hits' peak-to-average +0.7 → +3.1 dB
- No measurable change on this signal: Feedback HiPass, Range, EQLowOnOff, EQLowFrq, EQHighOnOff, Voice1 Depth, Voice1 Rate, Voice2 Gain

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Doubler4 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/dpr-402
tags: ["plugin-knowledge","plugin::waves/dpr-402","category::de-esser","vendor::Waves","fx::VST3: DPR-402 Mono (Waves)","fx::DPR-402 Mono","fx::DPR-402","fx::VST3: DPR-402 Stereo (Waves)","fx::DPR-402 Stereo"]
-->
# DPR-402

**Category:** de-esser · **Vendor:** Waves

## What it does

Models the BSS DPR-402 compressor, peak limiter and de-esser with flexible detector and processing modes.

## Usage

- Set compression and de-essing separately, checking that reduction does not blunt cymbals or vocal consonants.

## Controls read in REAPER

169 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input L/M: -20.0 dB to 20.0 dB (default 0.0 dB)
- Input R/S: -20.0 dB to 20.0 dB (default 0.0 dB)
- Stereo Mode: Stereo to MS (default Stereo)
- Monitor: LEFT to RIGHT (default STEREO)
- Comp Mode L/M: Comp to De-Ess H.F (default Comp)
- Comp Mode R/S: Comp to De-Ess H.F (default Comp)
- Threshold L/M: -50.0 dB to Out (default Out)
- Threshold R/S: -50.0 dB to Out (default Out)
- Ratio L/M: Out to Inf (default 4.0)
- Ratio R/S: Out to Inf (default 4.0)
- Attack L/M: 50 us to 100 ms (default 1 ms)
- Attack R/S: 50 us to 100 ms (default 1 ms)
- Release L/M: 5 ms to Auto (default 100 ms)
- Release R/S: 5 ms to Auto (default 100 ms)
- De-Ess L/M: Max to Out (default Out)
- De-Ess R/S: Max to Out (default Out)
- Freq L/M: 0.80 kHz to 15.00 kHz (default 15.00 kHz)
- Freq R/S: 0.80 kHz to 15.00 kHz (default 15.00 kHz)
- Peak Lim L/M: -16.0 dB to Out (default Out)
- Peak Lim R/S: -16.0 dB to Out (default Out)
- Peak Lim Attack L/M: Fast to Slow (default Fast)
- Peak Lim Attack R/S: Fast to Slow (default Fast)
- Noise: Off to 100.0 (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.2 dB on the quiet noise and −0.2 dB on the loud noise; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input L/M, -20.0 dB → 20.0 dB: level −20.2 → +19.8 dB
- Input R/S, -20.0 dB → 20.0 dB: level −20.2 → +19.8 dB
- Threshold L/M, -50.0 dB → Out: level −21.5 → −0.2 dB; loud-against-quiet gain −2.3 → 0.0 dB; distortion 0.19 → 0.009 %; hits' peak-to-average +11.9 → +0.4 dB
- Threshold R/S, -50.0 dB → Out: level −21.5 → −0.2 dB; loud-against-quiet gain −2.3 → 0.0 dB; distortion 0.19 → 0.009 %; hits' peak-to-average +11.9 → +0.4 dB
- No measurable change on this signal: Stereo Mode, Comp Mode L/M, Comp Mode R/S, Ratio L/M, Ratio R/S, Attack L/M, Attack R/S, Release L/M, Release R/S, Freq L/M, Freq R/S, Peak Lim Attack L/M, Peak Lim Attack R/S

**With Threshold L/M at about a third of its travel, Threshold R/S at about a third of its travel** (so it works on this signal): level −11.2 dB on the quiet noise and −21.3 dB on the loud noise; so it turns loud input down by 10.0 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.11 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +10.6 dB (peaks sharper or body reduced).

- Ratio L/M, Out → Inf: level −0.2 → −19.4 dB; loud-against-quiet gain 0.0 → −10.3 dB; distortion 0.009 → 0.11 %; hits' peak-to-average +0.4 → +13.8 dB
- Ratio R/S, Out → Inf: level −0.2 → −19.4 dB; loud-against-quiet gain 0.0 → −10.3 dB; distortion 0.009 → 0.11 %; hits' peak-to-average +0.4 → +13.8 dB
- Attack L/M, 50 us → 100 ms: level −14.0 → −5.3 dB; distortion 0.19 → 0.023 %
- Attack R/S, 50 us → 100 ms: level −14.0 → −5.3 dB; distortion 0.19 → 0.023 %
- Release L/M, 5 ms → Auto: level −7.6 → −10.9 dB; distortion 1.2 → 0.062 %; hits' peak-to-average +11.2 → +3.1 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: DPR-402 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ekramer-ba
tags: ["plugin-knowledge","plugin::waves/ekramer-ba","category::multi-effect","vendor::Waves","fx::VST3: EKramer BA Mono (Waves)","fx::EKramer BA Mono","fx::EKramer BA","fx::VST3: EKramer BA Stereo (Waves)","fx::EKramer BA Stereo"]
-->
# EKramer BA

**Category:** multi-effect · **Vendor:** Waves

## What it does

Eddie Kramer Bass Channel combines bass-focused EQ, dynamics and character controls for

## Usage

- Set sensitivity from the loudest notes and adjust tonal character while listening with the kick.

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Sensitivity: -50.0 to 50.0 (default 0.0)
- Meter Switch: Out to In (default Out)
- Bass: Min to Max (default 52.0)
- Treble: Min to Max (default Max)
- Bass Type: Bass 1 to Bass 2 (default Bass 1)
- Compress 1: Min to Max (default 30.0)
- Compress 2: Min to Max (default Min)
- Output 1: -50.0 to 50.0 (default 0.0)
- Output 2: -50.0 to 50.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +7.5 dB on the quiet noise and −1.2 dB on the loud noise; so it turns loud input down by 8.7 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −4.4 dB above 8 kHz, +3.4 dB 0.8–2.5 kHz, −2.4 dB below 80 Hz, −1.5 dB 2.5–8 kHz; 0.38 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +2.1 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Sensitivity, -50.0 → 50.0: level −1.9 → +12.5 dB; loud-against-quiet gain −4.2 → −9.2 dB; distortion 0.079 → 38 %; hits' peak-to-average +1.3 → −8.2 dB
- Bass, Min → Max: level +7.3 → +8.2 dB; 80–250 Hz −1.8 → +2.3 dB; above 8 kHz −3.7 → −6.7 dB
- Treble, Min → Max: level +6.9 → +7.5 dB; 0.8–2.5 kHz −0.7 → +3.4 dB; below 80 Hz −0.4 → −2.4 dB
- Bass Type, Bass 1 → Bass 2: level +7.5 → +6.2 dB; loud-against-quiet gain −8.7 → −4.7 dB; below 80 Hz −2.4 → −7.2 dB; 250–800 Hz 0.0 → +2.2 dB; hits' peak-to-average +2.1 → +4.2 dB
- Compress 1, Min → Max: level +4.4 → +14.0 dB; loud-against-quiet gain −7.8 → −5.5 dB; distortion 0.31 → 0.97 %
- Output 1, -50.0 → 50.0: silent at its lowest setting
- No measurable change on this signal: Compress 2, Output 2

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: EKramer BA Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ekramer-dr
tags: ["plugin-knowledge","plugin::waves/ekramer-dr","category::multi-effect","vendor::Waves","fx::VST3: EKramer DR Mono (Waves)","fx::EKramer DR Mono","fx::EKramer DR","fx::VST3: EKramer DR Stereo (Waves)","fx::EKramer DR Stereo"]
-->
# EKramer DR

**Category:** multi-effect · **Vendor:** Waves

## What it does

Eddie Kramer Drum Channel offers source-specific drum processing combining tone, dynamics and ambience.

## Usage

- Select the drum source mode first and set input sensitivity before adding compression and room character.

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- FX: Min to Max (default Min)
- Meter Switch: Out to In (default Out)
- Sensitivity: -50.0 to 50.0 (default 0.0)
- Treble: 0 to 5 (default 3)
- Compress: Min to Max (default 40.5)
- Drum Type: BD to Room (default BD)
- Bass: 0 to 5 (default 2)
- Gate: -50.0 to 50.0 (default -12.7)
- Output: -50.0 to 50.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.7 dB on the quiet noise and −6.3 dB on the loud noise; so it turns loud input down by 7.0 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −6.8 dB 250–800 Hz, −6.4 dB 80–250 Hz, +4.4 dB 2.5–8 kHz, −3.5 dB below 80 Hz; 0.035 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +5.8 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Sensitivity, -50.0 → 50.0: level −6.9 → +5.8 dB; loud-against-quiet gain −4.2 → −10.2 dB; distortion 0.022 → 19 %; hits' peak-to-average +5.0 → −0.3 dB
- Treble, 0 → 5: level −1.1 → +2.6 dB; loud-against-quiet gain −6.4 → −7.9 dB; below 80 Hz +0.6 → −8.2 dB; 80–250 Hz −2.4 → −11.0 dB; hits' peak-to-average +2.3 → +5.1 dB
- Compress, Min → Max: level +3.0 → −1.8 dB; loud-against-quiet gain −6.0 → −8.1 dB; hits' peak-to-average +4.7 → +7.8 dB
- Drum Type, BD → Room: level +0.7 → +2.5 dB; 250–800 Hz −6.8 → −3.5 dB; 80–250 Hz −6.4 → −3.6 dB
- Bass, 0 → 5: level +0.5 → +2.2 dB; below 80 Hz −7.1 → +2.7 dB; 80–250 Hz −9.5 → −1.8 dB; hits' peak-to-average +8.4 → +0.4 dB
- Output, -50.0 → 50.0: level −17.3 → +18.7 dB
- FX, Min → Max: level +0.7 → +6.5 dB; loud-against-quiet gain −7.0 → −9.0 dB; distortion 0.035 → 0.20 %; hits' peak-to-average +5.8 → +16.5 dB
- Gate, -50.0 → 50.0: level −10.7 → +0.7 dB; loud-against-quiet gain +4.4 → −7.0 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: EKramer DR Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ekramer-fx
tags: ["plugin-knowledge","plugin::waves/ekramer-fx","category::multi-effect","vendor::Waves","fx::VST3: EKramer FX Stereo (Waves)","fx::EKramer FX Stereo","fx::EKramer FX","fx::VST3: EKramer FX Mono/Stereo (Waves)","fx::EKramer FX Mono/Stereo"]
-->
# EKramer FX

**Category:** multi-effect · **Vendor:** Waves

## What it does

Eddie Kramer Effects Channel supplies classic recording-style delay/reverb processing with simple tone and effect controls.

## Usage

- Choose an effect character and blend return level below the point where it clouds the dry source.

## Controls read in REAPER

144 automatable parameters; 11 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- FX Type: Z to H (default Z)
- Sensitivity: Min to Max (default 50.0)
- Meter Switch: Out to In (default Out)
- Output: -50.0 to 50.0 (default 0.0)
- Dly: 50 to 500 (default 272)
- Dly Mix: Min to Max (default 58.0)
- Size: Min to Max (default 41.0)
- Brightness: -50.0 to 50.0 (default 26.7)
- Verb Mix: Min to Max (default 80.0)
- Direct: In to Out (default In)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −1.6 dB on the quiet noise and −1.6 dB on the loud noise; tone flat within 1 dB in every band; 0.53 % harmonic distortion on the 1 kHz sine; rings on for about 1370 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- FX Type, Z → H: level −1.6 → −1.0 dB; tail 1370 → 770 ms
- Sensitivity, Min → Max: level −2.5 → +1.0 dB; distortion 0.000 → 1.2 %; tail 0 → over 1900 ms; stereo side 0.0 → +3.0 dB
- Output, -50.0 → 50.0: level −19.6 → +16.4 dB
- Dly Mix, Min → Max: level −2.2 → +0.9 dB; distortion 0.47 → 1.0 %; tail 920 → over 1900 ms
- Size, Min → Max: tail 1370 → 1650 ms
- Verb Mix, Min → Max: level −1.7 → −1.1 dB; distortion 0.33 → 0.83 %; tail 1370 → 1630 ms; stereo side +0.1 → +2.2 dB
- Dly, 50 → 500: tail 860 → over 1900 ms
- Direct, In → Out: level −1.6 → −14.0 dB; loud-against-quiet gain −0.1 → −1.1 dB; distortion 0.53 → 2.6 %; above 8 kHz −0.1 → −3.8 dB; 80–250 Hz −0.1 → −2.4 dB; tail 1370 → over 1900 ms; stereo side +0.8 → +7.0 dB
- No measurable change on this signal: Brightness

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: EKramer FX Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ekramer-gt
tags: ["plugin-knowledge","plugin::waves/ekramer-gt","category::multi-effect","vendor::Waves","fx::VST3: EKramer GT Stereo (Waves)","fx::EKramer GT Stereo","fx::EKramer GT","fx::VST3: EKramer GT Mono/Stereo (Waves)","fx::EKramer GT Mono/Stereo"]
-->
# EKramer GT

**Category:** multi-effect · **Vendor:** Waves

## What it does

Eddie Kramer Guitar Channel combines guitar-oriented tonal and dynamics processing with studio effects.

## Usage

- Start from a suitable guitar mode and input sensitivity, then check added effects against the rhythm of the part.

## Controls read in REAPER

149 automatable parameters; 16 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Sensitivity: -50.0 to 50.0 (default 0.0)
- Compress: Min to Max (default 50.0)
- Meter Switch: Out to In (default Out)
- Treble 1: 1 to 5 (default 2)
- Treble 2: Min to Max (default 38.9)
- Mid 1: 1 to 5 (default 2)
- Mid 2: Min to Max (default 22.2)
- Output: -50.0 to 50.0 (default 0.0)
- FX: Min to Max (default 50.0)
- Depth: Min to Max (default Min)
- Flange Mix: Min to Max (default Min)
- Guitar Type: Rthm 1 to Lead (default Rthm 1)
- Verb Mix: Min to Max (default 80.0)
- Dly: 50 to 500 (default 138)
- Dly Mix: Min to Max (default 80.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +4.5 dB on the quiet noise and −1.6 dB on the loud noise; so it turns loud input down by 6.1 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: +1.6 dB 2.5–8 kHz, −1.3 dB above 8 kHz; 0.17 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +4.1 dB (peaks sharper or body reduced); rings on for about 220 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Sensitivity, -50.0 → 50.0: level −13.3 → +11.3 dB; loud-against-quiet gain +0.0 → −8.8 dB; distortion 0.044 → 0.26 %; hits' peak-to-average +0.9 → +6.2 dB; tail 390 → 200 ms
- Compress, Min → Max: level +1.4 → +4.7 dB; loud-against-quiet gain −1.1 → −9.3 dB; hits' peak-to-average +1.1 → +6.7 dB; tail 390 → 200 ms
- Treble 1, 1 → 5: level +3.8 → +6.5 dB; loud-against-quiet gain −5.5 → −7.7 dB; above 8 kHz −2.5 → +2.4 dB; below 80 Hz −0.1 → −3.0 dB; hits' peak-to-average +2.8 → +7.0 dB
- Mid 1, 1 → 5: level +3.8 → +6.9 dB; loud-against-quiet gain −5.5 → −8.0 dB; below 80 Hz +0.1 → −3.5 dB; 2.5–8 kHz +0.6 → +4.2 dB; hits' peak-to-average +3.2 → +6.8 dB
- Output, -50.0 → 50.0: level −13.5 → +22.5 dB
- Guitar Type, Rthm 1 → Lead: level +4.5 → +3.9 dB; loud-against-quiet gain −6.1 → −3.5 dB; distortion 0.17 → 0.46 %; 80–250 Hz −0.1 → −2.3 dB; 250–800 Hz −0.6 → −2.1 dB; tail 220 → 970 ms
- Verb Mix, Min → Max: tail 80 → 410 ms
- Dly Mix, Min → Max: level +3.2 → +5.7 dB
- FX, Min → Max: level +3.0 → +7.0 dB; tail 0 → 500 ms
- Dly, 50 → 500: distortion 0.21 → 0.67 %; tail 160 → 670 ms
- No measurable change on this signal: Treble 2, Mid 2, Depth, Flange Mix

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: EKramer GT Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ekramer-vc
tags: ["plugin-knowledge","plugin::waves/ekramer-vc","category::multi-effect","vendor::Waves","fx::VST3: EKramer VC Stereo (Waves)","fx::EKramer VC Stereo","fx::EKramer VC","fx::VST3: EKramer VC Mono/Stereo (Waves)","fx::EKramer VC Mono/Stereo"]
-->
# EKramer VC

**Category:** multi-effect · **Vendor:** Waves

## What it does

Eddie Kramer Vocal Channel combines signature vocal tone, dynamics and studio effects for classic-rock vocal treatment.

## Usage

- Set sensitivity on the loudest phrase and keep effects low enough to preserve consonants.

## Controls read in REAPER

146 automatable parameters; 13 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- FX: Min to Max (default 70.0)
- Dly: 100 ms to 1000 ms (default 138 ms)
- Dly Mix: Min to Max (default 80.0)
- Verb Mix: Min to Max (default 80.0)
- Vocal Type: Vocal 1 to Vocal 2 (default Vocal 1)
- Meter Switch: Out to In (default Out)
- Sensitivity: -50.0 to 50.0 (default -8.3)
- Bass: -50.0 to 50.0 (default 11.2)
- Treble 1: -50.0 to 50.0 (default 8.3)
- Treble 2: Min to Max (default 50.0)
- Compress: Min to Max (default 54.0)
- Output: -50.0 to 50.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +6.9 dB on the quiet noise and −2.0 dB on the loud noise; so it turns loud input down by 8.9 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −4.2 dB below 80 Hz, +2.0 dB 0.8–2.5 kHz, −1.5 dB above 8 kHz, −1.2 dB 80–250 Hz; 0.13 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +2.6 dB (peaks sharper or body reduced); rings on for about 260 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Dly Mix, Min → Max: level +5.7 → +8.1 dB; tail 140 → 300 ms
- Verb Mix, Min → Max: level +6.7 → +7.6 dB; stereo side 0.0 → +2.1 dB
- Vocal Type, Vocal 1 → Vocal 2: level +6.9 → +6.0 dB; distortion 0.13 → 0.62 %; above 8 kHz −1.5 → +1.4 dB; 80–250 Hz −1.2 → −4.0 dB; hits' peak-to-average +2.6 → +6.2 dB; tail 260 → 1690 ms
- Sensitivity, -50.0 → 50.0: level +3.6 → +10.9 dB; loud-against-quiet gain −8.1 → −7.0 dB; distortion 0.075 → 0.31 %
- Bass, -50.0 → 50.0: level +6.3 → +8.9 dB; below 80 Hz −12.6 → +0.1 dB; 80–250 Hz −9.1 → +2.6 dB; hits' peak-to-average +10.2 → −2.4 dB
- Treble 1, -50.0 → 50.0: level +6.6 → +8.5 dB; above 8 kHz −9.1 → +5.2 dB; 250–800 Hz +2.2 → −7.0 dB; hits' peak-to-average −1.9 → +11.5 dB
- Compress, Min → Max: level +0.4 → +10.8 dB; distortion 0.055 → 0.30 %
- Output, -50.0 → 50.0: level −11.1 → +24.9 dB
- FX, Min → Max: level +5.2 → +8.7 dB; tail 0 → 300 ms; stereo side 0.0 → +1.8 dB
- Dly, 100 ms → 1000 ms: distortion 0.13 → 0.93 %; tail 160 → over 1900 ms
- No measurable change on this signal: Treble 2

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: EKramer VC Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/electric-grand-80
tags: ["plugin-knowledge","plugin::waves/electric-grand-80","category::instrument","vendor::Waves","fx::VST3i: Electric Grand 80 Stereo (Waves)","fx::Electric Grand 80 Stereo","fx::Electric Grand 80"]
-->
# Electric Grand 80

**Category:** instrument · **Vendor:** Waves

## What it does

Sample-based electric grand piano capturing hammered-string mechanics and pickup tone, with integrated processing.

## Usage

- Set velocity response to your keyboard before adding amp/effect color.

## Controls read in REAPER

165 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Main: 0.0 to 100.0 (default 100.0)
- Key Up: 0.0 to 100.0 (default 25.0)
- Mechanics: 0.0 to 100.0 (default 25.0)
- Pedal: 0.0 to 100.0 (default 35.0)
- Comp: 0.0% to 100.0% (default 50.0%)
- Sustain Resonance: 0 to 100 (default 35)
- Bass: -50.0 to 50.0 (default 0.0)
- Mid: -50.0 to 50.0 (default 0.0)
- Treble: -50.0 to 50.0 (default 0.0)
- Volume: 0.0 to 10.0 (default 7.0)
- Vel Curve: -50.0 to 50.0 (default 0.0)
- Formant: -12 to 12 (default 0)
- Limiter On/Off: Off to On (default Off)
- FX On/Off: Off to On (default On)
- Tremolo On/Off: Off to On (default On)
- Trem Rate: 1/32T to 28.00 (default 1/16D)
- Trem Depth: 0.0 to 100.0 (default 60.0)
- Autopan On/Off: Off to On (default On)
- Autopan Rate: 1/32T to 28.00 (default 1/2)
- Autopan Depth: 0.0 to 100.0 (default 33.0)
- Phaser On/Off: Off to On (default On)
- Phaser Mix: 0.0% to 100.0% (default 25.0%)
- Phaser Rate: 1/32T to 22.00 (default 0.03)
- Phaser Depth: 0.0 to 100.0 (default 53.5)

## Measured in REAPER

One instance playing a MIDI part (C4, C2, C6, then a C–G–E chord, one second each at velocity 100), rendered at 44.1 kHz.

**As loaded:** makes no sound from MIDI notes as loaded (it needs a sample, patch or library first, or other notes).

**Fed the audio test signal instead of notes:** passes the audio through unchanged.

**One control at a time, lowest → highest:**

- Still silent at both ends of: Sustain Resonance, Bass, Mid, Treble, Volume, Trem Rate, Trem Depth, Autopan Rate, Autopan Depth, Phaser Mix, Phaser Rate

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: Electric Grand 80 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/electric200
tags: ["plugin-knowledge","plugin::waves/electric200","category::instrument","vendor::Waves","fx::VST3i: Electric200 Stereo (Waves)","fx::Electric200 Stereo","fx::Electric200"]
-->
# Electric200

**Category:** instrument · **Vendor:** Waves

## What it does

Sample-based reed electric piano capturing two instruments and their mechanical detail, with tone/effects controls.

## Usage

- Choose the core instrument tone and velocity response first, then add tremolo or other effects in context.

## Controls read in REAPER

168 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Main: 0.0 to 100.0 (default 100.0)
- Instrument: 1 to 2 (default 2)
- Mechanics: 0.0 to 100.0 (default 0.0)
- Key Up: 0.0 to 100.0 (default 0.0)
- Hammer: 0.0 to 100.0 (default 0.0)
- Comp: 0.0% to 100.0% (default 0.0%)
- Amp On/Off: Off to On (default Off)
- Drive: 0.0 to 100.0 (default 0.0)
- Type: A to B (default A)
- Bass: -50.0 to 50.0 (default 0.0)
- Mid: -50.0 to 50.0 (default 0.0)
- Treble: -50.0 to 50.0 (default 0.0)
- Volume: 0.0 to 10.0 (default 6.7)
- Vel Curve: -50.0 to 50.0 (default 0.0)
- Formant: -12 to 12 (default 0)
- Limiter On/Off: Off to On (default Off)
- FX On/Off: Off to On (default Off)
- Tremolo On/Off: Off to On (default Off)
- Trem Rate: 1/32T to 28.00 (default 1/8D)
- Trem Depth: 0.0 to 100.0 (default 0.0)
- Autopan On/Off: Off to On (default Off)
- Autopan Rate: 1/32T to 28.00 (default 1/2)
- Autopan Depth: 0.0 to 100.0 (default 0.0)
- Phaser On/Off: Off to On (default Off)

## Measured in REAPER

One instance playing a MIDI part (C4, C2, C6, then a C–G–E chord, one second each at velocity 100), rendered at 44.1 kHz.

**As loaded:** makes no sound from MIDI notes as loaded (it needs a sample, patch or library first, or other notes).

**Fed the audio test signal instead of notes:** passes the audio through unchanged.

**One control at a time, lowest → highest:**

- Still silent at both ends of: Drive, Type, Bass, Mid, Treble, Volume, Trem Rate, Trem Depth, Autopan Rate, Autopan Depth, Phaser Mix

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: Electric200 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/electric88
tags: ["plugin-knowledge","plugin::waves/electric88","category::instrument","vendor::Waves","fx::VST3i: Electric88 Stereo (Waves)","fx::Electric88 Stereo","fx::Electric88"]
-->
# Electric88

**Category:** instrument · **Vendor:** Waves

## What it does

Sample-based 88-key Mark I electric piano capturing its tine tone, mechanical noise and dynamic character.

## Usage

- Balance the performance's velocity before adding effects so the instrument's soft and hard tones remain expressive.

## Controls read in REAPER

167 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Main: 0.0 to 100.0 (default 100.0)
- Tines: 0.0 to 100.0 (default 0.0)
- Mechanics: 0.0 to 100.0 (default 0.0)
- Key Up: 0.0 to 100.0 (default 0.0)
- Comp: 0.0% to 100.0% (default 0.0%)
- Amp On/Off: Off to On (default Off)
- Drive: 0.0 to 100.0 (default 0.0)
- Mic: Cond to Dyn (default Cond)
- Bass: -50.0 to 50.0 (default 0.0)
- Mid: -50.0 to 50.0 (default 0.0)
- Treble: -50.0 to 50.0 (default 0.0)
- Volume: 0.0 to 10.0 (default 8.0)
- Vel Curve: -50.0 to 50.0 (default 0.0)
- Formant: -12 to 12 (default 0)
- Limiter On/Off: Off to On (default Off)
- FX On/Off: Off to On (default Off)
- Tremolo On/Off: Off to On (default Off)
- Autopan On/Off: Off to On (default Off)
- Phaser On/Off: Off to On (default Off)
- Chorus On/Off: Off to On (default Off)
- Reverb On/Off: Off to On (default Off)
- Trem Rate: 1/32T to 28.00 (default 1/8D)
- Trem Depth: 0.0 to 100.0 (default 0.0)
- Autopan Rate: 1/32T to 28.00 (default 1/2)

## Measured in REAPER

One instance playing a MIDI part (C4, C2, C6, then a C–G–E chord, one second each at velocity 100), rendered at 44.1 kHz.

**As loaded:** makes no sound from MIDI notes as loaded (it needs a sample, patch or library first, or other notes).

**Fed the audio test signal instead of notes:** passes the audio through unchanged.

**One control at a time, lowest → highest:**

- Still silent at both ends of: Drive, Bass, Mid, Treble, Volume, Reverb On/Off, Trem Rate, Trem Depth, Autopan Rate, Autopan Depth, Phaser Mix

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: Electric88 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/element
tags: ["plugin-knowledge","plugin::waves/element","category::instrument","vendor::Waves","fx::VST3i: Element Stereo (Waves)","fx::Element Stereo","fx::Element"]
-->
# Element

**Category:** instrument · **Vendor:** Waves

## What it does

Polyphonic virtual-analog subtractive synthesizer with oscillators, filters, modulation, effects and a sequencer/arpeggiator.

## Usage

- Build from a simple oscillator/filter patch and add modulation deliberately while preserving output headroom.

## Controls read in REAPER

302 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Osc Sub: 0.0 to 100.0 (default 0.0)
- Mod1 Src: LFO1 to Aftertouch (default LFO1)
- Mod1 Dest: Global Pitch to Chorus (default Osc2 PW)
- Mod1 Depth: 0.0 to 100.0 (default 0.0)
- Mod1 Pol: + to - (default -)
- Mod1 Onoff: 0 to 1 (default 1)
- Mod2 Src: LFO1 to Aftertouch (default LFO2)
- Mod2 Dest: Global Pitch to Chorus (default Global Pitch)
- Mod2 Depth: 0.0 to 100.0 (default 0.0)
- Mod2 Pol: + to - (default -)
- Mod2 Onoff: 0 to 1 (default 1)
- Mod3 Src: LFO1 to Aftertouch (default LFO3)
- Mod3 Dest: Global Pitch to Chorus (default VCA)
- Mod3 Depth: 0.0 to 100.0 (default 0.0)
- Mod3 Pol: + to - (default -)
- Mod3 Onoff: 0 to 1 (default 1)
- Mod4 Src: LFO1 to Aftertouch (default LFO4)
- Mod4 Dest: Global Pitch to Chorus (default Pan)
- Mod4 Depth: 0.0 to 100.0 (default 0.0)
- Mod4 Pol: + to - (default -)
- Mod4 Onoff: 0 to 1 (default 1)
- Mod5 Src: LFO1 to Aftertouch (default Env3)
- Mod5 Dest: Global Pitch to Chorus (default Global Pitch)
- Mod5 Depth: 0.0 to 100.0 (default 0.0)

## Measured in REAPER

One instance playing a MIDI part (C4, C2, C6, then a C–G–E chord, one second each at velocity 100), rendered at 44.1 kHz.

**As loaded:** sounds on C2 (−17 dBFS RMS), C4 (−20 dBFS RMS), C6 (−21 dBFS RMS), the chord (−14 dBFS RMS); peak -5.4 dBFS; strongest partial is the played note; reaches full level about 15 ms after the note starts; holds its level while the note is held; fades within about 80 ms of the notes ending; mono output.

**Fed the audio test signal instead of notes:** passes the audio through unchanged.

**One control at a time, lowest → highest:**

- Mod2 Depth, 0.0 → 100.0: level -14 → -19 dBFS; brightness (spectral centre) 2636 → 6492 Hz; attack 15 → 845 ms; strongest partial 65 → 18 Hz
- Mod3 Depth, 0.0 → 100.0: level -14 → -7 dBFS; attack 15 → 150 ms
- Mod4 Depth, 0.0 → 100.0: level -14 → -16 dBFS; stereo side −60 → −8 dB
- Mod5 Depth, 0.0 → 100.0: level -14 → -38 dBFS; brightness (spectral centre) 2636 → 3409 Hz; strongest partial 65 → 6 Hz; level over a held note 0 → −86 dB
- Osc1 Finetune, -100.0 → 100.0: strongest partial 62 → 69 Hz
- No measurable change on these notes: Mod1 Depth, Mod6 Depth, Arp Time, Arp Mode, Osc2 Finetune, Env3 Shape

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: Element Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/emo-d5
tags: ["plugin-knowledge","plugin::waves/emo-d5","category::de-esser","vendor::Waves","fx::VST3: EMO-D5 Mono (Waves)","fx::EMO-D5 Mono","fx::EMO-D5","fx::VST3: EMO-D5 Stereo (Waves)","fx::EMO-D5 Stereo"]
-->
# EMO-D5

**Category:** de-esser · **Vendor:** Waves

## What it does

Five-section dynamics processor combining gate, compressor, leveler, de-esser and limiter with zero-latency operation.

## Usage

- Enable only the needed sections and watch combined reduction so several stages do not overcompress the source.

## Controls read in REAPER

177 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Gate On: Off to On (default Off)
- Gate Thresh: -Inf dB to 0.0 dB (default -Inf dB)
- GateExp: Gate to Exp (default Gate)
- Gate Attack: 0.10 ms to 100.00 ms (default 1.00 ms)
- Gate Rel: 1.0 ms to 1000.0 ms (default 100.0 ms)
- Gate Hold: 0 ms to 10000 ms (default 0 ms)
- Gate Close: -48.0 dB to 0.0 dB (default 0.0 dB)
- Gate Floor: -Inf dB to 0.0 dB (default -Inf dB)
- Gate Int Ext: Int to Ext (default Int)
- Gate Monitor: Off to On (default Off)
- Gate HPF On: Off to On (default Off)
- Gate HPF Freq: 16 Hz to 18000 Hz (default 60 Hz)
- Gate Filter Link: Off to On (default Off)
- Gate LPF On: Off to On (default Off)
- Gate LPF Freq: 16 Hz to 18000 Hz (default 15000 Hz)
- Comp On: Off to On (default Off)
- Comp Thresh: -48.0 dB to 0.0 dB (default 0.0 dB)
- Comp Ratio: 1.00 to 20.00 (default 3.00)
- Comp Knee: Soft to Hard (default Normal)
- Comp Attack: 0.50 ms to 300.00 ms (default 7.00 ms)
- Comp Auto Manual: Manual to Auto (default Manual)
- Comp Rel: 1.0 ms to 3000.0 ms (default 220.0 ms)
- Comp Int Ext: Int to Ext (default Int)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: Gate Thresh, Gate Attack, Gate HPF Freq, Gate LPF Freq, Comp Thresh, Comp Ratio, Comp Knee, Comp Attack, Comp HPF Freq, Comp LPF Freq, Comp Mix, Leveller On, Leveller Thresh, Leveller Range, DeEsser Thresh, DeEsser Type, DeEsser Freq

**With Gate Thresh at about a third of its travel, Comp Thresh at -24.2 dB, Leveller Thresh at -24.2 dB, DeEsser Thresh at -24.2 dB, Limiter Thresh at -24.2 dB, Comp Ratio at 4.03** (so it works on this signal): passes the signal unchanged (difference below −80 dB).

- No measurable change on this signal: Gate Attack, Comp Knee, Comp Attack, Comp Mix, Leveller Range

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: EMO-D5 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/emo-f2
tags: ["plugin-knowledge","plugin::waves/emo-f2","category::filter","vendor::Waves","fx::VST3: EMO-F2 Mono (Waves)","fx::EMO-F2 Mono","fx::EMO-F2","fx::VST3: EMO-F2 Stereo (Waves)","fx::EMO-F2 Stereo"]
-->
# EMO-F2

**Category:** filter · **Vendor:** Waves

## What it does

High-pass/low-pass filter with stereo independent or linked channel controls and zero-latency operation.

## Usage

- Trim unwanted extremes while listening to the full mix, stopping before useful body or air disappears.

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Link Mode: Off to On (default Off)
- HpfOn-L: Off to On (default Off)
- HpfFreq-L: 16 Hz to 21357 Hz (default 60 Hz)
- LpfOn-L: Off to On (default Off)
- LpfFreq-L: 16 Hz to 21357 Hz (default 16000 Hz)
- HpfOn-R: Off to On (default Off)
- HpfFreq-R: 16 Hz to 21357 Hz (default 60 Hz)
- LpfOn-R: Off to On (default Off)
- LpfFreq-R: 16 Hz to 21357 Hz (default 16000 Hz)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- HpfOn-L, Off → On: below 80 Hz 0.0 → −4.9 dB; stereo side 0.0 → +2.7 dB
- LpfOn-L, Off → On: above 8 kHz 0.0 → −2.1 dB
- HpfOn-R, Off → On: below 80 Hz 0.0 → −5.8 dB; stereo side 0.0 → +2.5 dB
- LpfOn-R, Off → On: above 8 kHz 0.0 → −2.1 dB
- No measurable change on this signal: HpfFreq-L, LpfFreq-L, HpfFreq-R, LpfFreq-R

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: EMO-F2 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/emo-generator
tags: ["plugin-knowledge","plugin::waves/emo-generator","category::utility","vendor::Waves","fx::VST3: EMO-Generator Mono (Waves)","fx::EMO-Generator Mono","fx::EMO-Generator","fx::VST3: EMO-Generator Stereo (Waves)","fx::EMO-Generator Stereo"]
-->
# EMO-Generator

**Category:** utility · **Vendor:** Waves

## What it does

Signal generator for studio/live system tests and setup, available independently of the e

## Usage

- Start with output muted or very low and route test signals only to the intended measurement path.

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- On Off: Off to On (default Off)
- Signal Type: Sine to Pink (default Pink)
- Frequency: 20 Hz to 21000 Hz (default 1000 Hz)
- Gain: -120.0 dB to 0.0 dB (default -20.0 dB)
- Routing: Left to Right (default Stereo)
- Phase Flip: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** output is silent.

**One control at a time, lowest → highest, the rest at their defaults:**

- Signal Type, Sine → Pink: silent at both ends
- Frequency, 20 Hz → 21000 Hz: silent at both ends
- Gain, -120.0 dB → 0.0 dB: silent at both ends
- On Off, Off → On: silent at its lowest setting
- Routing, Left → Right: silent at both ends
- Phase Flip, Off → On: silent at both ends

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual (https://www.waves.com/1lib/pdf/plugins/emo-generator.pdf) for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: EMO-Generator Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/emo-q4
tags: ["plugin-knowledge","plugin::waves/emo-q4","category::eq","vendor::Waves","fx::VST3: EMO-Q4 Mono (Waves)","fx::EMO-Q4 Mono","fx::EMO-Q4","fx::VST3: EMO-Q4 Stereo (Waves)","fx::EMO-Q4 Stereo"]
-->
# EMO-Q4

**Category:** eq · **Vendor:** Waves

## What it does

Four-band paragraphic EQ with independent or linked stereo operation and a zero-latency design.

## Usage

- Use the display to locate a problem, then judge restrained EQ moves by ear in context.

## Controls read in REAPER

180 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band1 On/Off-L: Out to In (default In)
- Band1 On/Off-R: Out to In (default In)
- Band1 Type-L: Bell to Low-RShelv (default Bell)
- Band1 Type-R: Bell to Low-RShelv (default Bell)
- Band1 Gain-L: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band1 Gain-R: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band1 Frq-L: 16 Hz to 21357 Hz (default 92 Hz)
- Band1 Frq-R: 16 Hz to 21357 Hz (default 92 Hz)
- Band1 Q-L: 0.05 to 6.50 (default 0.80)
- Band1 Q-R: 0.05 to 6.50 (default 0.80)
- Band2 On/Off-L: Out to In (default In)
- Band2 On/Off-R: Out to In (default In)
- Band2 Type-L: Bell to Low-Shelf (default Bell)
- Band2 Type-R: Bell to Low-Shelf (default Bell)
- Band2 Gain-L: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band2 Gain-R: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band2 Frq-L: 16 Hz to 21357 Hz (default 351 Hz)
- Band2 Frq-R: 16 Hz to 21357 Hz (default 351 Hz)
- Band2 Q-L: 0.05 to 6.50 (default 0.80)
- Band2 Q-R: 0.05 to 6.50 (default 0.80)
- Band3 On/Off-L: Out to In (default In)
- Band3 On/Off-R: Out to In (default In)
- Band3 Type-L: Bell to Hi-Shelf (default Bell)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Band1 Gain-L, -18.0 dB → 18.0 dB: level −3.3 → +11.3 dB; 80–250 Hz −12.2 → +5.1 dB; above 8 kHz +3.3 → −11.3 dB; hits' peak-to-average +11.1 → −3.0 dB
- Band1 Gain-R, -18.0 dB → 18.0 dB: level −3.3 → +11.3 dB; 80–250 Hz −12.2 → +5.1 dB; above 8 kHz +3.3 → −11.3 dB; hits' peak-to-average +11.1 → −3.0 dB
- Band2 Gain-L, -18.0 dB → 18.0 dB: level −4.4 → +11.5 dB; 250–800 Hz −11.9 → +5.3 dB; above 8 kHz +4.1 → −11.2 dB; hits' peak-to-average +3.1 → +1.4 dB
- Band2 Gain-R, -18.0 dB → 18.0 dB: level −4.4 → +11.5 dB; 250–800 Hz −11.9 → +5.3 dB; above 8 kHz +4.1 → −11.2 dB; hits' peak-to-average +3.1 → +1.4 dB
- Band3 Gain-L, -18.0 dB → 18.0 dB: level −3.9 → +11.3 dB; 2.5–8 kHz −11.3 → +4.8 dB; below 80 Hz +3.8 → −11.2 dB; hits' peak-to-average −1.2 → +10.1 dB
- Band3 Gain-R, -18.0 dB → 18.0 dB: level −3.9 → +11.3 dB; 2.5–8 kHz −11.3 → +4.8 dB; below 80 Hz +3.8 → −11.2 dB; hits' peak-to-average −1.2 → +10.1 dB
- Band4 Gain-L, -18.0 dB → 18.0 dB: level −2.7 → +11.2 dB; above 8 kHz −14.3 → +6.0 dB; below 80 Hz +2.7 → −11.2 dB; hits' peak-to-average −1.9 → +11.3 dB
- Band4 Gain-R, -18.0 dB → 18.0 dB: level −2.7 → +11.2 dB; above 8 kHz −14.3 → +6.0 dB; below 80 Hz +2.7 → −11.2 dB; hits' peak-to-average −1.9 → +11.3 dB
- Gain-L, -12.0 dB → 12.0 dB: level −12.0 → +12.0 dB
- No measurable change on this signal: Band1 Type-L, Band1 Type-R, Band2 Type-L, Band2 Type-R, Band3 Type-L, Band3 Type-R, Band4 Type-L, Band4 Type-R

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: EMO-Q4 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/enigma
tags: ["plugin-knowledge","plugin::waves/enigma","category::modulation","vendor::Waves","fx::VST3: Enigma Stereo (Waves)","fx::Enigma Stereo","fx::Enigma","fx::VST3: Enigma Mono/Stereo (Waves)","fx::Enigma Mono/Stereo"]
-->
# Enigma

**Category:** modulation · **Vendor:** Waves

## What it does

Creative modulation processor using a complex filter and feedback network for animated resonant effects.

## Usage

- Move depth and feedback carefully at low monitoring level because rapid depth changes can create loud signals.

## Controls read in REAPER

168 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Rate: 0.01 Hz to 20.00 Hz (default 0.10 Hz)
- Tempo: 0.6 BPM to 1200.0 BPM (default 6.0 BPM)
- Min Freq: 16 Hz to 21357 Hz (default 189 Hz)
- Max Freq: 16 Hz to 21357 Hz (default 14885 Hz)
- Pause / Play: Pause to Play (default Play)
- WaveForm: Triangle to Saw-Up (default Triangle)
- Gain: -24.0 dB to 0.0 dB (default 0.0 dB)
- Mix: 0 % to 100 % (default 50 %)
- Pre Delay: 0.00 ms to 200 ms (default 0.00 ms)
- Wet Mode: Stereo to Mono+ￃﾸ (default Stereo)
- Notches: 1 Notch to 6 Notches (default 6 Notches)
- + Half: Off to On (default Off)
- Depth: 0 % to 200 % (default 8 %)
- Feedback On/off: Off to On (default On)
- Inv Feedback: Off to On (default Off)
- FB Decay Time: 10.0 ms to 5000 ms (default 1434 ms)
- FB Delay: 0.01 ms to 200 ms (default 53.0 ms)
- FB Density: 0 % to 100 % (default 100 %)
- Stereo: 0 % to 100 % (default 50 %)
- Inv Width: Off to On (default Off)
- Depth Low Filt: Off to On (default On)
- Depth Hi Filt: Off to On (default Off)
- FB Low Filt: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.7 dB on the quiet noise and +0.7 dB on the loud noise; tone, relative to its overall level: −3.1 dB 250–800 Hz, +1.8 dB below 80 Hz; 0.017 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +1.7 dB (peaks sharper or body reduced); stereo side level +1.5 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Rate, 0.01 Hz → 20.00 Hz: distortion 0.010 → 0.92 %; 80–250 Hz −4.3 → −0.8 dB
- Min Freq, 16 Hz → 21357 Hz: 250–800 Hz −0.9 → −5.4 dB; 80–250 Hz −1.6 → +0.7 dB; hits' peak-to-average +1.9 → −0.8 dB
- Max Freq, 16 Hz → 21357 Hz: level −0.2 → +0.6 dB; below 80 Hz −3.2 → +1.9 dB; 250–800 Hz 0.0 → −4.6 dB
- Gain, -24.0 dB → 0.0 dB: level −23.3 → +0.7 dB
- Mix, 0 % → 100 %: stereo side 0.0 → +2.7 dB; delay 0 → 62 samples
- Pre Delay, 0.00 ms → 200 ms: level +0.7 → −0.1 dB; distortion 0.017 → 0.14 %; below 80 Hz +1.8 → −1.6 dB; 250–800 Hz −3.1 → +0.3 dB; hits' peak-to-average +1.7 → −0.1 dB; tail 80 → 280 ms
- Wet Mode, Stereo → Mono+ￃﾸ: level +0.7 → −2.2 dB; 250–800 Hz −3.1 → +0.7 dB; below 80 Hz +1.8 → −0.9 dB; hits' peak-to-average +1.7 → +0.2 dB; stereo side +1.5 → −0.9 dB
- Depth, 0 % → 200 %: level +1.9 → −1.3 dB; 80–250 Hz +0.7 → −2.0 dB; below 80 Hz +1.1 → −1.5 dB; hits' peak-to-average −0.1 → +3.2 dB
- Feedback On/off, Off → On: level +0.1 → +0.7 dB
- FB Decay Time, 10.0 ms → 5000 ms: level +0.1 → +1.6 dB; distortion 0.000 → 0.36 %; tail 0 → 660 ms; stereo side +0.2 → +3.1 dB
- FB Delay, 0.01 ms → 200 ms: level +9.0 → +0.1 dB; distortion 5.6 → 0.027 %; 80–250 Hz −12.4 → 0.0 dB; 250–800 Hz −10.1 → −3.5 dB; hits' peak-to-average +4.5 → +1.4 dB; stereo side +5.8 → +0.3 dB
- Depth Low Filt, Off → On: level +1.5 → +0.7 dB; 80–250 Hz +1.2 → −0.4 dB; 0.8–2.5 kHz −1.3 → +0.3 dB; hits' peak-to-average +0.1 → +1.7 dB
- Depth Hi Filt, Off → On: 250–800 Hz −3.1 → −0.7 dB
- FB Low Filt, Off → On: level +1.2 → +0.7 dB; tail 400 → 80 ms
- No measurable change on this signal: Inv Feedback, Inv Width

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Enigma Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/f6
tags: ["plugin-knowledge","plugin::waves/f6","category::eq","vendor::Waves","fx::VST3: F6 Mono (Waves)","fx::F6 Mono","fx::F6","fx::VST3: F6 Stereo (Waves)","fx::F6 Stereo"]
-->
# F6

**Category:** eq · **Vendor:** Waves

## What it does

Six floating parametric EQ bands with compression/expansion, high/low-pass filters, internal/external sidechain and mid/side operation.

## Usage

- Target specific resonances with limited dynamic range and audition the sidechain before setting threshold.

## Controls read in REAPER

225 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- HPF On/Off: Off to On (default Off)
- HPF Mode: Stereo to Sides (default Stereo)
- HPF Q: 6 dB/Oct to 24 dB/Oct (default 12 dB/Oct)
- HPF Freq: 16 Hz to 21357 Hz (default 19 Hz)
- HPF Solo: Off to On (default Off)
- LPF On/Off: Off to On (default Off)
- LPF Mode: Stereo to Sides (default Stereo)
- LPF Q: 6 dB/Oct to 24 dB/Oct (default 12 dB/Oct)
- LPF Freq: 16 Hz to 21357 Hz (default 17500 Hz)
- LPF Solo: Off to On (default Off)
- Band 1 On/Off: Off to On (default On)
- Band 1 Mode: Stereo to Sides (default Stereo)
- Band 1 Type: Low Shelf to High Shelf (default Bell)
- Band 1 Freq: 16 Hz to 21357 Hz (default 45 Hz)
- Band 1 Q: 0.4 to 60.0 (default 1.0)
- Band 1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Range: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Threshold: -60.0 dB to 0.0 dB (default 0.0 dB)
- Band 1 Attack: 0.5 ms to 500.0 ms (default 16.0 ms)
- Band 1 Release: 5 ms to 5000 ms (default 160 ms)
- Band 1 SC Source: Internal to External (default Internal)
- Band 1 SC Mode: Split to Wide (default Split)
- Band 1 Solo: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Band 1 Gain, -18.0 dB → 18.0 dB: level −1.3 → +6.4 dB; below 80 Hz −7.5 → +5.5 dB; 0.8–2.5 kHz +1.3 → −6.4 dB; hits' peak-to-average +9.3 → −3.0 dB; stereo side −0.1 → +1.5 dB
- Band 2 Gain, -18.0 dB → 18.0 dB: level −1.8 → +7.5 dB; 80–250 Hz −9.8 → +7.0 dB; 2.5–8 kHz +1.8 → −7.5 dB; hits' peak-to-average +4.4 → +0.1 dB
- No measurable change on this signal: HPF Mode, HPF Freq, LPF Mode, LPF Freq, Band 1 Mode, Band 1 Type, Band 1 Freq, Band 1 Range, Band 1 Threshold, Band 1 Attack, Band 1 Release, Band 1 SC Mode, Band 2 Mode, Band 2 Type, Band 2 Freq

**With Band 1 Threshold at -24.1 dB, Band 2 Threshold at -24.1 dB, Band 3 Threshold at -24.1 dB, Band 4 Threshold at -24.1 dB, Band 5 Threshold at -24.1 dB** (so it works on this signal): passes the signal unchanged (difference below −80 dB).

- Band 1 Gain, -18.0 dB → 18.0 dB: level −1.3 → +6.4 dB; below 80 Hz −7.5 → +5.5 dB; 0.8–2.5 kHz +1.3 → −6.4 dB; hits' peak-to-average +9.3 → −3.0 dB; stereo side −0.1 → +1.5 dB
- Band 1 Range, -18.0 dB → 18.0 dB: level −0.1 → +0.6 dB; loud-against-quiet gain −0.3 → +2.4 dB; below 80 Hz −0.2 → +1.4 dB; hits' peak-to-average +2.0 → −4.0 dB
- Band 2 Gain, -18.0 dB → 18.0 dB: level −1.8 → +7.5 dB; 80–250 Hz −9.8 → +7.0 dB; 2.5–8 kHz +1.8 → −7.5 dB; hits' peak-to-average +4.4 → +0.1 dB
- No measurable change on this signal: Band 1 Attack, Band 1 Release

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

## Earlier measurements

From offline renders in REAPER 7.83 on Windows (Waves 17.1 where it is a Waves plugin), mostly at 48 kHz, with synthetic tones, steps and bursts. Each figure is for the settings and signal named, not a general law.

- Bell at 600 Hz, Q 2.0, 0 dB static gain, -30 dB threshold, 15 ms attack, 100 ms release, Internal Split: Range 0 left the signal identical; Range -9 dB gave -0.21 dB below threshold and -7.62 dB above; Range +9 dB gave +0.57 / +8.45 dB.
- The 600 Hz cut weakened by 1.12 dB on the left when the right channel's stimulus moved from 600 Hz to 5 kHz, showing the shared detector depends on the other channel.
- External Split with a key on input pins 3 and 4 (key track master send disabled): +9 dB Range gave +8.45 dB steady, +3.97 dB in the first 20 ms of attack and +7.96 dB in 20-100 ms of release.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: F6 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/f6-rta
tags: ["plugin-knowledge","plugin::waves/f6-rta","category::eq","vendor::Waves","fx::VST3: F6-RTA Mono (Waves)","fx::F6-RTA Mono","fx::F6-RTA","fx::VST3: F6-RTA Stereo (Waves)","fx::F6-RTA Stereo"]
-->
# F6-RTA

**Category:** eq · **Vendor:** Waves

## What it does

Six floating parametric EQ bands with compression/expansion, high/low-pass filters, internal/external sidechain and mid/side operation. RTA component includes the real-time spectrum analyzer.

## Usage

- Target specific resonances with limited dynamic range and audition the sidechain before setting threshold.

## Controls read in REAPER

226 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- HPF On/Off: Off to On (default Off)
- HPF Mode: Stereo to Sides (default Stereo)
- HPF Q: 6 dB/Oct to 24 dB/Oct (default 12 dB/Oct)
- HPF Freq: 16 Hz to 21357 Hz (default 19 Hz)
- HPF Solo: Off to On (default Off)
- LPF On/Off: Off to On (default Off)
- LPF Mode: Stereo to Sides (default Stereo)
- LPF Q: 6 dB/Oct to 24 dB/Oct (default 12 dB/Oct)
- LPF Freq: 16 Hz to 21357 Hz (default 17500 Hz)
- LPF Solo: Off to On (default Off)
- Band 1 On/Off: Off to On (default On)
- Band 1 Mode: Stereo to Sides (default Stereo)
- Band 1 Type: Low Shelf to High Shelf (default Bell)
- Band 1 Freq: 16 Hz to 21357 Hz (default 45 Hz)
- Band 1 Q: 0.4 to 60.0 (default 1.0)
- Band 1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Range: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Threshold: -60.0 dB to 0.0 dB (default 0.0 dB)
- Band 1 Attack: 0.5 ms to 500.0 ms (default 16.0 ms)
- Band 1 Release: 5 ms to 5000 ms (default 160 ms)
- Band 1 SC Source: Internal to External (default Internal)
- Band 1 SC Mode: Split to Wide (default Split)
- Band 1 Solo: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Band 1 Gain, -18.0 dB → 18.0 dB: level −1.3 → +6.4 dB; below 80 Hz −7.5 → +5.5 dB; 0.8–2.5 kHz +1.3 → −6.4 dB; hits' peak-to-average +9.3 → −3.0 dB; stereo side −0.1 → +1.5 dB
- Band 2 Gain, -18.0 dB → 18.0 dB: level −1.8 → +7.5 dB; 80–250 Hz −9.8 → +7.0 dB; 2.5–8 kHz +1.8 → −7.5 dB; hits' peak-to-average +4.4 → +0.1 dB
- No measurable change on this signal: HPF Mode, HPF Freq, LPF Mode, LPF Freq, Band 1 Mode, Band 1 Type, Band 1 Freq, Band 1 Range, Band 1 Threshold, Band 1 Attack, Band 1 Release, Band 1 SC Mode, Band 2 Mode, Band 2 Type, Band 2 Freq

**With Band 1 Threshold at -24.1 dB, Band 2 Threshold at -24.1 dB, Band 3 Threshold at -24.1 dB, Band 4 Threshold at -24.1 dB, Band 5 Threshold at -24.1 dB** (so it works on this signal): passes the signal unchanged (difference below −80 dB).

- Band 1 Gain, -18.0 dB → 18.0 dB: level −1.3 → +6.4 dB; below 80 Hz −7.5 → +5.5 dB; 0.8–2.5 kHz +1.3 → −6.4 dB; hits' peak-to-average +9.3 → −3.0 dB; stereo side −0.1 → +1.5 dB
- Band 1 Range, -18.0 dB → 18.0 dB: level −0.1 → +0.6 dB; loud-against-quiet gain −0.3 → +2.4 dB; below 80 Hz −0.2 → +1.4 dB; hits' peak-to-average +2.0 → −4.0 dB
- Band 2 Gain, -18.0 dB → 18.0 dB: level −1.8 → +7.5 dB; 80–250 Hz −9.8 → +7.0 dB; 2.5–8 kHz +1.8 → −7.5 dB; hits' peak-to-average +4.4 → +0.1 dB
- No measurable change on this signal: Band 1 Attack, Band 1 Release

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: F6-RTA Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).
