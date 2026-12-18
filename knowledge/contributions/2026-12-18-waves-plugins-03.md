<!-- reaper-mcp plugin contribution. Each record below becomes a built-in LoreKit record once the maintainer publishes it. -->

<!-- lorekit-record
key: plugins::waves/feedback-hunter
tags: ["plugin-knowledge","plugin::waves/feedback-hunter","category::utility","vendor::Waves","fx::VST3: Feedback Hunter Mono (Waves)","fx::Feedback Hunter Mono","fx::Feedback Hunter","fx::VST3: Feedback Hunter Stereo (Waves)","fx::Feedback Hunter Stereo"]
-->
# Feedback Hunter

**Category:** utility · **Vendor:** Waves

## What it does

Measures the microphone/monitor response during setup and builds an EQ curve intended to improve gain before feedback.

## Usage

- Run setup with the actual stage mic and monitor placement; remeasure when their relationship changes.

## Controls read in REAPER

140 automatable parameters; 6 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Rng Frq-Low: 50 Hz to 250 Hz (default 60 Hz)
- Rng Frq-Hi: 2000 Hz to 20000 Hz (default 14000 Hz)
- Depth: 0 % to 100 % (default 100 %)
- Headroom: -12.0 dB to 0.0 dB (default -4.0 dB)
- Noise: -30.0 dB to 0.0 dB (default -20.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: Rng Frq-Low, Depth, Rng Frq-Hi, Headroom, Noise

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual (https://assets.wavescdn.com/pdf/plugins/feedback-hunter.pdf) for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Feedback Hunter Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/flow-motion
tags: ["plugin-knowledge","plugin::waves/flow-motion","category::instrument","vendor::Waves","fx::VST3i: Flow Motion Stereo (Waves)","fx::Flow Motion Stereo","fx::Flow Motion"]
-->
# Flow Motion

**Category:** instrument · **Vendor:** Waves

## What it does

FM synthesizer with a visual oscillator/modulation network, effects and sequencing for animated electronic timbres.

## Usage

- Begin with a simple carrier/modulator pair and raise modulation gradually to retain pitch definition.

## Controls read in REAPER

453 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Mod D LFO Fade: 0 to 100 (default 0)
- Mod C LFO Fade: 0 to 100 (default 0)
- Mod B LFO Fade: 0 to 100 (default 0)
- Mod A LFO Fade: 0 to 100 (default 0)
- Mod C LFO Retrigger: Mono to Off (default Off)
- Mod C LFO Rate Sync: 8 Bars to 1/64 (default 1/8)
- Mod C LFO Rate Free: 0 to 100 (default 50)
- Mod C LFO Smoothing: -100 to 100 (default 0)
- Mod D LFO Oneshot: Off to On (default Off)
- Mod D LFO Rate Sync: 8 Bars to 1/64 (default 1/8)
- Mod D LFO Rate Free: 0 to 100 (default 50)
- Mod D LFO Retrigger: Mono to Off (default Off)
- Mod D LFO Sync: Off to On (default Off)
- Mod D LFO Shape: Sine to SH (default Sine)
- Mod D LFO Smoothing: -100 to 100 (default 0)
- Mod A LFO Oneshot: Off to On (default Off)
- Mod A LFO Rate Sync: 8 Bars to 1/64 (default 1/8)
- Mod A LFO Rate Free: 0 to 100 (default 50)
- Mod A LFO Retrigger: Mono to Off (default Mono)
- Mod A LFO Sync: Off to On (default Off)
- Mod A LFO Shape: Sine to SH (default Sine)
- Mod A LFO Smoothing: -100 to 100 (default 0)
- Mod D Type: Env to LFO (default LFO)
- Mod C Type: Env to LFO (default LFO)

## Measured in REAPER

One instance playing a MIDI part (C4, C2, C6, then a C–G–E chord, one second each at velocity 100), rendered at 44.1 kHz.

**As loaded:** sounds on C2 (−17 dBFS RMS), C4 (−17 dBFS RMS), C6 (−17 dBFS RMS), the chord (−12 dBFS RMS); peak -2.5 dBFS; strongest partial is the played note; reaches full level about 10 ms after the note starts; holds its level while the note is held; fades within about 430 ms of the notes ending; mono output.

**Fed the audio test signal instead of notes:** passes the audio through unchanged.

**One control at a time, lowest → highest:**

- No measurable change on these notes: Mod C LFO Rate Sync, Mod C LFO Rate Free, Mod D LFO Rate Sync, Mod D LFO Rate Free, Mod D LFO Shape, Mod A LFO Rate Sync, Mod A LFO Rate Free, Mod A LFO Shape, Mod D Type, Mod C Type, Mod B Type

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: Flow Motion Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/geq-classic
tags: ["plugin-knowledge","plugin::waves/geq-classic","category::eq","vendor::Waves","fx::VST3: GEQ Classic Mono (Waves)","fx::GEQ Classic Mono","fx::GEQ Classic","fx::VST3: GEQ Classic Stereo (Waves)","fx::GEQ Classic Stereo"]
-->
# GEQ Classic

**Category:** eq · **Vendor:** Waves

## What it does

Thirty-band graphic equalizer using Classic proportional-Q filters, with high/low-pass filters, an extra bell and analyzer.

## Usage

- Use modest cuts for broad corrective work and verify tonal balance independently of the analyzer.

## Controls read in REAPER

214 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Scale: 6.0 to 18.0 (default 6.0)
- Left 25Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 31Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 40Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 50Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 63Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 80Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 100Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 125Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 160Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 200Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 250Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 315Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 400Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 500Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 630Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 800Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 1Khz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 1.25Khz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 1.6Khz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 2Khz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 2.5Khz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 3.15Khz: -6.0 dB to 6.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Left 25Hz, -6.0 dB → 6.0 dB: level −0.3 → +0.7 dB; below 80 Hz −1.9 → +2.5 dB
- Left 31Hz, -6.0 dB → 6.0 dB: level −0.3 → +0.7 dB; below 80 Hz −1.7 → +2.0 dB
- Left 40Hz, -6.0 dB → 6.0 dB: level −0.3 → +0.6 dB; below 80 Hz −1.4 → +1.6 dB; hits' peak-to-average +1.6 → −0.9 dB
- Left 50Hz, -6.0 dB → 6.0 dB: level −0.4 → +0.7 dB; below 80 Hz −1.3 → +1.7 dB; hits' peak-to-average +3.3 → −2.7 dB
- Left 63Hz, -6.0 dB → 6.0 dB: level −0.4 → +0.8 dB; below 80 Hz −1.2 → +1.8 dB; hits' peak-to-average +4.2 → −3.7 dB
- Left 80Hz, -6.0 dB → 6.0 dB: level −0.4 → +0.9 dB; 80–250 Hz −1.1 → +1.3 dB; below 80 Hz −0.8 → +1.2 dB; hits' peak-to-average +2.1 → −1.2 dB
- Left 100Hz, -6.0 dB → 6.0 dB: level −0.5 → +0.9 dB; 80–250 Hz −2.0 → +2.4 dB
- Left 125Hz, -6.0 dB → 6.0 dB: level −0.5 → +0.9 dB; 80–250 Hz −2.4 → +2.7 dB
- Left 160Hz, -6.0 dB → 6.0 dB: level −0.5 → +0.8 dB; 80–250 Hz −2.0 → +2.2 dB
- Left 200Hz, -6.0 dB → 6.0 dB: level −0.5 → +0.9 dB; 80–250 Hz −1.6 → +2.0 dB
- Left 250Hz, -6.0 dB → 6.0 dB: level −0.5 → +0.9 dB; 250–800 Hz −0.9 → +1.2 dB; 80–250 Hz −0.9 → +1.1 dB
- Left 315Hz, -6.0 dB → 6.0 dB: level −0.5 → +0.9 dB; 250–800 Hz −1.7 → +2.2 dB
- No measurable change on this signal: L-Bell Freq, L-Bell Gain, R-Bell Freq, R-Bell Gain, Scale

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: GEQ Classic Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/geq-modern
tags: ["plugin-knowledge","plugin::waves/geq-modern","category::eq","vendor::Waves","fx::VST3: GEQ Modern Mono (Waves)","fx::GEQ Modern Mono","fx::GEQ Modern","fx::VST3: GEQ Modern Stereo (Waves)","fx::GEQ Modern Stereo"]
-->
# GEQ Modern

**Category:** eq · **Vendor:** Waves

## What it does

Thirty-band graphic equalizer using Modern flat-top filters to control band interaction, with an extra bell, filters and analyzer.

## Usage

- Use small adjacent-band changes and compare the resulting spectral balance in the actual listening context.

## Controls read in REAPER

213 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Scale: 6.0 to 18.0 (default 6.0)
- Left 25Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 31Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 40Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 50Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 63Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 80Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 100Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 125Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 160Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 200Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 250Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 315Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 400Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 500Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 630Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 800Hz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 1Khz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 1.25Khz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 1.6Khz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 2Khz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 2.5Khz: -6.0 dB to 6.0 dB (default 0.0 dB)
- Left 3.15Khz: -6.0 dB to 6.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Left 25Hz, -6.0 dB → 6.0 dB: level −0.1 → +0.4 dB; below 80 Hz −0.9 → +1.5 dB
- Left 50Hz, -6.0 dB → 6.0 dB: hits' peak-to-average +0.9 → −1.2 dB
- Left 63Hz, -6.0 dB → 6.0 dB: below 80 Hz −0.6 → +1.1 dB; hits' peak-to-average +3.1 → −3.8 dB
- Left 80Hz, -6.0 dB → 6.0 dB: level −0.1 → +0.4 dB
- Left 100Hz, -6.0 dB → 6.0 dB: level −0.1 → +0.4 dB; 80–250 Hz −0.8 → +1.5 dB
- Left 125Hz, -6.0 dB → 6.0 dB: level −0.1 → +0.4 dB; 80–250 Hz −1.0 → +1.9 dB
- Left 160Hz, -6.0 dB → 6.0 dB: 80–250 Hz −0.5 → +1.0 dB
- Left 200Hz, -6.0 dB → 6.0 dB: level −0.1 → +0.4 dB; 80–250 Hz −0.6 → +1.4 dB
- Left 315Hz, -6.0 dB → 6.0 dB: 250–800 Hz −0.7 → +1.4 dB
- No measurable change on this signal: L-Bell Freq, L-Bell Gain, R-Bell Freq, R-Bell Gain, Scale, Left 31Hz, Left 40Hz, Left 250Hz

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: GEQ Modern Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/grand-rhapsody-piano
tags: ["plugin-knowledge","plugin::waves/grand-rhapsody-piano","category::instrument","vendor::Waves","fx::VST3i: Grand Rhapsody Piano Stereo (Waves)","fx::Grand Rhapsody Piano Stereo","fx::Grand Rhapsody Piano"]
-->
# Grand Rhapsody Piano

**Category:** instrument · **Vendor:** Waves

## What it does

Sample-based acoustic grand piano with microphone choices and mixing controls for detailed piano performance.

## Usage

- Verify the sample library is available, then balance microphone perspectives before adding external EQ.

## Controls read in REAPER

172 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Mic3 Solo: Off to On (default Off)
- Mic1 Solo: Off to On (default Off)
- Mic2 Solo: Off to On (default Off)
- Vel Curve: -50.0 to 50.0 (default 0.0)
- Mic3 Mute: Off to On (default Off)
- Mic2 Mute: Off to On (default Off)
- Mic1 Mute: Off to On (default Off)
- Reverb Damp: 0.10 sec to 2.00 sec (default 0.68 sec)
- Reverb His-gain: -80.0 dB to 12.0 dB (default -19.7 dB)
- Reverb Er/tail: 0.0 % to 100.0 % (default 31.5 %)
- Reverb Time: 0.10 sec to 4.00 sec (default 1.84 sec)
- Reverb Pre-del: 0 ms to 500 ms (default 48 ms)
- Reverb Mix: 0.0 % to 100.0 % (default 28.9 %)
- Eq Lowg: -15.0 dB to 15.0 dB (default 0.0 dB)
- Eq Lowf: 35 Hz to 220 Hz (default 110 Hz)
- Eq Midg: -15.0 dB to 15.0 dB (default 0.0 dB)
- Eq Midf: 0.36 kHz to 10 kHz (default 1.6 kHz)
- Eq Highg: -15.0 dB to 15.0 dB (default 0.0 dB)
- Mic3 Delay: 0.0 ms to 100.0 ms (default 0.0 ms)
- Mic3 Inv: Off to On (default Off)
- Mic3 Mix: 0.0 % to 100.0 % (default 75.0 %)
- Mic2 Delay: 0.0 ms to 100.0 ms (default 0.0 ms)
- Mic2 Inv: Off to On (default Off)
- Mic2 Mix: 0.0 % to 100.0 % (default 75.0 %)

## Measured in REAPER

One instance playing a MIDI part (C4, C2, C6, then a C–G–E chord, one second each at velocity 100), rendered at 44.1 kHz.

**As loaded:** makes no sound from MIDI notes as loaded (it needs a sample, patch or library first, or other notes).

**Fed the audio test signal instead of notes:** passes the audio through unchanged.

**One control at a time, lowest → highest:**

- Still silent at both ends of: Reverb Damp, Reverb His-gain, Reverb Er/tail, Reverb Time, Reverb Pre-del, Reverb Mix, Eq Lowg, Eq Lowf, Eq Midg, Eq Midf, Eq Highg

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: Grand Rhapsody Piano Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/gtr-amp
tags: ["plugin-knowledge","plugin::waves/gtr-amp","category::amp-sim","vendor::Waves","fx::VST3: GTR Amp Mono (Waves)","fx::GTR Amp Mono","fx::GTR Amp","fx::VST3: GTR Amp Stereo (Waves)","fx::GTR Amp Stereo","fx::VST3: GTR Amp Mono/Stereo (Waves)","fx::GTR Amp Mono/Stereo"]
-->
# GTR Amp

**Category:** amp-sim · **Vendor:** Waves

## What it does

GTR guitar amplifier processor with selectable amp models, tone controls, cabinets, microphones and mic positioning.

## Usage

- Use a clean input signal and choose amp/cab character before adjusting drive and final level.

## Controls read in REAPER

155 automatable parameters; 22 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Amp Bypass: On to Bypass (default On)
- Cabinet Bypass: On to Bypass (default On)
- Amp Type: Direct to Activator (default Clean)
- Drive: 0.0 to 10.0 (default 5.0)
- Bass: -5.0 to 5.0 (default 0.0)
- Mid: -5.0 to 5.0 (default 0.0)
- Treble: -5.0 to 5.0 (default 0.0)
- Presence: 0.0 to 10.0 (default 5.0)
- Cabinet 1: 12inchOpenBack to Neil Citron (default 2_12InchClosedBack)
- Microphone 1: Dyn409_OffAxis to CondVM1_OnAxis (default Dyn409_OnAxis)
- Delay 1: 0.0 to 100.0 (default 0.0)
- Vol 1: 0.0 to 10.0 (default 5.0)
- Phase 1: Out to In (default Out)
- Pan 1: -100 to 100 (default -100)
- Level: Off to 10.0 (default 5.0)
- Cabinet 2: 12inchOpenBack to Neil Citron (default 2_12InchClosedBack)
- Microphone 2: Dyn409_OffAxis to CondVM1_OnAxis (default Dyn421_OffAxis)
- Delay 2: 0.0 to 100.0 (default 0.0)
- Vol 2: 0.0 to 10.0 (default 5.0)
- Phase 2: Out to In (default Out)
- Pan 2: -100 to 100 (default 100)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +8.6 dB on the quiet noise and +2.1 dB on the loud noise; so it turns loud input down by 6.5 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −20.0 dB below 80 Hz, −9.4 dB above 8 kHz, −6.6 dB 250–800 Hz, +5.8 dB 2.5–8 kHz; 3.2 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +8.6 dB (peaks sharper or body reduced); stereo side level +1.6 dB against the middle (wider); left/right balance moved −1.4 dB.

**One control at a time, lowest → highest, the rest at their defaults:**

- Amp Type, Direct → Activator: level +10.5 → +4.7 dB; loud-against-quiet gain −5.2 → +0.0 dB; distortion 0.48 → 0.000 %; above 8 kHz −29.4 → −17.2 dB; 80–250 Hz −4.1 → +4.1 dB; hits' peak-to-average +10.7 → +2.9 dB
- Drive, 0.0 → 10.0: level +8.3 → +2.2 dB; loud-against-quiet gain +0.3 → −10.7 dB; distortion 0.35 → 25 %; 250–800 Hz −7.2 → −4.5 dB; above 8 kHz −8.5 → −10.9 dB; hits' peak-to-average +12.8 → +0.0 dB; stereo side +1.4 → +3.3 dB
- Bass, -5.0 → 5.0: level +8.3 → +11.5 dB; 80–250 Hz −8.6 → +2.8 dB; 250–800 Hz −8.3 → −1.3 dB; hits' peak-to-average +8.5 → +6.9 dB
- Mid, -5.0 → 5.0: level +8.1 → +11.0 dB; 0.8–2.5 kHz −0.7 → +3.0 dB; below 80 Hz −19.4 → −22.3 dB; hits' peak-to-average +8.4 → +10.2 dB
- Treble, -5.0 → 5.0: level +4.7 → +13.5 dB; loud-against-quiet gain −5.6 → −9.1 dB; distortion 2.1 → 5.0 %; above 8 kHz −17.4 → −4.1 dB; below 80 Hz −16.0 → −26.6 dB; hits' peak-to-average +6.0 → +9.7 dB
- Presence, 0.0 → 10.0: level +8.2 → +12.2 dB; above 8 kHz −10.4 → −6.1 dB; below 80 Hz −19.6 → −23.6 dB; hits' peak-to-average +8.5 → +10.3 dB
- Delay 1, 0.0 → 100.0: below 80 Hz −20.0 → −22.1 dB; 250–800 Hz −6.6 → −8.7 dB; stereo side +1.6 → +7.9 dB
- Level, Off → 10.0: silent at its lowest setting
- Delay 2, 0.0 → 100.0: 250–800 Hz −6.6 → −8.7 dB; 80–250 Hz −4.6 → −6.6 dB; stereo side +1.6 → +7.9 dB
- Cabinet 1, 12inchOpenBack → Neil Citron: level +8.8 → +9.3 dB; 250–800 Hz −7.1 → −9.0 dB; 80–250 Hz −7.2 → −5.4 dB
- Microphone 1, Dyn409_OffAxis → CondVM1_OnAxis: above 8 kHz −10.0 → −6.1 dB
- Vol 1, 0.0 → 10.0: level +6.3 → +12.1 dB; 250–800 Hz −10.6 → −6.2 dB; 80–250 Hz −7.4 → −4.6 dB; lowest setting leaves one side silent
- Phase 1, Out → In: 80–250 Hz −4.6 → −12.2 dB; below 80 Hz −20.0 → −27.0 dB; stereo side +1.6 → +14.2 dB
- Pan 1, -100 → 100: level +8.6 → +10.7 dB; below 80 Hz −20.0 → −22.1 dB; 80–250 Hz −4.6 → −6.7 dB; hits' peak-to-average +8.6 → +11.6 dB; highest setting leaves one side silent

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: GTR Amp Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/gtr-amp-2cab
tags: ["plugin-knowledge","plugin::waves/gtr-amp-2cab","category::amp-sim","vendor::Waves","fx::VST3: GTR Amp 2Cab Mono (Waves)","fx::GTR Amp 2Cab Mono","fx::GTR Amp 2Cab"]
-->
# GTR Amp 2Cab

**Category:** amp-sim · **Vendor:** Waves

## What it does

GTR guitar amplifier processor with selectable amp models, tone controls, cabinets, microphones and mic positioning.

## Usage

- Use a clean input signal and choose amp/cab character before adjusting drive and final level.

## Controls read in REAPER

153 automatable parameters; 20 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Amp Bypass: On to Bypass (default On)
- Cabinet Bypass: On to Bypass (default On)
- Amp Type: Direct to Activator (default Clean)
- Drive: 0.0 to 10.0 (default 5.0)
- Bass: -5.0 to 5.0 (default 0.0)
- Mid: -5.0 to 5.0 (default 0.0)
- Treble: -5.0 to 5.0 (default 0.0)
- Presence: 0.0 to 10.0 (default 5.0)
- Cabinet 1: 12inchOpenBack to Neil Citron (default 2_12InchClosedBack)
- Microphone 1: Dyn409_OffAxis to CondVM1_OnAxis (default Dyn409_OnAxis)
- Delay 1: 0.0 to 100.0 (default 0.0)
- Vol 1: 0.0 to 10.0 (default 5.0)
- Phase 1: Out to In (default Out)
- Level: Off to 10.0 (default 5.0)
- Cabinet 2: 12inchOpenBack to Neil Citron (default 2_12InchClosedBack)
- Microphone 2: Dyn409_OffAxis to CondVM1_OnAxis (default Dyn421_OffAxis)
- Phase 2: Out to In (default Out)
- Delay 2: 0.0 to 100.0 (default 0.0)
- Vol 2: 0.0 to 10.0 (default 5.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +8.3 dB on the quiet noise and +1.9 dB on the loud noise; so it turns loud input down by 6.4 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −19.6 dB below 80 Hz, −9.1 dB above 8 kHz, +6.7 dB 2.5–8 kHz, −5.7 dB 250–800 Hz; 3.2 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +8.5 dB (peaks sharper or body reduced); stereo side level −52.1 dB against the middle (narrower).

**One control at a time, lowest → highest, the rest at their defaults:**

- Amp Type, Direct → Activator: level +10.3 → +4.6 dB; loud-against-quiet gain −5.2 → +0.2 dB; distortion 0.48 → 0.000 %; above 8 kHz −29.3 → −16.5 dB; 80–250 Hz −3.0 → +4.9 dB; hits' peak-to-average +10.2 → +2.5 dB
- Drive, 0.0 → 10.0: level +8.0 → +1.9 dB; loud-against-quiet gain +0.4 → −10.6 dB; distortion 0.35 → 25 %; 250–800 Hz −6.2 → −2.6 dB; above 8 kHz −8.2 → −10.5 dB; hits' peak-to-average +11.6 → −0.1 dB
- Bass, -5.0 → 5.0: level +8.0 → +11.4 dB; 80–250 Hz −7.7 → +3.9 dB; 250–800 Hz −7.3 → −0.5 dB; hits' peak-to-average +8.7 → +6.7 dB
- Mid, -5.0 → 5.0: level +7.8 → +10.8 dB; 0.8–2.5 kHz +0.3 → +4.1 dB; above 8 kHz −8.5 → −11.4 dB; hits' peak-to-average +7.5 → +10.2 dB
- Treble, -5.0 → 5.0: level +4.5 → +13.0 dB; loud-against-quiet gain −5.6 → −8.9 dB; distortion 2.1 → 5.0 %; above 8 kHz −17.2 → −3.6 dB; below 80 Hz −15.7 → −26.2 dB; hits' peak-to-average +6.2 → +9.5 dB
- Presence, 0.0 → 10.0: level +7.9 → +11.8 dB; above 8 kHz −10.0 → −5.7 dB; below 80 Hz −19.2 → −23.1 dB; hits' peak-to-average +8.3 → +10.5 dB
- Delay 1, 0.0 → 100.0: level +8.3 → +5.5 dB; above 8 kHz −9.1 → −6.4 dB; hits' peak-to-average +8.5 → +5.4 dB
- Level, Off → 10.0: silent at its lowest setting
- Delay 2, 0.0 → 100.0: level +8.3 → +5.4 dB; above 8 kHz −9.1 → −6.4 dB; hits' peak-to-average +8.5 → +5.6 dB
- Cabinet 1, 12inchOpenBack → Neil Citron: level +8.3 → +8.9 dB; 250–800 Hz −6.0 → −8.0 dB; 80–250 Hz −6.1 → −4.3 dB
- Microphone 1, Dyn409_OffAxis → CondVM1_OnAxis: above 8 kHz −9.8 → −5.5 dB
- Vol 1, 0.0 → 10.0: level +3.2 → +11.6 dB; above 8 kHz −6.2 → −9.1 dB; 250–800 Hz −7.6 → −5.1 dB
- Phase 1, Out → In: level +8.3 → −3.7 dB; above 8 kHz −9.1 → +2.5 dB; 80–250 Hz −3.5 → −13.3 dB; hits' peak-to-average +8.5 → +7.0 dB
- Cabinet 2, 12inchOpenBack → Neil Citron: level +6.2 → +8.0 dB; 250–800 Hz −2.2 → −5.9 dB; 0.8–2.5 kHz +2.4 → 0.0 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: GTR Amp 2Cab Mono (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/gtr-solo-tool-rack
tags: ["plugin-knowledge","plugin::waves/gtr-solo-tool-rack","category::amp-sim","vendor::Waves","fx::VST3: GTR Solo Tool Rack Stereo (Waves)","fx::GTR Solo Tool Rack Stereo","fx::GTR Solo Tool Rack","fx::VST3: GTR Solo Tool Rack Mono/Stereo (Waves)","fx::GTR Solo Tool Rack Mono/Stereo"]
-->
# GTR Solo Tool Rack

**Category:** amp-sim · **Vendor:** Waves

## What it does

GTR Solo guitar processing rack combines its amplifier/cabinet section, stomp effects and tuner.

## Usage

- Begin with a simple amp/cab setup and add stomp effects in the intended order.

## Controls read in REAPER

195 automatable parameters; 21 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Global A/B Switch: Setup A to Setup B (default Setup A)
- Sync: Off to On (default Off)
- Mute: Off to On (default Off)
- Bypass: Off to On (default Off)
- Bypass Amps: Off to On (default Off)
- Bypass Stomps: Off to On (default Off)
- InputGain: -18.0 dB to 18.0 dB (default 0.0 dB)
- OutputGain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Amp - Amp Bypass: On to Bypass (default On)
- Amp - Cabinet Bypass: On to Bypass (default On)
- Amp - Amp Type: Direct to Activator (default Clean)
- Amp - Drive: 0.0 to 10.0 (default 5.0)
- Amp - Bass: -5.0 to 5.0 (default 0.0)
- Amp - Mid: -5.0 to 5.0 (default 0.0)
- Amp - Treble: -5.0 to 5.0 (default 0.0)
- Amp - Presence: 0.0 to 10.0 (default 5.0)
- Amp - Cabinet 1: 12inchOpenBack to Neil Citron (default 2_12InchClosedBack)
- Amp - Level: Off to 10.0 (default 5.0)
- Amp - Microphone 1: Dyn409_OffAxis to CondVM1_OnAxis (default Dyn409_OnAxis)
- Amp Air - Air 1: Off dB to 0.0 dB (default Off dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +7.8 dB on the quiet noise and +1.6 dB on the loud noise; so it turns loud input down by 6.3 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −20.0 dB below 80 Hz, −7.8 dB above 8 kHz, +5.7 dB 2.5–8 kHz, −4.9 dB 250–800 Hz; 2.7 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +8.5 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- InputGain, -18.0 dB → 18.0 dB: level −10.6 → +14.5 dB; loud-against-quiet gain +0.6 → −11.4 dB; distortion 0.10 → 32 %; above 8 kHz −6.6 → −10.3 dB; 250–800 Hz −5.4 → −2.8 dB; hits' peak-to-average +11.9 → −2.0 dB; stereo side 0.0 → +3.7 dB
- OutputGain, -18.0 dB → 18.0 dB: level −10.2 → +25.9 dB
- Amp - Amp Type, Direct → Activator: level +9.8 → +4.4 dB; loud-against-quiet gain −5.2 → +0.0 dB; distortion 0.42 → 0.000 %; above 8 kHz −26.1 → −16.9 dB; below 80 Hz −14.5 → −6.5 dB; hits' peak-to-average +9.7 → +0.9 dB
- Amp - Drive, 0.0 → 10.0: level +7.5 → +1.6 dB; loud-against-quiet gain +0.3 → −10.6 dB; distortion 0.30 → 22 %; above 8 kHz −6.7 → −9.7 dB; 250–800 Hz −5.4 → −3.0 dB; hits' peak-to-average +11.2 → −0.2 dB; stereo side 0.0 → +2.8 dB
- Amp - Bass, -5.0 → 5.0: level +7.5 → +11.1 dB; 80–250 Hz −8.1 → +3.0 dB; 250–800 Hz −6.4 → 0.0 dB; hits' peak-to-average +8.7 → +6.3 dB
- Amp - Mid, -5.0 → 5.0: level +7.2 → +10.5 dB; 0.8–2.5 kHz −0.4 → +3.6 dB; below 80 Hz −19.4 → −22.5 dB; hits' peak-to-average +7.3 → +9.9 dB
- Amp - Treble, -5.0 → 5.0: level +4.2 → +12.7 dB; loud-against-quiet gain −5.4 → −9.1 dB; distortion 1.8 → 4.3 %; above 8 kHz −16.1 → −2.5 dB; below 80 Hz −16.3 → −26.6 dB; hits' peak-to-average +5.8 → +9.4 dB
- Amp - Presence, 0.0 → 10.0: level +7.5 → +11.4 dB; above 8 kHz −8.9 → −4.2 dB; 80–250 Hz −3.8 → −7.7 dB; hits' peak-to-average +8.2 → +10.5 dB
- Amp - Level, Off → 10.0: silent at its lowest setting
- Amp Air - Air 1, Off dB → 0.0 dB: distortion 2.7 → 1.1 %; stereo side +0.3 → +3.1 dB; left/right balance −0.1 → −2.0 dB
- Amp - Cabinet 1, 12inchOpenBack → Neil Citron: level +8.2 → +9.4 dB; 250–800 Hz −5.5 → −9.7 dB; 80–250 Hz −9.8 → −5.9 dB
- Amp - Microphone 1, Dyn409_OffAxis → CondVM1_OnAxis: level +8.0 → +8.8 dB; above 8 kHz −8.9 → −3.2 dB; below 80 Hz −19.9 → −17.1 dB
- No measurable change on this signal: Global A/B Switch, Sync

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: GTR Solo Tool Rack Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/gtr-stomp-2
tags: ["plugin-knowledge","plugin::waves/gtr-stomp-2","category::multi-effect","vendor::Waves","fx::VST3: GTR Stomp 2 Mono (Waves)","fx::GTR Stomp 2 Mono","fx::GTR Stomp 2","fx::VST3: GTR Stomp 2 Stereo (Waves)","fx::GTR Stomp 2 Stereo","fx::VST3: GTR Stomp 2 Mono/Stereo (Waves)","fx::GTR Stomp 2 Mono/Stereo"]
-->
# GTR Stomp 2

**Category:** multi-effect · **Vendor:** Waves

## What it does

Virtual GTR pedalboard hosting reorderable stomp effects in a fixed-slot rack.

## Usage

- Load only the needed effects and check gain after changing their order.

## Controls read in REAPER

156 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Global A/B Switch: Setup A to Setup B (default Setup A)
- Gain: -18.0 to 18.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Gain, -18.0 → 18.0: level −18.0 → +18.0 dB
- No measurable change on this signal: Global A/B Switch

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: GTR Stomp 2 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/gtr-stomp-4
tags: ["plugin-knowledge","plugin::waves/gtr-stomp-4","category::multi-effect","vendor::Waves","fx::VST3: GTR Stomp 4 Mono (Waves)","fx::GTR Stomp 4 Mono","fx::GTR Stomp 4","fx::VST3: GTR Stomp 4 Stereo (Waves)","fx::GTR Stomp 4 Stereo","fx::VST3: GTR Stomp 4 Mono/Stereo (Waves)","fx::GTR Stomp 4 Mono/Stereo"]
-->
# GTR Stomp 4

**Category:** multi-effect · **Vendor:** Waves

## What it does

Virtual GTR pedalboard hosting reorderable stomp effects in a fixed-slot rack.

## Usage

- Load only the needed effects and check gain after changing their order.

## Controls read in REAPER

176 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Global A/B Switch: Setup A to Setup B (default Setup A)
- Gain: -18.0 to 18.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Gain, -18.0 → 18.0: level −18.0 → +18.0 dB
- No measurable change on this signal: Global A/B Switch

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: GTR Stomp 4 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/gtr-stomp-6
tags: ["plugin-knowledge","plugin::waves/gtr-stomp-6","category::multi-effect","vendor::Waves","fx::VST3: GTR Stomp 6 Mono (Waves)","fx::GTR Stomp 6 Mono","fx::GTR Stomp 6","fx::VST3: GTR Stomp 6 Stereo (Waves)","fx::GTR Stomp 6 Stereo","fx::VST3: GTR Stomp 6 Mono/Stereo (Waves)","fx::GTR Stomp 6 Mono/Stereo"]
-->
# GTR Stomp 6

**Category:** multi-effect · **Vendor:** Waves

## What it does

Virtual GTR pedalboard hosting reorderable stomp effects in a fixed-slot rack.

## Usage

- Load only the needed effects and check gain after changing their order.

## Controls read in REAPER

196 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Global A/B Switch: Setup A to Setup B (default Setup A)
- Gain: -18.0 to 18.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Gain, -18.0 → 18.0: level −18.0 → +18.0 dB
- No measurable change on this signal: Global A/B Switch

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: GTR Stomp 6 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/gtr-tool-rack
tags: ["plugin-knowledge","plugin::waves/gtr-tool-rack","category::amp-sim","vendor::Waves","fx::VST3: GTR Tool Rack Stereo (Waves)","fx::GTR Tool Rack Stereo","fx::GTR Tool Rack","fx::VST3: GTR Tool Rack Mono/Stereo (Waves)","fx::GTR Tool Rack Mono/Stereo"]
-->
# GTR Tool Rack

**Category:** amp-sim · **Vendor:** Waves

## What it does

Full GTR rack combines six stomp effects, two amplifier paths, cabinets/microphones and a dedicated tuner.

## Usage

- Build the amplifier tone first, then order stomp effects and balance the two amp paths.

## Controls read in REAPER

236 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Link: Off to On (default Off)
- Global A/B Switch: Setup A to Setup B (default Setup A)
- Sync: Off to On (default Off)
- Mute: Off to On (default Off)
- Bypass: Off to On (default Off)
- Bypass Amps: Off to On (default Off)
- Bypass Stomps: Off to On (default Off)
- InputGain: -18.0 dB to 18.0 dB (default 0.0 dB)
- OutputGain: -18.0 dB to 18.0 dB (default 0.0 dB)
- PreAmp: Cascade to Split (default Cascade)
- PostAmp: Cascade to Split (default Cascade)
- Amp 1 - Amp Bypass: On to Bypass (default On)
- Amp 1 - Amp Type: Direct to Activator (default Clean)
- Amp 1 - Drive: 0.0 to 10.0 (default 5.0)
- Amp 1 - Bass: -5.0 to 5.0 (default 0.0)
- Amp 1 - Mid: -5.0 to 5.0 (default 0.0)
- Amp 1 - Treble: -5.0 to 5.0 (default 0.0)
- Amp 1 - Presence: 0.0 to 10.0 (default 5.0)
- Amp 1 - Cabinet Bypass: On to Bypass (default On)
- Amp 1 - Cabinet: 12inchOpenBack to Neil Citron (default 2_12InchClosedBack)
- Amp 1 - Level: Off to 10.0 (default 5.0)
- Amp 1 - Microphone: Dyn409_OffAxis to CondVM1_OnAxis (default Dyn409_OnAxis)
- Amp 1 - Phase: Out to In (default Out)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +7.8 dB on the quiet noise and +1.6 dB on the loud noise; so it turns loud input down by 6.3 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −20.0 dB below 80 Hz, −7.8 dB above 8 kHz, +5.7 dB 2.5–8 kHz, −4.9 dB 250–800 Hz; 2.7 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +8.5 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- InputGain, -18.0 dB → 18.0 dB: level −10.6 → +14.5 dB; loud-against-quiet gain +0.6 → −11.4 dB; distortion 0.10 → 32 %; above 8 kHz −6.6 → −10.3 dB; 250–800 Hz −5.4 → −2.8 dB; hits' peak-to-average +11.9 → −2.0 dB; stereo side 0.0 → +3.7 dB
- OutputGain, -18.0 dB → 18.0 dB: level −10.2 → +25.9 dB
- Amp 1 - Amp Type, Direct → Activator: level +9.0 → +6.5 dB; loud-against-quiet gain −5.6 → −3.2 dB; below 80 Hz −17.2 → −13.9 dB; 80–250 Hz −4.1 → −1.3 dB; hits' peak-to-average +11.4 → +3.5 dB; left/right balance +1.9 → −3.5 dB
- Amp 1 - Drive, 0.0 → 10.0: level +7.7 → +5.8 dB; loud-against-quiet gain −1.9 → −6.9 dB; distortion 1.6 → 6.0 %; above 8 kHz −7.3 → −8.8 dB; hits' peak-to-average +12.5 → +9.3 dB; stereo side +0.3 → +3.9 dB; left/right balance −0.4 → −6.4 dB
- Amp 1 - Bass, -5.0 → 5.0: level +7.7 → +9.8 dB; 80–250 Hz −6.1 → +0.8 dB; 250–800 Hz −5.8 → −2.0 dB; stereo side +0.6 → +2.5 dB; left/right balance −0.4 → +3.2 dB
- Amp 1 - Mid, -5.0 → 5.0: level +7.5 → +9.4 dB; 0.8–2.5 kHz +0.2 → +2.5 dB; above 8 kHz −7.5 → −9.3 dB; hits' peak-to-average +8.6 → +10.5 dB; left/right balance −0.7 → +2.6 dB
- Amp 1 - Treble, -5.0 → 5.0: level +6.4 → +10.9 dB; loud-against-quiet gain −6.0 → −8.2 dB; above 8 kHz −10.2 → −4.2 dB; below 80 Hz −18.5 → −23.9 dB; left/right balance −3.7 → +4.8 dB
- Amp 1 - Presence, 0.0 → 10.0: level +7.7 → +10.0 dB; above 8 kHz −8.3 → −5.5 dB; below 80 Hz −19.8 → −22.1 dB; hits' peak-to-average +8.6 → +11.2 dB; stereo side +0.4 → +2.1 dB; left/right balance −0.5 → +3.5 dB
- Amp 1 - Level, Off → 10.0: level +4.9 → +17.1 dB; 80–250 Hz −6.7 → −5.1 dB; lowest setting leaves one side silent
- Amp 1 - Delay, 0.0 → 100.0: 2.5–8 kHz +5.7 → +3.5 dB; above 8 kHz −7.8 → −10.0 dB; stereo side +0.3 → +7.9 dB
- Amp 2 - Amp Type, Direct → Activator: level +8.9 → +6.4 dB; loud-against-quiet gain −5.6 → −3.3 dB; below 80 Hz −16.7 → −13.1 dB; 80–250 Hz −4.3 → −1.7 dB; hits' peak-to-average +11.4 → +3.5 dB; left/right balance −2.0 → +3.4 dB
- Amp 2 - Drive, 0.0 → 10.0: level +7.7 → +5.7 dB; loud-against-quiet gain −1.9 → −6.8 dB; distortion 1.6 → 6.0 %; hits' peak-to-average +12.5 → +9.3 dB; stereo side +0.3 → +3.8 dB; left/right balance +0.2 → +6.2 dB
- Amp 2 - Bass, -5.0 → 5.0: level +7.7 → +9.8 dB; 80–250 Hz −6.2 → +0.6 dB; 250–800 Hz −5.8 → −2.0 dB; stereo side +0.6 → +2.5 dB; left/right balance +0.2 → −3.3 dB
- Amp 2 - Mid, -5.0 → 5.0: level +7.5 → +9.4 dB; 0.8–2.5 kHz +0.3 → +2.4 dB; below 80 Hz −19.7 → −21.5 dB; hits' peak-to-average +8.6 → +10.5 dB; left/right balance +0.6 → −2.8 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: GTR Tool Rack Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/gtr-tuner
tags: ["plugin-knowledge","plugin::waves/gtr-tuner","category::utility","vendor::Waves","fx::VST3: GTR Tuner Mono (Waves)","fx::GTR Tuner Mono","fx::GTR Tuner"]
-->
# GTR Tuner

**Category:** utility · **Vendor:** Waves

## What it does

Chromatic instrument tuner with reference-pitch adjustment and standard, alternate or custom tuning workflows.

## Usage

- Tune from the sustained portion of a clearly plucked note rather than its initially sharp attack.

## Controls read in REAPER

134 automatable parameters; 1 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); stereo side level −52.1 dB against the middle (narrower).

No control could be moved from REAPER, so only the defaults were measured.

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: GTR Tuner Mono (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/gw-mixcentric
tags: ["plugin-knowledge","plugin::waves/gw-mixcentric","category::mastering","vendor::Waves","fx::VST3: GW MixCentric Mono (Waves)","fx::GW MixCentric Mono","fx::GW MixCentric","fx::VST3: GW MixCentric Stereo (Waves)","fx::GW MixCentric Stereo"]
-->
# GW MixCentric

**Category:** mastering · **Vendor:** Waves

## What it does

Greg Wells mix-bus processor combining EQ, compression and harmonic distortion under a main intensity control.

## Usage

- Increase intensity conservatively, match loudness and use a separate final limiter when required.

## Controls read in REAPER

137 automatable parameters; 4 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -18.0 dB to 18.0 dB (default 0.0 dB)
- Intensity: 0.0 to 100.0 (default 0.0)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; 0.11 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -18.0 dB → 18.0 dB: level −18.0 → +17.5 dB; loud-against-quiet gain +0.1 → −7.1 dB; distortion 0.092 → 29 %; hits' peak-to-average −0.3 → −7.1 dB
- Output, -18.0 dB → 18.0 dB: level −17.9 → +18.1 dB
- Intensity, 0.0 → 100.0: level +0.1 → +6.4 dB; loud-against-quiet gain +0.1 → −5.5 dB; distortion 0.11 → 0.30 %; 80–250 Hz 0.0 → −2.8 dB; 250–800 Hz 0.0 → −2.0 dB; hits' peak-to-average −0.3 → +2.4 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: GW MixCentric Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/gw-pianocentric
tags: ["plugin-knowledge","plugin::waves/gw-pianocentric","category::multi-effect","vendor::Waves","fx::VST3: GW PianoCentric Mono (Waves)","fx::GW PianoCentric Mono","fx::GW PianoCentric","fx::VST3: GW PianoCentric Stereo (Waves)","fx::GW PianoCentric Stereo","fx::VST3: GW PianoCentric Mono/Stereo (Waves)","fx::GW PianoCentric Mono/Stereo"]
-->
# GW PianoCentric

**Category:** multi-effect · **Vendor:** Waves

## What it does

Greg Wells processor for piano/keyboard recordings with tonal shaping spanning full-range to filtered lo-fi sounds.

## Usage

- Choose the tonal direction in the mix and keep the effect strength low enough to preserve the performance's dynamics.

## Controls read in REAPER

141 automatable parameters; 8 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -18.0 dB to 18.0 dB (default 0.0 dB)
- Piano: -50.0 to 50.0 (default 0.0)
- Delay: -24.0 dB to 0.0 dB (default -13.6 dB)
- Delay On/Off: Off to On (default On)
- Doubler: -24.0 dB to 0.0 dB (default -8.7 dB)
- Doubler On/Off: Off to On (default On)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.4 dB on the quiet noise and −0.2 dB on the loud noise; tone flat within 1 dB in every band; 0.20 % harmonic distortion on the 1 kHz sine; rings on for about 1210 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -18.0 dB → 18.0 dB: level −17.6 → +16.7 dB; loud-against-quiet gain +0.0 → −1.9 dB; distortion 0.26 → 0.11 %; tail 1710 → 710 ms
- Delay, -24.0 dB → 0.0 dB: level +0.3 → +1.1 dB; distortion 0.065 → 0.74 %; 250–800 Hz +0.1 → +1.7 dB; tail 710 → 1710 ms
- Delay On/Off, Off → On: distortion 0.004 → 0.20 %; tail 0 → 1210 ms
- Output, -18.0 dB → 18.0 dB: level −17.6 → +18.4 dB; distortion 0.26 → 0.087 %; tail 1710 → 710 ms
- Piano, -50.0 → 50.0: level −1.4 → +12.3 dB; loud-against-quiet gain −0.4 → −4.3 dB; distortion 0.024 → 0.19 %; above 8 kHz −75.9 → +6.4 dB; 2.5–8 kHz −55.1 → −0.1 dB; hits' peak-to-average +9.3 → +13.6 dB; tail 1710 → 210 ms; stereo side −8.5 → +4.7 dB; delay 63 → 1 samples
- Doubler, -24.0 dB → 0.0 dB: level −0.0 → +2.5 dB; hits' peak-to-average +1.8 → −0.4 dB
- No measurable change on this signal: Doubler On/Off

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: GW PianoCentric Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/gw-tonecentric
tags: ["plugin-knowledge","plugin::waves/gw-tonecentric","category::saturator","vendor::Waves","fx::VST3: GW ToneCentric Mono (Waves)","fx::GW ToneCentric Mono","fx::GW ToneCentric","fx::VST3: GW ToneCentric Stereo (Waves)","fx::GW ToneCentric Stereo"]
-->
# GW ToneCentric

**Category:** saturator · **Vendor:** Waves

## What it does

Greg Wells harmonic-color processor for individual tracks, instruments, vocals or the mix bus.

## Usage

- Compare at matched loudness and listen for subtle depth changes before applying more harmonic coloration.

## Controls read in REAPER

138 automatable parameters; 5 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -18.0 dB to 18.0 dB (default 0.0 dB)
- Tone: 0.0 to 100.0 (default 0.0)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)
- Link IO: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.4 dB on the quiet noise and +0.4 dB on the loud noise; tone, relative to its overall level: −2.0 dB below 80 Hz; 0.053 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -18.0 dB → 18.0 dB: level −17.6 → +18.2 dB; loud-against-quiet gain +0.0 → −6.0 dB; distortion 0.003 → 26 %; hits' peak-to-average +0.2 → −5.9 dB
- Tone, 0.0 → 100.0: level +0.4 → +5.3 dB; loud-against-quiet gain 0.0 → −5.2 dB; distortion 0.053 → 3.6 %; above 8 kHz +0.9 → −4.2 dB; below 80 Hz −2.0 → +1.6 dB; hits' peak-to-average −0.1 → −4.4 dB; delay 0 → 23 samples
- Output, -18.0 dB → 18.0 dB: level −17.7 → +18.4 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: GW ToneCentric Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/gw-voicecentric
tags: ["plugin-knowledge","plugin::waves/gw-voicecentric","category::multi-effect","vendor::Waves","fx::VST3: GW VoiceCentric Mono (Waves)","fx::GW VoiceCentric Mono","fx::GW VoiceCentric","fx::VST3: GW VoiceCentric Stereo (Waves)","fx::GW VoiceCentric Stereo","fx::VST3: GW VoiceCentric Mono/Stereo (Waves)","fx::GW VoiceCentric Mono/Stereo"]
-->
# GW VoiceCentric

**Category:** multi-effect · **Vendor:** Waves

## What it does

Greg Wells vocal processor with a central processing control and independently blended delay, doubler and reverb.

## Usage

- Set the central vocal treatment first and add spatial effects only until the vocal sits comfortably.

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -24.0 dB to 24.0 dB (default 0.0 dB)
- Intensity: 0.0 to 100.0 (default 50.0)
- Delay: -30.0 dB to 0.0 dB (default -30.0 dB)
- Delay On/Off: Off to On (default Off)
- Doubler: -30.0 dB to 0.0 dB (default -11.3 dB)
- Doubler On/Off: Off to On (default On)
- Reverb: -30.0 dB to 0.0 dB (default -11.3 dB)
- Reverb On/Off: Off to On (default On)
- Output: -24.0 dB to 24.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.2 dB on the quiet noise and −1.3 dB on the loud noise; so it turns loud input down by 1.5 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −4.0 dB below 80 Hz, +1.2 dB 2.5–8 kHz, +1.0 dB above 8 kHz; 0.40 % harmonic distortion on the 1 kHz sine; rings on for about 820 ms after the input stops.

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -24.0 dB → 24.0 dB: level −23.8 → +13.2 dB; loud-against-quiet gain −0.1 → −10.8 dB; distortion 0.18 → 35 %; hits' peak-to-average +0.1 → −1.8 dB
- Reverb, -30.0 dB → 0.0 dB: level +0.1 → +0.9 dB; tail 310 → 1090 ms; stereo side +0.3 → +2.2 dB
- Reverb On/Off, Off → On: tail 0 → 820 ms
- Output, -24.0 dB → 24.0 dB: level −23.8 → +24.2 dB
- Intensity, 0.0 → 100.0: level −0.2 → +5.0 dB; loud-against-quiet gain −0.6 → −10.2 dB; below 80 Hz −3.1 → −12.1 dB; above 8 kHz −0.5 → +2.6 dB; hits' peak-to-average −1.5 → +13.7 dB; tail 860 → 470 ms
- Doubler, -30.0 dB → 0.0 dB: level +0.1 → +1.5 dB; stereo side +0.2 → +3.0 dB
- No measurable change on this signal: Delay, Delay On/Off, Doubler On/Off

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: GW VoiceCentric Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/h-comp
tags: ["plugin-knowledge","plugin::waves/h-comp","category::compressor","vendor::Waves","fx::VST3: H-Comp Mono (Waves)","fx::H-Comp Mono","fx::H-Comp","fx::VST3: H-Comp Stereo (Waves)","fx::H-Comp Stereo"]
-->
# H-Comp

**Category:** compressor · **Vendor:** Waves

## What it does

Hybrid compressor combining modeled analog behavior with punch, wet/dry mix and tempo-related release control.

## Usage

- Use Punch and mix to retain attacks, and audition release against the groove.

## Controls read in REAPER

146 automatable parameters; 13 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Threshold: 0.0 dB to -48.0 dB (default -18.0 dB)
- Ratio: 1.00 to 50.00 (default 3.00)
- Mix: 0.0 to 100.0 (default 100.0)
- Attack: 0.50 ms to 100 ms (default 7.00 ms)
- Punch: 0.0 to 30.0 (default 1.0)
- Release: 3.00 ms to 3000 ms (default 100 ms)
- Sync: BPM to ms (default ms)
- Analog: Off to Mod4 (default Mod2)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)
- Limiter: Off to On (default Off)
- Meter Select: In to Out (default GR)
- ReleaseBPM: 1/64T to 2B (default 1/32D)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +2.4 dB on the quiet noise and −3.5 dB on the loud noise; so it turns loud input down by 5.9 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.12 % harmonic distortion on the 1 kHz sine; adds its own noise or signal with no input (−83 dBFS).

**One control at a time, lowest → highest, the rest at their defaults:**

- Threshold, 0.0 dB → -48.0 dB: level −0.4 → −5.3 dB; loud-against-quiet gain +0.0 → −7.7 dB; distortion 0.13 → 0.043 %; hits' peak-to-average −0.1 → +4.8 dB
- Ratio, 1.00 → 50.00: level −0.4 → +3.8 dB; loud-against-quiet gain +0.0 → −8.7 dB
- Mix, 0.0 → 100.0: level −0.4 → +2.4 dB; loud-against-quiet gain +0.0 → −5.9 dB
- Attack, 0.50 ms → 100 ms: loud-against-quiet gain −6.9 → −4.3 dB; hits' peak-to-average +1.3 → −0.2 dB
- Release, 3.00 ms → 3000 ms: level +0.3 → +2.5 dB; loud-against-quiet gain −4.8 → −6.7 dB
- Output, -18.0 dB → 18.0 dB: level −15.6 → +19.1 dB; loud-against-quiet gain −5.9 → −11.6 dB; distortion 0.050 → 0.44 %; hits' peak-to-average +0.1 → −8.5 dB; tail over 1900 → 0 ms
- Analog, Off → Mod4: distortion 0.000 → 0.26 %
- No measurable change on this signal: Punch, ReleaseBPM, Sync, Limiter

**With Threshold at -24.2 dB, Ratio at 3.96** (so it works on this signal): level +2.4 dB on the quiet noise and −5.9 dB on the loud noise; so it turns loud input down by 8.3 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.094 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +1.5 dB (peaks sharper or body reduced); adds its own noise or signal with no input (−83 dBFS).

- Mix, 0.0 → 100.0: level −0.4 → +2.4 dB; loud-against-quiet gain +0.0 → −8.3 dB; hits' peak-to-average −0.1 → +1.5 dB
- Attack, 0.50 ms → 100 ms: level +1.1 → +4.6 dB; hits' peak-to-average +5.0 → +0.1 dB
- Release, 3.00 ms → 3000 ms: level −0.3 → +0.9 dB; loud-against-quiet gain −8.6 → −7.3 dB
- Output, -18.0 dB → 18.0 dB: level −15.6 → +19.1 dB; loud-against-quiet gain −8.3 → −11.6 dB; distortion 0.059 → 0.44 %; hits' peak-to-average +1.4 → −9.1 dB; tail over 1900 → 0 ms
- No measurable change on this signal: ReleaseBPM

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: H-Comp Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/h-delay
tags: ["plugin-knowledge","plugin::waves/h-delay","category::delay","vendor::Waves","fx::VST3: H-Delay Mono (Waves)","fx::H-Delay Mono","fx::H-Delay","fx::VST3: H-Delay Stereo (Waves)","fx::H-Delay Stereo","fx::VST3: H-Delay Mono/Stereo (Waves)","fx::H-Delay Mono/Stereo"]
-->
# H-Delay

**Category:** delay · **Vendor:** Waves

## What it does

Hybrid delay covering slap, tempo-synced echoes, ping-pong and modulated filtered delay with analog-style character.

## Usage

- Start with low feedback and filter the repeats so they leave room for the dry source.

## Controls read in REAPER

153 automatable parameters; 20 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Delay Sec: 1 ms to 3500 ms (default 375 ms)
- Delay BPM: 1/64T to 2B (default 1/8D)
- Feedback: 0 to 200 (default 60)
- PingPong: Stereo to PingPong (default Stereo)
- Sync: BPM to ms (default Host)
- Mix: 0 to 100 (default 100)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)
- Analog: Off to Mod4 (default Mod2)
- LoFi: HiFi to LoFi (default HiFi)
- Rate: 0.10 Hz to 6.00k Hz (default 0.10 Hz)
- Depth: 0 % to 100 % (default 0 %)
- HiPass: Off to 20.1kHz (default Off)
- LoPass: 19Hz to Off (default Off)
- Phase L: + to - (default +)
- Phase R: + to - (default +)
- BPM: 30 BPM to 300 BPM (default 120 BPM)
- Ping Pong Start Direction: Left to Right (default Left)
- Delay Sec R: 1 ms to 3500 ms (default 375 ms)
- Delay BPM R: 1/64T to 2B (default 1/8D)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −1.6 dB on the quiet noise and −4.8 dB on the loud noise; so it turns loud input down by 3.2 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 6.5 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −3.0 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); still sounding 1.9 s after the input stops (reverb, delay or sustain); adds its own noise or signal with no input (−93 dBFS).

**One control at a time, lowest → highest, the rest at their defaults:**

- Delay BPM, 1/64T → 2B: level −0.6 → −63.4 dB; loud-against-quiet gain −2.3 → +49.7 dB; distortion 0.56 → 142 %; below 80 Hz −1.3 → −20.9 dB; 80–250 Hz +0.8 → −15.9 dB; hits' peak-to-average −1.6 → −3.5 dB; tail 70 → over 1900 ms; stereo side +0.3 → +7.8 dB; noise with no input -83 → -216 dBFS
- Feedback, 0 → 200: level −2.6 → +7.0 dB; loud-against-quiet gain −2.6 → −4.8 dB; distortion 2.1 → 42 %; below 80 Hz +1.0 → −2.7 dB; 250–800 Hz +1.0 → −1.5 dB; hits' peak-to-average −0.6 → −7.7 dB; tail 280 → over 1900 ms
- Mix, 0 → 100: level −1.0 → −1.6 dB; loud-against-quiet gain +0.2 → −3.2 dB; distortion 0.92 → 6.5 %; hits' peak-to-average −0.1 → −3.0 dB; tail 0 → over 1900 ms
- Output, -18.0 dB → 18.0 dB: level −19.6 → +16.4 dB; noise with no input -111 → -75 dBFS
- Depth, 0 % → 100 %: hits' peak-to-average −3.0 → −0.4 dB
- Delay BPM R, 1/64T → 2B: level −0.6 → −63.5 dB; loud-against-quiet gain −2.3 → +49.8 dB; distortion 0.56 → 142 %; below 80 Hz −1.3 → −20.3 dB; 80–250 Hz +0.8 → −16.1 dB; hits' peak-to-average −1.6 → −3.5 dB; tail 50 → over 1900 ms; stereo side +0.3 → +7.8 dB; noise with no input -84 → -216 dBFS
- PingPong, Stereo → PingPong: below 80 Hz +0.5 → −1.9 dB; above 8 kHz +0.2 → −2.1 dB; stereo side −0.2 → +7.7 dB; left/right balance −0.1 → +2.1 dB
- LoFi, HiFi → LoFi: level −1.6 → −2.4 dB; above 8 kHz +0.2 → −48.1 dB
- HiPass, Off → 20.1kHz: level −1.6 → −12.9 dB; distortion 6.5 → 1033 %; below 80 Hz +0.5 → −90.8 dB; 80–250 Hz +0.9 → −71.2 dB; hits' peak-to-average −3.0 → +15.6 dB
- LoPass, 19Hz → Off: level −16.4 → −1.6 dB; distortion 0.36 → 6.5 %; above 8 kHz −77.0 → +0.2 dB; 2.5–8 kHz −76.2 → +0.3 dB; hits' peak-to-average +0.8 → −3.0 dB; noise with no input -114 → -93 dBFS
- Phase L, + → -: distortion 6.5 → 176 %; 0.8–2.5 kHz +0.9 → −7.4 dB; below 80 Hz +0.5 → −7.7 dB; stereo side −0.2 → +16.0 dB
- Phase R, + → -: distortion 6.5 → 176 %; 0.8–2.5 kHz +0.9 → −7.4 dB; below 80 Hz +0.5 → −7.7 dB; stereo side −0.2 → +16.0 dB
- No measurable change on this signal: Delay Sec, Rate, Delay Sec R, Sync, Analog

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: H-Delay Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/h-eq
tags: ["plugin-knowledge","plugin::waves/h-eq","category::eq","vendor::Waves","fx::VST3: H-EQ Mono (Waves)","fx::H-EQ Mono","fx::H-EQ","fx::VST3: H-EQ Stereo (Waves)","fx::H-EQ Stereo"]
-->
# H-EQ

**Category:** eq · **Vendor:** Waves

## What it does

Hybrid EQ with British/American vintage and modern filter curves, five parametric bands, filters and mid/side operation.

## Usage

- Choose filter character before boosting and compare mid/side adjustments for mono compatibility.

## Controls read in REAPER

192 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input Left/M: -30.0 dB to 12.0 dB (default 0.0 dB)
- Input Right/S: -30.0 dB to 12.0 dB (default 0.0 dB)
- HP On/Off: Off to On (default Off)
- HP Type: US Vint to Digital 2 (default US Vint)
- HP Freq: 16 Hz to 21096 Hz (default 30 Hz)
- HP Q: 1.0 to 100.0 (default 50.0)
- LF On/Off: Off to On (default On)
- LF Shape: Shelf to Peak (default Shelf)
- LF Type: US Vint to Digital 2 (default US Vint)
- LF Freq: 22 Hz to 21096 Hz (default 87 Hz)
- LF Q: 1.0 to 100.0 (default 50.0)
- LF Gain: -18.00 dB to 18.00 dB (default 0.00 dB)
- LMF On/Off: Off to On (default On)
- LMF Type: US Vint to Digital 2 (default US Vint)
- LMF Freq: 22 Hz to 21096 Hz (default 494 Hz)
- LMF Q: 1.0 to 100.0 (default 50.0)
- LMF Gain: -18.00 dB to 18.00 dB (default 0.00 dB)
- MF On/Off: Off to On (default On)
- MF Type: US Vint to Digital 2 (default US Vint)
- MF Freq: 22 Hz to 21096 Hz (default 988 Hz)
- MF Q: 1.0 to 100.0 (default 50.0)
- MF Gain: -18.00 dB to 18.00 dB (default 0.00 dB)
- HMF On/Off: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Left/M, -30.0 dB → 12.0 dB: level −30.0 → +12.0 dB
- Input Right/S, -30.0 dB → 12.0 dB: level −30.0 → +12.0 dB
- LF Gain, -18.00 dB → 18.00 dB: level −3.7 → +11.5 dB; below 80 Hz −14.1 → +6.3 dB; above 8 kHz +3.6 → −11.4 dB; hits' peak-to-average +12.4 → −1.7 dB
- LMF Gain, -18.00 dB → 18.00 dB: level −2.6 → +6.7 dB; 250–800 Hz −9.1 → +5.4 dB; above 8 kHz +2.5 → −6.6 dB; hits' peak-to-average −0.5 → +1.9 dB
- MF Gain, -18.00 dB → 18.00 dB: level −2.6 → +6.7 dB; 0.8–2.5 kHz −7.9 → +4.9 dB; below 80 Hz +2.4 → −6.5 dB; hits' peak-to-average −0.6 → +3.3 dB
- HMF Gain, -18.00 dB → 18.00 dB: level −2.3 → +6.6 dB; 2.5–8 kHz −8.8 → +5.3 dB; below 80 Hz +2.3 → −6.6 dB; hits' peak-to-average −0.6 → +7.4 dB
- No measurable change on this signal: HP Type, HP Freq, LF Shape, LF Type, LF Freq, LMF Type, LMF Freq, MF Type, MF Freq, HMF Type, HMF Freq

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: H-EQ Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/h-eq-light
tags: ["plugin-knowledge","plugin::waves/h-eq-light","category::eq","vendor::Waves","fx::VST3: H-EQ-Light Mono (Waves)","fx::H-EQ-Light Mono","fx::H-EQ-Light","fx::VST3: H-EQ-Light Stereo (Waves)","fx::H-EQ-Light Stereo"]
-->
# H-EQ-Light

**Category:** eq · **Vendor:** Waves

## What it does

Hybrid EQ with British/American vintage and modern filter curves, five parametric bands, filters and mid/side operation. Light component omits the spectrum analyzer and analog section to reduce CPU use.

## Usage

- Choose filter character before boosting and compare mid/side adjustments for mono compatibility.

## Controls read in REAPER

182 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input Left/M: -30.0 dB to 12.0 dB (default 0.0 dB)
- Input Right/S: -30.0 dB to 12.0 dB (default 0.0 dB)
- HP On/Off: Off to On (default Off)
- HP Type: US Vint to Digital 2 (default US Vint)
- HP Freq: 16 Hz to 21096 Hz (default 30 Hz)
- HP Q: 1.0 to 100.0 (default 50.0)
- LF On/Off: Off to On (default On)
- LF Shape: Shelf to Peak (default Shelf)
- LF Type: US Vint to Digital 2 (default US Vint)
- LF Freq: 22 Hz to 21096 Hz (default 87 Hz)
- LF Q: 1.0 to 100.0 (default 50.0)
- LF Gain: -18.00 dB to 18.00 dB (default 0.00 dB)
- LMF On/Off: Off to On (default On)
- LMF Type: US Vint to Digital 2 (default US Vint)
- LMF Freq: 22 Hz to 21096 Hz (default 494 Hz)
- LMF Q: 1.0 to 100.0 (default 50.0)
- LMF Gain: -18.00 dB to 18.00 dB (default 0.00 dB)
- MF On/Off: Off to On (default On)
- MF Type: US Vint to Digital 2 (default US Vint)
- MF Freq: 22 Hz to 21096 Hz (default 988 Hz)
- MF Q: 1.0 to 100.0 (default 50.0)
- MF Gain: -18.00 dB to 18.00 dB (default 0.00 dB)
- HMF On/Off: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Left/M, -30.0 dB → 12.0 dB: level −30.0 → +12.0 dB
- Input Right/S, -30.0 dB → 12.0 dB: level −30.0 → +12.0 dB
- LF Gain, -18.00 dB → 18.00 dB: level −3.7 → +11.5 dB; below 80 Hz −14.1 → +6.3 dB; above 8 kHz +3.6 → −11.4 dB; hits' peak-to-average +12.4 → −1.7 dB
- LMF Gain, -18.00 dB → 18.00 dB: level −2.6 → +6.7 dB; 250–800 Hz −9.1 → +5.4 dB; above 8 kHz +2.5 → −6.6 dB; hits' peak-to-average −0.5 → +1.9 dB
- MF Gain, -18.00 dB → 18.00 dB: level −2.6 → +6.7 dB; 0.8–2.5 kHz −7.9 → +4.9 dB; below 80 Hz +2.4 → −6.5 dB; hits' peak-to-average −0.6 → +3.3 dB
- HMF Gain, -18.00 dB → 18.00 dB: level −2.3 → +6.6 dB; 2.5–8 kHz −8.8 → +5.3 dB; below 80 Hz +2.3 → −6.6 dB; hits' peak-to-average −0.6 → +7.4 dB
- No measurable change on this signal: HP Type, HP Freq, LF Shape, LF Type, LF Freq, LMF Type, LMF Freq, MF Type, MF Freq, HMF Type, HMF Freq

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: H-EQ-Light Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/h-reverb
tags: ["plugin-knowledge","plugin::waves/h-reverb","category::reverb","vendor::Waves","fx::VST3: H-Reverb 5.0 (Waves) (5ch)","fx::H-Reverb 5.0","fx::H-Reverb","fx::VST3: H-Reverb 5.1 (Waves) (6ch)","fx::H-Reverb 5.1","fx::VST3: H-Reverb Mono (Waves)","fx::H-Reverb Mono","fx::VST3: H-Reverb Stereo (Waves)","fx::H-Reverb Stereo","fx::VST3: H-Reverb Stereo/5.0 (Waves) (2->5ch)","fx::H-Reverb Stereo/5.0","fx::VST3: H-Reverb Stereo/5.1 (Waves) (2->6ch)","fx::H-Reverb Stereo/5.1","fx::VST3: H-Reverb Mono/Stereo (Waves)","fx::H-Reverb Mono/Stereo","fx::VST3: H-Reverb Mono/5.0 (Waves) (1->5ch)","fx::H-Reverb Mono/5.0","fx::VST3: H-Reverb Mono/5.1 (Waves) (1->6ch)","fx::H-Reverb Mono/5.1"]
-->
# H-Reverb

**Category:** reverb · **Vendor:** Waves

## What it does

FIR-based reverb with detailed envelope shaping, input/output echoes and internal compression, ducking or de-essing. The component name specifies its 5.0 channel layout. FIR-based reverb with detailed envelope shaping, input/output echoes and internal compression, ducking or de-essing. The component name specifies its 5.1 channel layout. FIR-based reverb with detailed envelope shaping, input/output echoes and internal compression, ducking or de-essing. FIR-based reverb with detailed envelope shaping, input/output echoes and internal compression, ducking or de-essing. Input is Stereo; output is 5.0. The component name specifies its 5.0 channel layout. FIR-based reverb with detailed envelope shaping, input/output echoes and internal compression, ducking or de-essing. Input is Stereo; output is 5.1. The component name specifies its 5.1 channel layout. FIR-based reverb with detailed envelope shaping, input/output echoes and internal compression, ducking or de-essing. Input is Mono; output is 5.0. The component name specifies its 5.0 channel layout. FIR-based reverb with detailed envelope shaping, input/output echoes and internal compression, ducking or de-essing. Input is Mono; output is 5.1. The component name specifies its 5.1 channel layout.

## Usage

- Set core decay and wet balance first; use ducking when the tail masks the direct source.

## Controls read in REAPER

201 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Predelay Free: 0 ms to 500 ms (default 24 ms)
- Predelay Sync: 1/128 to 1/2 (default 3/256)
- PreDelay Mode: Free to Sync (default Free)
- Buildup Time: 0.000 Seconds to 2.000 Seconds (default 0.025 Seconds)
- Reverb Size: 0.50 to 2.00 (default 1.00)
- ReverbTime: 0.10 Sec to 6.00 Sec (default 4.21 Sec)
- ER Model: 1 to 10 (default 5)
- ER/Tail Balance: 0.0 % to 100.0 % (default 73.2 %)
- Dry/Wet: 0.0 % to 100.0 % (default 100.0 %)
- Output: -24.0 dB to 24.0 dB (default 0.0 dB)
- XTime: 0.0 % to 100.0 % (default 55.0 %)
- XGain: -120.0 dB to 12.0 dB (default -64.0 dB)
- Density: 0.0 % to 100.0 % (default 100.0 %)
- In Echoes ByPass: Off to On (default On)
- In Echoes Type: 6Tap 8th FB to 2Tap St 8th (default 6Tap 8th FB)
- In Echoes Discrete: Off dB to 0.0 dB (default -18.4 dB)
- In Echoes Diffused: Off dB to 0.0 dB (default -29.0 dB)
- Out Echoes ByPass: Off to On (default On)
- Out Echoes Amount: 0.00 to 10.00 (default 5.81)
- Out Echoes Size: 0.0 % to 100.0 % (default 65.0 %)
- Out Echoes Tone: 0.0 to 10.0 (default 7.2)
- Dynamics On/Off: Off to On (default Off)
- Dynamics Mode: Duck to DeEss (default Duck)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −1.4 dB on the quiet noise and −1.9 dB on the loud noise; tone, relative to its overall level: −21.2 dB above 8 kHz, −7.6 dB 2.5–8 kHz, −1.7 dB 0.8–2.5 kHz; 0.93 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −4.9 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); still sounding 1.9 s after the input stops (reverb, delay or sustain); stereo side level +7.3 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Predelay Free, 0 ms → 500 ms: level −1.3 → −2.6 dB; loud-against-quiet gain −0.6 → −3.1 dB; distortion 0.92 → 12 %; hits' peak-to-average −3.2 → −4.9 dB
- Buildup Time, 0.000 Seconds → 2.000 Seconds: loud-against-quiet gain −0.5 → −2.5 dB; distortion 0.99 → 22 %; below 80 Hz +0.7 → −4.7 dB; 250–800 Hz −0.1 → −3.7 dB; hits' peak-to-average −4.8 → −3.1 dB
- ReverbTime, 0.10 Sec → 6.00 Sec: level +2.9 → −1.7 dB; distortion 0.54 → 1.3 %; above 8 kHz −19.0 → −21.2 dB; 80–250 Hz −2.2 → −0.2 dB; hits' peak-to-average +0.4 → −4.7 dB; tail 1400 → over 1900 ms; left/right balance −1.7 → −0.1 dB
- Dry/Wet, 0.0 % → 100.0 %: level 0.0 → −1.4 dB; distortion 0.000 → 0.93 %; above 8 kHz 0.0 → −21.2 dB; 2.5–8 kHz 0.0 → −7.6 dB; hits' peak-to-average 0.0 → −4.9 dB; tail 0 → over 1900 ms; stereo side 0.0 → +7.3 dB
- Output, -24.0 dB → 24.0 dB: level −25.4 → +22.6 dB
- XTime, 0.0 % → 100.0 %: level +2.9 → −1.9 dB; distortion 0.54 → 1.7 %; 80–250 Hz −2.2 → 0.0 dB; above 8 kHz −19.0 → −21.1 dB; hits' peak-to-average +0.4 → −4.3 dB; tail 1590 → over 1900 ms; left/right balance −1.7 → −0.1 dB
- XGain, -120.0 dB → 12.0 dB: level −1.0 → −10.3 dB; loud-against-quiet gain −0.3 → −1.7 dB; distortion 0.62 → 11 %; above 8 kHz −21.0 → −17.0 dB; below 80 Hz +0.7 → −2.2 dB
- In Echoes Type, 6Tap 8th FB → 2Tap St 8th: above 8 kHz −21.2 → −15.3 dB
- Out Echoes Amount, 0.00 → 10.00: level −1.6 → +0.8 dB; above 8 kHz −21.0 → −23.4 dB
- No measurable change on this signal: Predelay Sync, PreDelay Mode, Reverb Size, ER Model, Out Echoes Size, Out Echoes Tone, Dynamics Mode, Dynamics Threshold

**With Dynamics Threshold at -24.0 dB, Damping LF Ratio at 1.99, Damping HF Ratio at 1.99** (so it works on this signal): level +0.1 dB on the quiet noise and −0.8 dB on the loud noise; tone, relative to its overall level: −20.5 dB above 8 kHz, −7.9 dB 2.5–8 kHz, −2.9 dB 0.8–2.5 kHz; 1.3 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −4.4 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); still sounding 1.9 s after the input stops (reverb, delay or sustain); stereo side level +7.4 dB against the middle (wider).

- Output, -24.0 dB → 24.0 dB: level −23.9 → +24.1 dB
- XGain, -120.0 dB → 12.0 dB: level +0.6 → −11.1 dB; loud-against-quiet gain −0.5 → −1.8 dB; distortion 0.81 → 43 %; above 8 kHz −20.5 → −16.7 dB; below 80 Hz +1.0 → −2.0 dB; hits' peak-to-average −4.5 → −14.5 dB; clipped the test at one end (over +24 dBFS)
- ER Filter Gain, -80.0 dB → 12.0 dB: level +0.1 → +0.7 dB; above 8 kHz −20.8 → −4.4 dB; 2.5–8 kHz −7.9 → −5.5 dB
- No measurable change on this signal: Dynamics Range, EQ LoShelf Gain

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: H-Reverb Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/h-reverb-long
tags: ["plugin-knowledge","plugin::waves/h-reverb-long","category::reverb","vendor::Waves","fx::VST3: H-Reverb long 5.0 (Waves) (5ch)","fx::H-Reverb long 5.0","fx::H-Reverb long","fx::VST3: H-Reverb long 5.1 (Waves) (6ch)","fx::H-Reverb long 5.1","fx::VST3: H-Reverb long Mono (Waves)","fx::H-Reverb long Mono","fx::VST3: H-Reverb long Stereo (Waves)","fx::H-Reverb long Stereo","fx::VST3: H-Reverb long Stereo/5.0 (Waves) (2->5ch)","fx::H-Reverb long Stereo/5.0","fx::VST3: H-Reverb long Stereo/5.1 (Waves) (2->6ch)","fx::H-Reverb long Stereo/5.1","fx::VST3: H-Reverb long Mono/Stereo (Waves)","fx::H-Reverb long Mono/Stereo","fx::VST3: H-Reverb long Mono/5.0 (Waves) (1->5ch)","fx::H-Reverb long Mono/5.0","fx::VST3: H-Reverb long Mono/5.1 (Waves) (1->6ch)","fx::H-Reverb long Mono/5.1"]
-->
# H-Reverb long

**Category:** reverb · **Vendor:** Waves

## What it does

FIR-based reverb with detailed envelope shaping, input/output echoes and internal compression, ducking or de-essing. The component name specifies its 5.0 channel layout. Long component supports extended reverb time. FIR-based reverb with detailed envelope shaping, input/output echoes and internal compression, ducking or de-essing. The component name specifies its 5.1 channel layout. Long component supports extended reverb time. FIR-based reverb with detailed envelope shaping, input/output echoes and internal compression, ducking or de-essing. Long component supports extended reverb time. FIR-based reverb with detailed envelope shaping, input/output echoes and internal compression, ducking or de-essing. Input is Stereo; output is 5.0. The component name specifies its 5.0 channel layout. Long component supports extended reverb time. FIR-based reverb with detailed envelope shaping, input/output echoes and internal compression, ducking or de-essing. Input is Stereo; output is 5.1. The component name specifies its 5.1 channel layout. Long component supports extended reverb time. FIR-based reverb with detailed envelope shaping, input/output echoes and internal compression, ducking or de-essing. Input is Mono; output is 5.0. The component name specifies its 5.0 channel layout. Long component supports extended reverb time. FIR-based reverb with detailed envelope shaping, input/output echoes and internal compression, ducking or de-essing. Input is Mono; output is 5.1. The component name specifies its 5.1 channel layout. Long component supports extended reverb time.

## Usage

- Set core decay and wet balance first; use ducking when the tail masks the direct source.

## Controls read in REAPER

201 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Predelay Free: 0 ms to 500 ms (default 24 ms)
- Predelay Sync: 1/128 to 1/2 (default 3/256)
- PreDelay Mode: Free to Sync (default Free)
- Buildup Time: 0.000 Seconds to 2.000 Seconds (default 0.025 Seconds)
- Reverb Size: 0.50 to 2.00 (default 1.00)
- ReverbTime: 0.10 Sec to 12.00 Sec (default 4.21 Sec)
- ER Model: 1 to 10 (default 5)
- ER/Tail Balance: 0.0 % to 100.0 % (default 73.2 %)
- Dry/Wet: 0.0 % to 100.0 % (default 100.0 %)
- Output: -24.0 dB to 24.0 dB (default 0.0 dB)
- XTime: 0.0 % to 100.0 % (default 55.0 %)
- XGain: -120.0 dB to 12.0 dB (default -64.0 dB)
- Density: 0.0 % to 100.0 % (default 100.0 %)
- In Echoes ByPass: Off to On (default On)
- In Echoes Type: 6Tap 8th FB to 2Tap St 8th (default 6Tap 8th FB)
- In Echoes Discrete: Off dB to 0.0 dB (default -18.4 dB)
- In Echoes Diffused: Off dB to 0.0 dB (default -29.0 dB)
- Out Echoes ByPass: Off to On (default On)
- Out Echoes Amount: 0.00 to 10.00 (default 5.81)
- Out Echoes Size: 0.0 % to 100.0 % (default 65.0 %)
- Out Echoes Tone: 0.0 to 10.0 (default 7.2)
- Dynamics On/Off: Off to On (default Off)
- Dynamics Mode: Duck to DeEss (default Duck)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −1.4 dB on the quiet noise and −1.9 dB on the loud noise; tone, relative to its overall level: −21.2 dB above 8 kHz, −7.6 dB 2.5–8 kHz, −1.7 dB 0.8–2.5 kHz; 0.93 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −4.9 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); still sounding 1.9 s after the input stops (reverb, delay or sustain); stereo side level +7.3 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Predelay Free, 0 ms → 500 ms: level −1.3 → −2.6 dB; loud-against-quiet gain −0.6 → −3.1 dB; distortion 0.92 → 12 %; hits' peak-to-average −3.2 → −4.9 dB
- Buildup Time, 0.000 Seconds → 2.000 Seconds: loud-against-quiet gain −0.5 → −2.5 dB; distortion 0.99 → 22 %; below 80 Hz +0.7 → −4.7 dB; 250–800 Hz −0.1 → −3.7 dB; hits' peak-to-average −4.8 → −3.1 dB
- ReverbTime, 0.10 Sec → 12.00 Sec: level +2.9 → −2.6 dB; distortion 0.54 → 2.6 %; 80–250 Hz −2.2 → +0.1 dB; above 8 kHz −19.0 → −20.9 dB; hits' peak-to-average +0.4 → −4.2 dB; tail 1400 → over 1900 ms; left/right balance −1.7 → −0.0 dB
- Dry/Wet, 0.0 % → 100.0 %: level 0.0 → −1.4 dB; distortion 0.000 → 0.93 %; above 8 kHz 0.0 → −21.2 dB; 2.5–8 kHz 0.0 → −7.6 dB; hits' peak-to-average 0.0 → −4.9 dB; tail 0 → over 1900 ms; stereo side 0.0 → +7.3 dB
- Output, -24.0 dB → 24.0 dB: level −25.4 → +22.6 dB
- XTime, 0.0 % → 100.0 %: level +2.9 → −1.9 dB; distortion 0.54 → 1.7 %; 80–250 Hz −2.2 → 0.0 dB; above 8 kHz −19.0 → −21.1 dB; hits' peak-to-average +0.4 → −4.3 dB; tail 1590 → over 1900 ms; left/right balance −1.7 → −0.1 dB
- XGain, -120.0 dB → 12.0 dB: level −1.0 → −10.3 dB; loud-against-quiet gain −0.3 → −1.7 dB; distortion 0.62 → 11 %; above 8 kHz −21.0 → −17.0 dB; below 80 Hz +0.7 → −2.2 dB
- In Echoes Type, 6Tap 8th FB → 2Tap St 8th: above 8 kHz −21.2 → −15.3 dB
- Out Echoes Amount, 0.00 → 10.00: level −1.6 → +0.8 dB; above 8 kHz −21.0 → −23.4 dB
- No measurable change on this signal: Predelay Sync, PreDelay Mode, Reverb Size, ER Model, Out Echoes Size, Out Echoes Tone, Dynamics Mode, Dynamics Threshold

**With Dynamics Threshold at -24.0 dB, Damping LF Ratio at 1.99, Damping HF Ratio at 1.99** (so it works on this signal): level +0.1 dB on the quiet noise and −0.8 dB on the loud noise; tone, relative to its overall level: −20.5 dB above 8 kHz, −7.9 dB 2.5–8 kHz, −2.9 dB 0.8–2.5 kHz; 1.3 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −4.4 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); still sounding 1.9 s after the input stops (reverb, delay or sustain); stereo side level +7.4 dB against the middle (wider).

- Output, -24.0 dB → 24.0 dB: level −23.9 → +24.1 dB
- XGain, -120.0 dB → 12.0 dB: level +0.6 → −11.1 dB; loud-against-quiet gain −0.5 → −1.8 dB; distortion 0.81 → 43 %; above 8 kHz −20.5 → −16.7 dB; below 80 Hz +1.0 → −2.0 dB; hits' peak-to-average −4.5 → −14.5 dB; clipped the test at one end (over +24 dBFS)
- ER Filter Gain, -80.0 dB → 12.0 dB: level +0.1 → +0.7 dB; above 8 kHz −20.8 → −4.4 dB; 2.5–8 kHz −7.9 → −5.5 dB
- No measurable change on this signal: Dynamics Range, EQ LoShelf Gain

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: H-Reverb long Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/idr360
tags: ["plugin-knowledge","plugin::waves/idr360","category::dither","vendor::Waves","fx::VST3: IDR360 5.0 (Waves) (5ch)","fx::IDR360 5.0","fx::IDR360","fx::VST3: IDR360 5.1 (Waves) (6ch)","fx::IDR360 5.1"]
-->
# IDR360

**Category:** dither · **Vendor:** Waves

## What it does

Multichannel bit-depth requantization using Waves IDR dithering and noise shaping. The component name specifies its 5.0 channel layout. Multichannel bit-depth requantization using Waves IDR dithering and noise shaping. The component name specifies its 5.1 channel layout.

## Usage

- Use as the final relevant stage when reducing bit depth and avoid adding a second dither elsewhere in the export chain.

## Controls read in REAPER

137 automatable parameters; 4 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Quantize: 24 Bits bits to 16 Bits bits (default 24 Bits bits)
- Dither: Off to On (default On)
- Noise Shaping: None to Ultra (default Normal)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Quantize, 24 Bits bits → 16 Bits bits: noise with no input -150 → -84 dBFS
- No measurable change on this signal: Dither, Noise Shaping

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IDR360 5.0 (Waves) (5ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/idx-intelligent-dynamics
tags: ["plugin-knowledge","plugin::waves/idx-intelligent-dynamics","category::compressor","vendor::Waves","fx::VST3: IDX Intelligent Dynamics Mono (Waves)","fx::IDX Intelligent Dynamics Mono","fx::IDX Intelligent Dynamics","fx::VST3: IDX Intelligent Dynamics Stereo (Waves)","fx::IDX Intelligent Dynamics Stereo"]
-->
# IDX Intelligent Dynamics

**Category:** compressor · **Vendor:** Waves

## What it does

Frequency-dependent compressor that prioritizes useful musical energy with threshold, frequency priority and speed controls.

## Usage

- Adjust priority to the source and compare with gain matching rather than assuming greater loudness means better impact.

## Controls read in REAPER

146 automatable parameters; 13 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Threshold: 0.0 dB to -48.0 dB (default 0.0 dB)
- Auto Gain: Manual to Auto (default Auto)
- Output: -30.0 dB to 24.0 dB (default 0.0 dB)
- Speed: 1 ms to 400 ms (default 10 ms)
- Knee: Hard to Soft (default Soft)
- Priority: -18.0 dB to 18.0 dB (default 0.0 dB)
- Tilt: -12.0 dB to 12.0 dB (default 0.0 dB)
- Mix: 0 % to 100 % (default 100 %)
- Bypass: Active to Bypass (default Active)
- Priority Freq: 20 Hz to 20000 Hz (default 1000 Hz)
- Priority Type: Bell to Hi-Shelf (default Bell)
- Priority On/Off: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Threshold, 0.0 dB → -48.0 dB: level 0.0 → +1.6 dB; loud-against-quiet gain 0.0 → −9.2 dB; distortion 0.000 → 0.14 %; below 80 Hz 0.0 → −2.5 dB; hits' peak-to-average 0.0 → +13.5 dB
- Output, -30.0 dB → 24.0 dB: level −30.0 → +19.7 dB; loud-against-quiet gain 0.0 → −11.9 dB; hits' peak-to-average 0.0 → −9.4 dB
- No measurable change on this signal: Auto Gain, Speed, Knee, Mix, Priority Freq, Priority Type, Priority, Tilt, Priority On/Off

**With Threshold at -24.2 dB** (so it works on this signal): level +4.2 dB on the quiet noise and +1.7 dB on the loud noise; so it turns loud input down by 2.5 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.090 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +4.5 dB (peaks sharper or body reduced).

- Auto Gain, Manual → Auto: level −1.1 → +4.2 dB
- Output, -30.0 dB → 24.0 dB: level −25.8 → +19.7 dB; loud-against-quiet gain −2.5 → −11.9 dB; hits' peak-to-average +4.5 → −9.6 dB
- Knee, Hard → Soft: level +3.2 → +4.2 dB; loud-against-quiet gain −0.1 → −2.5 dB; hits' peak-to-average +0.4 → +4.5 dB
- Mix, 0 % → 100 %: level 0.0 → +4.2 dB; loud-against-quiet gain 0.0 → −2.5 dB; distortion 0.000 → 0.090 %; hits' peak-to-average 0.0 → +4.5 dB
- Speed, 1 ms → 400 ms: level +3.7 → +4.6 dB; loud-against-quiet gain −3.3 → −1.5 dB; distortion 0.29 → 0.003 %; hits' peak-to-average +6.8 → +1.5 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IDX Intelligent Dynamics Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/idx-live-intelligent-dynamics
tags: ["plugin-knowledge","plugin::waves/idx-live-intelligent-dynamics","category::compressor","vendor::Waves","fx::VST3: IDX LIVE Intelligent Dynamics Mono (Waves)","fx::IDX LIVE Intelligent Dynamics Mono","fx::IDX LIVE Intelligent Dynamics","fx::VST3: IDX LIVE Intelligent Dynamics Stereo (Waves)","fx::IDX LIVE Intelligent Dynamics Stereo"]
-->
# IDX LIVE Intelligent Dynamics

**Category:** compressor · **Vendor:** Waves

## What it does

Zero-latency live IDX component with frequency-dependent dynamics; its low-frequency sound differs slightly from the main component.

## Usage

- Use gain matching and audition the low-frequency response on the actual source before replacing the normal IDX component.

## Controls read in REAPER

146 automatable parameters; 13 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Threshold: 0.0 dB to -48.0 dB (default 0.0 dB)
- Auto Gain: Manual to Auto (default Auto)
- Output: -30.0 dB to 24.0 dB (default 0.0 dB)
- Speed: 1 ms to 400 ms (default 10 ms)
- Knee: Hard to Soft (default Soft)
- Priority: -18.0 dB to 18.0 dB (default 0.0 dB)
- Tilt: -12.0 dB to 12.0 dB (default 0.0 dB)
- Mix: 0 % to 100 % (default 100 %)
- Bypass: Active to Bypass (default Active)
- Priority Freq: 20 Hz to 20000 Hz (default 1000 Hz)
- Priority Type: Bell to Hi-Shelf (default Bell)
- Priority On/Off: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Threshold, 0.0 dB → -48.0 dB: level 0.0 → +1.2 dB; loud-against-quiet gain 0.0 → −9.3 dB; distortion 0.000 → 0.70 %; below 80 Hz 0.0 → −2.2 dB; hits' peak-to-average 0.0 → +3.1 dB
- Output, -30.0 dB → 24.0 dB: level −30.0 → +23.1 dB; loud-against-quiet gain 0.0 → −8.1 dB; distortion 0.002 → 35 %; hits' peak-to-average 0.0 → −10.5 dB
- No measurable change on this signal: Auto Gain, Speed, Knee, Mix, Priority Freq, Priority Type, Priority, Tilt, Priority On/Off

**With Threshold at -24.2 dB** (so it works on this signal): level +4.1 dB on the quiet noise and +1.4 dB on the loud noise; so it turns loud input down by 2.7 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.024 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +2.4 dB (peaks sharper or body reduced).

- Auto Gain, Manual → Auto: level −1.2 → +4.1 dB
- Output, -30.0 dB → 24.0 dB: level −25.9 → +25.1 dB; loud-against-quiet gain −2.7 → −10.0 dB; distortion 0.024 → 27 %; hits' peak-to-average +2.4 → −10.0 dB
- Knee, Hard → Soft: level +3.2 → +4.1 dB; loud-against-quiet gain −0.1 → −2.7 dB; hits' peak-to-average +0.3 → +2.4 dB
- Mix, 0 % → 100 %: level 0.0 → +4.1 dB; loud-against-quiet gain 0.0 → −2.7 dB; hits' peak-to-average 0.0 → +2.4 dB
- Speed, 1 ms → 400 ms: level +3.7 → +4.5 dB; loud-against-quiet gain −3.4 → −1.6 dB; distortion 0.082 → 0.000 %

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IDX LIVE Intelligent Dynamics Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/immersive-wrapper
tags: ["plugin-knowledge","plugin::waves/immersive-wrapper","category::utility","vendor::Waves","fx::VST3: Immersive Wrapper Mono (Waves)","fx::Immersive Wrapper Mono","fx::Immersive Wrapper","fx::VST3: Immersive Wrapper Stereo (Waves)","fx::Immersive Wrapper Stereo","fx::VST3: Immersive Wrapper 5.0 (Waves) (6->5ch)","fx::Immersive Wrapper 5.0","fx::VST3: Immersive Wrapper 5.1 (Waves) (7->6ch)","fx::Immersive Wrapper 5.1","fx::VST3: Immersive Wrapper 5.0.2 (Waves) (8->7ch)","fx::Immersive Wrapper 5.0.2","fx::VST3: Immersive Wrapper 5.1.2 (Waves) (9->8ch)","fx::Immersive Wrapper 5.1.2","fx::VST3: Immersive Wrapper 5.0.4 (Waves) (10->9ch)","fx::Immersive Wrapper 5.0.4","fx::VST3: Immersive Wrapper 5.1.4 (Waves) (11->10ch)","fx::Immersive Wrapper 5.1.4","fx::VST3: Immersive Wrapper 6.0 (Waves) (7->6ch)","fx::Immersive Wrapper 6.0","fx::VST3: Immersive Wrapper 6.1 (Waves) (8->7ch)","fx::Immersive Wrapper 6.1","fx::VST3: Immersive Wrapper 7.0 (Waves) (8->7ch)","fx::Immersive Wrapper 7.0","fx::VST3: Immersive Wrapper 7.1 (Waves) (9->8ch)","fx::Immersive Wrapper 7.1","fx::VST3: Immersive Wrapper 7.0.2 (Waves) (10->9ch)","fx::Immersive Wrapper 7.0.2","fx::VST3: Immersive Wrapper 7.1.2 (Waves) (11->10ch)","fx::Immersive Wrapper 7.1.2","fx::VST3: Immersive Wrapper 7.0.4 (Waves) (12->11ch)","fx::Immersive Wrapper 7.0.4","fx::VST3: Immersive Wrapper 7.1.4 (Waves) (13->12ch)","fx::Immersive Wrapper 7.1.4","fx::VST3: Immersive Wrapper 7.0.6 (Waves) (14->13ch)","fx::Immersive Wrapper 7.0.6","fx::VST3: Immersive Wrapper 7.1.6 (Waves) (15->14ch)","fx::Immersive Wrapper 7.1.6","fx::VST3: Immersive Wrapper 9.0.4 (Waves) (14->13ch)","fx::Immersive Wrapper 9.0.4","fx::VST3: Immersive Wrapper 9.1.4 (Waves) (15->14ch)","fx::Immersive Wrapper 9.1.4","fx::VST3: Immersive Wrapper 9.0.6 (Waves) (16->15ch)","fx::Immersive Wrapper 9.0.6","fx::VST3: Immersive Wrapper 9.1.6 (Waves) (17->16ch)","fx::Immersive Wrapper 9.1.6","fx::VST3: Immersive Wrapper LCR (Waves) (4->3ch)","fx::Immersive Wrapper LCR","fx::VST3: Immersive Wrapper Quad (Waves) (5->4ch)","fx::Immersive Wrapper Quad"]
-->
# Immersive Wrapper

**Category:** utility · **Vendor:** Waves

## What it does

Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 5.0 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 5.1 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 5.0.2 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 5.1.2 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 5.0.4 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 5.1.4 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 6.0 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 6.1 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 7.0 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 7.1 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 7.0.2 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 7.1.2 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 7.0.4 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 7.1.4 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 7.0.6 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 7.1.6 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 9.0.4 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 9.1.4 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 9.0.6 channel layout. Hosts Waves mono-to-mono processors across immersive channel layouts with flexible control linking and shared sidechain mixes. The component name specifies its 9.1.6 channel layout.

## Usage

- Verify the layout/channel order and choose link groups deliberately before applying shared dynamics.

## Controls read in REAPER

1834 automatable parameters; 1 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

No control could be moved from REAPER, so only the defaults were measured.

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Immersive Wrapper Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/impusher
tags: ["plugin-knowledge","plugin::waves/impusher","category::multi-effect","vendor::Waves","fx::VST3: IMPusher Mono (Waves)","fx::IMPusher Mono","fx::IMPusher","fx::VST3: IMPusher Stereo (Waves)","fx::IMPusher Stereo"]
-->
# IMPusher

**Category:** multi-effect · **Vendor:** Waves

## What it does

Infected Mushroom Pusher combines frequency-focused enhancement, body/air shaping, stereo spread and output limiting/clipping.

## Usage

- Add low-end enhancement and push gradually, checking kick/bass balance and output distortion.

## Controls read in REAPER

150 automatable parameters; 17 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -24.0 dB to 24.0 dB (default 0.0 dB)
- In/Out Low: In to Out (default In)
- Low: 0.0 to 20.0 (default 0.0)
- Low Note: D1 to D#2 (default D1)
- Body: 0.0 to 20.0 (default 0.0)
- In/Out Body: In to Out (default In)
- In/Out Magic: In to Out (default In)
- Magic: 0.0 to 100.0 (default 0.0)
- Focus: 0.0 to 100.0 (default 0.0)
- Dyn Punch: 0.0 to 10.0 (default 0.0)
- High: 0.0 to 10.0 (default 0.0)
- In/Out High: In to Out (default In)
- ST Image: 0.0 to 20.0 (default 0.0)
- Mode: Clip to Limit (default Clip)
- Push: 0.0 dB to 24.0 dB (default 0.0 dB)
- Output: -24.0 dB to 0.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.2 dB on the quiet noise and +0.2 dB on the loud noise; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −2.2 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -24.0 dB → 24.0 dB: level −23.8 → +23.1 dB; loud-against-quiet gain +0.1 → −8.2 dB; distortion 0.003 → 35 %; hits' peak-to-average −2.6 → −11.2 dB
- Low, 0.0 → 20.0: level +0.2 → +1.1 dB; below 80 Hz −0.3 → +4.6 dB; 250–800 Hz −0.1 → −2.5 dB; stereo side −0.1 → −2.8 dB
- Body, 0.0 → 20.0: 2.5–8 kHz +0.5 → −1.5 dB; above 8 kHz −0.1 → −2.1 dB
- High, 0.0 → 10.0: level +0.2 → +2.8 dB; above 8 kHz −0.1 → +3.9 dB; 250–800 Hz −0.1 → −2.8 dB; hits' peak-to-average −2.2 → +3.6 dB
- Output, -24.0 dB → 0.0 dB: level −23.8 → +0.2 dB
- In/Out Magic, In → Out: level +0.2 → −0.3 dB
- Magic, 0.0 → 100.0: level +0.2 → +1.6 dB
- Focus, 0.0 → 100.0: level +0.2 → +1.4 dB; 0.8–2.5 kHz 0.0 → +1.8 dB
- ST Image, 0.0 → 20.0: 0.8–2.5 kHz 0.0 → −2.0 dB; 2.5–8 kHz +0.5 → −1.4 dB; stereo side −0.1 → +4.8 dB
- Push, 0.0 dB → 24.0 dB: level +0.2 → +23.2 dB; loud-against-quiet gain +0.0 → −8.2 dB; distortion 0.002 → 35 %; hits' peak-to-average −2.2 → −11.4 dB
- No measurable change on this signal: In/Out Low, Low Note, In/Out Body, Dyn Punch, In/Out High, Mode

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IMPusher Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/inphase
tags: ["plugin-knowledge","plugin::waves/inphase","category::utility","vendor::Waves","fx::VST3: InPhase Mono (Waves)","fx::InPhase Mono","fx::InPhase","fx::VST3: InPhase Stereo (Waves)","fx::InPhase Stereo"]
-->
# InPhase

**Category:** utility · **Vendor:** Waves

## What it does

Corrects phase relationships using dual waveform displays, delay alignment, allpass filters and a correlation meter.

## Usage

- Compare sources together in mono; align the desired relationship rather than blindly maximizing the correlation meter.

## Controls read in REAPER

155 automatable parameters; 22 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Alpha Process: CH1 to CH1/2 (default CH1)
- Alpha Phase Flip: Off to On (default Off)
- Alpha Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Alpha Type 1: Off to Bell (default Off)
- Alpha Freq 1: 20 Hz to 20000 Hz (default 200 Hz)
- Alpha Q 1: 0.30 to 10.00 (default 1.00)
- Alpha Type 2: Off to Bell (default Off)
- Alpha Freq 2: 20 Hz to 20000 Hz (default 2000 Hz)
- Alpha Q 2: 0.30 to 10.00 (default 1.00)
- Alpha Delay: -20.00 ms to 20.00 ms (default 0.00 ms)
- Beta Phase Flip: Off to On (default Off)
- Beta Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Beta Type 1: Off to Bell (default Off)
- Beta Freq 1: 20 Hz to 20000 Hz (default 200 Hz)
- Beta Q 1: 0.30 to 10.00 (default 1.00)
- Beta Type 2: Off to Bell (default Off)
- Beta Freq 2: 20 Hz to 20000 Hz (default 2000 Hz)
- Beta Q 2: 0.30 to 10.00 (default 1.00)
- Beta Delay: -20.00 ms to 20.00 ms (default 0.00 ms)
- Monitor: Stereo mix to Src B (default Stereo mix)
- Capture: Trigger to Capturing (default Trigger)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Alpha Gain, -18.0 dB → 18.0 dB: level −2.9 → +15.0 dB; left/right balance −18.1 → +17.9 dB
- Alpha Type 1, Off → Bell: 80–250 Hz 0.0 → −2.9 dB; stereo side 0.0 → +3.6 dB
- Alpha Type 2, Off → Bell: 0.8–2.5 kHz 0.0 → −3.4 dB; stereo side 0.0 → +3.4 dB
- Beta Gain, -18.0 dB → 18.0 dB: level −3.0 → +15.1 dB; left/right balance +17.9 → −18.1 dB
- Beta Type 1, Off → Bell: 80–250 Hz 0.0 → −3.4 dB; stereo side 0.0 → +3.5 dB
- Beta Type 2, Off → Bell: 0.8–2.5 kHz 0.0 → −3.6 dB; stereo side 0.0 → +3.4 dB
- Beta Delay, -20.00 ms → 20.00 ms: delay -882 → 882 samples
- Alpha Process, CH1 → CH1/2: level 0.0 → −6.0 dB
- Alpha Phase Flip, Off → On: below 80 Hz 0.0 → −8.5 dB; 250–800 Hz 0.0 → −8.3 dB; stereo side 0.0 → +15.8 dB
- Beta Phase Flip, Off → On: below 80 Hz 0.0 → −8.5 dB; 250–800 Hz 0.0 → −8.3 dB; stereo side 0.0 → +15.8 dB
- No measurable change on this signal: Alpha Freq 1, Alpha Freq 2, Alpha Delay, Beta Freq 1, Beta Freq 2, Alpha Q 1, Alpha Q 2

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: InPhase Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/inphase-live
tags: ["plugin-knowledge","plugin::waves/inphase-live","category::utility","vendor::Waves","fx::VST3: InPhase Live Mono (Waves)","fx::InPhase Live Mono","fx::InPhase Live","fx::VST3: InPhase Live Stereo (Waves)","fx::InPhase Live Stereo"]
-->
# InPhase Live

**Category:** utility · **Vendor:** Waves

## What it does

Corrects phase relationships using dual waveform displays, delay alignment, allpass filters and a correlation meter. Live component is intended for reduced-latency operation.

## Usage

- Compare sources together in mono; align the desired relationship rather than blindly maximizing the correlation meter.

## Controls read in REAPER

155 automatable parameters; 22 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Alpha Process: CH1 to CH1/2 (default CH1)
- Alpha Phase Flip: Off to On (default Off)
- Alpha Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Alpha Type 1: Off to Bell (default Off)
- Alpha Freq 1: 20 Hz to 20000 Hz (default 200 Hz)
- Alpha Q 1: 0.30 to 10.00 (default 1.00)
- Alpha Type 2: Off to Bell (default Off)
- Alpha Freq 2: 20 Hz to 20000 Hz (default 2000 Hz)
- Alpha Q 2: 0.30 to 10.00 (default 1.00)
- Alpha Delay: 0.00 ms to 20.00 ms (default 0.00 ms)
- Beta Phase Flip: Off to On (default Off)
- Beta Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Beta Type 1: Off to Bell (default Off)
- Beta Freq 1: 20 Hz to 20000 Hz (default 200 Hz)
- Beta Q 1: 0.30 to 10.00 (default 1.00)
- Beta Type 2: Off to Bell (default Off)
- Beta Freq 2: 20 Hz to 20000 Hz (default 2000 Hz)
- Beta Q 2: 0.30 to 10.00 (default 1.00)
- Beta Delay: 0.00 ms to 20.00 ms (default 0.00 ms)
- Monitor: Stereo mix to Src B (default Stereo mix)
- Capture: Trigger to Capturing (default Trigger)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Alpha Gain, -18.0 dB → 18.0 dB: level −2.9 → +15.0 dB; left/right balance −18.1 → +17.9 dB
- Alpha Type 1, Off → Bell: 80–250 Hz 0.0 → −2.9 dB; stereo side 0.0 → +3.6 dB
- Alpha Type 2, Off → Bell: 0.8–2.5 kHz 0.0 → −3.4 dB; stereo side 0.0 → +3.4 dB
- Alpha Delay, 0.00 ms → 20.00 ms: below 80 Hz 0.0 → −5.0 dB; 2.5–8 kHz 0.0 → −2.4 dB; stereo side 0.0 → +8.5 dB
- Beta Gain, -18.0 dB → 18.0 dB: level −3.0 → +15.1 dB; left/right balance +17.9 → −18.1 dB
- Beta Type 1, Off → Bell: 80–250 Hz 0.0 → −3.4 dB; stereo side 0.0 → +3.5 dB
- Beta Type 2, Off → Bell: 0.8–2.5 kHz 0.0 → −3.6 dB; stereo side 0.0 → +3.4 dB
- Beta Delay, 0.00 ms → 20.00 ms: below 80 Hz 0.0 → −5.0 dB; 250–800 Hz 0.0 → −2.8 dB; stereo side 0.0 → +8.4 dB; delay 0 → 882 samples
- Alpha Process, CH1 → CH1/2: level 0.0 → −6.0 dB
- Alpha Phase Flip, Off → On: below 80 Hz 0.0 → −8.5 dB; 250–800 Hz 0.0 → −8.3 dB; stereo side 0.0 → +15.8 dB
- Beta Phase Flip, Off → On: below 80 Hz 0.0 → −8.5 dB; 250–800 Hz 0.0 → −8.3 dB; stereo side 0.0 → +15.8 dB
- No measurable change on this signal: Alpha Freq 1, Alpha Freq 2, Beta Freq 1, Beta Freq 2, Alpha Q 1, Alpha Q 2

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: InPhase Live Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/inphase-lt
tags: ["plugin-knowledge","plugin::waves/inphase-lt","category::utility","vendor::Waves","fx::VST3: InPhase LT Mono (Waves)","fx::InPhase LT Mono","fx::InPhase LT","fx::VST3: InPhase LT Stereo (Waves)","fx::InPhase LT Stereo"]
-->
# InPhase LT

**Category:** utility · **Vendor:** Waves

## What it does

Simplified InPhase component for phase manipulation and alignment using adjustable phase-shift filters.

## Usage

- Compare summed sources in mono and change phase settings only when they improve the intended combined tone.

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Alpha Phase Flip: Off to On (default Off)
- Alpha Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Alpha Type 1: Off to Bell (default Off)
- Alpha Freq 1: 20 Hz to 20000 Hz (default 1000 Hz)
- Alpha Q 1: 0.30 to 10.00 (default 1.00)
- Alpha Delay: -20.00 ms to 20.00 ms (default 0.00 ms)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Alpha Gain, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB
- Alpha Delay, -20.00 ms → 20.00 ms: delay -882 → 882 samples
- No measurable change on this signal: Alpha Type 1, Alpha Freq 1, Alpha Phase Flip, Alpha Q 1

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: InPhase LT Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/inphase-lt-live
tags: ["plugin-knowledge","plugin::waves/inphase-lt-live","category::utility","vendor::Waves","fx::VST3: InPhase LT Live Mono (Waves)","fx::InPhase LT Live Mono","fx::InPhase LT Live","fx::VST3: InPhase LT Live Stereo (Waves)","fx::InPhase LT Live Stereo"]
-->
# InPhase LT Live

**Category:** utility · **Vendor:** Waves

## What it does

Simplified InPhase component for phase manipulation and alignment using adjustable phase-shift filters. Live component is intended for reduced-latency operation.

## Usage

- Compare summed sources in mono and change phase settings only when they improve the intended combined tone.

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Alpha Phase Flip: Off to On (default Off)
- Alpha Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Alpha Type 1: Off to Bell (default Off)
- Alpha Freq 1: 20 Hz to 20000 Hz (default 1000 Hz)
- Alpha Q 1: 0.30 to 10.00 (default 1.00)
- Alpha Delay: 0.00 ms to 20.00 ms (default 0.00 ms)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Alpha Gain, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB
- Alpha Delay, 0.00 ms → 20.00 ms: delay 0 → 882 samples
- No measurable change on this signal: Alpha Type 1, Alpha Freq 1, Alpha Phase Flip, Alpha Q 1

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: InPhase LT Live Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/intrigger
tags: ["plugin-knowledge","plugin::waves/intrigger","category::drum-replacement","vendor::Waves","fx::VST3: InTrigger Mono (Waves)","fx::InTrigger Mono","fx::InTrigger","fx::VST3: InTrigger Stereo (Waves)","fx::InTrigger Stereo","fx::VST3: InTrigger Mono/Stereo (Waves)","fx::InTrigger Mono/Stereo"]
-->
# InTrigger

**Category:** drum-replacement · **Vendor:** Waves

## What it does

Drum replacement processor that learns and categorizes hits to trigger samples while rejecting unwanted bleed.

## Usage

- Learn from a representative drum passage, then audition ghost notes and bleed before committing the triggered layer.

## Controls read in REAPER

519 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Master Fader: -144.0 dB to 10.0 dB (default 0.0 dB)
- Source/Trigger: 0 to 100 (default 50)
- Threshold: -100.0 dB to 0.0 dB (default -32.0 dB)
- Onset Gate: Off to On (default On)
- ReTrigger: 0.0 ms to 1000.0 ms (default 20.0 ms)
- Sensitivity: 1 to 10 (default 5)
- Gate Attack: 0.01 ms to 1000.00 ms (default 0.50 ms)
- Gate Hold: 1 ms to 2000 ms (default 40 ms)
- Gate Release: 1 ms to 1000 ms (default 50 ms)
- Target Scope: 0 % to 100 % (default 80 %)
- ADSR1 Attack: 0.1 ms to 10000.0 ms (default 0.1 ms)
- ADSR1 Attack Curve: 0.1 to 10.0 (default 0.5)
- ADSR1 Decay: 0.1 ms to 10000.0 ms (default 50.1 ms)
- ADSR1 Decay Curve: 0.1 to 10.0 (default 0.5)
- ADSR1 Sustain: 0.000 to 1.000 (default 1.000)
- ADSR1 Release: 0.1 ms to 10000.0 ms (default 10.0 ms)
- ADSR1 Release Curve: 0.1 to 10.0 (default 0.5)
- ADSR1 Legato: On to Off (default Off)
- ADSR1 Velocity: -100 % to 100 % (default 100 %)
- ADSR2 Attack: 0.1 ms to 10000.0 ms (default 0.1 ms)
- ADSR2 Attack Curve: 0.1 to 10.0 (default 0.5)
- ADSR2 Decay: 0.1 ms to 10000.0 ms (default 50.1 ms)
- ADSR2 Decay Curve: 0.1 to 10.0 (default 0.5)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.3 dB on the quiet noise and −0.1 dB on the loud noise; tone flat within 1 dB in every band; 0.026 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- Threshold, -100.0 dB → 0.0 dB: silent at its highest setting
- Sensitivity, 1 → 10: level −8.6 → −0.3 dB; loud-against-quiet gain +2.9 → +0.2 dB; above 8 kHz −3.9 → 0.0 dB; 2.5–8 kHz −3.5 → 0.0 dB
- Gate Attack, 0.01 ms → 1000.00 ms: level −0.3 → −4.7 dB; loud-against-quiet gain +0.2 → +3.7 dB
- Gate Release, 1 ms → 1000 ms: level −0.8 → −0.0 dB
- No measurable change on this signal: ADSR1 Attack, ADSR1 Attack Curve, ADSR1 Decay, ADSR1 Decay Curve, ADSR1 Sustain, ADSR1 Release, ADSR1 Release Curve, ADSR2 Attack, ADSR2 Attack Curve, ADSR2 Decay, ADSR2 Decay Curve, ADSR2 Sustain, ADSR2 Release

**With Threshold at -23.8 dB** (so it works on this signal): level −188.0 dB on the quiet noise and −0.1 dB on the loud noise; so it turns loud input up by 187.9 dB more than quiet input (expansion or gating); tone, relative to its overall level: −44.2 dB below 80 Hz, −43.4 dB 250–800 Hz, −43.3 dB 80–250 Hz, −43.2 dB 2.5–8 kHz; 0.026 % harmonic distortion on the 1 kHz sine; output no longer lines up with the input (pitch, time or heavy processing).

- Gate Attack, 0.01 ms → 1000.00 ms: loud-against-quiet gain +187.9 → +180.1 dB
- No measurable change on this signal: Gate Release, ADSR1 Attack, ADSR1 Attack Curve, ADSR1 Release

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: InTrigger Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/intrigger-live
tags: ["plugin-knowledge","plugin::waves/intrigger-live","category::drum-replacement","vendor::Waves","fx::VST3: InTrigger Live Mono (Waves)","fx::InTrigger Live Mono","fx::InTrigger Live","fx::VST3: InTrigger Live Stereo (Waves)","fx::InTrigger Live Stereo","fx::VST3: InTrigger Live Mono/Stereo (Waves)","fx::InTrigger Live Mono/Stereo"]
-->
# InTrigger Live

**Category:** drum-replacement · **Vendor:** Waves

## What it does

Zero-latency InTrigger drum-replacement component with a streamlined live interface; it omits the studio detection graph and Learn mechanism.

## Usage

- Adjust live triggering on actual drum hits and bleed; do not expect the studio Learn workflow in this component.

## Controls read in REAPER

521 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Master Fader: -144.0 dB to 10.0 dB (default 0.0 dB)
- Source/Trigger: 0 to 100 (default 50)
- Threshold: -100.0 dB to 0.0 dB (default -22.1 dB)
- Onset Gate: Off to On (default On)
- ReTrigger: 0.0 ms to 1000.0 ms (default 40.0 ms)
- Sensitivity: 1 to 10 (default 3)
- LowPass filter: 1000 Hz to 20000 Hz (default 4000 Hz)
- HighPass filter: 20 Hz to 500 Hz (default 50 Hz)
- Gate Attack: 0.01 ms to 1000.00 ms (default 0.01 ms)
- Gate Hold: 1 ms to 2000 ms (default 1 ms)
- Gate Release: 1 ms to 1000 ms (default 30 ms)
- Target Scope: 0 % to 100 % (default 80 %)
- ADSR1 Attack: 0.1 ms to 10000.0 ms (default 1.5 ms)
- ADSR1 Attack Curve: 0.1 to 10.0 (default 0.5)
- ADSR1 Decay: 0.1 ms to 10000.0 ms (default 50.1 ms)
- ADSR1 Decay Curve: 0.1 to 10.0 (default 0.5)
- ADSR1 Sustain: 0.000 to 1.000 (default 1.000)
- ADSR1 Release: 0.1 ms to 10000.0 ms (default 5.0 ms)
- ADSR1 Release Curve: 0.1 to 10.0 (default 0.5)
- ADSR1 Legato: On to Off (default Off)
- ADSR1 Velocity: -100 % to 100 % (default 100 %)
- ADSR2 Attack: 0.1 ms to 10000.0 ms (default 1.5 ms)
- ADSR2 Attack Curve: 0.1 to 10.0 (default 0.5)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −11.5 dB on the quiet noise and −8.6 dB on the loud noise; so it turns loud input up by 2.9 dB more than quiet input (expansion or gating); tone, relative to its overall level: −1.9 dB below 80 Hz, −1.9 dB 250–800 Hz, −1.1 dB 80–250 Hz, −1.1 dB above 8 kHz; 0.40 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +4.1 dB (peaks sharper or body reduced); output late by 66 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Threshold, -100.0 dB → 0.0 dB: silent at its highest setting
- Sensitivity, 1 → 10: level −16.0 → −7.6 dB; distortion 0.38 → 1.0 %; 80–250 Hz −13.7 → +0.5 dB; below 80 Hz −13.6 → −0.6 dB
- LowPass filter, 1000 Hz → 20000 Hz: level −14.9 → −8.3 dB; loud-against-quiet gain +5.2 → +1.3 dB; below 80 Hz −9.6 → −0.1 dB; 80–250 Hz −7.7 → −0.3 dB
- HighPass filter, 20 Hz → 500 Hz: level −11.4 → −188.0 dB; loud-against-quiet gain +3.0 → +181.4 dB; 0.8–2.5 kHz −1.3 → −43.1 dB; 2.5–8 kHz −1.7 → −43.2 dB; highest setting leaves one side silent
- Gate Attack, 0.01 ms → 1000.00 ms: level −11.5 → −20.5 dB; loud-against-quiet gain +2.9 → +4.8 dB; distortion 0.40 → 0.001 %; below 80 Hz −1.9 → +1.3 dB; 250–800 Hz −1.9 → +1.3 dB; hits' peak-to-average +4.1 → +0.3 dB
- Gate Release, 1 ms → 1000 ms: level −21.3 → −1.4 dB; loud-against-quiet gain +2.0 → +0.8 dB; below 80 Hz −7.3 → −0.1 dB; 80–250 Hz −3.1 → 0.0 dB; hits' peak-to-average +14.0 → +0.2 dB
- No measurable change on this signal: ADSR1 Attack, ADSR1 Attack Curve, ADSR1 Decay, ADSR1 Decay Curve, ADSR1 Sustain, ADSR1 Release, ADSR1 Release Curve, ADSR2 Attack, ADSR2 Attack Curve, ADSR2 Decay, ADSR2 Decay Curve

**With Threshold at -23.8 dB** (so it works on this signal): level −10.4 dB on the quiet noise and −8.6 dB on the loud noise; so it turns loud input up by 1.8 dB more than quiet input (expansion or gating); tone, relative to its overall level: −1.9 dB below 80 Hz, −1.6 dB 250–800 Hz; 0.42 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +4.1 dB (peaks sharper or body reduced); output late by 66 samples in the render (delay REAPER did not compensate).

- Gate Attack, 0.01 ms → 1000.00 ms: level −10.4 → −18.7 dB; loud-against-quiet gain +1.8 → +3.9 dB; distortion 0.42 → 0.001 %; below 80 Hz −1.9 → +1.7 dB; 250–800 Hz −1.6 → +1.7 dB; hits' peak-to-average +4.1 → +0.3 dB
- Gate Release, 1 ms → 1000 ms: level −19.9 → −1.3 dB; below 80 Hz −4.9 → −0.1 dB; above 8 kHz −2.4 → +0.1 dB; hits' peak-to-average +14.2 → +0.2 dB
- No measurable change on this signal: ADSR1 Attack, ADSR1 Attack Curve, ADSR1 Release

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: InTrigger Live Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ir-l
tags: ["plugin-knowledge","plugin::waves/ir-l","category::reverb","vendor::Waves","fx::VST3: IR-L Mono (Waves)","fx::IR-L Mono","fx::IR-L","fx::VST3: IR-L Mono/Stereo (Waves)","fx::IR-L Mono/Stereo"]
-->
# IR-L

**Category:** reverb · **Vendor:** Waves

## What it does

Streamlined Waves convolution reverb using sampled impulse responses with essential reverb editing controls.

## Usage

- Choose the impulse response first, then balance predelay and wet level without obscuring the source.

## Controls read in REAPER

136 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Wet-Dry: 0.000 % to 100 % (default 100 %)
- Gain: -50.0 dB to 0.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −1.9 dB on the quiet noise and −2.0 dB on the loud noise; tone, relative to its overall level: −15.1 dB above 8 kHz, −7.4 dB 2.5–8 kHz, −2.3 dB 0.8–2.5 kHz, −1.9 dB 250–800 Hz; 1.8 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −6.4 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); rings on for about 1290 ms after the input stops; stereo side level +5.7 dB against the middle (wider); left/right balance moved −1.1 dB.

**One control at a time, lowest → highest, the rest at their defaults:**

- Wet-Dry, 0.000 % → 100 %: level −0.1 → −1.9 dB; distortion 0.000 → 1.8 %; above 8 kHz +0.7 → −15.1 dB; 2.5–8 kHz +0.7 → −7.4 dB; hits' peak-to-average 0.0 → −6.4 dB; tail 0 → 1290 ms; stereo side −52.1 → +5.7 dB
- Gain, -50.0 dB → 0.0 dB: level −51.9 → −1.9 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IR-L Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ir-l-efficient
tags: ["plugin-knowledge","plugin::waves/ir-l-efficient","category::reverb","vendor::Waves","fx::VST3: IR-L efficient Stereo (Waves)","fx::IR-L efficient Stereo","fx::IR-L efficient"]
-->
# IR-L efficient

**Category:** reverb · **Vendor:** Waves

## What it does

Streamlined Waves convolution reverb using sampled impulse responses with essential reverb editing controls. Efficient stereo uses two convolutions with input crosstalk control.

## Usage

- Choose the impulse response first, then balance predelay and wet level without obscuring the source.

## Controls read in REAPER

137 automatable parameters; 4 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Wet-Dry: 0.000 % to 100 % (default 100 %)
- Gain: -50.0 dB to 0.0 dB (default 0.0 dB)
- XTalk: 0.0 % to 100.0 % (default 0.0 %)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −1.7 dB on the quiet noise and −1.6 dB on the loud noise; tone, relative to its overall level: −15.3 dB above 8 kHz, −7.7 dB 2.5–8 kHz, −2.5 dB 0.8–2.5 kHz, −2.3 dB 250–800 Hz; 1.7 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −6.4 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); rings on for about 1290 ms after the input stops; stereo side level +6.5 dB against the middle (wider); left/right balance moved −1.5 dB.

**One control at a time, lowest → highest, the rest at their defaults:**

- Wet-Dry, 0.000 % → 100 %: level 0.0 → −1.7 dB; distortion 0.000 → 1.7 %; above 8 kHz 0.0 → −15.3 dB; 2.5–8 kHz 0.0 → −7.7 dB; hits' peak-to-average 0.0 → −6.4 dB; tail 0 → 1290 ms; stereo side 0.0 → +6.5 dB
- Gain, -50.0 dB → 0.0 dB: level −51.7 → −1.7 dB
- XTalk, 0.0 % → 100.0 %: level −1.7 → +3.6 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IR-L efficient Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ir-l-full
tags: ["plugin-knowledge","plugin::waves/ir-l-full","category::reverb","vendor::Waves","fx::VST3: IR-L full Stereo (Waves)","fx::IR-L full Stereo","fx::IR-L full"]
-->
# IR-L full

**Category:** reverb · **Vendor:** Waves

## What it does

Streamlined Waves convolution reverb using sampled impulse responses with essential reverb editing controls. Full stereo uses four convolutions to preserve both input-to-stereo response paths, requiring more CPU.

## Usage

- Choose the impulse response first, then balance predelay and wet level without obscuring the source.

## Controls read in REAPER

136 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Wet-Dry: 0.000 % to 100 % (default 100 %)
- Gain: -50.0 dB to 0.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +1.7 dB on the quiet noise and +1.6 dB on the loud noise; tone, relative to its overall level: −15.0 dB above 8 kHz, −8.1 dB 2.5–8 kHz, −3.8 dB 0.8–2.5 kHz, +2.5 dB below 80 Hz; 0.72 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −4.8 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); rings on for about 1350 ms after the input stops; stereo side level +5.9 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Wet-Dry, 0.000 % → 100 %: level 0.0 → +1.7 dB; distortion 0.000 → 0.72 %; above 8 kHz 0.0 → −15.0 dB; 2.5–8 kHz 0.0 → −8.1 dB; hits' peak-to-average 0.0 → −4.8 dB; tail 0 → 1350 ms; stereo side 0.0 → +5.9 dB
- Gain, -50.0 dB → 0.0 dB: level −48.3 → +1.7 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IR-L full Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ir1
tags: ["plugin-knowledge","plugin::waves/ir1","category::reverb","vendor::Waves","fx::VST3: IR1 Mono (Waves)","fx::IR1 Mono","fx::IR1","fx::VST3: IR1 Mono/Stereo (Waves)","fx::IR1 Mono/Stereo"]
-->
# IR1

**Category:** reverb · **Vendor:** Waves

## What it does

Parametric convolution reverb that reproduces recorded spaces and synthetic reverbs while allowing detailed Parametric convolution reverb that reproduces recorded spaces and synthetic reverbs while allowing detailed IR/reverb-property editing.

## Usage

- Choose a suitable IR and preserve the dry attack with restrained wet level and appropriate predelay.

## Controls read in REAPER

138 automatable parameters; 5 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Wet-Dry: 0.000 % to 100 % (default 100 %)
- Gain: -50.0 dB to 0.0 dB (default 0.0 dB)
- Dry Gain: -inf dB to 0.0 dB (default -inf dB)
- Dry Gain Mode: out to in (default out)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −1.9 dB on the quiet noise and −2.0 dB on the loud noise; tone, relative to its overall level: −15.1 dB above 8 kHz, −7.4 dB 2.5–8 kHz, −2.3 dB 0.8–2.5 kHz, −1.9 dB 250–800 Hz; 1.8 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −6.4 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); rings on for about 1290 ms after the input stops; stereo side level +5.7 dB against the middle (wider); left/right balance moved −1.1 dB.

**One control at a time, lowest → highest, the rest at their defaults:**

- Wet-Dry, 0.000 % → 100 %: level −0.1 → −1.9 dB; distortion 0.000 → 1.8 %; above 8 kHz +0.7 → −15.1 dB; 2.5–8 kHz +0.7 → −7.4 dB; hits' peak-to-average 0.0 → −6.4 dB; tail 0 → 1290 ms; stereo side −52.1 → +5.7 dB
- Gain, -50.0 dB → 0.0 dB: level −51.9 → −1.9 dB
- No measurable change on this signal: Dry Gain, Dry Gain Mode

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IR1 Mono/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ir1-efficient
tags: ["plugin-knowledge","plugin::waves/ir1-efficient","category::reverb","vendor::Waves","fx::VST3: IR1 efficient Stereo (Waves)","fx::IR1 efficient Stereo","fx::IR1 efficient"]
-->
# IR1 efficient

**Category:** reverb · **Vendor:** Waves

## What it does

Parametric convolution reverb that reproduces recorded spaces and synthetic reverbs while allowing detailed Efficient stereo uses two convolutions with input crosstalk control.

## Usage

- Choose a suitable IR and preserve the dry attack with restrained wet level and appropriate predelay.

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Wet-Dry: 0.000 % to 100 % (default 100 %)
- Gain: -50.0 dB to 0.0 dB (default 0.0 dB)
- XTalk: 0.0 % to 100.0 % (default 0.0 %)
- Dry Gain: -inf dB to 0.0 dB (default -inf dB)
- Dry Gain Mode: out to in (default out)
- Mute: Mute off to Mute on (default Mute off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −1.7 dB on the quiet noise and −1.6 dB on the loud noise; tone, relative to its overall level: −15.3 dB above 8 kHz, −7.7 dB 2.5–8 kHz, −2.5 dB 0.8–2.5 kHz, −2.3 dB 250–800 Hz; 1.7 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −6.4 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); rings on for about 1290 ms after the input stops; stereo side level +6.5 dB against the middle (wider); left/right balance moved −1.5 dB.

**One control at a time, lowest → highest, the rest at their defaults:**

- Wet-Dry, 0.000 % → 100 %: level 0.0 → −1.7 dB; distortion 0.000 → 1.7 %; above 8 kHz 0.0 → −15.3 dB; 2.5–8 kHz 0.0 → −7.7 dB; hits' peak-to-average 0.0 → −6.4 dB; tail 0 → 1290 ms; stereo side 0.0 → +6.5 dB
- Gain, -50.0 dB → 0.0 dB: level −51.7 → −1.7 dB
- XTalk, 0.0 % → 100.0 %: level −1.7 → +3.6 dB
- No measurable change on this signal: Dry Gain, Dry Gain Mode

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IR1 efficient Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ir1-full
tags: ["plugin-knowledge","plugin::waves/ir1-full","category::reverb","vendor::Waves","fx::VST3: IR1 full Stereo (Waves)","fx::IR1 full Stereo","fx::IR1 full"]
-->
# IR1 full

**Category:** reverb · **Vendor:** Waves

## What it does

Parametric convolution reverb that reproduces recorded spaces and synthetic reverbs while allowing detailed Full stereo uses four convolutions to preserve both input-to-stereo response paths, requiring more CPU.

## Usage

- Choose a suitable IR and preserve the dry attack with restrained wet level and appropriate predelay.

## Controls read in REAPER

138 automatable parameters; 5 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Wet-Dry: 0.000 % to 100 % (default 100 %)
- Gain: -50.0 dB to 0.0 dB (default 0.0 dB)
- Dry Gain: -inf dB to 0.0 dB (default -inf dB)
- Dry Gain Mode: out to in (default out)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +1.7 dB on the quiet noise and +1.6 dB on the loud noise; tone, relative to its overall level: −15.0 dB above 8 kHz, −8.1 dB 2.5–8 kHz, −3.8 dB 0.8–2.5 kHz, +2.5 dB below 80 Hz; 0.72 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −4.8 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); rings on for about 1350 ms after the input stops; stereo side level +5.9 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Wet-Dry, 0.000 % → 100 %: level 0.0 → +1.7 dB; distortion 0.000 → 0.72 %; above 8 kHz 0.0 → −15.0 dB; 2.5–8 kHz 0.0 → −8.1 dB; hits' peak-to-average 0.0 → −4.8 dB; tail 0 → 1350 ms; stereo side 0.0 → +5.9 dB
- Gain, -50.0 dB → 0.0 dB: level −48.3 → +1.7 dB
- No measurable change on this signal: Dry Gain, Dry Gain Mode

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IR1 full Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ir360-discrete
tags: ["plugin-knowledge","plugin::waves/ir360-discrete","category::reverb","vendor::Waves","fx::VST3: IR360 discrete Mono/5.0 (Waves) (1->5ch)","fx::IR360 discrete Mono/5.0","fx::IR360 discrete"]
-->
# IR360 discrete

**Category:** reverb · **Vendor:** Waves

## What it does

Surround convolution reverb from the Waves IR family with discrete and sound-field processing components. Input is Mono; output is 5.0. The component name specifies its 5.0 channel layout. Uses discrete surround response routing.

## Usage

- Use an IR and component matching the surround routing, and check channel assignments before blending the return.

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Wet-Dry: 0.000 % to 100 % (default 100 %)
- Gain: -50.0 dB to 0.0 dB (default 0.0 dB)
- Front Back: Rear to Front (default 50.0)
- Dry Gain: -inf dB to 0.0 dB (default -inf dB)
- Dry Gain Mode: out to in (default out)
- Pdly Ofs: 0.0 ms to 80.0 ms (default 0.0 ms)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −6.9 dB on the quiet noise and −6.8 dB on the loud noise; tone, relative to its overall level: −14.7 dB above 8 kHz, −6.0 dB 2.5–8 kHz, +3.4 dB 80–250 Hz, −1.2 dB 0.8–2.5 kHz; 0.46 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −5.6 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); rings on for about 1390 ms after the input stops; stereo side level +2.9 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Wet-Dry, 0.000 % → 100 %: silent at its lowest setting
- Gain, -50.0 dB → 0.0 dB: level −56.9 → −6.9 dB; tail 1120 → 1390 ms
- Front Back, Rear → Front: silent at its lowest setting
- No measurable change on this signal: Dry Gain, Dry Gain Mode, Pdly Ofs

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IR360 discrete Mono/5.0 (Waves) (1->5ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ir360-eff-discrete
tags: ["plugin-knowledge","plugin::waves/ir360-eff-discrete","category::reverb","vendor::Waves","fx::VST3: IR360 eff discrete 5.0 (Waves) (5ch)","fx::IR360 eff discrete 5.0","fx::IR360 eff discrete","fx::VST3: IR360 eff discrete 5.1 (Waves) (6ch)","fx::IR360 eff discrete 5.1","fx::VST3: IR360 eff discrete Stereo/5.0 (Waves) (2->5ch)","fx::IR360 eff discrete Stereo/5.0"]
-->
# IR360 eff discrete

**Category:** reverb · **Vendor:** Waves

## What it does

Surround convolution reverb from the Waves IR family with discrete and sound-field processing components. The component name specifies its 5.0 channel layout. Uses discrete surround response routing. Efficient component reduces convolution processing requirements. Surround convolution reverb from the Waves IR family with discrete and sound-field processing components. The component name specifies its 5.1 channel layout. Uses discrete surround response routing. Efficient component reduces convolution processing requirements. Surround convolution reverb from the Waves IR family with discrete and sound-field processing components. Input is Stereo; output is 5.0. The component name specifies its 5.0 channel layout. Uses discrete surround response routing. Efficient component reduces convolution processing requirements.

## Usage

- Use an IR and component matching the surround routing, and check channel assignments before blending the return.

## Controls read in REAPER

141 automatable parameters; 8 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Wet-Dry: 0.000 % to 100 % (default 100 %)
- Gain: -50.0 dB to 0.0 dB (default 0.0 dB)
- XTalk: 0.0 % to 100.0 % (default 0.0 %)
- Front Back: Rear to Front (default 50.0)
- Dry Gain: -inf dB to 0.0 dB (default -inf dB)
- Dry Gain Mode: out to in (default out)
- Pdly Ofs: 0.0 ms to 80.0 ms (default 0.0 ms)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −6.7 dB on the quiet noise and −6.9 dB on the loud noise; tone, relative to its overall level: −14.9 dB above 8 kHz, −6.3 dB 2.5–8 kHz, +2.9 dB 80–250 Hz, −1.4 dB 0.8–2.5 kHz; 0.44 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −5.6 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); rings on for about 1390 ms after the input stops; stereo side level +4.4 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Wet-Dry, 0.000 % → 100 %: level 0.0 → −6.7 dB; distortion 0.000 → 0.44 %; above 8 kHz 0.0 → −14.9 dB; 2.5–8 kHz 0.0 → −6.3 dB; hits' peak-to-average 0.0 → −5.6 dB; tail 0 → 1390 ms; stereo side 0.0 → +4.4 dB
- Gain, -50.0 dB → 0.0 dB: level −56.7 → −6.7 dB; tail 1120 → 1390 ms
- XTalk, 0.0 % → 100.0 %: level −6.7 → −1.4 dB; stereo side +4.4 → +2.7 dB
- Front Back, Rear → Front: silent at its lowest setting
- No measurable change on this signal: Dry Gain, Dry Gain Mode, Pdly Ofs

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IR360 eff discrete Stereo/5.0 (Waves) (2->5ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ir360-eff-s.field
tags: ["plugin-knowledge","plugin::waves/ir360-eff-s.field","category::reverb","vendor::Waves","fx::VST3: IR360 eff s.field Stereo/5.0 (Waves) (2->5ch)","fx::IR360 eff s.field Stereo/5.0","fx::IR360 eff s.field"]
-->
# IR360 eff s.field

**Category:** reverb · **Vendor:** Waves

## What it does

Surround convolution reverb from the Waves IR family with discrete and sound-field processing components. Input is Stereo; output is 5.0. The component name specifies its 5.0 channel layout. Uses sound-field surround response routing. Efficient component reduces convolution processing requirements.

## Usage

- Use an IR and component matching the surround routing, and check channel assignments before blending the return.

## Controls read in REAPER

141 automatable parameters; 8 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Wet-Dry: 0.000 % to 100 % (default 100 %)
- Gain: -50.0 dB to 0.0 dB (default 0.0 dB)
- XTalk: 0.0 % to 100.0 % (default 0.0 %)
- Front Back: Rear to Front (default 50.0)
- Dry Gain: -inf dB to 0.0 dB (default -inf dB)
- Dry Gain Mode: out to in (default out)
- Pdly Ofs: 0.0 ms to 80.0 ms (default 0.0 ms)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −2.1 dB on the quiet noise and −2.2 dB on the loud noise; tone, relative to its overall level: −14.7 dB above 8 kHz, −5.7 dB 2.5–8 kHz, −2.1 dB 250–800 Hz, −1.3 dB 0.8–2.5 kHz; 0.63 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −5.5 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); rings on for about 1260 ms after the input stops; stereo side level +6.1 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Wet-Dry, 0.000 % → 100 %: level 0.0 → −2.1 dB; distortion 0.000 → 0.63 %; above 8 kHz 0.0 → −14.7 dB; 2.5–8 kHz 0.0 → −5.7 dB; hits' peak-to-average 0.0 → −5.5 dB; tail 0 → 1260 ms; stereo side 0.0 → +6.1 dB
- Gain, -50.0 dB → 0.0 dB: level −52.1 → −2.1 dB
- XTalk, 0.0 % → 100.0 %: level −2.1 → +3.4 dB
- Front Back, Rear → Front: silent at its lowest setting
- No measurable change on this signal: Dry Gain, Dry Gain Mode, Pdly Ofs

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IR360 eff s.field Stereo/5.0 (Waves) (2->5ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/ir360-sound-field
tags: ["plugin-knowledge","plugin::waves/ir360-sound-field","category::reverb","vendor::Waves","fx::VST3: IR360 sound field 5.0 (Waves) (5ch)","fx::IR360 sound field 5.0","fx::IR360 sound field","fx::VST3: IR360 sound field 5.1 (Waves) (6ch)","fx::IR360 sound field 5.1","fx::VST3: IR360 sound field Mono/5.0 (Waves) (1->5ch)","fx::IR360 sound field Mono/5.0","fx::VST3: IR360 sound field Stereo/5.0 (Waves) (2->5ch)","fx::IR360 sound field Stereo/5.0"]
-->
# IR360 sound field

**Category:** reverb · **Vendor:** Waves

## What it does

Surround convolution reverb from the Waves IR family with discrete and sound-field processing components. The component name specifies its 5.0 channel layout. Uses sound-field surround response routing. Surround convolution reverb from the Waves IR family with discrete and sound-field processing components. The component name specifies its 5.1 channel layout. Uses sound-field surround response routing. Surround convolution reverb from the Waves IR family with discrete and sound-field processing components. Input is Mono; output is 5.0. The component name specifies its 5.0 channel layout. Uses sound-field surround response routing. Surround convolution reverb from the Waves IR family with discrete and sound-field processing components. Input is Stereo; output is 5.0. The component name specifies its 5.0 channel layout. Uses sound-field surround response routing.

## Usage

- Use an IR and component matching the surround routing, and check channel assignments before blending the return.

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Wet-Dry: 0.000 % to 100 % (default 100 %)
- Gain: -50.0 dB to 0.0 dB (default 0.0 dB)
- Front Back: Rear to Front (default 50.0)
- Dry Gain: -inf dB to 0.0 dB (default -inf dB)
- Dry Gain Mode: out to in (default out)
- Pdly Ofs: 0.0 ms to 80.0 ms (default 0.0 ms)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −1.0 dB on the quiet noise and −1.1 dB on the loud noise; tone, relative to its overall level: −15.9 dB above 8 kHz, −7.8 dB 2.5–8 kHz, −2.8 dB 0.8–2.5 kHz, −2.2 dB 250–800 Hz; 1.6 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −2.5 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); rings on for about 1280 ms after the input stops; stereo side level +6.8 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Wet-Dry, 0.000 % → 100 %: level 0.0 → −1.0 dB; distortion 0.000 → 1.6 %; above 8 kHz 0.0 → −15.9 dB; 2.5–8 kHz 0.0 → −7.8 dB; hits' peak-to-average 0.0 → −2.5 dB; tail 0 → 1280 ms; stereo side 0.0 → +6.8 dB
- Gain, -50.0 dB → 0.0 dB: level −51.0 → −1.0 dB
- Front Back, Rear → Front: silent at its lowest setting
- No measurable change on this signal: Dry Gain, Dry Gain Mode, Pdly Ofs

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IR360 sound field Stereo/5.0 (Waves) (2->5ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/irlive
tags: ["plugin-knowledge","plugin::waves/irlive","category::reverb","vendor::Waves","fx::VST3: IRLive Mono (Waves)","fx::IRLive Mono","fx::IRLive","fx::VST3: IRLive Stereo (Waves)","fx::IRLive Stereo","fx::VST3: IRLive Mono/Stereo (Waves)","fx::IRLive Mono/Stereo"]
-->
# IRLive

**Category:** reverb · **Vendor:** Waves

## What it does

Live-oriented convolution reverb with a streamlined set of controls and Live-oriented convolution reverb with a streamlined set of controls and FOH-focused preset workflows.

## Usage

- Set predelay, decay and damping before performance, as recalculation introduces a transition fade; retain custom IR files when moving systems.

## Controls read in REAPER

136 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Wet-Dry: 0.00 % to 100.00 % (default 100.00 %)
- Gain: -50.0 dB to 0.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −7.0 dB on the quiet noise and −7.7 dB on the loud noise; tone, relative to its overall level: −19.4 dB above 8 kHz, −6.4 dB 2.5–8 kHz, −1.7 dB below 80 Hz, −1.6 dB 0.8–2.5 kHz; 2.7 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −1.7 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); still sounding 1.9 s after the input stops (reverb, delay or sustain); stereo side level +8.0 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Wet-Dry, 0.00 % → 100.00 %: level 0.0 → −7.0 dB; distortion 0.000 → 2.7 %; above 8 kHz 0.0 → −19.4 dB; 2.5–8 kHz 0.0 → −6.4 dB; hits' peak-to-average 0.0 → −1.7 dB; tail 0 → over 1900 ms; stereo side 0.0 → +8.0 dB
- Gain, -50.0 dB → 0.0 dB: level −57.0 → −7.0 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: IRLive Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/jjp-bass
tags: ["plugin-knowledge","plugin::waves/jjp-bass","category::multi-effect","vendor::Waves","fx::VST3: JJP-Bass Mono (Waves)","fx::JJP-Bass Mono","fx::JJP-Bass","fx::VST3: JJP-Bass Stereo (Waves)","fx::JJP-Bass Stereo","fx::VST3: JJP-Bass Mono/Stereo (Waves)","fx::JJP-Bass Mono/Stereo"]
-->
# JJP-Bass

**Category:** multi-effect · **Vendor:** Waves

## What it does

Jack Joseph Puig bass processor combining bass-focused tone, dynamics and parallel character/effect layers.

## Usage

- Set sensitivity and main balance first, then blend character layers while listening with the kick.

## Controls read in REAPER

157 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Type: DI to Synth (default DI)
- Sensitivity: -50.0 to 50.0 (default -6.7)
- Input: -50.0 to 50.0 (default 0.0)
- Compress: Min to Max (default 29.3)
- Lows: -50.0 to 50.0 (default 5.8)
- Highs: -50.0 to 50.0 (default 29.6)
- Phase: + to - (default +)
- Main: -50.0 to 12.0 (default -9.3)
- Main Mute: Unmute to Mute (default Unmute)
- Edge: -50.0 to 12.0 (default -13.9)
- Edge Mute: Unmute to Mute (default Unmute)
- Attack: -50.0 to 12.0 (default -17.1)
- Attack Mute: Unmute to Mute (default Unmute)
- Width: -50.0 to 12.0 (default -12.9)
- Width Mute: Unmute to Mute (default Unmute)
- Sub: -50.0 to 12.0 (default -12.2)
- Sub Mute: Unmute to Mute (default Unmute)
- Presence: -50.0 to 12.0 (default -7.4)
- Presence Mute: Unmute to Mute (default Unmute)
- Length: -50.0 to 12.0 (default -12.0)
- Length Mute: Unmute to Mute (default Unmute)
- Master: -50.0 to 12.0 (default -6.0)
- Meter Switch: Out to In (default Out)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +6.7 dB on the quiet noise and −0.1 dB on the loud noise; so it turns loud input down by 6.8 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −5.6 dB 250–800 Hz, −4.6 dB above 8 kHz, −4.1 dB 80–250 Hz, +2.1 dB 0.8–2.5 kHz; 2.2 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −3.2 dB (peaks reduced or body raised).

**One control at a time, lowest → highest, the rest at their defaults:**

- Type, DI → Synth: loud-against-quiet gain −6.8 → −5.7 dB; distortion 2.2 → 0.11 %; below 80 Hz +0.5 → −6.1 dB; 0.8–2.5 kHz +2.1 → −3.4 dB; hits' peak-to-average −3.2 → +3.6 dB
- Sensitivity, -50.0 → 50.0: level +6.2 → +15.1 dB; loud-against-quiet gain −6.6 → −12.2 dB; 2.5–8 kHz +2.7 → −14.4 dB; above 8 kHz −3.7 → −19.1 dB; hits' peak-to-average +0.5 → −7.0 dB; stereo side 0.0 → −13.1 dB
- Input, -50.0 → 50.0: level +1.4 → +13.7 dB; distortion 0.60 → 11 %; 2.5–8 kHz +5.1 → −0.1 dB; 250–800 Hz −8.3 → −3.2 dB; hits' peak-to-average −1.6 → +0.4 dB
- Compress, Min → Max: loud-against-quiet gain −6.1 → −8.3 dB; hits' peak-to-average −3.7 → −0.8 dB
- Lows, -50.0 → 50.0: level +5.8 → +10.7 dB; below 80 Hz −10.4 → +5.6 dB; 80–250 Hz −11.4 → −1.5 dB; hits' peak-to-average +5.7 → −4.1 dB; stereo side −0.1 → −3.9 dB
- Highs, -50.0 → 50.0: level +5.0 → +8.9 dB; loud-against-quiet gain −7.4 → −6.0 dB; above 8 kHz −14.1 → −1.7 dB; 2.5–8 kHz −5.8 → +2.4 dB; hits' peak-to-average −4.7 → +1.5 dB; stereo side −3.3 → −0.3 dB
- Attack, -50.0 → 12.0: level +6.0 → +18.6 dB; loud-against-quiet gain −6.4 → −13.4 dB; 2.5–8 kHz +2.1 → −4.2 dB; below 80 Hz +0.9 → −5.2 dB; hits' peak-to-average −2.5 → −6.7 dB; noise with no input -109 → -76 dBFS
- Attack Mute, Unmute → Mute: level +6.7 → +6.0 dB
- Width, -50.0 → 12.0: level +5.7 → +16.8 dB; loud-against-quiet gain −7.7 → −3.3 dB; distortion 2.7 → 0.40 %; above 8 kHz −5.2 → −2.3 dB; 0.8–2.5 kHz +1.7 → +3.5 dB; hits' peak-to-average −3.7 → +0.5 dB; stereo side −1.1 → +1.7 dB
- Width Mute, Unmute → Mute: level +6.7 → +5.7 dB
- Presence, -50.0 → 12.0: level +4.2 → +18.9 dB; loud-against-quiet gain −5.4 → −10.8 dB; distortion 2.4 → 1.2 %; below 80 Hz +2.0 → −5.8 dB; 80–250 Hz −2.7 → −10.0 dB; hits' peak-to-average −4.3 → +4.3 dB
- Presence Mute, Unmute → Mute: level +6.7 → +4.1 dB; loud-against-quiet gain −6.8 → −5.4 dB; 2.5–8 kHz +1.7 → −1.7 dB; below 80 Hz +0.5 → +2.0 dB
- Main, -50.0 → 12.0: level +5.2 → +15.8 dB; loud-against-quiet gain −8.1 → −3.5 dB; distortion 3.1 → 0.51 %; above 8 kHz −5.4 → −2.5 dB; 0.8–2.5 kHz +1.5 → +3.8 dB; hits' peak-to-average −3.9 → −0.6 dB
- Main Mute, Unmute → Mute: level +6.7 → +5.2 dB; loud-against-quiet gain −6.8 → −8.1 dB
- No measurable change on this signal: Phase

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: JJP-Bass Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/jjp-cymb-perc
tags: ["plugin-knowledge","plugin::waves/jjp-cymb-perc","category::multi-effect","vendor::Waves","fx::VST3: JJP-Cymb-Perc Stereo (Waves)","fx::JJP-Cymb-Perc Stereo","fx::JJP-Cymb-Perc","fx::VST3: JJP-Cymb-Perc Mono/Stereo (Waves)","fx::JJP-Cymb-Perc Mono/Stereo"]
-->
# JJP-Cymb-Perc

**Category:** multi-effect · **Vendor:** Waves

## What it does

Jack Joseph Puig processor specifically for cymbals, percussion, overheads, rooms and loops using layered tone/effect processing.

## Usage

- Choose the matching source mode and preserve cymbal decay while adding parallel layers.

## Controls read in REAPER

152 automatable parameters; 19 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Type: HH to Loops (default HH)
- Sensitivity: -19.0 to 0.0 (default -17.0)
- Sensitivity 2: -13.0 to 0.0 (default -10.0)
- Lows: -50.0 to 50.0 (default -11.4)
- Highs: Min to Max (default 80.0)
- Compress: Min to Max (default 3.0)
- Main: -50.0 to 12.0 (default 0.0)
- Main Mute: Unmute to Mute (default Unmute)
- Amb: -50.0 to 12.0 (default -18.5)
- Amb Mute: Unmute to Mute (default Unmute)
- Attitude: -50.0 to 12.0 (default -14.8)
- Attitude Mute: Unmute to Mute (default Unmute)
- Punch: -50.0 to 12.0 (default -15.1)
- Punch Mute: Unmute to Mute (default Unmute)
- Tone: -50.0 to 12.0 (default -16.8)
- Tone Mute: Unmute to Mute (default Unmute)
- Master: -50.0 to 12.0 (default 0.0)
- Meter Switch: Out to In (default Out)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.6 dB on the quiet noise and +0.2 dB on the loud noise; tone, relative to its overall level: −5.6 dB below 80 Hz, −3.9 dB 80–250 Hz, +3.3 dB 2.5–8 kHz, −3.2 dB 250–800 Hz; 0.34 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +4.0 dB (peaks sharper or body reduced); stereo side level +3.6 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Type, HH → Loops: level +0.6 → +4.7 dB; loud-against-quiet gain −0.4 → −1.9 dB; below 80 Hz −5.6 → −1.7 dB; 2.5–8 kHz +3.3 → −0.3 dB; hits' peak-to-average +4.0 → −2.5 dB; stereo side +3.6 → +7.0 dB; noise with no input -119 → -83 dBFS
- Sensitivity, -19.0 → 0.0: level −1.4 → +15.6 dB; loud-against-quiet gain −0.3 → −6.4 dB; distortion 0.28 → 1.2 %; hits' peak-to-average +4.2 → +7.8 dB
- Lows, -50.0 → 50.0: level −0.3 → +6.2 dB; loud-against-quiet gain −0.3 → −1.4 dB; below 80 Hz −23.2 → +4.0 dB; 80–250 Hz −16.1 → +0.1 dB; hits' peak-to-average +13.9 → −2.7 dB; tail 0 → 260 ms
- Highs, Min → Max: level −2.1 → +2.9 dB; below 80 Hz −2.8 → −8.0 dB; 80–250 Hz −1.1 → −6.3 dB; hits' peak-to-average +2.3 → +6.2 dB
- Compress, Min → Max: level +0.6 → +9.7 dB; loud-against-quiet gain −0.4 → −8.6 dB; hits' peak-to-average +4.0 → +6.1 dB
- Punch, -50.0 → 12.0: level +0.1 → +6.9 dB; loud-against-quiet gain −0.2 → −3.4 dB; hits' peak-to-average +3.7 → +5.7 dB
- Tone, -50.0 → 12.0: level −1.8 → +18.2 dB; below 80 Hz −6.8 → −3.1 dB; 80–250 Hz −4.5 → −2.4 dB; hits' peak-to-average +5.2 → +0.8 dB
- Tone Mute, Unmute → Mute: level +0.6 → −1.9 dB
- Main, -50.0 → 12.0: level −7.0 → +9.3 dB; below 80 Hz −4.2 → −6.3 dB; hits' peak-to-average +3.0 → +4.6 dB
- Main Mute, Unmute → Mute: level +0.6 → −7.1 dB
- Amb, -50.0 → 12.0: level +0.3 → +7.3 dB
- Attitude, -50.0 → 12.0: level −0.2 → +9.5 dB; distortion 0.30 → 1.8 %; 250–800 Hz −3.0 → −5.3 dB; 80–250 Hz −3.7 → −5.8 dB; hits' peak-to-average +3.8 → +5.9 dB; noise with no input -216 → -93 dBFS
- Attitude Mute, Unmute → Mute: level +0.6 → −0.2 dB
- Master, -50.0 → 12.0: level −49.4 → +12.6 dB
- No measurable change on this signal: Sensitivity 2, Punch Mute, Amb Mute

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: JJP-Cymb-Perc Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/jjp-drums
tags: ["plugin-knowledge","plugin::waves/jjp-drums","category::multi-effect","vendor::Waves","fx::VST3: JJP-Drums Mono (Waves)","fx::JJP-Drums Mono","fx::JJP-Drums","fx::VST3: JJP-Drums Stereo (Waves)","fx::JJP-Drums Stereo","fx::VST3: JJP-Drums Mono/Stereo (Waves)","fx::JJP-Drums Mono/Stereo"]
-->
# JJP-Drums

**Category:** multi-effect · **Vendor:** Waves

## What it does

Jack Joseph Puig drum processor designed for kicks, snares and toms, combining main processing with parallel character layers.

## Usage

- Select the drum type first, set sensitivity, and blend layers without burying transient definition.

## Controls read in REAPER

167 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Type: Kick In to Toms (default Kick In)
- Sensitivity: -50.0 to 50.0 (default -23.8)
- Gate: Min to Max (default Min)
- Lows 1: Min to Max (default 34)
- Lows 2: -50.0 to 50.0 (default 38.0)
- Highs 1: -50.0 to 50.0 (default 14.2)
- Highs 2: Min to Max (default 49)
- Compress: Min to Max (default 52.0)
- Phase: + to - (default +)
- Main: -50.0 to 12.0 (default 6.8)
- Main Mute: Unmute to Mute (default Unmute)
- Attack: -50.0 to 12.0 (default -26.3)
- Attack Mute: Unmute to Mute (default Unmute)
- Sustain: -50.0 to 12.0 (default -20.5)
- Sustain Mute: Unmute to Mute (default Unmute)
- Length: -50.0 to 12.0 (default -10.0)
- Length Mute: Unmute to Mute (default Unmute)
- Attitude: -50.0 to 12.0 (default -17.1)
- Attitude Mute: Unmute to Mute (default Unmute)
- Punch: -50.0 to 12.0 (default -12.0)
- Punch Mute: Unmute to Mute (default Unmute)
- Tone: -50.0 to 12.0 (default -10.0)
- Tone Mute: Unmute to Mute (default Unmute)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +2.7 dB on the quiet noise and −2.0 dB on the loud noise; so it turns loud input down by 4.7 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −6.5 dB 250–800 Hz, −5.5 dB 80–250 Hz, −3.0 dB 0.8–2.5 kHz, +3.0 dB 2.5–8 kHz; 1.9 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +3.0 dB (peaks sharper or body reduced); output no longer lines up with the input (pitch, time or heavy processing).

**One control at a time, lowest → highest, the rest at their defaults:**

- Type, Kick In → Toms: level +2.7 → +8.1 dB; loud-against-quiet gain −4.7 → −7.0 dB; distortion 1.9 → 0.14 %; 80–250 Hz −5.5 → +1.5 dB; above 8 kHz +2.2 → −3.3 dB; tail 0 → 390 ms; stereo side −0.3 → −2.8 dB
- Sensitivity, -50.0 → 50.0: level −2.5 → +11.9 dB; loud-against-quiet gain −2.7 → −8.0 dB; hits' peak-to-average +2.2 → +5.3 dB
- Lows 1, Min → Max: level +2.1 → +8.5 dB; 2.5–8 kHz +3.6 → −3.3 dB; above 8 kHz +2.8 → −4.1 dB; hits' peak-to-average +4.9 → −1.6 dB
- Highs 1, -50.0 → 50.0: level +0.2 → +7.4 dB; 2.5–8 kHz −5.1 → +6.1 dB; 80–250 Hz −2.6 → −10.7 dB; hits' peak-to-average −0.3 → +7.6 dB
- Compress, Min → Max: level +0.7 → +2.0 dB; loud-against-quiet gain −0.8 → −7.7 dB; hits' peak-to-average +1.6 → +5.2 dB
- Attack, -50.0 → 12.0: level +2.6 → +7.1 dB; hits' peak-to-average +2.8 → +6.6 dB
- Sustain, -50.0 → 12.0: level +1.8 → +17.1 dB; loud-against-quiet gain −4.2 → −10.0 dB; distortion 2.1 → 0.25 %; below 80 Hz +2.3 → −0.2 dB; hits' peak-to-average +3.1 → +9.4 dB; noise with no input -108 → -82 dBFS
- Sustain Mute, Unmute → Mute: level +2.7 → +1.8 dB
- Punch, -50.0 → 12.0: level +1.9 → +9.8 dB; distortion 2.0 → 0.86 %; hits' peak-to-average +3.5 → −0.1 dB
- Punch Mute, Unmute → Mute: level +2.7 → +1.9 dB
- No measurable change on this signal: Lows 2, Highs 2, Attack Mute, Tone, Tone Mute, Presence, Presence Mute

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: JJP-Drums Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/jjp-guitars
tags: ["plugin-knowledge","plugin::waves/jjp-guitars","category::multi-effect","vendor::Waves","fx::VST3: JJP-Guitars Stereo (Waves)","fx::JJP-Guitars Stereo","fx::JJP-Guitars","fx::VST3: JJP-Guitars Mono/Stereo (Waves)","fx::JJP-Guitars Mono/Stereo"]
-->
# JJP-Guitars

**Category:** multi-effect · **Vendor:** Waves

## What it does

Jack Joseph Puig guitar processor combining tonal shaping, dynamics and parallel sound-design layers.

## Usage

- Set the main guitar tone in context and add layers individually so the part retains rhythmic definition.

## Controls read in REAPER

158 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Type: Clean to Chug (default Clean)
- Sensitivity: -50.0 to 50.0 (default 0.0)
- Lows: -50.0 to 50.0 (default 22.3)
- Highs: -50.0 to 50.0 (default 8.3)
- Compress: Min to Max (default 50.7)
- Phase: + to - (default +)
- Main: -50.0 to 12.0 (default -5.0)
- Main Mute: Unmute to Mute (default Unmute)
- Edge: -50.0 to 12.0 (default -17.5)
- Edge Mute: Unmute to Mute (default Unmute)
- Warm: -50.0 to 12.0 (default -19.5)
- Warm Mute: Unmute to Mute (default Unmute)
- Sustain: -50.0 to 12.0 (default -18.2)
- Sustain Mute: Unmute to Mute (default Unmute)
- Doubler: -50.0 to 12.0 (default -8.3)
- Doubler Mute: Unmute to Mute (default Mute)
- Verb: -50.0 to 12.0 (default -12.3)
- Verb Mute: Unmute to Mute (default Mute)
- Attack: -50.0 to 12.0 (default -16.5)
- Attack Mute: Unmute to Mute (default Unmute)
- Presence: -50.0 to 12.0 (default -22.2)
- Presence Mute: Unmute to Mute (default Unmute)
- Master: -50.0 to 12.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.9 dB on the quiet noise and −2.2 dB on the loud noise; so it turns loud input down by 3.1 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −1.8 dB 0.8–2.5 kHz, +1.7 dB 2.5–8 kHz; 1.7 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +1.6 dB (peaks sharper or body reduced); output late by 8 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Type, Clean → Chug: level +0.9 → +8.4 dB; loud-against-quiet gain −3.1 → −4.9 dB; distortion 1.7 → 3.4 %; hits' peak-to-average +1.6 → −0.9 dB; noise with no input -124 → -88 dBFS
- Sensitivity, -50.0 → 50.0: level −12.1 → +10.9 dB; loud-against-quiet gain −3.4 → −8.7 dB; distortion 0.57 → 1.8 %; above 8 kHz +1.2 → −0.3 dB; hits' peak-to-average +5.9 → +3.2 dB
- Lows, -50.0 → 50.0: level −1.6 → +5.4 dB; loud-against-quiet gain −3.2 → −2.0 dB; below 80 Hz −18.3 → +2.8 dB; 80–250 Hz −13.3 → +3.3 dB; hits' peak-to-average +14.5 → −3.1 dB; delay 7 → 103 samples
- Highs, -50.0 → 50.0: level −1.4 → +8.7 dB; distortion 1.0 → 2.1 %; above 8 kHz −13.2 → +3.5 dB; 2.5–8 kHz −11.2 → +4.6 dB; hits' peak-to-average −1.1 → +9.1 dB; delay 102 → 7 samples
- Compress, Min → Max: level −0.1 → +7.4 dB; loud-against-quiet gain −2.4 → −10.8 dB; hits' peak-to-average +1.6 → +3.3 dB
- Sustain, -50.0 → 12.0: level −0.8 → +17.8 dB; loud-against-quiet gain −2.3 → −7.7 dB; distortion 2.0 → 0.33 %; below 80 Hz +1.1 → −3.4 dB; 250–800 Hz −1.2 → +0.4 dB; hits' peak-to-average +1.9 → +5.0 dB
- Sustain Mute, Unmute → Mute: level +0.9 → −0.8 dB
- Attack, -50.0 → 12.0: level +0.1 → +12.1 dB; loud-against-quiet gain −2.6 → −7.8 dB; below 80 Hz +0.5 → −3.5 dB; 80–250 Hz +0.5 → −1.0 dB; hits' peak-to-average +2.9 → −1.2 dB; noise with no input -216 → -97 dBFS
- Attack Mute, Unmute → Mute: level +0.9 → +0.0 dB
- Presence, -50.0 → 12.0: level +0.4 → +13.9 dB; loud-against-quiet gain −3.3 → −1.4 dB; distortion 1.8 → 0.43 %; below 80 Hz +0.3 → −6.1 dB; 2.5–8 kHz +1.1 → +5.5 dB
- Main, -50.0 → 12.0: level −3.0 → +11.8 dB; loud-against-quiet gain −5.4 → −1.3 dB; distortion 4.0 → 0.39 %; below 80 Hz +2.9 → −2.8 dB; 250–800 Hz −3.1 → +0.7 dB; hits' peak-to-average +2.8 → −0.0 dB; stereo side −2.3 → −0.1 dB
- Main Mute, Unmute → Mute: level +0.9 → −3.1 dB; loud-against-quiet gain −3.1 → −5.4 dB; distortion 1.7 → 4.1 %; below 80 Hz 0.0 → +3.0 dB; 250–800 Hz −0.7 → −3.1 dB; stereo side −0.8 → −2.4 dB
- Edge, -50.0 → 12.0: level +0.1 → +13.8 dB; loud-against-quiet gain −3.6 → −0.6 dB; distortion 0.17 → 14 %; 0.8–2.5 kHz −1.4 → −5.6 dB; 250–800 Hz −0.3 → −4.4 dB
- Edge Mute, Unmute → Mute: level +0.9 → +0.1 dB; distortion 1.7 → 0.17 %
- No measurable change on this signal: Presence Mute, Phase

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: JJP-Guitars Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/jjp-strings-keys
tags: ["plugin-knowledge","plugin::waves/jjp-strings-keys","category::multi-effect","vendor::Waves","fx::VST3: JJP-Strings-Keys Stereo (Waves)","fx::JJP-Strings-Keys Stereo","fx::JJP-Strings-Keys","fx::VST3: JJP-Strings-Keys Mono/Stereo (Waves)","fx::JJP-Strings-Keys Mono/Stereo"]
-->
# JJP-Strings-Keys

**Category:** multi-effect · **Vendor:** Waves

## What it does

Jack Joseph Puig processor for string and keyboard tracks with layered tonal and spatial enhancement.

## Usage

- Preserve the original articulation and gradually blend enhancement while listening to the arrangement.

## Controls read in REAPER

152 automatable parameters; 19 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Type: Synth to Piano (default Synth)
- Sensitivity 1: -50.0 to 50.0 (default 0.0)
- Sensitivity 2: -18.0 to 0.0 (default 0.0)
- Lows: Min to Max (default 28.4)
- Highs: Min to Max (default Min)
- Compress: Min to Max (default 20.5)
- Main: -50.0 to 12.0 (default -6.0)
- Main Mute: Unmute to Mute (default Unmute)
- Space: -50.0 to 12.0 (default -19.9)
- Space Mute: Unmute to Mute (default Unmute)
- Doubler: -50.0 to 12.0 (default -12.6)
- Doubler Mute: Unmute to Mute (default Unmute)
- Presence: -50.0 to 12.0 (default -6.0)
- Presence Mute: Unmute to Mute (default Unmute)
- Girth: -50.0 to 12.0 (default -15.1)
- Girth Mute: Unmute to Mute (default Unmute)
- Master: -50.0 to 12.0 (default 0.0)
- Meter Switch: Out to In (default Out)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +8.7 dB on the quiet noise and +3.3 dB on the loud noise; so it turns loud input down by 5.3 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −3.5 dB 0.8–2.5 kHz, −2.4 dB 2.5–8 kHz, +2.1 dB 80–250 Hz, −1.1 dB below 80 Hz; 1.6 % harmonic distortion on the 1 kHz sine; rings on for about 190 ms after the input stops; stereo side level −2.0 dB against the middle (narrower); output late by 8 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Type, Synth → Piano: level +8.7 → +5.5 dB; loud-against-quiet gain −5.3 → −2.8 dB; above 8 kHz −1.0 → +3.0 dB; 80–250 Hz +2.1 → −1.7 dB; hits' peak-to-average −0.1 → +1.8 dB
- Sensitivity 1, -50.0 → 50.0: level +3.3 → +19.6 dB; distortion 0.12 → 4.1 %; 2.5–8 kHz +1.7 → −10.7 dB; above 8 kHz +4.3 → −7.9 dB; hits' peak-to-average +8.5 → −2.6 dB; tail 0 → 380 ms; stereo side −2.0 → +1.7 dB; delay 8 → 174 samples
- Lows, Min → Max: level +7.7 → +15.7 dB; loud-against-quiet gain −6.2 → −4.5 dB; above 8 kHz +1.5 → −12.4 dB; 2.5–8 kHz −0.2 → −12.1 dB; delay 8 → 150 samples
- Highs, Min → Max: level +8.7 → +13.9 dB; 0.8–2.5 kHz −3.5 → −11.4 dB; 250–800 Hz −0.1 → −6.8 dB; hits' peak-to-average −0.1 → +9.0 dB; tail 190 → 10 ms
- Compress, Min → Max: level +6.3 → +20.7 dB; loud-against-quiet gain −6.3 → −10.9 dB; distortion 0.98 → 4.2 %; above 8 kHz +0.6 → −4.3 dB; 2.5–8 kHz −1.5 → −3.6 dB; hits' peak-to-average +0.9 → −4.8 dB; tail 170 → 370 ms; delay 8 → 169 samples
- Presence, -50.0 → 12.0: level +6.3 → +19.7 dB; loud-against-quiet gain −4.0 → −9.4 dB; distortion 2.0 → 0.71 %; below 80 Hz +1.1 → −10.4 dB; above 8 kHz −5.4 → +2.0 dB; hits' peak-to-average +0.1 → +9.5 dB; tail 180 → 0 ms; delay 169 → 8 samples
- Presence Mute, Unmute → Mute: level +8.7 → +6.3 dB; loud-against-quiet gain −5.3 → −4.0 dB; above 8 kHz −1.0 → −5.4 dB; below 80 Hz −1.1 → +1.1 dB; delay 8 → 169 samples
- Main, -50.0 → 12.0: level +5.7 → +18.9 dB; loud-against-quiet gain −5.8 → −4.5 dB; distortion 2.7 → 0.52 %; 0.8–2.5 kHz −5.3 → −1.4 dB; 250–800 Hz −1.7 → +1.7 dB
- Main Mute, Unmute → Mute: level +8.7 → +5.7 dB; 0.8–2.5 kHz −3.5 → −5.3 dB; 250–800 Hz −0.1 → −1.8 dB
- Space, -50.0 → 12.0: level +8.7 → +17.6 dB; below 80 Hz −1.2 → −5.8 dB; above 8 kHz −1.0 → −4.8 dB; stereo side −2.1 → +7.5 dB
- Doubler, -50.0 → 12.0: level +8.1 → +15.6 dB; distortion 1.7 → 0.69 %; 0.8–2.5 kHz −3.8 → −1.7 dB; 250–800 Hz −0.3 → +1.4 dB
- Doubler Mute, Unmute → Mute: level +8.7 → +8.1 dB
- Girth, -50.0 → 12.0: level +5.8 → +28.5 dB; loud-against-quiet gain −6.5 → −3.6 dB; distortion 0.28 → 5.3 %; below 80 Hz −6.3 → +2.8 dB; above 8 kHz +0.5 → −7.7 dB; hits' peak-to-average +5.1 → −1.9 dB; tail 50 → 240 ms; delay 8 → 194 samples; noise with no input -216 → -75 dBFS; clipped the test at one end (over +24 dBFS)
- Girth Mute, Unmute → Mute: level +8.7 → +5.8 dB; loud-against-quiet gain −5.3 → −6.5 dB; distortion 1.6 → 0.26 %; below 80 Hz −1.1 → −6.5 dB; 80–250 Hz +2.1 → +0.6 dB; hits' peak-to-average −0.1 → +5.3 dB; tail 190 → 40 ms
- No measurable change on this signal: Sensitivity 2, Space Mute

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: JJP-Strings-Keys Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).
