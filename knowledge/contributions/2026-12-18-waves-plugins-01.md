<!-- reaper-mcp plugin contribution. Each record below becomes a built-in LoreKit record once the maintainer publishes it. -->

<!-- lorekit-record
key: plugins::waves/abbey-road-chambers
tags: ["plugin-knowledge","plugin::waves/abbey-road-chambers","category::reverb","vendor::Waves","fx::VST3: Abbey Road Chambers Mono (Waves)","fx::Abbey Road Chambers Mono","fx::Abbey Road Chambers","fx::VST3: Abbey Road Chambers Stereo (Waves)","fx::Abbey Road Chambers Stereo","fx::VST3: Abbey Road Chambers Mono/Stereo (Waves)","fx::Abbey Road Chambers Mono/Stereo"]
-->
# Abbey Road Chambers

**Category:** reverb · **Vendor:** Waves

## What it does

Models Abbey Road echo chambers and the STEED tape-delay feedback setup, with selectable chamber microphones and speakers.

## Usage

- Start with a modest wet blend; shorten or filter the tail if it obscures vocal diction.

## Controls read in REAPER

165 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Reverb Type: Chamber 2 to Stone Room (default Chamber 2)
- Speaker: Altec to BW (default BW)
- Speaker Facing: Facing Room to Facing Wall (default Facing Wall)
- Mic: KM53s to MK2Hs (default KM53s)
- Mic Position: Wall to Room (default Classic)
- Mic Position Mirror: Near Mirror to Far Mirror (default Near Mirror)
- Mic Position Stone: Near Stone to Far Stone (default Near Stone)
- Drive On/Off: Off to On (default Off)
- Delay Mod: 0 to 100 (default 0)
- Drive: 0.0 % to 100.0 % (default 0.0 %)
- Delay Link: Off to On (default On)
- Delay Sync On/Off: Off to Sync (default Off)
- Delay Time: Off ms to 500.0 ms (default 111.0 ms)
- Delay Time R: Off ms to 500.0 ms (default 111.0 ms)
- Delay Division: Off to 1/4 (default Off)
- Delay Division R: Off to 1/4 (default Off)
- Bass Cut FB: Flat to 6400 Hz (default Flat)
- RS106 Bass Cut: Flat to 6400 Hz (default Flat)
- RS106 Top Cut: 3.46 kHz to Flat (default Flat)
- Mid FB: -6.0 dB to 6.0 dB (default 0.0 dB)
- Top Cut FB: 3.46 kHz to Flat (default Flat)
- RS127 Freq: 2.7 kHz to 10.0 kHz (default 3.5 kHz)
- RS127 Gain: -10.0 dB to 10.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +1.4 dB on the quiet noise and +0.7 dB on the loud noise; tone, relative to its overall level: −11.1 dB above 8 kHz, −6.1 dB 2.5–8 kHz, +5.3 dB below 80 Hz, −3.7 dB 80–250 Hz; 1.5 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −1.6 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); rings on for about 1550 ms after the input stops; stereo side level +4.1 dB against the middle (wider); left/right balance moved +2.0 dB.

**One control at a time, lowest → highest, the rest at their defaults:**

- Reverb Type, Chamber 2 → Stone Room: level +1.4 → −3.2 dB; distortion 1.5 → 0.38 %; below 80 Hz +5.3 → −2.7 dB; 80–250 Hz −3.7 → +1.9 dB; tail 1550 → 1210 ms
- Delay Mod, 0 → 100: distortion 1.5 → 0.32 %
- Drive, 0.0 % → 100.0 %: level +1.4 → +3.8 dB; loud-against-quiet gain −0.8 → −9.8 dB; distortion 1.5 → 36 %; left/right balance +1.9 → −0.3 dB
- Delay Time, Off ms → 500.0 ms: level +2.1 → +0.7 dB; loud-against-quiet gain +0.1 → −2.3 dB; distortion 0.83 → 16 %; 0.8–2.5 kHz −5.0 → −2.7 dB; hits' peak-to-average −1.5 → +0.2 dB; tail 1380 → over 1900 ms
- Delay Time R, Off ms → 500.0 ms: level +2.1 → +0.7 dB; loud-against-quiet gain +0.1 → −2.3 dB; distortion 0.83 → 16 %; 0.8–2.5 kHz −5.0 → −2.7 dB; hits' peak-to-average −1.5 → +0.2 dB; tail 1380 → over 1900 ms
- Delay Division, Off → 1/4: level +1.4 → +0.7 dB; loud-against-quiet gain −0.8 → −2.3 dB; distortion 1.5 → 16 %; hits' peak-to-average −1.6 → +0.2 dB; tail 1550 → over 1900 ms
- Delay Division R, Off → 1/4: level +1.4 → +0.7 dB; loud-against-quiet gain −0.8 → −2.3 dB; distortion 1.5 → 16 %; hits' peak-to-average −1.6 → +0.2 dB; tail 1550 → over 1900 ms
- RS106 Bass Cut, Flat → 6400 Hz: level +1.4 → −12.1 dB; distortion 1.5 → 31 %; below 80 Hz +5.3 → −65.8 dB; 80–250 Hz −3.7 → −54.8 dB; hits' peak-to-average −1.6 → +3.8 dB; tail 1550 → 570 ms; stereo side +4.1 → +5.6 dB
- RS106 Top Cut, 3.46 kHz → Flat: above 8 kHz −58.0 → −11.1 dB; 2.5–8 kHz −12.7 → −6.1 dB
- RS127 Gain, -10.0 dB → 10.0 dB: level +0.7 → +4.2 dB; distortion 0.87 → 2.4 %; 2.5–8 kHz −13.6 → +0.4 dB; 0.8–2.5 kHz −7.0 → +0.6 dB
- No measurable change on this signal: Mic Position Stone, Drive On/Off, Delay Sync On/Off, Bass Cut FB, Mid FB, Top Cut FB, RS127 Freq

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road Chambers Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-emi-tg12345-ch
tags: ["plugin-knowledge","plugin::waves/abbey-road-emi-tg12345-ch","category::channel-strip","vendor::Waves","fx::VST3: Abbey Road EMI TG12345 Ch Mono (Waves)","fx::Abbey Road EMI TG12345 Ch Mono","fx::Abbey Road EMI TG12345 Ch","fx::VST3: Abbey Road EMI TG12345 Ch Stereo (Waves)","fx::Abbey Road EMI TG12345 Ch Stereo"]
-->
# Abbey Road EMI TG12345 Ch

**Category:** channel-strip · **Vendor:** Waves

## What it does

Models the EMI TG12345 transistor console channel, combining console coloration, EQ, compression and limiting.

## Usage

- Set input level first, then adjust EQ and dynamics while comparing at matched loudness.

## Controls read in REAPER

169 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input L: -24.0 dB to 24.0 dB (default 0.0 dB)
- Input R: -24.0 dB to 24.0 dB (default 0.0 dB)
- Dynamic Mode L: Limiter to Out (default Out)
- Dynamic Mode R: Limiter to Out (default Out)
- Hold L: 0.0 to 100.0 (default 0.0)
- Hold R: 0.0 to 100.0 (default 0.0)
- Recovery L: 1 to 6 (default 1)
- Recovery R: 1 to 6 (default 1)
- Mix L: 0.0 % to 100.0 % (default 100.0 %)
- Mix R: 0.0 % to 100.0 % (default 100.0 %)
- SC HP L: Off to On (default Off)
- SC HP R: Off to On (default Off)
- Routing: EQ>Presence>Dyn to EQ->Dyn->Presence (default EQ>Presence>Dyn)
- Treble L: -10.0 dB to 10.0 dB (default 0.0 dB)
- Treble R: -10.0 dB to 10.0 dB (default 0.0 dB)
- Presence Khz L: 0.50 kHz to 10.00 kHz (default 1.80 kHz)
- Presence Khz R: 0.50 kHz to 10.00 kHz (default 1.80 kHz)
- Presence dB L: -10.0 dB to 10.0 dB (default 0.0 dB)
- Presence dB R: -10.0 dB to 10.0 dB (default 0.0 dB)
- Bass L: -10.0 dB to 10.0 dB (default 0.0 dB)
- Bass R: -10.0 dB to 10.0 dB (default 0.0 dB)
- EQ Bypass L: Off to On (default Off)
- EQ Bypass R: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.2 dB on the quiet noise and −0.3 dB on the loud noise; tone flat within 1 dB in every band; 0.32 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +1.8 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input L, -24.0 dB → 24.0 dB: level −24.1 → +23.4 dB; distortion 0.025 → 1.5 %
- Input R, -24.0 dB → 24.0 dB: level −24.1 → +23.4 dB; distortion 0.025 → 1.5 %
- Dynamic Mode L, Limiter → Out: level +4.8 → −0.2 dB; loud-against-quiet gain −8.8 → −0.1 dB; distortion 0.80 → 0.32 %; hits' peak-to-average +9.7 → +1.8 dB
- Dynamic Mode R, Limiter → Out: level +4.8 → −0.2 dB; loud-against-quiet gain −8.8 → −0.1 dB; distortion 0.80 → 0.32 %; hits' peak-to-average +9.7 → +1.8 dB
- Treble L, -10.0 dB → 10.0 dB: level −2.0 → +4.0 dB; distortion 0.20 → 0.63 %; 2.5–8 kHz −5.1 → +4.6 dB; above 8 kHz −7.4 → +1.1 dB; hits' peak-to-average −2.5 → +5.4 dB
- Treble R, -10.0 dB → 10.0 dB: level −2.0 → +4.0 dB; distortion 0.20 → 0.63 %; 2.5–8 kHz −5.1 → +4.6 dB; above 8 kHz −7.4 → +1.1 dB; hits' peak-to-average −2.5 → +5.4 dB
- Presence dB L, -10.0 dB → 10.0 dB: level −2.3 → +4.2 dB; 0.8–2.5 kHz −6.7 → +4.4 dB; below 80 Hz +2.1 → −4.3 dB; hits' peak-to-average 0.0 → +2.9 dB
- Presence dB R, -10.0 dB → 10.0 dB: level −2.3 → +4.2 dB; 0.8–2.5 kHz −6.7 → +4.4 dB; below 80 Hz +2.1 → −4.3 dB; hits' peak-to-average 0.0 → +2.9 dB
- Bass L, -10.0 dB → 10.0 dB: level −3.1 → +6.2 dB; below 80 Hz −6.7 → +3.3 dB; 80–250 Hz −6.3 → +2.9 dB; hits' peak-to-average +9.4 → −2.9 dB
- Bass R, -10.0 dB → 10.0 dB: level −3.1 → +6.2 dB; below 80 Hz −6.7 → +3.3 dB; 80–250 Hz −6.3 → +2.9 dB; hits' peak-to-average +9.4 → −2.9 dB
- Drive L, Off → 100.00: level −0.2 → +6.0 dB; loud-against-quiet gain −0.1 → −11.3 dB; distortion 0.32 → 32 %; above 8 kHz +0.2 → −9.2 dB; hits' peak-to-average +1.8 → −9.5 dB
- Drive R, Off → 100.00: level −0.2 → +6.0 dB; loud-against-quiet gain −0.1 → −11.3 dB; distortion 0.32 → 32 %; above 8 kHz +0.2 → −9.2 dB; hits' peak-to-average +1.8 → −9.5 dB
- No measurable change on this signal: Mix L, Mix R, Presence Khz L, Presence Khz R, Cassette Mode

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road EMI TG12345 Ch Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-j37-tape
tags: ["plugin-knowledge","plugin::waves/abbey-road-j37-tape","category::saturator","vendor::Waves","fx::VST3: Abbey Road J37 Tape Mono (Waves)","fx::Abbey Road J37 Tape Mono","fx::Abbey Road J37 Tape","fx::VST3: Abbey Road J37 Tape Stereo (Waves)","fx::Abbey Road J37 Tape Stereo"]
-->
# Abbey Road J37 Tape

**Category:** saturator · **Vendor:** Waves

## What it does

Models Abbey Road's Studer J37 tape recorder with tape formulations, speed, bias, saturation, wow/flutter and tape delay.

## Usage

- Increase saturation gradually and match output level before judging the tonal change.

## Controls read in REAPER

161 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Delay Mode: Insert to Send/Return (default Insert)
- Noise Level: Off to 24.0 (default Off)
- Speed: 7.5 to 15 (default 15)
- Formula: 888 to 815 (default 815)
- Modeled Tracks: 2 to 3 (default 2+3)
- Bias: Nom to + 5 (default Nom)
- WOW Rate: -50.0 to 50.0 (default 0.0)
- WOW Depth: Off to 50.0dB (default 0.0dB)
- Flutter Rate: -50.0 to 50.0 (default 0.0)
- Flutter Depth: Off to 50.0dB (default 0.0dB)
- Input Level: -18.0dB to 18.0dB (default -9.0dB)
- Level Link: Off to On (default On)
- Output Level: -18.0dB to 18.0dB (default 9.0dB)
- Delay HP: Off to 21357.0Hz (default Off)
- Delay LP: 16.0Hz to Off (default Off)
- Delay Type: Slap to Ping Pong (default Slap)
- Saturation: 0.0 to 30.0 (default 0.0)
- Delay Feedback Level L: Off to 100% (default Off)
- Delay Slap Level L: Off to 0.0dB (default Off)
- Delay Slap Level R: Off to 0.0dB (default Off)
- Delay Feedback Level R: Off to 100% (default Off)
- Delay Sync: Off to Sync (default Off)
- Delay Time L: 1 ms to 2000 ms (default 184 ms)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.1 dB on the quiet noise and +0.1 dB on the loud noise; tone flat within 1 dB in every band; 0.064 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +1.5 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Delay Mode, Insert → Send/Return: hits' peak-to-average +1.5 → −1.0 dB
- Noise Level, Off → 24.0: distortion 0.064 → 0.20 %; tail 0 → over 1900 ms; noise with no input -216 → -51 dBFS
- Speed, 7.5 → 15: distortion 0.15 → 0.064 %; above 8 kHz −2.0 → −0.3 dB; hits' peak-to-average −0.6 → +1.5 dB
- WOW Depth, Off → 50.0dB: level +0.1 → −0.4 dB; distortion 0.064 → 253 %; below 80 Hz −0.6 → −5.3 dB; above 8 kHz −0.3 → −3.0 dB
- Flutter Depth, Off → 50.0dB: level +0.1 → +1.2 dB; distortion 0.064 → 0.20 %
- Input Level, -18.0dB → 18.0dB: level +0.1 → −3.4 dB; loud-against-quiet gain +0.1 → −9.1 dB; distortion 0.003 → 31 %; hits' peak-to-average +2.5 → −4.3 dB
- Output Level, -18.0dB → 18.0dB: level −3.4 → +0.1 dB; loud-against-quiet gain −9.1 → +0.1 dB; distortion 31 → 0.003 %; hits' peak-to-average −4.3 → +2.5 dB
- Saturation, 0.0 → 30.0: level +0.1 → +3.7 dB; loud-against-quiet gain −0.0 → −10.9 dB; distortion 0.064 → 30 %; above 8 kHz −0.3 → +2.5 dB; 80–250 Hz 0.0 → −2.4 dB; hits' peak-to-average +1.5 → −5.1 dB
- Delay Slap Level L, Off → 0.0dB: level +0.1 → +3.0 dB; hits' peak-to-average +1.5 → −2.3 dB
- Delay Slap Level R, Off → 0.0dB: level +0.1 → +3.0 dB; hits' peak-to-average +1.5 → −2.3 dB
- No measurable change on this signal: Modeled Tracks, WOW Rate, Flutter Rate, Delay HP, Delay LP, Delay Type, Delay Feedback Level L

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road J37 Tape Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-plates
tags: ["plugin-knowledge","plugin::waves/abbey-road-plates","category::reverb","vendor::Waves","fx::VST3: Abbey Road Plates Mono (Waves)","fx::Abbey Road Plates Mono","fx::Abbey Road Plates","fx::VST3: Abbey Road Plates Stereo (Waves)","fx::Abbey Road Plates Stereo","fx::VST3: Abbey Road Plates Mono/Stereo (Waves)","fx::Abbey Road Plates Mono/Stereo"]
-->
# Abbey Road Plates

**Category:** reverb · **Vendor:** Waves

## What it does

Models the four EMT 140 plate reverbs at Abbey Road with their differing plate and driver characteristics.

## Usage

- Choose a plate first, then adjust damping and wet level to fit the source's sustain.

## Controls read in REAPER

149 automatable parameters; 16 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Plate Selector: Plate A to Plate D (default Plate A)
- Damper: 0 to 10 (default 2)
- BassCut: BassCut 0 to BassCut 3 (default BassCut 0)
- Drive: 0.0 to 100.0 (default 0.0)
- Predelay: 0 ms to 500 ms (default 0 ms)
- Crosstalk: 0 % to 100 % (default 0 %)
- Treble: -20.0 dB to 20.0 dB (default 0.0 dB)
- Analog: Off to 100.0 (default Off)
- Input Level Left: -Inf dB to 18.0 dB (default 0.0 dB)
- Input Level Right: -Inf dB to 18.0 dB (default 0.0 dB)
- Dry/Wet: 0 % to 100 % (default 100 %)
- Output Level Left: -Inf dB to 18.0 dB (default 0.0 dB)
- Output Level Right: -Inf dB to 18.0 dB (default 0.0 dB)
- Output Link: Off to On (default On)
- Input Link: Off to On (default On)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +2.7 dB on the quiet noise and +0.1 dB on the loud noise; so it turns loud input down by 2.7 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −14.0 dB above 8 kHz, −9.7 dB below 80 Hz, −4.9 dB 2.5–8 kHz, +1.0 dB 250–800 Hz; 2.5 % harmonic distortion on the 1 kHz sine; output no longer lines up with the input (pitch, time or heavy processing); still sounding 1.9 s after the input stops (reverb, delay or sustain); stereo side level +8.2 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- BassCut, BassCut 0 → BassCut 3: level +2.7 → −0.0 dB; below 80 Hz −9.7 → −20.4 dB; 80–250 Hz −0.7 → −4.6 dB
- Drive, 0.0 → 100.0: level +2.7 → +1.7 dB; loud-against-quiet gain −2.7 → −11.2 dB; distortion 2.5 → 17 %; hits' peak-to-average −0.2 → −2.6 dB
- Predelay, 0 ms → 500 ms: level +2.7 → +1.4 dB; loud-against-quiet gain −2.7 → −4.2 dB; distortion 2.5 → 6.4 %; below 80 Hz −9.7 → −7.2 dB
- Treble, -20.0 dB → 20.0 dB: level +0.0 → +12.6 dB; distortion 1.4 → 4.5 %; above 8 kHz −30.3 → −4.4 dB; 2.5–8 kHz −16.8 → +2.4 dB
- Input Level Left, -Inf dB → 18.0 dB: silent at its lowest setting
- Input Level Right, -Inf dB → 18.0 dB: silent at its lowest setting
- Dry/Wet, 0 % → 100 %: level 0.0 → +2.7 dB; loud-against-quiet gain 0.0 → −2.7 dB; distortion 0.000 → 2.5 %; above 8 kHz 0.0 → −14.0 dB; below 80 Hz 0.0 → −9.7 dB; tail 0 → over 1900 ms; stereo side 0.0 → +8.2 dB
- Output Level Left, -Inf dB → 18.0 dB: silent at its lowest setting
- Output Level Right, -Inf dB → 18.0 dB: silent at its lowest setting
- Plate Selector, Plate A → Plate D: distortion 2.5 → 0.99 %; below 80 Hz −9.7 → −5.9 dB; 0.8–2.5 kHz −0.4 → −2.5 dB; hits' peak-to-average −0.2 → −2.7 dB
- Damper, 0 → 10: level +0.1 → +7.3 dB; loud-against-quiet gain −2.2 → −3.6 dB; distortion 0.56 → 4.7 %; below 80 Hz −10.0 → −4.6 dB; above 8 kHz −12.3 → −17.5 dB; hits' peak-to-average −0.2 → −3.1 dB; tail 1580 → over 1900 ms
- Crosstalk, 0 % → 100 %: level +2.7 → +2.1 dB
- Analog, Off → 100.0: noise with no input -216 → -79 dBFS

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road Plates Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-redd.17
tags: ["plugin-knowledge","plugin::waves/abbey-road-redd.17","category::channel-strip","vendor::Waves","fx::VST3: Abbey Road REDD.17 Mono (Waves)","fx::Abbey Road REDD.17 Mono","fx::Abbey Road REDD.17","fx::VST3: Abbey Road REDD.17 Stereo (Waves)","fx::Abbey Road REDD.17 Stereo"]
-->
# Abbey Road REDD.17

**Category:** channel-strip · **Vendor:** Waves

## What it does

Models the valve REDD.17 console channel used at Abbey Road, including preamp coloration and console

## Usage

- Compare drive changes at equal loudness and preserve headroom before the next processor.

## Controls read in REAPER

150 automatable parameters; 17 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input Gain Left: -24.0 dB to 12.0 dB (default 0.0 dB)
- Input Gain Right: -24.0 dB to 12.0 dB (default 0.0 dB)
- Bass Lift Left: Pad to Lift (default Off)
- Bass Lift Right: Pad to Lift (default Off)
- Tone Low Left: -6.0 dB to 6.0 dB (default 0.0 dB)
- Tone Low Right: -6.0 dB to 6.0 dB (default 0.0 dB)
- Tone High Left: -6.0 dB to 6.0 dB (default 0.0 dB)
- Tone High Right: -6.0 dB to 6.0 dB (default 0.0 dB)
- Output Left: -24.0 to 12.0 (default 0.0)
- Output Right: -24.0 to 12.0 (default 0.0)
- Drive: -24.0 to 24.0 (default -6.0)
- Analog: Off to 24.0 (default Off)
- Monitor: Left to Right (default Stereo)
- Spread: Stereo to MS (default Stereo)
- Channel 1: I to II (default I)
- Channel 2: I to II (default I)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.3 dB on the quiet noise and −0.2 dB on the loud noise; tone flat within 1 dB in every band; 0.028 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −1.3 dB (peaks reduced or body raised).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Gain Left, -24.0 dB → 12.0 dB: level −24.3 → +11.8 dB; loud-against-quiet gain +0.0 → −2.3 dB; distortion 0.001 → 12 %
- Input Gain Right, -24.0 dB → 12.0 dB: level −24.3 → +11.8 dB; loud-against-quiet gain +0.0 → −2.3 dB; distortion 0.001 → 12 %
- Bass Lift Left, Pad → Lift: level −10.3 → +1.9 dB; below 80 Hz −0.8 → +3.4 dB; 2.5–8 kHz +0.1 → −2.1 dB; hits' peak-to-average −1.3 → −2.9 dB
- Bass Lift Right, Pad → Lift: level −10.3 → +1.9 dB; below 80 Hz −0.8 → +3.4 dB; 2.5–8 kHz +0.1 → −2.1 dB; hits' peak-to-average −1.3 → −2.9 dB
- Tone Low Left, -6.0 dB → 6.0 dB: level −1.6 → +2.0 dB; below 80 Hz −4.7 → +2.3 dB; 80–250 Hz −1.8 → +1.8 dB; hits' peak-to-average +3.4 → −3.0 dB
- Tone Low Right, -6.0 dB → 6.0 dB: level −1.6 → +2.0 dB; below 80 Hz −4.7 → +2.3 dB; 80–250 Hz −1.8 → +1.8 dB; hits' peak-to-average +3.4 → −3.0 dB
- Tone High Left, -6.0 dB → 6.0 dB: level −1.7 → +2.3 dB; above 8 kHz −4.9 → +2.5 dB; 2.5–8 kHz −3.1 → +2.2 dB; hits' peak-to-average −2.9 → +3.1 dB
- Tone High Right, -6.0 dB → 6.0 dB: level −1.7 → +2.3 dB; above 8 kHz −4.9 → +2.5 dB; 2.5–8 kHz −3.1 → +2.2 dB; hits' peak-to-average −2.9 → +3.1 dB
- Output Left, -24.0 → 12.0: level −24.3 → +11.7 dB
- Output Right, -24.0 → 12.0: level −24.3 → +11.7 dB
- Drive, -24.0 → 24.0: level −0.3 → +4.3 dB; loud-against-quiet gain +0.0 → −11.5 dB; distortion 0.001 → 42 %; below 80 Hz −0.8 → +0.8 dB; 250–800 Hz +0.3 → −1.3 dB; hits' peak-to-average −1.3 → −3.1 dB; stereo side +0.1 → +2.5 dB
- Analog, Off → 24.0: tail 0 → over 1900 ms; noise with no input -216 → -73 dBFS
- Channel 1, I → II: distortion 0.028 → 0.072 %
- Channel 2, I → II: distortion 0.028 → 0.072 %
- No measurable change on this signal: Spread

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road REDD.17 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-redd.37.51
tags: ["plugin-knowledge","plugin::waves/abbey-road-redd.37.51","category::channel-strip","vendor::Waves","fx::VST3: Abbey Road REDD.37.51 Mono (Waves)","fx::Abbey Road REDD.37.51 Mono","fx::Abbey Road REDD.37.51","fx::VST3: Abbey Road REDD.37.51 Stereo (Waves)","fx::Abbey Road REDD.37.51 Stereo"]
-->
# Abbey Road REDD.37.51

**Category:** channel-strip · **Vendor:** Waves

## What it does

Models Abbey Road REDD.37 and REDD.51 valve console channels, with selectable console/preamp character and

## Usage

- Select the console character before adding drive; verify that low-end boosts do not overload later inserts.

## Controls read in REAPER

154 automatable parameters; 21 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input Gain Left: -24.0 to 12.0 (default 0.0)
- Input Gain Right: -24.0 to 12.0 (default 0.0)
- Bass Lift Left: Lift to Pad (default Off)
- Bass Lift Right: Lift to Pad (default Off)
- Tone Low Left: -10.0 to 10.0 (default 0.0)
- Tone Low Right: -10.0 to 10.0 (default 0.0)
- Tone High Left: -10.0 to 10.0 (default 0.0)
- Tone High Right: -10.0 to 10.0 (default 0.0)
- Output Left: -24.0 to 12.0 (default 0.0)
- Output Right: -24.0 to 12.0 (default 0.0)
- Drive: -24.0 to 24.0 (default -6.0)
- Analog: Off to 24.0 (default Off)
- Monitor: Left to Right (default Stereo)
- Spread: Stereo to MS (default Stereo)
- Amp Type Left: REDD 37 to REDD 51 (default REDD 37)
- Amp Type Right: REDD 37 to REDD 51 (default REDD 37)
- Channel 1: I to II (default I)
- Channel 2: I to II (default I)
- EQ Type Left: Pop to Classic (default Pop)
- EQ Type Right: Pop to Classic (default Pop)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.3 dB on the quiet noise and −0.3 dB on the loud noise; tone, relative to its overall level: −1.6 dB above 8 kHz; 0.16 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Gain Left, -24.0 → 12.0: level −24.3 → +11.7 dB; loud-against-quiet gain −0.0 → −1.9 dB; distortion 0.003 → 11 %; hits' peak-to-average −0.1 → −3.9 dB
- Input Gain Right, -24.0 → 12.0: level −24.3 → +11.7 dB; loud-against-quiet gain −0.0 → −1.9 dB; distortion 0.003 → 11 %; hits' peak-to-average −0.1 → −3.9 dB
- Bass Lift Left, Lift → Pad: level +2.7 → −10.3 dB; distortion 0.16 → 0.031 %; below 80 Hz +4.7 → +0.4 dB; 2.5–8 kHz −3.2 → −0.1 dB; hits' peak-to-average −1.9 → −0.1 dB
- Bass Lift Right, Lift → Pad: level +2.7 → −10.3 dB; distortion 0.16 → 0.031 %; below 80 Hz +4.7 → +0.4 dB; 2.5–8 kHz −3.2 → −0.1 dB; hits' peak-to-average −1.9 → −0.1 dB
- Tone Low Left, -10.0 → 10.0: level −3.6 → +6.1 dB; below 80 Hz −6.2 → +3.6 dB; above 8 kHz +1.6 → −8.1 dB; hits' peak-to-average +6.3 → −3.6 dB
- Tone Low Right, -10.0 → 10.0: level −3.6 → +6.1 dB; below 80 Hz −6.2 → +3.6 dB; above 8 kHz +1.6 → −8.1 dB; hits' peak-to-average +6.3 → −3.6 dB
- Tone High Left, -10.0 → 10.0: level −2.1 → +4.3 dB; distortion 0.12 → 0.25 %; 2.5–8 kHz −5.7 → +4.3 dB; above 8 kHz −9.4 → −1.0 dB; hits' peak-to-average −1.4 → +4.4 dB
- Tone High Right, -10.0 → 10.0: level −2.1 → +4.3 dB; distortion 0.12 → 0.25 %; 2.5–8 kHz −5.7 → +4.3 dB; above 8 kHz −9.4 → −1.0 dB; hits' peak-to-average −1.4 → +4.4 dB
- Output Left, -24.0 → 12.0: level −24.3 → +11.7 dB
- Output Right, -24.0 → 12.0: level −24.3 → +11.7 dB
- Drive, -24.0 → 24.0: level −0.3 → +1.9 dB; loud-against-quiet gain −0.0 → −11.0 dB; distortion 0.008 → 41 %; hits' peak-to-average −0.1 → −3.3 dB; stereo side 0.0 → +2.7 dB
- Amp Type Left, REDD 37 → REDD 51: distortion 0.16 → 0.060 %
- Amp Type Right, REDD 37 → REDD 51: distortion 0.16 → 0.060 %
- Analog, Off → 24.0: tail 0 → over 1900 ms; noise with no input -216 → -67 dBFS
- No measurable change on this signal: EQ Type Left, EQ Type Right, Spread

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road REDD.37.51 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-reel-adt
tags: ["plugin-knowledge","plugin::waves/abbey-road-reel-adt","category::modulation","vendor::Waves","fx::VST3: Abbey Road Reel ADT Mono (Waves)","fx::Abbey Road Reel ADT Mono","fx::Abbey Road Reel ADT","fx::VST3: Abbey Road Reel ADT Stereo (Waves)","fx::Abbey Road Reel ADT Stereo","fx::VST3: Abbey Road Reel ADT Mono/Stereo (Waves)","fx::Abbey Road Reel ADT Mono/Stereo"]
-->
# Abbey Road Reel ADT

**Category:** modulation · **Vendor:** Waves

## What it does

Recreates Abbey Road's artificial double tracking using two modeled tape paths and varispeed movement.

## Usage

- Keep the doubled path below the original initially and check the blend in mono for cancellation.

## Controls read in REAPER

155 automatable parameters; 22 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- VariSpeed: -20.00 to 20.00 (default -5.04)
- ADT Position: -20.00 to 20.00 (default -12.16)
- VariSpeed Mode: Latch to Touch (default Latch)
- VariSpeed Range: 1 to 20 (default 20)
- LFO On/Off: Off to On (default On)
- LFO Range: 1 to 20 (default 3)
- LFO Rate: 0.005 to 3.000 (default 0.080)
- LFO Sync: Off to On (default Off)
- LFO Rate Sync: 1/4 to 16 (default 6)
- LFO Shape: Sine Up to Random (default Random)
- Source Pan: -100.0 to 100.0 (default -50.0)
- Source Drive: 0.0 to 30.0 (default 0.0)
- Source Mute: Disable to Enable (default Disable)
- Source Phase: Off to On (default Off)
- Source Level: -144.0 dB to 12.0 dB (default 0.0 dB)
- ADT Pan: -100.0 to 100.0 (default 50.0)
- ADT Drive: 0.0 to 30.0 (default 3.0)
- ADT Mute: Disable to Enable (default Disable)
- ADT Phase: Off to On (default Off)
- ADT Level: -144.0 dB to 12.0 dB (default 0.0 dB)
- In Source: 0 to 2 (default 1)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.2 dB on the quiet noise and −1.3 dB on the loud noise; so it turns loud input down by 1.1 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −2.4 dB below 80 Hz; 1.0 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- VariSpeed, -20.00 → 20.00: distortion 1.4 → 3.3 %
- LFO Range, 1 → 20: hits' peak-to-average −1.3 → +0.7 dB
- LFO Rate, 0.005 → 3.000: distortion 0.91 → 2.3 %
- Source Drive, 0.0 → 30.0: loud-against-quiet gain −1.0 → −4.1 dB; distortion 0.87 → 28 %; hits' peak-to-average −1.3 → −3.1 dB
- Source Level, -144.0 dB → 12.0 dB: level −2.7 → +8.8 dB; loud-against-quiet gain −1.8 → −0.3 dB; distortion 1.7 → 0.47 %; left/right balance −7.7 → +6.3 dB
- ADT Drive, 0.0 → 30.0: level −0.3 → −1.5 dB; loud-against-quiet gain −0.7 → −2.0 dB; distortion 0.37 → 12 %; left/right balance −0.4 → +1.5 dB
- ADT Level, -144.0 dB → 12.0 dB: level −3.5 → +9.1 dB; loud-against-quiet gain −0.1 → −1.3 dB; distortion 0.28 → 1.5 %; hits' peak-to-average +0.8 → −1.1 dB; left/right balance +7.7 → −6.6 dB; delay 1 → -783 samples
- ADT Position, -20.00 → 20.00: hits' peak-to-average +1.4 → −2.1 dB
- LFO On/Off, Off → On: delay -535 → 1 samples
- Source Pan, -100.0 → 100.0: hits' peak-to-average +0.1 → +1.6 dB; left/right balance +0.5 → −10.5 dB
- Source Mute, Disable → Enable: level −0.2 → −2.7 dB; below 80 Hz −3.1 → −1.5 dB; hits' peak-to-average −1.1 → +0.8 dB; left/right balance −0.5 → −7.7 dB
- Source Phase, Off → On: below 80 Hz −2.7 → −0.1 dB; hits' peak-to-average −1.5 → +2.5 dB
- No measurable change on this signal: VariSpeed Mode, VariSpeed Range, LFO Rate Sync, LFO Shape, LFO Sync

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road Reel ADT Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-reel-adt-live
tags: ["plugin-knowledge","plugin::waves/abbey-road-reel-adt-live","category::modulation","vendor::Waves","fx::VST3: Abbey Road Reel ADT Live Mono (Waves)","fx::Abbey Road Reel ADT Live Mono","fx::Abbey Road Reel ADT Live","fx::VST3: Abbey Road Reel ADT Live Stereo (Waves)","fx::Abbey Road Reel ADT Live Stereo","fx::VST3: Abbey Road Reel ADT Live Mono/Stereo (Waves)","fx::Abbey Road Reel ADT Live Mono/Stereo"]
-->
# Abbey Road Reel ADT Live

**Category:** modulation · **Vendor:** Waves

## What it does

Recreates Abbey Road's artificial double tracking using two modeled tape paths and varispeed movement. Live component is intended for reduced-latency operation.

## Usage

- Keep the doubled path below the original initially and check the blend in mono for cancellation.

## Controls read in REAPER

155 automatable parameters; 22 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- VariSpeed: -20.00 to 20.00 (default -5.04)
- ADT Position: -20.00 to 20.00 (default 12.20)
- VariSpeed Mode: Latch to Touch (default Latch)
- VariSpeed Range: 1 to 20 (default 20)
- LFO On/Off: Off to On (default On)
- LFO Range: 1 to 20 (default 3)
- LFO Rate: 0.005 to 3.000 (default 0.080)
- LFO Sync: Off to On (default Off)
- LFO Rate Sync: 1/4 to 16 (default 6)
- LFO Shape: Sine Up to Random (default Random)
- Source Pan: -100.0 to 100.0 (default -50.0)
- Source Drive: 0.0 to 30.0 (default 0.0)
- Source Mute: Disable to Enable (default Disable)
- Source Phase: Off to On (default Off)
- Source Level: -144.0 dB to 12.0 dB (default 0.0 dB)
- ADT Pan: -100.0 to 100.0 (default 50.0)
- ADT Drive: 0.0 to 30.0 (default 3.0)
- ADT Mute: Disable to Enable (default Disable)
- ADT Phase: Off to On (default Off)
- ADT Level: -144.0 dB to 12.0 dB (default 0.0 dB)
- In Source: 0 to 2 (default 1)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.3 dB on the quiet noise and −1.0 dB on the loud noise; tone, relative to its overall level: −1.9 dB below 80 Hz; 1.2 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −1.1 dB (peaks reduced or body raised).

**One control at a time, lowest → highest, the rest at their defaults:**

- VariSpeed, -20.00 → 20.00: level +1.3 → −0.2 dB; 80–250 Hz +1.1 → −0.4 dB; stereo side −6.1 → +0.1 dB
- VariSpeed Mode, Latch → Touch: hits' peak-to-average +2.4 → +0.5 dB
- VariSpeed Range, 1 → 20: below 80 Hz −1.5 → +0.1 dB
- LFO Range, 1 → 20: level −0.3 → +1.0 dB; loud-against-quiet gain −0.7 → −2.1 dB; distortion 3.3 → 1.3 %; below 80 Hz −1.2 → +0.8 dB; 250–800 Hz +0.3 → −1.2 dB; hits' peak-to-average +1.1 → −1.0 dB; stereo side +0.3 → −4.1 dB
- LFO Rate, 0.005 → 3.000: hits' peak-to-average −0.4 → +2.5 dB
- LFO Rate Sync, 1/4 → 16: 80–250 Hz −1.1 → +0.8 dB; below 80 Hz −0.1 → −1.9 dB
- LFO Shape, Sine Up → Random: distortion 1.2 → 2.5 %; 80–250 Hz +1.1 → −1.0 dB; below 80 Hz −2.3 → −0.5 dB; hits' peak-to-average −2.0 → +2.2 dB
- Source Drive, 0.0 → 30.0: loud-against-quiet gain −0.8 → −3.9 dB; distortion 0.91 → 12 %; below 80 Hz +0.2 → −3.0 dB
- Source Level, -144.0 dB → 12.0 dB: level −3.1 → +8.8 dB; loud-against-quiet gain −1.4 → −0.2 dB; distortion 1.7 → 0.48 %; left/right balance −7.7 → +6.3 dB; delay 365 → 1 samples
- ADT Drive, 0.0 → 30.0: level −0.4 → −1.4 dB; loud-against-quiet gain −0.3 → −2.0 dB; distortion 1.2 → 13 %; 80–250 Hz +1.0 → −0.6 dB; hits' peak-to-average +2.7 → −0.6 dB; left/right balance −0.1 → +1.5 dB
- ADT Level, -144.0 dB → 12.0 dB: level −3.5 → +9.2 dB; loud-against-quiet gain −0.1 → −1.3 dB; distortion 0.28 → 1.7 %; left/right balance +7.7 → −6.5 dB
- ADT Position, -20.00 → 20.00: level +0.8 → −0.4 dB; loud-against-quiet gain +0.5 → −0.8 dB; below 80 Hz +0.9 → −2.0 dB; stereo side −3.5 → +0.6 dB
- LFO On/Off, Off → On: below 80 Hz −2.1 → −0.1 dB; hits' peak-to-average −1.3 → +0.9 dB
- Source Pan, -100.0 → 100.0: hits' peak-to-average −0.3 → +3.8 dB; left/right balance +0.9 → −10.7 dB
- No measurable change on this signal: LFO Sync

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road Reel ADT Live Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-reel-adt2v
tags: ["plugin-knowledge","plugin::waves/abbey-road-reel-adt2v","category::modulation","vendor::Waves","fx::VST3: Abbey Road Reel ADT2V Stereo (Waves)","fx::Abbey Road Reel ADT2V Stereo","fx::Abbey Road Reel ADT2V","fx::VST3: Abbey Road Reel ADT2V Mono/Stereo (Waves)","fx::Abbey Road Reel ADT2V Mono/Stereo"]
-->
# Abbey Road Reel ADT2V

**Category:** modulation · **Vendor:** Waves

## What it does

Recreates Abbey Road's artificial double tracking using two modeled tape paths and varispeed movement. The 2V component supplies two ADT voices.

## Usage

- Keep the doubled path below the original initially and check the blend in mono for cancellation.

## Controls read in REAPER

170 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- VariSpeed1: -10.00 to 10.00 (default -5.00)
- ADT1 Position: -20.00 to 20.00 (default -17.00)
- VariSpeed1 Mode: Latch to Touch (default Latch)
- VariSpeed1 Range: 1 to 20 (default 10)
- LFO1 On/Off: Off to On (default On)
- LFO1 Range: 1 to 20 (default 2)
- LFO1 Rate: 0.005 to 3.000 (default 0.080)
- LFO1 Sync: Off to On (default Off)
- LFO1 Rate Sync: 1/4 to 16 (default 6)
- LFO1 Shape: Sine Up to Random (default Random)
- ADT1 Pan: -100.0 to 100.0 (default -70.0)
- ADT1 Drive: 0.0 to 30.0 (default 1.0)
- ADT1 Mute: Disable to Enable (default Disable)
- ADT1 Phase: Off to On (default Off)
- ADT1 Level: -144.0 dB to 12.0 dB (default -2.0 dB)
- Source Pan: -100.0 to 100.0 (default 0.0)
- Source Drive: 0.0 to 30.0 (default 0.0)
- Source Mute: Disable to Enable (default Disable)
- Source Phase: Off to On (default Off)
- Source Level: -144.0 dB to 12.0 dB (default 1.0 dB)
- VariSpeed2: -10.00 to 10.00 (default 5.00)
- ADT2 Position: -20.00 to 20.00 (default 17.00)
- VariSpeed2 Mode: Latch to Touch (default Latch)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −3.1 dB on the quiet noise and −3.8 dB on the loud noise; tone, relative to its overall level: −2.8 dB below 80 Hz; 1.3 % harmonic distortion on the 1 kHz sine; left/right balance moved −1.3 dB.

**One control at a time, lowest → highest, the rest at their defaults:**

- VariSpeed1 Range, 1 → 20: distortion 1.5 → 3.7 %
- LFO1 Range, 1 → 20: hits' peak-to-average −0.3 → +1.4 dB
- LFO1 Rate Sync, 1/4 → 16: distortion 0.50 → 1.3 %
- LFO1 Shape, Sine Up → Random: hits' peak-to-average +2.1 → +0.5 dB
- ADT1 Drive, 0.0 → 30.0: level −3.1 → −3.6 dB; distortion 0.64 → 5.9 %
- ADT1 Level, -144.0 dB → 12.0 dB: level −4.3 → +5.0 dB; stereo side +0.3 → +3.3 dB; left/right balance −4.3 → +8.1 dB
- Source Drive, 0.0 → 30.0: loud-against-quiet gain −0.5 → −2.9 dB; distortion 0.76 → 24 %
- Source Level, -144.0 dB → 12.0 dB: level −4.9 → +4.2 dB; distortion 1.2 → 0.56 %; 250–800 Hz −1.1 → +0.6 dB; 80–250 Hz −1.0 → +0.7 dB; stereo side +3.4 → −7.0 dB; left/right balance −2.2 → −0.3 dB
- No measurable change on this signal: VariSpeed1, VariSpeed1 Mode, LFO1 Rate, VariSpeed2, VariSpeed2 Mode, VariSpeed2 Range, LFO2 Range, LFO2 Rate, LFO2 Rate Sync

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road Reel ADT2V Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-reel-adt2v-live
tags: ["plugin-knowledge","plugin::waves/abbey-road-reel-adt2v-live","category::modulation","vendor::Waves","fx::VST3: Abbey Road Reel ADT2V Live Stereo (Waves)","fx::Abbey Road Reel ADT2V Live Stereo","fx::Abbey Road Reel ADT2V Live","fx::VST3: Abbey Road Reel ADT2V Live Mono/Stereo (Waves)","fx::Abbey Road Reel ADT2V Live Mono/Stereo"]
-->
# Abbey Road Reel ADT2V Live

**Category:** modulation · **Vendor:** Waves

## What it does

Recreates Abbey Road's artificial double tracking using two modeled tape paths and varispeed movement. The 2V component supplies two ADT voices. Live component is intended for reduced-latency operation.

## Usage

- Keep the doubled path below the original initially and check the blend in mono for cancellation.

## Controls read in REAPER

170 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- VariSpeed1: -10.00 to 10.00 (default -5.00)
- ADT1 Position: -20.00 to 20.00 (default 17.00)
- VariSpeed1 Mode: Latch to Touch (default Latch)
- VariSpeed1 Range: 1 to 20 (default 10)
- LFO1 On/Off: Off to On (default On)
- LFO1 Range: 1 to 20 (default 2)
- LFO1 Rate: 0.005 to 3.000 (default 0.080)
- LFO1 Sync: Off to On (default Off)
- LFO1 Rate Sync: 1/4 to 16 (default 6)
- LFO1 Shape: Sine Up to Random (default Random)
- ADT1 Pan: -100.0 to 100.0 (default -70.0)
- ADT1 Drive: 0.0 to 30.0 (default 1.0)
- ADT1 Mute: Disable to Enable (default Disable)
- ADT1 Phase: Off to On (default Off)
- ADT1 Level: -144.0 dB to 12.0 dB (default -2.0 dB)
- Source Pan: -100.0 to 100.0 (default 0.0)
- Source Drive: 0.0 to 30.0 (default 0.0)
- Source Mute: Disable to Enable (default Disable)
- Source Phase: Off to On (default Off)
- Source Level: -144.0 dB to 12.0 dB (default 1.0 dB)
- VariSpeed2: -10.00 to 10.00 (default 5.00)
- ADT2 Position: -20.00 to 20.00 (default 17.00)
- VariSpeed2 Mode: Latch to Touch (default Latch)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −3.3 dB on the quiet noise and −3.9 dB on the loud noise; tone, relative to its overall level: −4.9 dB below 80 Hz; 1.3 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +1.6 dB (peaks sharper or body reduced); left/right balance moved −1.7 dB.

**One control at a time, lowest → highest, the rest at their defaults:**

- VariSpeed1 Mode, Latch → Touch: distortion 0.64 → 1.3 %; below 80 Hz −4.6 → −1.6 dB; 80–250 Hz +0.4 → −1.6 dB
- LFO1 Range, 1 → 20: below 80 Hz −5.5 → −3.7 dB
- LFO1 Shape, Sine Up → Random: hits' peak-to-average +1.9 → +0.0 dB
- ADT1 Drive, 0.0 → 30.0: distortion 0.82 → 6.1 %; hits' peak-to-average +0.3 → −1.1 dB
- ADT1 Level, -144.0 dB → 12.0 dB: level −4.2 → +4.5 dB; below 80 Hz −2.2 → −3.8 dB; stereo side +0.2 → +3.5 dB; left/right balance −4.3 → +7.8 dB; delay 1 → 540 samples
- Source Drive, 0.0 → 30.0: loud-against-quiet gain −0.5 → −2.7 dB; distortion 0.68 → 19 %; below 80 Hz −4.5 → −6.1 dB
- Source Level, -144.0 dB → 12.0 dB: level −5.2 → +4.2 dB; distortion 1.7 → 0.49 %; below 80 Hz −3.5 → −1.5 dB; 250–800 Hz −1.0 → +0.6 dB; stereo side +3.9 → −6.8 dB; left/right balance −2.8 → −0.3 dB
- VariSpeed2, -10.00 → 10.00: below 80 Hz −0.8 → −2.4 dB; hits' peak-to-average +3.7 → +0.5 dB
- LFO2 Range, 1 → 20: below 80 Hz −4.9 → −1.9 dB; 80–250 Hz +0.6 → −1.0 dB; hits' peak-to-average −0.1 → +1.9 dB
- No measurable change on this signal: VariSpeed1, VariSpeed1 Range, LFO1 Rate, LFO1 Rate Sync, VariSpeed2 Mode, VariSpeed2 Range, LFO2 Rate, LFO2 Rate Sync

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road Reel ADT2V Live Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-rs124
tags: ["plugin-knowledge","plugin::waves/abbey-road-rs124","category::compressor","vendor::Waves","fx::VST3: Abbey Road RS124 Mono (Waves)","fx::Abbey Road RS124 Mono","fx::Abbey Road RS124","fx::VST3: Abbey Road RS124 Stereo (Waves)","fx::Abbey Road RS124 Stereo"]
-->
# Abbey Road RS124

**Category:** compressor · **Vendor:** Waves

## What it does

Recreates the EMI RS124 tube compressor and its characteristic gain reduction and recovery behavior.

## Usage

- Use input drive to control compression and listen to recovery between phrases before increasing reduction.

## Controls read in REAPER

159 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input Control: 0.0 to 10.0 (default 5.0)
- Recovery: 1 to 6 (default 1)
- Super Fuse: Off to On (default Off)
- Unit Type: Studio to Cutter (default Studio)
- SC HP: 20 Hz to 200 Hz (default 20 Hz)
- Mix: 0.0 % to 100.0 % (default 100.0 %)
- Output Attenuator: -24.0 dB to 24.0 dB (default 0.0 dB)
- Meter Selector: Input to Output (default Gain Reduction)
- Input Control R: 0.0 to 10.0 (default 5.0)
- Unit Type R: Studio to Cutter (default Studio)
- Recovery R: 1 to 6 (default 1)
- Super Fuse R: Off to On (default Off)
- Mix R: 0.0 % to 100.0 % (default 100.0 %)
- SC HP R: 20 Hz to 200 Hz (default 20 Hz)
- Output Attenuator R: -24.0 dB to 24.0 dB (default 0.0 dB)
- Meter Selector R: Input to Output (default Gain Reduction)
- Compressor Type: Stereo to MS (default Stereo)
- Monitor: Left to Side (default Stereo)
- Link: Off to On (default On)
- Auto Hold: Off to On (default Off)
- Auto Hold R: Off to On (default Off)
- HF Roll-Off: Off to On (default Off)
- HF Roll-Off R: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +2.0 dB on the quiet noise and −6.2 dB on the loud noise; so it turns loud input down by 8.2 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: +2.0 dB above 8 kHz, −1.3 dB below 80 Hz, −1.0 dB 80–250 Hz; 0.050 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +6.0 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Control, 0.0 → 10.0: silent at its lowest setting
- Unit Type, Studio → Cutter: level +2.0 → +3.2 dB; hits' peak-to-average +6.0 → +3.7 dB
- Mix, 0.0 % → 100.0 %: level −0.0 → +2.0 dB; loud-against-quiet gain 0.0 → −8.2 dB; above 8 kHz 0.0 → +2.0 dB; hits' peak-to-average +0.0 → +6.0 dB
- Output Attenuator, -24.0 dB → 24.0 dB: level −22.0 → +26.0 dB
- Input Control R, 0.0 → 10.0: silent at its lowest setting
- Unit Type R, Studio → Cutter: level +2.0 → +3.2 dB; hits' peak-to-average +6.0 → +3.7 dB
- Mix R, 0.0 % → 100.0 %: level −0.0 → +2.0 dB; loud-against-quiet gain 0.0 → −8.2 dB; above 8 kHz 0.0 → +2.0 dB; hits' peak-to-average +0.0 → +6.0 dB
- Output Attenuator R, -24.0 dB → 24.0 dB: level −22.0 → +26.0 dB
- Compressor Type, Stereo → MS: level +2.0 → +3.4 dB; stereo side +0.1 → +4.7 dB
- Recovery, 1 → 6: level +2.0 → +0.3 dB; hits' peak-to-average +6.0 → +3.4 dB
- Super Fuse, Off → On: level +2.0 → +3.1 dB; distortion 0.050 → 0.38 %; hits' peak-to-average +6.0 → +8.2 dB
- SC HP, 20 Hz → 200 Hz: level +2.0 → +2.5 dB; hits' peak-to-average +6.0 → +3.3 dB
- Recovery R, 1 → 6: level +2.0 → +0.3 dB; hits' peak-to-average +6.0 → +3.4 dB
- Super Fuse R, Off → On: level +2.0 → +3.1 dB; distortion 0.050 → 0.38 %; hits' peak-to-average +6.0 → +8.2 dB
- No measurable change on this signal: Auto Makeup, Auto Makeup R

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road RS124 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-rs56-passive-eq
tags: ["plugin-knowledge","plugin::waves/abbey-road-rs56-passive-eq","category::eq","vendor::Waves","fx::VST3: Abbey Road RS56 Passive EQ Mono (Waves)","fx::Abbey Road RS56 Passive EQ Mono","fx::Abbey Road RS56 Passive EQ","fx::VST3: Abbey Road RS56 Passive EQ Stereo (Waves)","fx::Abbey Road RS56 Passive EQ Stereo"]
-->
# Abbey Road RS56 Passive EQ

**Category:** eq · **Vendor:** Waves

## What it does

Models the RS56 passive equalizer associated with Abbey Road, with three broad, overlapping filter bands.

## Usage

- Use broad tonal moves and compare with bypass at matched output level.

## Controls read in REAPER

161 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Top On/Off: Off to On (default On)
- Treble On/Off: Off to On (default On)
- Bass On/Off: Off to On (default On)
- Bass Frequency Left: 32 Hz to 256 Hz (default 64 Hz)
- Bass Frequency Right: 32 Hz to 256 Hz (default 64 Hz)
- Bass Width Left: Low End to High End (default Low End)
- Bass Width Right: Low End to High End (default Low End)
- Bass Decibels Left: -20.0 dB to 20.0 dB (default 0.0 dB)
- Bass Decibels Right: -20.0 dB to 20.0 dB (default 0.0 dB)
- Treble Frequency Left: 512 Hz to 4096 Hz (default 2048 Hz)
- Treble Frequency Right: 512 Hz to 4096 Hz (default 2048 Hz)
- Treble Width Left: Low End to High End (default Med Blunt)
- Treble Width Right: Low End to High End (default Med Blunt)
- Treble Decibels Left: -20.0 dB to 20.0 dB (default 0.0 dB)
- Treble Decibels Right: -20.0 dB to 20.0 dB (default 0.0 dB)
- Top Frequency Left: 5800 Hz to 16400 Hz (default 5800 Hz)
- Top Frequency Right: 5800 Hz to 16400 Hz (default 5800 Hz)
- Top Width Left: Low End to High End (default High End)
- Top Width Right: Low End to High End (default High End)
- Top Decibels Left: -20.0 dB to 20.0 dB (default 0.0 dB)
- Top Decibels Right: -20.0 dB to 20.0 dB (default 0.0 dB)
- Gain Left: -24.0 to 12.0 (default 0.0)
- Gain Right: -24.0 to 12.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Bass Decibels Left, -20.0 dB → 20.0 dB: level −2.5 → +12.5 dB; below 80 Hz −14.4 → +6.1 dB; above 8 kHz +2.5 → −12.5 dB; hits' peak-to-average +11.8 → −2.0 dB
- Bass Decibels Right, -20.0 dB → 20.0 dB: level −2.5 → +12.5 dB; below 80 Hz −14.4 → +6.1 dB; above 8 kHz +2.5 → −12.5 dB; hits' peak-to-average +11.8 → −2.0 dB
- Treble Decibels Left, -20.0 dB → 20.0 dB: level −2.3 → +10.6 dB; 0.8–2.5 kHz −8.8 → +6.2 dB; below 80 Hz +2.2 → −10.5 dB; hits' peak-to-average −0.4 → +6.5 dB
- Treble Decibels Right, -20.0 dB → 20.0 dB: level −2.3 → +10.6 dB; 0.8–2.5 kHz −8.8 → +6.2 dB; below 80 Hz +2.2 → −10.5 dB; hits' peak-to-average −0.4 → +6.5 dB
- No measurable change on this signal: Treble On/Off, Bass On/Off, Bass Frequency Left, Bass Frequency Right, Bass Width Left, Bass Width Right, Treble Frequency Left, Treble Frequency Right, Treble Width Left, Treble Width Right, Top Frequency Left, Top Frequency Right, Top Width Left

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road RS56 Passive EQ Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-saturator
tags: ["plugin-knowledge","plugin::waves/abbey-road-saturator","category::saturator","vendor::Waves","fx::VST3: Abbey Road Saturator Mono (Waves)","fx::Abbey Road Saturator Mono","fx::Abbey Road Saturator","fx::VST3: Abbey Road Saturator Stereo (Waves)","fx::Abbey Road Saturator Stereo"]
-->
# Abbey Road Saturator

**Category:** saturator · **Vendor:** Waves

## What it does

Combines an EMI-derived compander with REDD/TG console saturation and pre/post

## Usage

- Set the input and saturation character before adding intensity; use filtering to avoid distorted low-end buildup.

## Controls read in REAPER

160 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- ST Mode: Stereo to Sides (default Stereo)
- Pre MS In Gain: -24.0 dB to 24.0 dB (default 0.0 dB)
- Saturator Type: TG to OFF (default TG)
- Mix: 0.0 to 100.0 (default 100.0)
- Blend: 0.0 to 100.0 (default 100.0)
- Gain: 0.0 to 100.0 (default 50.0)
- Ratio Compander: 1.0 to 4.0 (default 2.0)
- LP Cutoff: LP 80Hz to Off (default LP 80Hz)
- HP Cutoff: HP 3000Hz to Off (default HP 3000Hz)
- VU Cal L: 8 dB to 24 dB (default 18 dB)
- Meter Select: Input to Output (default Output)
- Input Gain: -24.0 dB to 24.0 dB (default 0.0 dB)
- Output: -24.0 dB to 24.0 dB (default 0.0 dB)
- Compander PhaseFlip: Off to On (default Off)
- PreDist State: Off to On (default On)
- PostDist State: Off to On (default On)
- PreDistLoShelvGain: -36.00 dB to 36.00 dB (default 0.00 dB)
- PreDistHiShelvGain: -36.00 dB to 36.00 dB (default 0.00 dB)
- PreDistBellGain: -18.00 dB to 18.00 dB (default 0.00 dB)
- PreDistBellFreq: 40.0 Hz to 10000.0 Hz (default 740.0 Hz)
- PreDistBellQ: 0.50 to 100.00 (default 4.05)
- PostDistLoShelvGain: -36.00 dB to 36.00 dB (default 0.00 dB)
- PostDistHiShelvGain: -36.00 dB to 36.00 dB (default 0.00 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +7.0 dB on the quiet noise and +2.1 dB on the loud noise; so it turns loud input down by 5.0 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: +5.4 dB above 8 kHz, −4.2 dB 0.8–2.5 kHz, −3.9 dB 80–250 Hz, −3.7 dB 250–800 Hz; 0.45 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −2.2 dB (peaks reduced or body raised).

**One control at a time, lowest → highest, the rest at their defaults:**

- ST Mode, Stereo → Sides: level +7.0 → +2.4 dB; loud-against-quiet gain −5.0 → −1.8 dB; distortion 0.45 → 0.000 %; above 8 kHz +5.4 → −2.4 dB; below 80 Hz −0.2 → −2.4 dB; hits' peak-to-average −2.2 → +0.0 dB; stereo side 0.0 → +8.1 dB
- Saturator Type, TG → OFF: level +7.0 → +5.3 dB; distortion 0.45 → 0.015 %; hits' peak-to-average −2.2 → +10.9 dB
- Mix, 0.0 → 100.0: level 0.0 → +7.0 dB; loud-against-quiet gain 0.0 → −5.0 dB; distortion 0.000 → 0.45 %; above 8 kHz 0.0 → +5.4 dB; 0.8–2.5 kHz 0.0 → −4.2 dB; hits' peak-to-average 0.0 → −2.2 dB
- Blend, 0.0 → 100.0: level +1.7 → +7.0 dB; loud-against-quiet gain −0.4 → −5.0 dB; above 8 kHz +0.2 → +5.4 dB; 0.8–2.5 kHz −0.1 → −4.2 dB
- Gain, 0.0 → 100.0: level +5.2 → +8.4 dB; loud-against-quiet gain −4.4 → −15.3 dB; distortion 0.026 → 375 %; below 80 Hz −0.2 → −2.6 dB; 80–250 Hz −3.9 → −6.0 dB; hits' peak-to-average +11.0 → −6.5 dB; stereo side 0.0 → +2.7 dB
- Ratio Compander, 1.0 → 4.0: level +5.4 → +9.3 dB; loud-against-quiet gain −1.9 → −7.2 dB; 0.8–2.5 kHz −2.3 → −5.6 dB; 80–250 Hz −2.2 → −5.2 dB
- HP Cutoff, HP 3000Hz → Off: level +7.0 → +5.7 dB; loud-against-quiet gain −5.0 → −3.1 dB; 0.8–2.5 kHz −4.2 → −2.5 dB; above 8 kHz +5.4 → +3.8 dB
- Input Gain, -24.0 dB → 24.0 dB: level −11.5 → +14.6 dB; loud-against-quiet gain −1.2 → −18.2 dB; distortion 0.075 → 1623 %; below 80 Hz −0.1 → −5.6 dB; 80–250 Hz −3.8 → −6.4 dB; hits' peak-to-average +5.9 → −5.8 dB; stereo side 0.0 → +4.9 dB
- Output, -24.0 dB → 24.0 dB: level −17.0 → +31.0 dB
- PreDistLoShelvGain, -36.00 dB → 36.00 dB: level +5.9 → +14.6 dB; loud-against-quiet gain −5.5 → −16.0 dB; distortion 0.29 → 0.71 %; below 80 Hz −25.9 → +1.4 dB; 80–250 Hz −21.3 → +2.1 dB; hits' peak-to-average +10.9 → −5.6 dB; stereo side −0.1 → +6.0 dB
- PreDistHiShelvGain, -36.00 dB → 36.00 dB: level +1.9 → +12.7 dB; loud-against-quiet gain −3.9 → −17.4 dB; distortion 0.20 → 57 %; below 80 Hz +5.3 → −22.4 dB; above 8 kHz −16.7 → +5.5 dB; hits' peak-to-average −2.4 → −0.6 dB; stereo side +0.4 → +5.8 dB
- PreDistBellGain, -18.00 dB → 18.00 dB: level +6.7 → +9.4 dB; distortion 0.19 → 106 %; 250–800 Hz −9.4 → +3.7 dB; 0.8–2.5 kHz −8.7 → +0.4 dB
- PostDistLoShelvGain, -36.00 dB → 36.00 dB: level +5.1 → +31.2 dB; distortion 0.74 → 0.27 %; below 80 Hz −28.5 → +7.3 dB; above 8 kHz +7.3 → −18.8 dB; hits' peak-to-average +13.2 → −2.0 dB; delay 0 → 512 samples
- PostDistHiShelvGain, -36.00 dB → 36.00 dB: level +1.2 → +36.2 dB; loud-against-quiet gain −4.2 → −6.2 dB; distortion 0.16 → 1.3 %; below 80 Hz +5.5 → −29.4 dB; 80–250 Hz +1.1 → −32.3 dB; hits' peak-to-average −3.0 → +12.7 dB; clipped the test at one end (over +24 dBFS)
- No measurable change on this signal: Pre MS In Gain, LP Cutoff, PreDistBellFreq

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road Saturator Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-studio-3
tags: ["plugin-knowledge","plugin::waves/abbey-road-studio-3","category::monitoring","vendor::Waves","fx::VST3: Abbey Road Studio 3 5.1/Stereo (Waves)","fx::Abbey Road Studio 3 5.1/Stereo","fx::Abbey Road Studio 3","fx::VST3: Abbey Road Studio 3 7.1/Stereo (Waves)","fx::Abbey Road Studio 3 7.1/Stereo","fx::VST3: Abbey Road Studio 3 Stereo (Waves)","fx::Abbey Road Studio 3 Stereo"]
-->
# Abbey Road Studio 3

**Category:** monitoring · **Vendor:** Waves

## What it does

Uses Waves Nx binaural modeling to monitor headphones in the modeled Abbey Road Studio 3 control room. Input is 5.1; output is Stereo. The component name specifies its 5.1 channel layout. Uses Waves Nx binaural modeling to monitor headphones in the modeled Abbey Road Studio 3 control room. Input is 7.1; output is Stereo. The component name specifies its 7.1 channel layout. Uses Waves Nx binaural modeling to monitor headphones in the modeled

## Usage

- Place on the headphone monitoring path and bypass it for the deliverable render; calibrate head measurements and headphone EQ.

## Controls read in REAPER

149 automatable parameters; 16 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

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
- Headphone EQ On/Off: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone, relative to its overall level: −3.3 dB 0.8–2.5 kHz, +2.0 dB 80–250 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −2.2 dB (peaks reduced or body raised); rings on for about 260 ms after the input stops; output late by 655 samples in the render (delay REAPER did not compensate).

**One control at a time, lowest → highest, the rest at their defaults:**

- Level, -24.0 dB → 6.0 dB: level −24.1 → +5.9 dB
- L - Mute, Off → On: level −0.1 → −3.7 dB; 80–250 Hz +2.0 → 0.0 dB; 0.8–2.5 kHz −3.3 → −5.0 dB; hits' peak-to-average −2.2 → +3.7 dB; stereo side −1.0 → +5.6 dB; left/right balance +0.1 → −3.9 dB
- R - Mute, Off → On: level −0.1 → −3.7 dB; below 80 Hz +0.5 → −1.3 dB; 250–800 Hz −0.3 → −2.0 dB; hits' peak-to-average −2.2 → +0.8 dB; stereo side −1.0 → +5.7 dB; left/right balance +0.1 → +4.2 dB
- Headphone EQ On/Off, Off → On: level −0.1 → +1.0 dB; below 80 Hz +0.5 → +4.5 dB; 250–800 Hz −0.3 → −4.3 dB; hits' peak-to-average −2.2 → −3.7 dB
- No measurable change on this signal: Rotate, C - Mute, Ls - Mute, Rs - Mute, LFE - Mute

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road Studio 3 5.1/Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-tg-mastering
tags: ["plugin-knowledge","plugin::waves/abbey-road-tg-mastering","category::mastering","vendor::Waves","fx::VST3: Abbey Road TG Mastering Mono (Waves)","fx::Abbey Road TG Mastering Mono","fx::Abbey Road TG Mastering","fx::VST3: Abbey Road TG Mastering Stereo (Waves)","fx::Abbey Road TG Mastering Stereo"]
-->
# Abbey Road TG Mastering

**Category:** mastering · **Vendor:** Waves

## What it does

Models the EMI TG12410 transfer console as a modular mastering chain with input, tone, limiter, filter and output sections.

## Usage

- Enable modules one at a time and match bypass loudness so coloration is not confused with gain.

## Controls read in REAPER

238 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Output Gain: -24.0 dB to 12.0 dB (default 0.0 dB)
- Output Gain R: -24.0 dB to 12.0 dB (default 0.0 dB)
- Monitor: Left to Sides (default Stereo)
- Link Output: Off to On (default On)
- Spreader: -5.0 to 5.0 (default 0.0)
- Inp:On/Off: Off to On (default Off)
- Inp:Input: -24.0 dB to 24.0 dB (default 0.0 dB)
- Inp:Tape Equalizer: NAB7.5 to IEC7.5 (default Flat)
- Inp:Pole: + to - (default +)
- Inp:Transpose: Off to On (default Off)
- Inp:Balance: -5.00 to 5.00 (default 0.00)
- Inp:Phase 90: L+90 to R+90 (default Stereo)
- Inp:ST Mode: Stereo to MS (default Stereo)
- Inp:Link: Off to On (default On)
- Inp:Input R: -24.0 dB to 24.0 dB (default 0.0 dB)
- Inp:Tape Equalizer R: NAB7.5 to IEC7.5 (default Flat)
- Inp:Pole R: + to - (default +)
- Tone:On/Off: Off to On (default Off)
- Tone:Band 1 Frequency: 32 Hz to 128 Hz (default 64 Hz)
- Tone:Band 1 Gain: -10.00 dB to 10.00 dB (default 0.00 dB)
- Tone:Band 1 Shape: LOW to HIGH (default LOW)
- Tone:Band 1 On: Off to On (default On)
- Tone:Listen 1: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Output Gain, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- Output Gain R, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- Inp:Input, -24.0 dB → 24.0 dB: level −24.0 → +24.0 dB
- Inp:Input R, -24.0 dB → 24.0 dB: level −24.0 → +24.0 dB
- Tone:Band 1 Gain, -10.00 dB → 10.00 dB: level −1.0 → +2.6 dB; below 80 Hz −5.3 → +4.5 dB; 2.5–8 kHz +1.0 → −2.6 dB; hits' peak-to-average +3.7 → −0.9 dB
- Tone:Band 2 Gain, -10.00 dB → 10.00 dB: level −1.4 → +3.3 dB; 250–800 Hz −5.2 → +4.4 dB; above 8 kHz +1.3 → −3.3 dB; hits' peak-to-average −0.5 → +1.4 dB
- Tone:Band 3 Gain, -10.00 dB → 10.00 dB: level −2.2 → +4.7 dB; 0.8–2.5 kHz −6.1 → +4.2 dB; below 80 Hz +2.2 → −4.7 dB; hits' peak-to-average −0.9 → +3.5 dB
- No measurable change on this signal: Inp:ST Mode, Tone:On/Off, Tone:Band 1 Frequency, Tone:Band 1 Shape, Tone:Band 1 On, Tone:Band 2 Frequency, Tone:Band 2 Shape, Tone:Band 2 On, Tone:Band 3 Frequency, Tone:Band 3 Shape

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road TG Mastering Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-tg-mastering-live
tags: ["plugin-knowledge","plugin::waves/abbey-road-tg-mastering-live","category::mastering","vendor::Waves","fx::VST3: Abbey Road TG Mastering Live Mono (Waves)","fx::Abbey Road TG Mastering Live Mono","fx::Abbey Road TG Mastering Live","fx::VST3: Abbey Road TG Mastering Live Stereo (Waves)","fx::Abbey Road TG Mastering Live Stereo"]
-->
# Abbey Road TG Mastering Live

**Category:** mastering · **Vendor:** Waves

## What it does

Models the EMI TG12410 transfer console as a modular mastering chain with input, tone, limiter, filter and output sections. Live component is intended for reduced-latency operation.

## Usage

- Enable modules one at a time and match bypass loudness so coloration is not confused with gain.

## Controls read in REAPER

238 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Output Gain: -24.0 dB to 12.0 dB (default 0.0 dB)
- Output Gain R: -24.0 dB to 12.0 dB (default 0.0 dB)
- Monitor: Left to Sides (default Stereo)
- Link Output: Off to On (default On)
- Spreader: -5.0 to 5.0 (default 0.0)
- Inp:On/Off: Off to On (default Off)
- Inp:Input: -24.0 dB to 24.0 dB (default 0.0 dB)
- Inp:Tape Equalizer: NAB7.5 to IEC7.5 (default Flat)
- Inp:Pole: + to - (default +)
- Inp:Transpose: Off to On (default Off)
- Inp:Balance: -5.00 to 5.00 (default 0.00)
- Inp:Phase 90: L+90 to R+90 (default Stereo)
- Inp:ST Mode: Stereo to MS (default Stereo)
- Inp:Link: Off to On (default On)
- Inp:Input R: -24.0 dB to 24.0 dB (default 0.0 dB)
- Inp:Tape Equalizer R: NAB7.5 to IEC7.5 (default Flat)
- Inp:Pole R: + to - (default +)
- Tone:On/Off: Off to On (default Off)
- Tone:Band 1 Frequency: 32 Hz to 128 Hz (default 64 Hz)
- Tone:Band 1 Gain: -10.00 dB to 10.00 dB (default 0.00 dB)
- Tone:Band 1 Shape: LOW to HIGH (default LOW)
- Tone:Band 1 On: Off to On (default On)
- Tone:Listen 1: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Output Gain, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- Output Gain R, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- Inp:Input, -24.0 dB → 24.0 dB: level −24.1 → +23.9 dB
- Inp:Input R, -24.0 dB → 24.0 dB: level −24.1 → +23.9 dB
- Tone:Band 1 Gain, -10.00 dB → 10.00 dB: level −1.1 → +2.5 dB; below 80 Hz −5.2 → +4.5 dB; 0.8–2.5 kHz +1.1 → −2.5 dB; hits' peak-to-average +5.0 → −0.9 dB
- Tone:Band 2 Gain, -10.00 dB → 10.00 dB: level −1.5 → +3.3 dB; 250–800 Hz −5.1 → +4.4 dB; above 8 kHz +1.2 → −3.5 dB; hits' peak-to-average −0.1 → +2.4 dB
- Tone:Band 3 Gain, -10.00 dB → 10.00 dB: level −2.3 → +4.7 dB; 0.8–2.5 kHz −6.0 → +4.2 dB; below 80 Hz +2.3 → −4.6 dB; hits' peak-to-average −1.1 → +4.4 dB
- No measurable change on this signal: Inp:ST Mode, Tone:On/Off, Tone:Band 1 Frequency, Tone:Band 1 Shape, Tone:Band 1 On, Tone:Band 2 Frequency, Tone:Band 2 Shape, Tone:Band 2 On, Tone:Band 3 Frequency, Tone:Band 3 Shape

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road TG Mastering Live Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-tg-meter-bridge
tags: ["plugin-knowledge","plugin::waves/abbey-road-tg-meter-bridge","category::analyzer","vendor::Waves","fx::VST3: Abbey Road TG Meter Bridge Mono (Waves)","fx::Abbey Road TG Meter Bridge Mono","fx::Abbey Road TG Meter Bridge","fx::VST3: Abbey Road TG Meter Bridge Stereo (Waves)","fx::Abbey Road TG Meter Bridge Stereo"]
-->
# Abbey Road TG Meter Bridge

**Category:** analyzer · **Vendor:** Waves

## What it does

Provides the companion metering view for Abbey Road TG Mastering Chain, monitoring module and channel levels.

## Usage

- Use it to inspect levels and gain staging alongside TG Mastering instances; it is a meter rather than a tonal processor.

## Controls read in REAPER

136 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- PPM Peak Select: Hold to Normal (default Hold)
- VU Select: In to Out (default In)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- No measurable change on this signal: PPM Peak Select, VU Select

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road TG Meter Bridge Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-the-king-s-microphones
tags: ["plugin-knowledge","plugin::waves/abbey-road-the-king-s-microphones","category::filter","vendor::Waves","fx::VST3: Abbey Road The King's Microphones Mono (Waves)","fx::Abbey Road The King's Microphones Mono","fx::Abbey Road The King's Microphones","fx::VST3: Abbey Road The King's Microphones Stereo (Waves)","fx::Abbey Road The King's Microphones Stereo"]
-->
# Abbey Road The King's Microphones

**Category:** filter · **Vendor:** Waves

## What it does

Recreates the tonal signatures of three historic royal-address microphones held by the

## Usage

- Audition microphone and proximity choices on speech or vocals and retain enough clarity for the arrangement.

## Controls read in REAPER

136 automatable parameters; 3 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Gain: -48.0 dB to 12.0 dB (default 0.0 dB)
- Mic and Position: King George V - Position 1 Close to Queen Elizabeth - Position 3 Natural (default King George V - Position 1 Close)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −2.9 dB on the quiet noise and −2.9 dB on the loud noise; tone, relative to its overall level: −40.2 dB below 80 Hz, −14.7 dB above 8 kHz, −14.3 dB 80–250 Hz, +5.7 dB 2.5–8 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +14.2 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Gain, -48.0 dB → 12.0 dB: level −50.9 → +9.1 dB; hits' peak-to-average +14.2 → +12.3 dB
- Mic and Position, King George V - Position 1 Close → Queen Elizabeth - Position 3 Natural: below 80 Hz −40.2 → −13.4 dB; 80–250 Hz −14.3 → +0.5 dB; hits' peak-to-average +14.2 → +8.3 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road The King's Microphones Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-vinyl
tags: ["plugin-knowledge","plugin::waves/abbey-road-vinyl","category::saturator","vendor::Waves","fx::VST3: Abbey Road Vinyl Mono (Waves)","fx::Abbey Road Vinyl Mono","fx::Abbey Road Vinyl","fx::VST3: Abbey Road Vinyl Stereo (Waves)","fx::Abbey Road Vinyl Stereo"]
-->
# Abbey Road Vinyl

**Category:** saturator · **Vendor:** Waves

## What it does

Models vinyl cutting and playback coloration with turntable/cartridge choices, surface noise, crackles, wow/flutter and slowdown effects.

## Usage

- Add wear and noise sparingly, checking quiet passages and the transition back to clean audio.

## Controls read in REAPER

162 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -18.0dB to 18.0dB (default 0.0dB)
- TG Desk: Off to On (default On)
- Generation: Lacquer to Print (default Lacquer)
- Turntable: Abbey Road to DJ (default Abbey Road)
- Cartridge: MM to DJ (default MM)
- Noise Level: -INF to 48.0dB (default 0.0dB)
- Crackle Level: -INF to 48.0dB (default 0.0dB)
- Clicks Gain: Off to 100.0 (default Off)
- Clicks Density: Off to 100.0 (default 20.0)
- Wow Rate: Off to 100.0 (default 50.0)
- Wow Depth: Off to 50.0 (default 0.0)
- Flutter Rate: Off to 100.0 (default 50.0)
- Flutter Depth: Off to 50.0 (default 0.0)
- Tone Arm Position: 0.0 to 100.0 (default 0.0)
- Phase Distortion On/Off: Off to On (default On)
- Phase Distortion Level: -48.0dB to 48.0dB (default 0.0dB)
- Phase Distortion LP: 100.0 to Off (default 50.0)
- Phase Distortion HP: Off to 100.0 (default Off)
- Length: 0.001 to 30.000 (default 12.000)
- Time Format: Time to Bars (default Time)
- Stop/Play: Play to Stop (default Play)
- Auto Resume: Off to On (default Off)
- Input Drive: 0.0 to 100.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +1.1 dB on the quiet noise and +1.1 dB on the loud noise; tone, relative to its overall level: +1.2 dB above 8 kHz; 1.6 % harmonic distortion on the 1 kHz sine; output no longer lines up with the input (pitch, time or heavy processing); still sounding 1.9 s after the input stops (reverb, delay or sustain); adds its own noise or signal with no input (−67 dBFS).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -18.0dB → 18.0dB: level −16.8 → +18.8 dB; loud-against-quiet gain −0.0 → −2.1 dB; distortion 1.4 → 7.6 %; hits' peak-to-average +0.6 → −3.1 dB; tail over 1900 → 0 ms
- Generation, Lacquer → Print: level +1.1 → +0.6 dB; distortion 1.6 → 0.38 %; above 8 kHz +1.2 → −0.4 dB; hits' peak-to-average +0.4 → −1.2 dB
- Noise Level, -INF → 48.0dB: level +1.1 → +10.4 dB; loud-against-quiet gain −0.0 → −7.5 dB; distortion 1.6 → 3.4 %; 0.8–2.5 kHz −0.4 → −9.1 dB; 250–800 Hz −0.4 → −8.9 dB; hits' peak-to-average +0.4 → −1.4 dB; stereo side −0.7 → +10.4 dB; noise with no input -85 → -19 dBFS
- Crackle Level, -INF → 48.0dB: noise with no input -67 → -37 dBFS
- Wow Depth, Off → 50.0: distortion 1.6 → 0.26 %
- Tone Arm Position, 0.0 → 100.0: distortion 1.6 → 4.2 %; hits' peak-to-average +0.4 → −2.1 dB
- Phase Distortion Level, -48.0dB → 48.0dB: level +1.1 → +3.9 dB; distortion 1.6 → 25 %; above 8 kHz +1.2 → −4.0 dB; hits' peak-to-average +0.3 → +3.9 dB
- Input Drive, 0.0 → 100.0: level +1.1 → −1.3 dB; loud-against-quiet gain −0.0 → −6.9 dB; distortion 1.6 → 26 %; hits' peak-to-average +0.4 → −6.0 dB
- Output, -18.0dB → 18.0dB: level −16.9 → +19.1 dB; noise with no input -85 → -49 dBFS
- Turntable, Abbey Road → DJ: level +1.1 → −0.1 dB; below 80 Hz +0.3 → −2.1 dB; above 8 kHz +1.2 → −0.3 dB; stereo side −0.7 → +1.0 dB; noise with no input -67 → -37 dBFS
- No measurable change on this signal: Clicks Gain, Wow Rate, Flutter Rate, Flutter Depth, Time Format, Auto Resume, TG Desk

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road Vinyl Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/abbey-road-vinyl-light
tags: ["plugin-knowledge","plugin::waves/abbey-road-vinyl-light","category::saturator","vendor::Waves","fx::VST3: Abbey Road Vinyl Light Mono (Waves)","fx::Abbey Road Vinyl Light Mono","fx::Abbey Road Vinyl Light","fx::VST3: Abbey Road Vinyl Light Stereo (Waves)","fx::Abbey Road Vinyl Light Stereo"]
-->
# Abbey Road Vinyl Light

**Category:** saturator · **Vendor:** Waves

## What it does

Reduced-CPU Abbey Road Vinyl component providing surface noise, crackles and slowdown. It omits the full vinyl-production/playback sonic modeling, tone-arm position, wow/flutter and phase distortion.

## Usage

- Use for noise/crackle and slowdown effects; choose the full component when vinyl coloration or wow/flutter modeling is required.

## Controls read in REAPER

148 automatable parameters; 15 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Generation: Lacquer to Print (default Lacquer)
- Turntable: Abbey Road to DJ (default Abbey Road)
- Cartridge: MM to DJ (default MM)
- Noise Level: -INF to 48.0dB (default 0.0dB)
- Crackle Level: -INF to 48.0dB (default 0.0dB)
- Clicks Gain: Off to 100.0 (default Off)
- Clicks Density: Off to 100.0 (default 20.0)
- Length: 0.001 to 30.000 (default 12.000)
- Time Format: Time to Bars (default Time)
- Stop/Play: Play to Stop (default Play)
- Auto Resume: Off to On (default Off)
- Output: -18.0dB to 18.0dB (default 0.0dB)
- VU Cal L: 8 dB to 24 dB (default 18 dB)
- VU Cal R: 8 dB to 24 dB (default 18 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; 0.14 % harmonic distortion on the 1 kHz sine; still sounding 1.9 s after the input stops (reverb, delay or sustain); adds its own noise or signal with no input (−67 dBFS).

**One control at a time, lowest → highest, the rest at their defaults:**

- Noise Level, -INF → 48.0dB: level −0.0 → +10.3 dB; loud-against-quiet gain −0.1 → −8.0 dB; distortion 0.14 → 3.2 %; 0.8–2.5 kHz 0.0 → −9.6 dB; 250–800 Hz 0.0 → −9.3 dB; stereo side 0.0 → +10.8 dB; noise with no input -85 → -19 dBFS
- Crackle Level, -INF → 48.0dB: level −0.0 → +0.6 dB; distortion 0.14 → 1.4 %; stereo side 0.0 → +1.5 dB; noise with no input -67 → -37 dBFS
- Output, -18.0dB → 18.0dB: level −18.0 → +18.0 dB; noise with no input -85 → -49 dBFS
- Turntable, Abbey Road → DJ: noise with no input -67 → -37 dBFS
- Stop/Play, Play → Stop: loud-against-quiet gain −0.1 → −12.0 dB; distortion 0.14 → 118 %; above 8 kHz 0.0 → −2.7 dB
- No measurable change on this signal: Generation, Clicks Gain, Time Format, Auto Resume, Cartridge, Clicks Density, Length, VU Cal L, VU Cal R

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Abbey Road Vinyl Light Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/aphex-vintage-exciter
tags: ["plugin-knowledge","plugin::waves/aphex-vintage-exciter","category::exciter","vendor::Waves","fx::VST3: Aphex Vintage Exciter Mono (Waves)","fx::Aphex Vintage Exciter Mono","fx::Aphex Vintage Exciter","fx::VST3: Aphex Vintage Exciter Stereo (Waves)","fx::Aphex Vintage Exciter Stereo"]
-->
# Aphex Vintage Exciter

**Category:** exciter · **Vendor:** Waves

## What it does

Models the tube-based Aphex Aural Exciter, adding harmonic presence and brightness through its excitation path.

## Usage

- Blend excitation conservatively and compare sibilants and cymbals at matched loudness.

## Controls read in REAPER

141 automatable parameters; 8 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Mains: Off to 60Hz (default Off)
- Output: -18.0 dB to 18.0 dB (default -2.5 dB)
- Input: -18.0 dB to 18.0 dB (default 0.0 dB)
- Noise: Off to Orig. (default Off)
- AX Mix: 0.00 to 10.00 (default 7.87)
- Mode: BP to AX (default Mix1)
- Meter: In to AX (default Out)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +2.8 dB on the quiet noise and +2.8 dB on the loud noise; tone, relative to its overall level: −5.7 dB below 80 Hz, −5.3 dB 80–250 Hz, +5.0 dB above 8 kHz, −4.9 dB 250–800 Hz; 9.8 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +5.7 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Output, -18.0 dB → 18.0 dB: level −12.7 → +23.3 dB
- Input, -18.0 dB → 18.0 dB: level −15.2 → +19.8 dB; loud-against-quiet gain +0.1 → −2.7 dB; distortion 1.1 → 13 %; hits' peak-to-average +8.9 → +1.3 dB
- AX Mix, 0.00 → 10.00: level −2.5 → +7.0 dB; distortion 0.028 → 12 %; below 80 Hz −0.3 → −9.8 dB; 80–250 Hz 0.0 → −9.5 dB; hits' peak-to-average +0.1 → +8.1 dB
- Mode, BP → AX: level −2.7 → +1.9 dB; distortion 0.000 → 5.2 %; below 80 Hz −0.4 → −46.4 dB; 80–250 Hz +0.1 → −40.3 dB; hits' peak-to-average −0.2 → +12.1 dB
- Noise, Off → Orig.: noise with no input -216 → -73 dBFS
- No measurable change on this signal: Mains

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Aphex Vintage Exciter Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/api-2500
tags: ["plugin-knowledge","plugin::waves/api-2500","category::compressor","vendor::Waves","fx::VST3: API-2500 Mono (Waves)","fx::API-2500 Mono","fx::API-2500","fx::VST3: API-2500 Stereo (Waves)","fx::API-2500 Stereo"]
-->
# API-2500

**Category:** compressor · **Vendor:** Waves

## What it does

Models the API 2500 bus compressor with feed-forward/feed-back operation, knee, Thrust detector shaping and stereo linking.

## Usage

- Set detector and linking behavior before pushing the threshold; preserve transient punch with moderate reduction.

## Controls read in REAPER

150 automatable parameters; 17 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Thresh: 10.00 dB to -20.00 dB (default 10.00 dB)
- Attack: 0.03 ms to 30 ms (default 1 ms)
- Ratio: 1.5:1 to Inf (default 4:1)
- Release: 0.05 s to Var s (default Var s)
- Knee: Hard to Soft (default Hard)
- Thrust: Loud to Norm (default Norm)
- Type: New to Old (default New)
- Link Shape: Off to BP (default Off)
- Analog: Off to On (default Off)
- Output: -24.0 dB to 24.0 dB (default 0.0 dB)
- In: Out to In (default In)
- Release Variable: 0.05 to 3.00 (default 0.50)
- L/R Link: IND to 100% (default 100%)
- Makeup: Auto to Manual (default Auto)
- Mix: 0.0 % to 100.0 % (default 100.0 %)
- Trim: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Thresh, 10.00 dB → -20.00 dB: level +0.1 → −3.6 dB; loud-against-quiet gain −0.0 → −8.6 dB; hits' peak-to-average +0.3 → +3.9 dB
- Thrust, Loud → Norm: loud-against-quiet gain −7.6 → −0.0 dB
- Trim, -18.0 dB → 18.0 dB: level −17.9 → +18.1 dB
- No measurable change on this signal: Attack, Ratio, Release, Knee, Type, Output, Release Variable, Makeup, Mix, Analog

**With Thresh at -19.72 dB** (so it works on this signal): level −3.5 dB on the quiet noise and −12.1 dB on the loud noise; so it turns loud input down by 8.5 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +3.9 dB (peaks sharper or body reduced).

- Attack, 0.03 ms → 30 ms: level −3.8 → −3.0 dB; hits' peak-to-average +5.4 → +1.8 dB
- Ratio, 1.5:1 → Inf: level −2.1 → −5.0 dB; loud-against-quiet gain −3.8 → −11.4 dB; hits' peak-to-average +1.9 → +4.9 dB
- Release, 0.05 s → Var s: level −2.9 → −3.5 dB; hits' peak-to-average +9.4 → +3.9 dB
- No measurable change on this signal: Knee, Output

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: API-2500 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/api-550a
tags: ["plugin-knowledge","plugin::waves/api-550a","category::eq","vendor::Waves","fx::VST3: API-550A Mono (Waves)","fx::API-550A Mono","fx::API-550A","fx::VST3: API-550A Stereo (Waves)","fx::API-550A Stereo"]
-->
# API-550A

**Category:** eq · **Vendor:** Waves

## What it does

Models the three-band API 550A equalizer with stepped frequencies, proportional-

## Usage

- Choose a nearby stepped frequency and use restrained boosts before compensating output gain.

## Controls read in REAPER

147 automatable parameters; 14 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- High Gain: -12 dB to +12 dB (default 0 dB)
- High Freq: 5.0kHz to 15.0kHz (default 5.0kHz)
- Mid Gain: -12 dB to +12 dB (default 0 dB)
- Mid Freq: 0.4kHz to 5.0kHz (default 0.4kHz)
- Low Gain: -12 dB to +12 dB (default 0 dB)
- Low Freq: 50.0Hz to 400.0Hz (default 50.0Hz)
- Filter: Off to On (default Off)
- LF-Type: Shelf to Bell (default Shelf)
- In: Out to In (default In)
- HF-Type: Shelf to Bell (default Shelf)
- Polarity: Out to In (default Out)
- Analog: Off to On (default Off)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- High Gain, -12 dB → +12 dB: level −2.4 → +7.5 dB; above 8 kHz −10.3 → +4.9 dB; 2.5–8 kHz −7.7 → +3.3 dB; hits' peak-to-average −1.6 → +9.7 dB
- Mid Gain, -12 dB → +12 dB: level −2.0 → +5.1 dB; 250–800 Hz −7.6 → +5.1 dB; above 8 kHz +2.0 → −4.9 dB; hits' peak-to-average −0.4 → +1.6 dB
- Low Gain, -12 dB → +12 dB: level −2.1 → +6.7 dB; below 80 Hz −10.0 → +5.3 dB; above 8 kHz +2.2 → −6.7 dB; hits' peak-to-average +9.2 → −2.4 dB
- Output, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB
- Filter, Off → On: level 0.0 → −1.1 dB; below 80 Hz +0.1 → −4.4 dB
- No measurable change on this signal: High Freq, Mid Freq, Low Freq, LF-Type, HF-Type, Polarity, Analog

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: API-550A Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/api-550b
tags: ["plugin-knowledge","plugin::waves/api-550b","category::eq","vendor::Waves","fx::VST3: API-550B Mono (Waves)","fx::API-550B Mono","fx::API-550B","fx::VST3: API-550B Stereo (Waves)","fx::API-550B Stereo"]
-->
# API-550B

**Category:** eq · **Vendor:** Waves

## What it does

Models the four-band API 550B equalizer with overlapping stepped frequency choices and proportional-

## Usage

- Use the extra middle band for separation rather than stacking large boosts on adjacent ranges.

## Controls read in REAPER

148 automatable parameters; 15 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- High Gain: -12 dB to +12 dB (default 0 dB)
- High Freq: 2.5kHz to 20.0kHz (default 2.5kHz)
- HF-TYPE: Shelf to Bell (default Shelf)
- High Mid Gain: -12 dB to +12 dB (default 0 dB)
- High Mid Freq: 0.8kHz to 12.5kHz (default 1.5kHz)
- Low Mid Gain: -12 dB dB to +12 dB dB (default 0 dB dB)
- Low Mid Freq: 75.0Hz to 1000.0Hz (default 75.0Hz)
- LF-TYPE: Shelf to Bell (default Shelf)
- Low Gain: -12 dB to +12 dB (default 0 dB)
- Low Freq: 30.0Hz to 400.0Hz (default 30.0Hz)
- In: Out to In (default In)
- Polarity: Out to In (default Out)
- Analog: Off to On (default Off)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- High Gain, -12 dB → +12 dB: level −3.4 → +8.7 dB; above 8 kHz −9.2 → +4.1 dB; 2.5–8 kHz −8.7 → +3.4 dB; hits' peak-to-average −1.6 → +9.9 dB
- High Mid Gain, -12 dB → +12 dB: level −1.9 → +5.0 dB; 0.8–2.5 kHz −7.8 → +5.3 dB; below 80 Hz +2.0 → −4.8 dB; hits' peak-to-average −0.3 → +3.1 dB
- Low Mid Gain, -12 dB dB → +12 dB dB: level −1.5 → +4.7 dB; 80–250 Hz −5.1 → +3.3 dB; below 80 Hz −3.8 → +3.4 dB; hits' peak-to-average +8.0 → −3.5 dB
- Low Gain, -12 dB → +12 dB: level −1.6 → +5.6 dB; below 80 Hz −8.8 → +5.7 dB; above 8 kHz +1.8 → −5.7 dB; hits' peak-to-average +8.1 → −1.0 dB
- Output, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB
- No measurable change on this signal: High Freq, HF-TYPE, High Mid Freq, Low Mid Freq, LF-TYPE, Low Freq, Polarity, Analog

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: API-550B Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/api-560
tags: ["plugin-knowledge","plugin::waves/api-560","category::eq","vendor::Waves","fx::VST3: API-560 Mono (Waves)","fx::API-560 Mono","fx::API-560","fx::VST3: API-560 Stereo (Waves)","fx::API-560 Stereo"]
-->
# API-560

**Category:** eq · **Vendor:** Waves

## What it does

Models the ten-band API 560 graphic equalizer with octave-spaced bands and proportional-

## Usage

- Shape the overall balance with small slider moves and compare the result at equal loudness.

## Controls read in REAPER

148 automatable parameters; 15 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Output: -18.0 dB to 18.0 dB (default 0.0 dB)
- In: Out to In (default In)
- Band 16kHz: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 8kHz: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 4kHz: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 2kHz: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 1kHz: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 500Hz: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 250Hz: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 125Hz: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 63Hz: -12.0 dB to 12.0 dB (default 0.0 dB)
- Band 31Hz: -12.0 dB to 12.0 dB (default 0.0 dB)
- Polarity: Out to In (default Out)
- Analog: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Output, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB; loud-against-quiet gain 0.0 → −4.2 dB; distortion 0.001 → 23 %; hits' peak-to-average 0.0 → −8.5 dB
- Band 16kHz, -12.0 dB → 12.0 dB: level −1.0 → +4.8 dB; above 8 kHz −9.4 → +6.7 dB; below 80 Hz +1.0 → −4.8 dB; hits' peak-to-average −1.0 → +5.1 dB
- Band 8kHz, -12.0 dB → 12.0 dB: level −1.3 → +4.9 dB; above 8 kHz −6.6 → +4.8 dB; 2.5–8 kHz −4.2 → +3.4 dB; hits' peak-to-average −0.9 → +5.4 dB
- Band 4kHz, -12.0 dB → 12.0 dB: level −1.6 → +4.7 dB; 2.5–8 kHz −7.7 → +5.5 dB; below 80 Hz +1.5 → −4.6 dB; hits' peak-to-average −0.0 → +5.6 dB
- Band 2kHz, -12.0 dB → 12.0 dB: level −1.8 → +5.0 dB; 0.8–2.5 kHz −6.6 → +5.0 dB; below 80 Hz +1.7 → −4.9 dB; hits' peak-to-average −0.0 → +2.9 dB
- Band 1kHz, -12.0 dB → 12.0 dB: level −1.9 → +5.2 dB; distortion 0.000 → 1.2 %; 0.8–2.5 kHz −6.3 → +4.7 dB; above 8 kHz +1.8 → −5.1 dB; hits' peak-to-average −0.4 → +2.6 dB
- Band 500Hz, -12.0 dB → 12.0 dB: level −1.8 → +4.7 dB; 250–800 Hz −7.4 → +5.2 dB; above 8 kHz +1.7 → −4.6 dB; hits' peak-to-average −0.4 → +1.4 dB
- Band 250Hz, -12.0 dB → 12.0 dB: level −1.8 → +4.7 dB; 80–250 Hz −4.4 → +3.3 dB; 250–800 Hz −3.7 → +3.1 dB
- Band 125Hz, -12.0 dB → 12.0 dB: level −2.0 → +5.2 dB; 80–250 Hz −8.1 → +5.4 dB; 2.5–8 kHz +1.8 → −5.0 dB; hits' peak-to-average +4.1 → −0.8 dB
- Band 63Hz, -12.0 dB → 12.0 dB: level −1.4 → +4.4 dB; below 80 Hz −5.9 → +4.6 dB; 0.8–2.5 kHz +1.3 → −4.3 dB; hits' peak-to-average +9.0 → −5.4 dB
- Band 31Hz, -12.0 dB → 12.0 dB: level −1.0 → +4.0 dB; below 80 Hz −6.5 → +5.6 dB; 250–800 Hz +0.9 → −3.9 dB; hits' peak-to-average +4.9 → −1.8 dB
- No measurable change on this signal: Polarity, Analog

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: API-560 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/atlas-reverb
tags: ["plugin-knowledge","plugin::waves/atlas-reverb","category::reverb","vendor::Waves","fx::VST3: Atlas Reverb Stereo (Waves)","fx::Atlas Reverb Stereo","fx::Atlas Reverb","fx::VST3: Atlas Reverb Mono/Stereo (Waves)","fx::Atlas Reverb Mono/Stereo"]
-->
# Atlas Reverb

**Category:** reverb · **Vendor:** Waves

## What it does

Algorithmic reverb with program-dependent spaces spanning rooms, halls, plates, chambers, springs and creative textures.

## Usage

- Pick a program in the mix, then set decay and wet balance so it supports rather than masks the dry source.

## Controls read in REAPER

154 automatable parameters; 21 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Pre Delay: 0.0 ms to 500.0 ms (default 10.0 ms)
- Decay: 0.10 Sec to 40.0 Sec (default 2.50 Sec)
- Reverb Mix: 0.0 % to 100 % (default 100 %)
- Output: -24.0 dB to 24.0 dB (default 0.0 dB)
- Damping Low Ratio: 0.10 to 2.00 (default 1.00)
- Damping Low Freq: 16 Hz to 1600 Hz (default 492 Hz)
- Damping High Ratio: 0.10 to 2.00 (default 1.33)
- Damping High Freq: 1000 Hz to 21000 Hz (default 2782 Hz)
- EQ Low-F Freq: 16 Hz to 1600 Hz (default 156 Hz)
- EQ Low-F Gain: -24.0 dB to 12.0 dB (default 0.0 dB)
- EQ Hi-F Freq: 1000 Hz to 21000 Hz (default 4244 Hz)
- EQ Hi-F Gain: -24.0 dB to 12.0 dB (default 0.0 dB)
- Size: 1.0 to 100.0 (default 50.0)
- Density: 0.00 to 0.71 (default 0.51)
- Depth: 0.00 to 1.00 (default 0.15)
- Ducker Threshold: -60.0 dB to 0.0 dB (default -20.0 dB)
- Ducker Range: -100.0 dB to 0.0 dB (default -20.0 dB)
- Ducker Release: 1.0 ms to 1000.0 ms (default 150.0 ms)
- Ducker On: Off to On (default Off)
- Ducker On 2: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +2.2 dB on the quiet noise and +1.4 dB on the loud noise; tone, relative to its overall level: −16.6 dB above 8 kHz, −3.7 dB 2.5–8 kHz, −1.4 dB 80–250 Hz, −1.4 dB 0.8–2.5 kHz; 11 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −2.9 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); still sounding 1.9 s after the input stops (reverb, delay or sustain); stereo side level +8.6 dB against the middle (wider).

**One control at a time, lowest → highest, the rest at their defaults:**

- Pre Delay, 0.0 ms → 500.0 ms: level +2.3 → +0.8 dB; loud-against-quiet gain −0.8 → −3.1 dB; distortion 11 → 99 %
- Decay, 0.10 Sec → 40.0 Sec: level −1.9 → −0.2 dB; distortion 0.023 → 14 %; below 80 Hz −2.9 → −0.5 dB; 2.5–8 kHz −1.0 → −3.3 dB; tail 140 → over 1900 ms
- Reverb Mix, 0.0 % → 100 %: level 0.0 → +2.2 dB; distortion 0.000 → 11 %; above 8 kHz 0.0 → −16.6 dB; 2.5–8 kHz 0.0 → −3.7 dB; hits' peak-to-average 0.0 → −2.9 dB; tail 0 → over 1900 ms; stereo side 0.0 → +8.6 dB
- Output, -24.0 dB → 24.0 dB: level −21.8 → +26.2 dB
- Damping Low Ratio, 0.10 → 2.00: level −0.9 → +3.6 dB; 80–250 Hz −5.3 → −0.1 dB; 2.5–8 kHz −0.6 → −5.1 dB; tail 1780 → over 1900 ms
- Damping High Ratio, 0.10 → 2.00: level +1.7 → +2.3 dB; distortion 0.41 → 15 %; 2.5–8 kHz −6.5 → −3.0 dB; 0.8–2.5 kHz −3.1 → −1.4 dB; tail 1780 → over 1900 ms
- EQ Low-F Gain, -24.0 dB → 12.0 dB: level −1.0 → +9.8 dB; below 80 Hz −13.4 → +1.9 dB; 2.5–8 kHz −0.4 → −11.3 dB; stereo side +7.9 → +9.7 dB
- EQ Hi-F Gain, -24.0 dB → 12.0 dB: level +1.6 → +3.9 dB; distortion 8.3 → 18 %; above 8 kHz −28.8 → −8.2 dB; 2.5–8 kHz −8.4 → +0.7 dB
- Size, 1.0 → 100.0: distortion 1.6 → 3.5 %
- No measurable change on this signal: Damping Low Freq, Damping High Freq, EQ Low-F Freq, EQ Hi-F Freq, Depth, Ducker Threshold, Ducker Range, Ducker Release

**With Ducker Threshold at -24.1 dB, Damping Low Ratio at 1.99, Damping High Ratio at 1.99** (so it works on this signal): level +3.7 dB on the quiet noise and +2.5 dB on the loud noise; so it turns loud input down by 1.2 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −17.6 dB above 8 kHz, −4.4 dB 2.5–8 kHz, −2.7 dB 0.8–2.5 kHz, −1.6 dB 250–800 Hz; 14 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average −2.7 dB (peaks reduced or body raised); output no longer lines up with the input (pitch, time or heavy processing); still sounding 1.9 s after the input stops (reverb, delay or sustain); stereo side level +8.3 dB against the middle (wider).

- Reverb Mix, 0.0 % → 100 %: level 0.0 → +3.7 dB; loud-against-quiet gain 0.0 → −1.2 dB; distortion 0.000 → 14 %; above 8 kHz 0.0 → −17.6 dB; 2.5–8 kHz 0.0 → −4.4 dB; hits' peak-to-average 0.0 → −2.7 dB; tail 0 → over 1900 ms; stereo side 0.0 → +8.3 dB
- Output, -24.0 dB → 24.0 dB: level −20.3 → +27.7 dB
- EQ Low-F Gain, -24.0 dB → 12.0 dB: level −0.2 → +11.7 dB; below 80 Hz −11.9 → +2.6 dB; 2.5–8 kHz −0.5 → −12.3 dB
- EQ Hi-F Gain, -24.0 dB → 12.0 dB: level +3.2 → +5.1 dB; distortion 9.8 → 24 %; above 8 kHz −29.8 → −8.9 dB; 2.5–8 kHz −9.3 → +0.3 dB
- No measurable change on this signal: Ducker Range

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Atlas Reverb Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/audiotrack
tags: ["plugin-knowledge","plugin::waves/audiotrack","category::channel-strip","vendor::Waves","fx::VST3: AudioTrack Mono (Waves)","fx::AudioTrack Mono","fx::AudioTrack","fx::VST3: AudioTrack Stereo (Waves)","fx::AudioTrack Stereo"]
-->
# AudioTrack

**Category:** channel-strip · **Vendor:** Waves

## What it does

Combines four-band EQ, a gate and compression in a compact channel-strip processor.

## Usage

- Set the gate to preserve soft notes, then add compression and EQ while monitoring output peaks.

## Controls read in REAPER

166 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Band 1 - On/Off: Out to In (default Out)
- Band 1 - Filter: Bell to Hi-Pass (default Bell)
- Band 1 - Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 - Freq: 16 Hz to 21357 Hz (default 63 Hz)
- Band 1 - Q: 0.5 to 30.0 (default 6.0)
- Band 2 - On/Off: Out to In (default Out)
- Band 2 - Filter: Bell to Hi-Shelf (default Bell)
- Band 2 - Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 2 - Freq: 16 Hz to 21357 Hz (default 250 Hz)
- Band 2 - Q: 0.5 to 30.0 (default 6.0)
- Band 3 - On/Off: Out to In (default Out)
- Band 3 - Filter: Bell to Hi-Shelf (default Bell)
- Band 3 - Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 3 - Freq: 16 Hz to 21357 Hz (default 993 Hz)
- Band 3 - Q: 0.5 to 30.0 (default 6.0)
- Band 4 - On/Off: Out to In (default Out)
- Band 4 - Filter: Bell to Low-Pass (default Bell)
- Band 4 - Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 4 - Freq: 16 Hz to 21357 Hz (default 4000 Hz)
- Band 4 - Q: 0.5 to 30.0 (default 6.0)
- Gate Thresh: -Inf dB to 0.0 dB (default -Inf dB)
- Gate Floor: -Inf dB to 0.0 dB (default -Inf dB)
- Gate Attack: 0.10 ms to 1000 ms (default 2.00 ms)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Gate Thresh, -Inf dB → 0.0 dB: silent at its highest setting
- In Gain, -Inf dB → 0.0 dB: silent at its lowest setting
- Out Gain, -24.0 dB → 12.0 dB: level −24.0 → +12.0 dB
- No measurable change on this signal: Band 1 - Gain, Band 1 - Freq, Band 2 - Gain, Band 2 - Freq, Band 3 - Gain, Band 3 - Freq, Band 4 - Gain, Band 4 - Freq, Gate Attack, Gate Release, Comp Thresh, Comp Ratio, Comp Attack, Comp Release

**With Gate Thresh at about a third of its travel, Comp Thresh at -24.1 dB, Comp Ratio at 3.97** (so it works on this signal): level +3.1 dB on the quiet noise and −5.7 dB on the loud noise; so it turns loud input down by 8.8 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.015 % harmonic distortion on the 1 kHz sine.

- Gate Attack, 0.10 ms → 1000 ms: level +3.1 → −1.1 dB; loud-against-quiet gain −8.8 → −5.4 dB; hits' peak-to-average +4.8 → +1.3 dB
- No measurable change on this signal: Band 1 - Gain, Band 2 - Gain, Band 3 - Gain, Band 4 - Gain

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: AudioTrack Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/b360
tags: ["plugin-knowledge","plugin::waves/b360","category::stereo-imager","vendor::Waves","fx::VST3: B360 5.0/Quad (Waves) (5->4ch)","fx::B360 5.0/Quad","fx::B360","fx::VST3: B360 5.1/Quad (Waves) (6->4ch)","fx::B360 5.1/Quad","fx::VST3: B360 7.1/Quad (Waves) (8->4ch)","fx::B360 7.1/Quad","fx::VST3: B360 Mono/Quad (Waves) (1->4ch)","fx::B360 Mono/Quad","fx::VST3: B360 Stereo/Quad (Waves) (2->4ch)","fx::B360 Stereo/Quad"]
-->
# B360

**Category:** stereo-imager · **Vendor:** Waves

## What it does

Encodes and manipulates first-order Ambisonic B-format audio, including positioning, rotation and format conversion components. Input is 5.0; output is Quad. The component name specifies its 5.0 channel layout. Encodes and manipulates first-order Ambisonic B-format audio, including positioning, rotation and format conversion components. Input is 5.1; output is Quad. The component name specifies its 5.1 channel layout. B360 component that encodes a 7.1 input into four-channel first-order Ambisonic B-format output. Encodes and manipulates first-order Ambisonic B-format audio, including positioning, rotation and format conversion components. Input is Mono; output is Quad. Encodes and manipulates first-order Ambisonic B-format audio, including positioning, rotation and format conversion components. Input is Stereo; output is Quad.

## Usage

- Confirm channel order and AmbiX/FuMa convention before routing to an Ambisonic decoder.

## Controls read in REAPER

138 automatable parameters; 5 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input Gain: -24.0 to 12.0 (default 0.0)
- L/R Width: 0 to 180 (default 60)
- Rotation: -179.9 to 180.0 (default 0.0)
- Elevation: -90.0 to 90.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +2.5 dB on the quiet noise and +2.6 dB on the loud noise; tone, relative to its overall level: −2.6 dB below 80 Hz, −2.4 dB 2.5–8 kHz, −2.3 dB 80–250 Hz, −2.3 dB 250–800 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +3.0 dB (peaks sharper or body reduced); stereo side level +8.0 dB against the middle (wider); left/right balance moved +14.0 dB.

**One control at a time, lowest → highest, the rest at their defaults:**

- Input Gain, -24.0 → 12.0: level −21.5 → +14.5 dB
- L/R Width, 0 → 180: level +2.4 → +3.0 dB; lowest setting leaves one side silent
- No measurable change on this signal: Rotation, Elevation

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: B360 Stereo/Quad (Waves) (2->4ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/b360-ambix-fuma
tags: ["plugin-knowledge","plugin::waves/b360-ambix-fuma","category::stereo-imager","vendor::Waves","fx::VST3: B360 AmbiX-FuMa Quad (Waves) (4ch)","fx::B360 AmbiX-FuMa Quad","fx::B360 AmbiX-FuMa"]
-->
# B360 AmbiX-FuMa

**Category:** stereo-imager · **Vendor:** Waves

## What it does

Converts first-order four-channel Ambisonic audio from AmbiX to FuMa ordering/normalization. This is a B-format converter, not a conventional quad speaker mix.

## Usage

- Confirm channel order and AmbiX/FuMa convention before routing to an Ambisonic decoder.

## Controls read in REAPER

134 automatable parameters; 1 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −6.1 dB on the quiet noise and −6.0 dB on the loud noise; tone, relative to its overall level: −2.8 dB below 80 Hz, −2.4 dB 2.5–8 kHz, −2.3 dB 250–800 Hz, −2.3 dB above 8 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +3.0 dB (peaks sharper or body reduced).

No control could be moved from REAPER, so only the defaults were measured.

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

## Earlier measurements

From offline renders in REAPER 7.83 on Windows (Waves 17.1 where it is a Waves plugin), mostly at 48 kHz, with synthetic tones, steps and bursts. Each figure is for the settings and signal named, not a general law.

- AmbiX to FuMa: out1 = in1 x 0.707107, out2 = in4, out3 = in2, out4 = in3. FuMa to AmbiX: out1 = in1 x 1.414214, out2 = in3, out3 = in4, out4 = in2. The round trip reproduced the dry matrix within 0.000002 per coefficient (-156.86 dBFS RMS residual). Both editors expose no adjustable controls; all four pins had to be mapped one to one in REAPER.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: B360 AmbiX-FuMa Quad (Waves) (4ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/b360-fuma-ambix
tags: ["plugin-knowledge","plugin::waves/b360-fuma-ambix","category::stereo-imager","vendor::Waves","fx::VST3: B360 FuMa-AmbiX Quad (Waves) (4ch)","fx::B360 FuMa-AmbiX Quad","fx::B360 FuMa-AmbiX"]
-->
# B360 FuMa-AmbiX

**Category:** stereo-imager · **Vendor:** Waves

## What it does

Converts first-order four-channel Ambisonic audio from FuMa to AmbiX ordering/normalization. This is a B-format converter, not a conventional quad speaker mix.

## Usage

- Confirm channel order and AmbiX/FuMa convention before routing to an Ambisonic decoder.

## Controls read in REAPER

134 automatable parameters; 1 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone, relative to its overall level: −2.8 dB below 80 Hz, −2.4 dB 2.5–8 kHz, −2.3 dB 250–800 Hz, −2.3 dB above 8 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +3.0 dB (peaks sharper or body reduced).

No control could be moved from REAPER, so only the defaults were measured.

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

## Earlier measurements

From offline renders in REAPER 7.83 on Windows (Waves 17.1 where it is a Waves plugin), mostly at 48 kHz, with synthetic tones, steps and bursts. Each figure is for the settings and signal named, not a general law.

- AmbiX to FuMa: out1 = in1 x 0.707107, out2 = in4, out3 = in2, out4 = in3. FuMa to AmbiX: out1 = in1 x 1.414214, out2 = in3, out3 = in4, out4 = in2. The round trip reproduced the dry matrix within 0.000002 per coefficient (-156.86 dBFS RMS residual). Both editors expose no adjustable controls; all four pins had to be mapped one to one in REAPER.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: B360 FuMa-AmbiX Quad (Waves) (4ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/bass-fingers
tags: ["plugin-knowledge","plugin::waves/bass-fingers","category::instrument","vendor::Waves","fx::VST3i: Bass Fingers Stereo (Waves)","fx::Bass Fingers Stereo","fx::Bass Fingers"]
-->
# Bass Fingers

**Category:** instrument · **Vendor:** Waves

## What it does

Sample-based fingerstyle electric bass instrument with articulation and fretboard behavior designed for keyboard performance.

## Usage

- Choose articulations and playing positions before adding processing; keep note lengths consistent with the musical phrase.

## Controls read in REAPER

192 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Vintage/Modern: 0.0 to 10.0 (default 5.0)
- Low Boost: 0.0 to 10.0 (default 4.0)
- Sub Octave: 0.0 to 10.0 (default 0.0)
- Release/Decay Level: -10.0 to 10.0 (default -3.8)
- Mechanical: 0.0 to 10.0 (default 3.7)
- Amp Type: Amp 810c to Amp 410d (default Amp 810c)
- EQ Bass: -20.0 to 20.0 (default 5.0)
- EQ Lo Mid: -20.0 to 20.0 (default 2.5)
- EQ Hi Mid: -20.0 to 20.0 (default 3.0)
- EQ Treble: -20.0 to 20.0 (default -4.5)
- Direct: 0.0 to 10.0 (default 9.0)
- Amp: 0.0 to 10.0 (default 7.0)
- Limiter: 0.0 to 10.0 (default 3.0)
- Output: 0.0 to 10.0 (default 6.5)
- Comp Amount: 0.0 to 10.0 (default 5.0)
- Comp Ratio: 0.0 to 10.0 (default 2.0)
- Comp On/Off: Off to On (default On)
- Drive Mix: 0.0 to 10.0 (default 1.0)
- Drive Type: LoGn to FUZZ (default LoGn)
- Drive Gain: 0.0 to 10.0 (default 2.0)
- Drive On/Off: Off to On (default Off)
- Wah Freq: 0.0 to 10.0 (default 0.8)
- Wah Sens: 0.0 to 10.0 (default 2.3)
- Wah Res: 0.0 to 10.0 (default 8.4)

## Measured in REAPER

One instance playing a MIDI part (C4, C2, C6, then a C–G–E chord, one second each at velocity 100), rendered at 44.1 kHz.

**As loaded:** makes no sound from MIDI notes as loaded (it needs a sample, patch or library first, or other notes).

**Fed the audio test signal instead of notes:** passes the audio through unchanged.

**One control at a time, lowest → highest:**

- Still silent at both ends of: Vintage/Modern, Low Boost, Release/Decay Level, Amp Type, EQ Bass, EQ Lo Mid, EQ Hi Mid, EQ Treble, Output, Comp Amount, Comp Ratio

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: Bass Fingers Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/bass-rider
tags: ["plugin-knowledge","plugin::waves/bass-rider","category::dynamics","vendor::Waves","fx::VST3: Bass Rider Mono (Waves)","fx::Bass Rider Mono","fx::Bass Rider","fx::VST3: Bass Rider Stereo (Waves)","fx::Bass Rider Stereo"]
-->
# Bass Rider

**Category:** dynamics · **Vendor:** Waves

## What it does

Automatically rides bass level note by note while preserving the internal attack, sustain and decay of notes.

## Usage

- Limit the riding range and audition an entire phrase to avoid emphasizing string noise or quiet bleed.

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Spill: -50.0 dB to -3.0 dB (default -40.0 dB)
- Range Max: -11.0 dB to 12.0 dB (default 12.0 dB)
- Range Min: -12.0 dB to 11.0 dB (default -12.0 dB)
- Output: -12.0 dB to 12.0 dB (default 0.0 dB)
- Sensitivity: 0.0 to 100.0 (default 50.0)
- Target: -42.0 dB to 0.0 dB (default -14.0 dB)
- Idle: -11.5 to 11.5 (default 0.0)
- Response: Slow to Fast (default Slow)
- Artifacts: 0.0 to 100.0 (default 50.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +8.2 dB on the quiet noise and −3.5 dB on the loud noise; so it turns loud input down by 11.7 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Range Max, -11.0 dB → 12.0 dB: level −11.0 → +8.2 dB; loud-against-quiet gain 0.0 → −11.7 dB
- Range Min, -12.0 dB → 11.0 dB: level +8.2 → +11.0 dB; loud-against-quiet gain −11.7 → 0.0 dB
- Output, -12.0 dB → 12.0 dB: level −3.8 → +20.2 dB
- Target, -42.0 dB → 0.0 dB: level −12.0 → +12.0 dB; loud-against-quiet gain 0.0 → −1.5 dB
- No measurable change on this signal: Sensitivity, Response, Spill, Idle, Artifacts

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Bass Rider Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/bass-rider-live
tags: ["plugin-knowledge","plugin::waves/bass-rider-live","category::dynamics","vendor::Waves","fx::VST3: Bass Rider Live Mono (Waves)","fx::Bass Rider Live Mono","fx::Bass Rider Live","fx::VST3: Bass Rider Live Stereo (Waves)","fx::Bass Rider Live Stereo"]
-->
# Bass Rider Live

**Category:** dynamics · **Vendor:** Waves

## What it does

Automatically rides bass level note by note while preserving the internal attack, sustain and decay of notes. Live component is intended for reduced-latency operation.

## Usage

- Limit the riding range and audition an entire phrase to avoid emphasizing string noise or quiet bleed.

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Spill: -50.0 dB to -3.0 dB (default -40.0 dB)
- Range Max: -11.0 dB to 12.0 dB (default 12.0 dB)
- Range Min: -12.0 dB to 11.0 dB (default -12.0 dB)
- Output: -12.0 dB to 12.0 dB (default 0.0 dB)
- Sensitivity: 0.0 to 100.0 (default 50.0)
- Target: -42.0 dB to 0.0 dB (default -14.0 dB)
- Idle: -11.5 to 11.5 (default 0.0)
- Response: Slow to Fast (default Slow)
- Artifacts: 0.0 to 100.0 (default 50.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +8.3 dB on the quiet noise and −3.3 dB on the loud noise; so it turns loud input down by 11.6 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Range Max, -11.0 dB → 12.0 dB: level −11.0 → +8.3 dB; loud-against-quiet gain 0.0 → −11.6 dB
- Range Min, -12.0 dB → 11.0 dB: level +8.3 → +11.0 dB; loud-against-quiet gain −11.6 → 0.0 dB
- Output, -12.0 dB → 12.0 dB: level −3.7 → +20.3 dB
- Spill, -50.0 dB → -3.0 dB: level +8.3 → 0.0 dB; loud-against-quiet gain −11.6 → −3.4 dB
- Target, -42.0 dB → 0.0 dB: level −12.0 → +12.0 dB; loud-against-quiet gain −0.0 → −1.4 dB; hits' peak-to-average +5.7 → +0.1 dB
- Idle, -11.5 → 11.5: hits' peak-to-average +0.6 → +3.3 dB
- No measurable change on this signal: Sensitivity, Response, Artifacts

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Bass Rider Live Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/bass-slapper
tags: ["plugin-knowledge","plugin::waves/bass-slapper","category::instrument","vendor::Waves","fx::VST3i: Bass Slapper Stereo (Waves)","fx::Bass Slapper Stereo","fx::Bass Slapper"]
-->
# Bass Slapper

**Category:** instrument · **Vendor:** Waves

## What it does

Sample-based slap bass instrument with performance articulations and automatic fretboard positioning.

## Usage

- Balance slap and pop articulations in the MIDI part before adding compression or distortion.

## Controls read in REAPER

187 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Slap/Pull: All Pull to All Slap (default A)
- Vintage/Modern: 0.0 to 10.0 (default 5.0)
- Low Boost: 0.0 to 10.0 (default 0.0)
- Sub Octave: 0.0 to 10.0 (default 0.0)
- Release Level: 0.0 to 10.0 (default 5.0)
- EQ Bass: -20.0 to 20.0 (default 0.0)
- EQ Lo Mid: -20.0 to 20.0 (default 0.0)
- EQ Hi Mid: -20.0 to 20.0 (default 0.0)
- EQ Treble: -20.0 to 20.0 (default 0.0)
- Direct: 0.0 to 10.0 (default 7.0)
- Amp: 0.0 to 10.0 (default 8.0)
- Limiter: 0.0 to 10.0 (default 2.0)
- Output: 0.0 to 10.0 (default 6.5)
- Comp Amount: 0.0 to 10.0 (default 3.2)
- Comp Ratio: 0.0 to 10.0 (default 3.0)
- Comp On/Off: Off to On (default On)
- Drive Mix: 0.0 to 10.0 (default 5.1)
- Drive HiGain: LoGn to HiGn (default LoGn)
- Drive Gain: 0.0 to 10.0 (default 5.0)
- Drive On/Off: Off to On (default Off)
- Wah Freq: 0.0 to 10.0 (default 0.5)
- Wah Sens: 0.0 to 10.0 (default 8.1)
- Wah Res: 0.0 to 10.0 (default 6.7)
- Wah Speed: 0.0 to 10.0 (default 5.6)

## Measured in REAPER

One instance playing a MIDI part (C4, C2, C6, then a C–G–E chord, one second each at velocity 100), rendered at 44.1 kHz.

**As loaded:** makes no sound from MIDI notes as loaded (it needs a sample, patch or library first, or other notes).

**Fed the audio test signal instead of notes:** passes the audio through unchanged.

**One control at a time, lowest → highest:**

- Still silent at both ends of: Vintage/Modern, Low Boost, Release Level, EQ Bass, EQ Lo Mid, EQ Hi Mid, EQ Treble, Output, Comp Amount, Comp Ratio, Drive Mix

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3i: Bass Slapper Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/berzerk-distortion
tags: ["plugin-knowledge","plugin::waves/berzerk-distortion","category::saturator","vendor::Waves","fx::VST3: Berzerk Distortion Mono (Waves)","fx::Berzerk Distortion Mono","fx::Berzerk Distortion","fx::VST3: Berzerk Distortion Stereo (Waves)","fx::Berzerk Distortion Stereo"]
-->
# Berzerk Distortion

**Category:** saturator · **Vendor:** Waves

## What it does

Creative distortion processor with multiple distortion characters, feedback and modulation for aggressive sound design.

## Usage

- Start with reduced wet level and monitor output peaks when increasing feedback or drive.

## Controls read in REAPER

177 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- M/S Input: -24.0 dB to 24.0 dB (default 0.0 dB)
- Input: -24.0 dB to 24.0 dB (default 0.0 dB)
- Output: -24.0 dB to 24.0 dB (default 0.0 dB)
- Mix: 0.0 to 100.0 (default 100.0)
- Stereo Mode: Stereo to Sides (default Stereo)
- Blend: 0.0 to 100.0 (default 0.0)
- HD: Off to On (default Off)
- Up/Down: Down to Up (default Down)
- FDBK Sync Mode: Stereo to Left (default Stereo)
- FDBK Level: 0.0 to 100.0 (default 100.0)
- FDBK Low Freq: 20 Hz to 20000 Hz (default 65 Hz)
- FDBK High Freq: 20 Hz to 20000 Hz (default 262 Hz)
- FDBK Low Note: C to B (default C)
- FDBK High Note: C to B (default C)
- FDBK Blend: 0.0 to 100.0 (default 0.0)
- FDBK Speed: 0.1 to 100.0 (default 50.0)
- SideChain: In to Ext (default In)
- FDBK SC Listen: Off to On (default Off)
- FDBK Low/High Link: Off to On (default Off)
- Feedback Type: Sin to In (default Sin)
- Low OCT Down: 0 to 8 (default 2)
- Low OCT Up: 0 to 8 (default 2)
- High OCT Down: 0 to 8 (default 4)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −0.4 dB on the quiet noise and −0.4 dB on the loud noise; tone, relative to its overall level: −3.2 dB below 80 Hz, +1.6 dB 2.5–8 kHz, +1.2 dB 0.8–2.5 kHz, −1.0 dB 80–250 Hz; 4.6 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +3.6 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -24.0 dB → 24.0 dB: level −24.4 → +17.2 dB; loud-against-quiet gain +0.0 → −4.7 dB; distortion 0.22 → 30 %; below 80 Hz −3.2 → −10.3 dB; 80–250 Hz −1.0 → −6.9 dB; hits' peak-to-average +1.9 → −7.5 dB; stereo side 0.0 → +4.6 dB
- Output, -24.0 dB → 24.0 dB: level −24.4 → +23.6 dB
- Mix, 0.0 → 100.0: distortion 0.000 → 4.6 %; below 80 Hz 0.0 → −3.2 dB; 2.5–8 kHz 0.0 → +1.6 dB; hits' peak-to-average 0.0 → +3.6 dB
- Stereo Mode, Stereo → Sides: distortion 4.6 → 0.000 %; below 80 Hz −3.2 → +0.1 dB; 2.5–8 kHz +1.6 → +0.1 dB; hits' peak-to-average +3.6 → 0.0 dB
- Blend, 0.0 → 100.0: level −0.4 → −88.9 dB; loud-against-quiet gain +0.0 → +60.5 dB; distortion 4.6 → 0.31 %; hits' peak-to-average +3.6 → +8.0 dB; highest setting leaves one side silent
- FDBK Blend, 0.0 → 100.0: level −0.4 → +11.0 dB; loud-against-quiet gain +0.0 → −11.9 dB; distortion 4.6 → 7596 %; below 80 Hz −3.2 → −67.5 dB; above 8 kHz +0.4 → −40.8 dB; hits' peak-to-average +3.6 → −7.6 dB; tail 0 → 1380 ms
- No measurable change on this signal: M/S Input, FDBK Sync Mode, FDBK Level, FDBK Low Freq, FDBK High Freq, FDBK Low Note, FDBK High Note, FDBK Speed, Feedback Type, Low OCT Down, Low OCT Up

**With DYN Threshold at 0.4** (so it works on this signal): level −0.4 dB on the quiet noise and −0.4 dB on the loud noise; tone, relative to its overall level: −3.2 dB below 80 Hz, +1.6 dB 2.5–8 kHz, +1.2 dB 0.8–2.5 kHz, −1.0 dB 80–250 Hz; 4.6 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +3.6 dB (peaks sharper or body reduced).

- Output, -24.0 dB → 24.0 dB: level −24.4 → +23.6 dB
- Mix, 0.0 → 100.0: distortion 0.000 → 4.6 %; below 80 Hz 0.0 → −3.2 dB; 2.5–8 kHz 0.0 → +1.6 dB; hits' peak-to-average 0.0 → +3.6 dB
- EQ Low Gain, -12.0 dB → 12.0 dB: level −1.8 → +4.2 dB; 80–250 Hz −9.7 → +5.1 dB; above 8 kHz +1.8 → −4.2 dB; hits' peak-to-average +9.2 → −2.6 dB
- EQ Mid Gain, -12.0 dB → 12.0 dB: level −2.9 → +5.4 dB; 0.8–2.5 kHz −4.9 → +5.2 dB; below 80 Hz −0.8 → −8.8 dB; hits' peak-to-average +2.5 → +4.6 dB
- EQ High Gain, -12.0 dB → 12.0 dB: level −3.0 → +5.8 dB; distortion 3.1 → 6.8 %; 2.5–8 kHz −5.8 → +5.9 dB; below 80 Hz −0.5 → −9.3 dB; hits' peak-to-average −2.1 → +6.7 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Berzerk Distortion Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/brauer-motion
tags: ["plugin-knowledge","plugin::waves/brauer-motion","category::stereo-imager","vendor::Waves","fx::VST3: Brauer Motion Stereo (Waves)","fx::Brauer Motion Stereo","fx::Brauer Motion","fx::VST3: Brauer Motion Mono/Stereo (Waves)","fx::Brauer Motion Mono/Stereo"]
-->
# Brauer Motion

**Category:** stereo-imager · **Vendor:** Waves

## What it does

Creates moving stereo images using interacting panners, modulators, triggers and separate dry/effect dynamics.

## Usage

- Audition on stereo loudspeakers, as the manual specifies, and check that movement leaves the lead intelligible.

## Controls read in REAPER

222 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Panner: Panner 1 to Panner 2 (default Panner 1)
- Link: Off to On (default Off)
- Panner 1 Mode: Sync to Manual (default Sync)
- Panner 2 Mode: Sync to Manual (default Sync)
- Path 1: Classic to X Lights (default Classic)
- Path 2: Classic to X Lights (default Circle)
- Bars 1: None to 32 (default 1)
- Bars 2: None to 32 (default 1)
- Dotted 1: Off to On (default Off)
- Dotted 2: Off to On (default Off)
- Beats 1: None to 1 / 64 (default None)
- Beats 2: None to 1 / 64 (default None)
- Triplet 1: Off to On (default Off)
- Triplet 2: Off to On (default Off)
- Speed 1: 125.00 to 0.05 (default 2.00)
- Speed 2: 125.00 to 0.05 (default 2.00)
- Modulator 1: Sine to Square (default Triangle)
- Modulator 2: Sine to Square (default Saw)
- Input Sensitivity 1: 0.0 to 100.0 (default 30.0)
- Input Sensitivity 2: 0.0 to 100.0 (default 30.0)
- Reverse 1: Off to On (default Off)
- Reverse 2: Off to On (default On)
- Offset 1: 0.0 to 100.0 (default 0.0)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.1 dB on the quiet noise and −2.5 dB on the loud noise; so it turns loud input down by 2.6 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −2.6 dB below 80 Hz; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average +1.5 dB (peaks sharper or body reduced); stereo side level −1.9 dB against the middle (narrower); left/right balance moved −2.4 dB.

**One control at a time, lowest → highest, the rest at their defaults:**

- Panner 1 Mode, Sync → Manual: level +0.1 → +0.7 dB; hits' peak-to-average +1.5 → +3.2 dB; stereo side −1.9 → +2.1 dB; left/right balance −2.5 → +5.2 dB
- Panner 2 Mode, Sync → Manual: level +0.1 → +2.8 dB; loud-against-quiet gain −2.6 → −0.4 dB; stereo side −1.9 → −7.5 dB
- Speed 1, 125.00 → 0.05: stereo side +1.8 → −1.2 dB; left/right balance +4.9 → 0.0 dB
- Speed 2, 125.00 → 0.05: level +2.9 → +0.0 dB; stereo side −5.3 → −1.9 dB
- Pre Delay 1, 0.0 ms → 200.0 ms: level +0.1 → −1.4 dB; loud-against-quiet gain −2.6 → −3.6 dB; stereo side −1.9 → +0.8 dB
- Pre Delay 2, 0.0 ms → 200.0 ms: level +0.1 → −1.5 dB; stereo side −1.9 → +0.1 dB
- Mod Delay On/Off 1, Off → On: level +0.1 → −1.3 dB; 250–800 Hz +0.7 → −1.9 dB; stereo side −1.9 → +0.6 dB
- Mod Delay On/Off 2, Off → On: level +0.1 → −1.2 dB; 250–800 Hz +0.7 → −1.6 dB; below 80 Hz −2.6 → −1.0 dB; stereo side −1.9 → +0.1 dB
- Depth 1, 0.0 % → 100.0 %: level +1.8 → +0.1 dB; stereo side −5.9 → −1.9 dB; left/right balance −0.6 → −2.5 dB
- Depth 2, 0.0 % → 100.0 %: level +3.2 → +0.1 dB; loud-against-quiet gain −0.9 → −2.6 dB; stereo side −7.8 → −1.9 dB
- Width 1, 0.0 → 200.0: stereo side −3.9 → +1.4 dB; left/right balance −0.0 → −4.1 dB
- No measurable change on this signal: Input Sensitivity 1, Input Sensitivity 2, Pulse Width 1, Pulse Width 2, Mod Delay 1, Mod Delay 2

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Brauer Motion Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/butch-vig-vocals
tags: ["plugin-knowledge","plugin::waves/butch-vig-vocals","category::multi-effect","vendor::Waves","fx::VST3: Butch Vig Vocals Mono (Waves)","fx::Butch Vig Vocals Mono","fx::Butch Vig Vocals","fx::VST3: Butch Vig Vocals Stereo (Waves)","fx::Butch Vig Vocals Stereo"]
-->
# Butch Vig Vocals

**Category:** multi-effect · **Vendor:** Waves

## What it does

Butch Vig's vocal processor combines filtering, compression/de-essing, tube and solid-state saturation with focused tone shaping.

## Usage

- Set sensitivity from the loudest phrase, then increase saturation only enough to add the intended edge.

## Controls read in REAPER

150 automatable parameters; 17 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -24.0 dB to 24.0 dB (default 0.0 dB)
- Lows: -10.0 to 10.0 (default 0.0)
- Presence: -10.0 to 10.0 (default 0.0)
- Air: -10.0 to 10.0 (default 0.0)
- Lo Cut: Off to 1000.0 Hz (default Off)
- Mid Dip: Off to 1000.0 Hz (default Off)
- Hi Cut: 1200.0 Hz to Off (default Off)
- Compress: 0.0 % to 100.0 % (default 0.0 %)
- DeEsser: Off to 100.0 % (default Off)
- Focus: Off to 2 KHz (default Off)
- SolidState: Off to 100.0 % (default Off)
- Tube: Off to 100.0 % (default Off)
- Lo Cut Saturation: Off to 1000.0 Hz (default Off)
- Hi Cut Saturation: 1200.0 Hz to Off (default Off)
- Output: -24.0 dB to 24.0 dB (default 0.0 dB)
- MeterSelector: In to Out (default In)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +0.2 dB on the quiet noise and +0.1 dB on the loud noise; tone flat within 1 dB in every band; 0.11 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -24.0 dB → 24.0 dB: level −23.8 → +18.0 dB; loud-against-quiet gain 0.0 → −7.0 dB; distortion 0.007 → 23 %
- Lows, -10.0 → 10.0: level −2.6 → +3.5 dB; 250–800 Hz −6.4 → +4.5 dB; above 8 kHz +2.7 → −3.3 dB
- Presence, -10.0 → 10.0: level −4.3 → +6.1 dB; below 80 Hz +3.9 → −6.1 dB; 2.5–8 kHz −5.3 → +4.2 dB; hits' peak-to-average −1.4 → +6.8 dB
- Air, -10.0 → 10.0: level −1.8 → +4.2 dB; above 8 kHz −8.0 → +5.2 dB; 2.5–8 kHz −5.7 → +1.8 dB; hits' peak-to-average −1.4 → +6.4 dB
- Lo Cut, Off → 1000.0 Hz: level +0.2 → −3.3 dB; below 80 Hz −0.1 → −63.3 dB; 80–250 Hz 0.0 → −41.6 dB; hits' peak-to-average +0.4 → +14.4 dB
- Mid Dip, Off → 1000.0 Hz: distortion 0.11 → 0.055 %
- Hi Cut, 1200.0 Hz → Off: level −2.0 → +0.2 dB; above 8 kHz −53.3 → −0.2 dB; 2.5–8 kHz −29.0 → +0.2 dB; hits' peak-to-average −1.8 → +0.4 dB
- Compress, 0.0 % → 100.0 %: level +0.2 → +10.6 dB; loud-against-quiet gain −0.1 → −9.5 dB; distortion 0.11 → 0.44 %; hits' peak-to-average +0.4 → +6.1 dB
- Output, -24.0 dB → 24.0 dB: level −22.3 → +22.7 dB
- DeEsser, Off → 100.0 %: level +0.2 → −0.5 dB; above 8 kHz −0.2 → −2.0 dB; hits' peak-to-average +0.4 → −1.3 dB
- Focus, Off → 2 KHz: level +0.2 → +2.3 dB; distortion 0.11 → 0.25 %; 0.8–2.5 kHz +0.2 → +2.3 dB
- SolidState, Off → 100.0 %: level +0.2 → +13.4 dB; loud-against-quiet gain −0.1 → −8.6 dB; distortion 0.11 → 28 %; below 80 Hz −0.1 → −13.7 dB; 80–250 Hz 0.0 → −13.4 dB; hits' peak-to-average +0.4 → +2.1 dB; stereo side 0.0 → +1.9 dB
- Tube, Off → 100.0 %: level +0.2 → +9.4 dB; distortion 0.11 → 41 %; below 80 Hz −0.1 → −8.8 dB; 80–250 Hz 0.0 → −8.2 dB; hits' peak-to-average +0.4 → +8.3 dB
- No measurable change on this signal: Lo Cut Saturation, Hi Cut Saturation

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Butch Vig Vocals Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/c1-comp
tags: ["plugin-knowledge","plugin::waves/c1-comp","category::compressor","vendor::Waves","fx::VST3: C1 comp Mono (Waves)","fx::C1 comp Mono","fx::C1 comp","fx::VST3: C1 comp Stereo (Waves)","fx::C1 comp Stereo"]
-->
# C1 comp

**Category:** compressor · **Vendor:** Waves

## What it does

The standalone C1 compressor component provides conventional compression without the full comp-gate chain.

## Usage

- Adjust threshold and recovery to control peaks while retaining the desired attack.

## Controls read in REAPER

142 automatable parameters; 9 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Low/Peak Ref: Low Ref to Peak Ref (default Low Ref)
- Attack: 0.01 ms to 1000.00 ms (default 2.00 ms)
- Release: 1 ms to 10000 ms (default 50 ms)
- PDR Tc: 0 ms to 1000 ms (default 0 ms)
- Ratio: 0.50:1 to -5.00:1 (default 1.00:1)
- Makeup: -40.0 dB to 40.0 dB (default 0.0 dB)
- Output Gain: -40.0 dB to 18.0 dB (default 0.0 dB)
- Threshold: -100.0 dB to 0.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Makeup, -40.0 dB → 40.0 dB: level −40.0 → +40.0 dB; loud-against-quiet gain 0.0 → −2.8 dB; distortion 0.009 → 17 %; hits' peak-to-average 0.0 → −7.6 dB; clipped the test at one end (over +24 dBFS)
- Output Gain, -40.0 dB → 18.0 dB: level −40.0 → +18.0 dB
- No measurable change on this signal: Low/Peak Ref, Attack, Release, Ratio, Threshold, PDR Tc

**With Threshold at -23.8 dB, Ratio at 50.36:1** (so it works on this signal): level −3.0 dB on the quiet noise and −10.9 dB on the loud noise; so it turns loud input down by 8.0 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.056 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +7.8 dB (peaks sharper or body reduced).

- Attack, 0.01 ms → 1000.00 ms: level −6.4 → −0.9 dB; loud-against-quiet gain −9.9 → −2.4 dB; distortion 0.28 → 0.000 %; hits' peak-to-average −3.3 → +0.1 dB
- Release, 1 ms → 10000 ms: level −1.4 → −5.0 dB; loud-against-quiet gain −6.1 → −9.1 dB; distortion 0.86 → 0.000 %; hits' peak-to-average +5.3 → +1.6 dB
- Makeup, -40.0 dB → 40.0 dB: level −43.0 → +37.0 dB; hits' peak-to-average +7.8 → −0.9 dB; clipped the test at one end (over +24 dBFS)
- Output Gain, -40.0 dB → 18.0 dB: level −43.0 → +15.1 dB
- No measurable change on this signal: Low/Peak Ref

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: C1 comp Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/c1-comp-gate
tags: ["plugin-knowledge","plugin::waves/c1-comp-gate","category::gate","vendor::Waves","fx::VST3: C1 comp-gate Mono (Waves)","fx::C1 comp-gate Mono","fx::C1 comp-gate","fx::VST3: C1 comp-gate Stereo (Waves)","fx::C1 comp-gate Stereo"]
-->
# C1 comp-gate

**Category:** gate · **Vendor:** Waves

## What it does

The combined C1 compressor/gate component provides compression and expansion/gating in one dynamics processor.

## Usage

- Set gating gently to retain phrase tails, then tune compressor recovery in the context of the performance.

## Controls read in REAPER

164 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Low/Peak ref: Low Ref to Peak Ref (default Low Ref)
- Gate Hold: 0.01 ms to 5000.00 ms (default 0.01 ms)
- LookAhead: Off to On (default Off)
- Gate Attack: 0.01 ms to 1000.00 ms (default 2.00 ms)
- Gate Release: 1 ms to 10000 ms (default 30 ms)
- Floor: -10.0 N dB to 12.0 dB (default -Inf dB)
- Gate open: -Inf dB to 0.0 dB (default -Inf dB)
- Gate close: -Inf dB to 0.0 dB (default -Inf dB)
- Expander/Gate: Gate to Expander (default Gate)
- Exp Bypass: Off to On (default Off)
- Comp Attack: 0.01 ms to 1000.00 ms (default 2.00 ms)
- Comp Release: 1 ms to 10000 ms (default 50 ms)
- PDR Tc: 0 ms to 1000 ms (default 0 ms)
- Ratio: 0.50:1 to -5.00:1 (default 1.00:1)
- Makeup Gain: -40.0 dB to 40.0 dB (default 0.0 dB)
- Output Gain: -40.0 dB to 18.0 dB (default 0.0 dB)
- Threshold: -100.0 dB to 0.0 dB (default 0.0 dB)
- Comp Bypass: Off to On (default Off)
- In Left Gain: -24.0 dB to 0.0 dB (default 0.0 dB)
- In Right Gain: -24.0 dB to 0.0 dB (default 0.0 dB)
- Filter Type: Low-Pass to Band-Reject (default Low-Pass)
- Filter Freq: 16 Hz to 21357 Hz (default 7179 Hz)
- Filter Q: 0.100 to 0.600 (default 0.600)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Gate Attack, 0.01 ms → 1000.00 ms: level 0.0 → −1.8 dB; loud-against-quiet gain 0.0 → +1.5 dB
- Makeup Gain, -40.0 dB → 40.0 dB: level −40.0 → +27.4 dB; loud-against-quiet gain 0.0 → −11.5 dB; distortion 0.009 → 45 %; hits' peak-to-average 0.0 → −13.2 dB; stereo side 0.0 → +2.3 dB
- Output Gain, -40.0 dB → 18.0 dB: level −40.0 → +18.0 dB; loud-against-quiet gain 0.0 → −4.2 dB; distortion 0.009 → 23 %; hits' peak-to-average 0.0 → −8.5 dB
- In Left Gain, -24.0 dB → 0.0 dB: level −3.0 → 0.0 dB; 80–250 Hz −2.2 → 0.0 dB; 250–800 Hz −2.1 → 0.0 dB; hits' peak-to-average +3.0 → 0.0 dB; stereo side +7.1 → 0.0 dB; left/right balance −24.1 → −0.1 dB
- In Right Gain, -24.0 dB → 0.0 dB: level −3.0 → 0.0 dB; below 80 Hz −2.4 → 0.0 dB; 2.5–8 kHz −2.0 → 0.0 dB; hits' peak-to-average +3.0 → 0.0 dB; stereo side +7.1 → 0.0 dB; left/right balance +23.9 → −0.1 dB
- Key Mode, Stereo → R -> L: level 0.0 → −3.1 dB; below 80 Hz 0.0 → −2.8 dB; 2.5–8 kHz 0.0 → −2.4 dB; hits' peak-to-average 0.0 → +3.0 dB; highest setting leaves one side silent
- No measurable change on this signal: Low/Peak ref, Gate Release, Comp Attack, Comp Release, Ratio, Threshold, Filter Type, Filter Freq, Strap Thresh, Gate Hold, LookAhead

**With Threshold at -23.8 dB, Strap Thresh at -23.8 dB, Ratio at 50.36:1** (so it works on this signal): level −3.0 dB on the quiet noise and −10.9 dB on the loud noise; so it turns loud input down by 8.0 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.056 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +7.8 dB (peaks sharper or body reduced).

- Gate Attack, 0.01 ms → 1000.00 ms: level −3.0 → −4.8 dB; loud-against-quiet gain −8.0 → −6.5 dB
- Comp Attack, 0.01 ms → 1000.00 ms: level −6.4 → −0.9 dB; loud-against-quiet gain −9.9 → −2.4 dB; distortion 0.28 → 0.000 %; hits' peak-to-average −3.3 → +0.1 dB
- Comp Release, 1 ms → 10000 ms: level −1.4 → −5.0 dB; loud-against-quiet gain −6.1 → −9.1 dB; distortion 0.86 → 0.000 %; hits' peak-to-average +5.3 → +1.6 dB
- Makeup Gain, -40.0 dB → 40.0 dB: level −43.0 → +27.1 dB; loud-against-quiet gain −8.0 → −11.6 dB; distortion 0.074 → 42 %; hits' peak-to-average +7.8 → −13.0 dB; stereo side +0.1 → +2.0 dB
- No measurable change on this signal: Gate Release

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: C1 comp-gate Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/c1-comp-sc
tags: ["plugin-knowledge","plugin::waves/c1-comp-sc","category::compressor","vendor::Waves","fx::VST3: C1 comp-sc Mono (Waves)","fx::C1 comp-sc Mono","fx::C1 comp-sc","fx::VST3: C1 comp-sc Stereo (Waves)","fx::C1 comp-sc Stereo"]
-->
# C1 comp-sc

**Category:** compressor · **Vendor:** Waves

## What it does

The C1 compressor component with sidechain filtering supports frequency-selective dynamics detection.

## Usage

- Listen to the detector/filter path before lowering threshold so the intended frequency region drives compression.

## Controls read in REAPER

151 automatable parameters; 18 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Low/Peak Ref: Low Ref to Peak Ref (default Low Ref)
- LookAhead: Off to On (default Off)
- Comp Attack: 0.01 ms to 1000.00 ms (default 2.00 ms)
- Comp Release: 1 ms to 10000 ms (default 50 ms)
- Comp PDR Tc: 0 ms to 1000 ms (default 0 ms)
- Comp Ratio: 0.50:1 to -5.00:1 (default 1.00:1)
- Comp Makeup: -40.0 dB to 40.0 dB (default 0.0 dB)
- Output Gain: -40.0 dB to 18.0 dB (default 0.0 dB)
- Threshold: -100.0 dB to 0.0 dB (default 0.0 dB)
- In Left Gain: -24.0 dB to 0.0 dB (default 0.0 dB)
- In Right Gain: -24.0 dB to 0.0 dB (default 0.0 dB)
- Filter Type: Low-Pass to Band-Reject (default Low-Pass)
- Filter Freq: 16 Hz to 21357 Hz (default 7179 Hz)
- Filter Q: 0.100 to 0.600 (default 0.600)
- Monitor: Audio to Passive (default Audio)
- EQ Mode: Wideband to Split (default Wideband)
- Key Mode: Stereo to R -> L (default Stereo)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Comp Makeup, -40.0 dB → 40.0 dB: level −40.0 → +40.0 dB; loud-against-quiet gain 0.0 → −2.8 dB; distortion 0.009 → 17 %; hits' peak-to-average 0.0 → −7.6 dB; clipped the test at one end (over +24 dBFS)
- Output Gain, -40.0 dB → 18.0 dB: level −40.0 → +18.0 dB
- In Left Gain, -24.0 dB → 0.0 dB: level −3.0 → 0.0 dB; 80–250 Hz −2.2 → 0.0 dB; 250–800 Hz −2.1 → 0.0 dB; hits' peak-to-average +3.0 → 0.0 dB; stereo side +7.1 → 0.0 dB; left/right balance −24.1 → −0.1 dB
- In Right Gain, -24.0 dB → 0.0 dB: level −3.0 → 0.0 dB; below 80 Hz −2.4 → 0.0 dB; 2.5–8 kHz −2.0 → 0.0 dB; hits' peak-to-average +3.0 → 0.0 dB; stereo side +7.1 → 0.0 dB; left/right balance +23.9 → −0.1 dB
- Key Mode, Stereo → R -> L: level 0.0 → −3.1 dB; below 80 Hz 0.0 → −2.8 dB; 2.5–8 kHz 0.0 → −2.4 dB; hits' peak-to-average 0.0 → +3.0 dB; highest setting leaves one side silent
- No measurable change on this signal: Low/Peak Ref, Comp Attack, Comp Release, Comp Ratio, Threshold, Filter Type, Filter Freq, EQ Mode, LookAhead, Comp PDR Tc, Filter Q

**With Threshold at -23.8 dB, Comp Ratio at 50.36:1** (so it works on this signal): level −3.0 dB on the quiet noise and −10.9 dB on the loud noise; so it turns loud input down by 8.0 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.056 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +7.8 dB (peaks sharper or body reduced).

- Comp Attack, 0.01 ms → 1000.00 ms: level −6.4 → −0.9 dB; loud-against-quiet gain −9.9 → −2.4 dB; distortion 0.28 → 0.000 %; hits' peak-to-average −3.3 → +0.1 dB
- Comp Release, 1 ms → 10000 ms: level −1.4 → −5.0 dB; loud-against-quiet gain −6.1 → −9.1 dB; distortion 0.86 → 0.000 %; hits' peak-to-average +5.3 → +1.6 dB
- Comp Makeup, -40.0 dB → 40.0 dB: level −43.0 → +37.0 dB; hits' peak-to-average +7.8 → −0.9 dB; clipped the test at one end (over +24 dBFS)
- Output Gain, -40.0 dB → 18.0 dB: level −43.0 → +15.1 dB
- In Left Gain, -24.0 dB → 0.0 dB: level −5.3 → −3.0 dB; 80–250 Hz −2.2 → −0.1 dB; 250–800 Hz −2.1 → 0.0 dB; hits' peak-to-average +10.8 → +7.8 dB; stereo side +7.1 → +0.1 dB; left/right balance −24.1 → −0.1 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: C1 comp-sc Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/c1-gate
tags: ["plugin-knowledge","plugin::waves/c1-gate","category::gate","vendor::Waves","fx::VST3: C1 gate Mono (Waves)","fx::C1 gate Mono","fx::C1 gate","fx::VST3: C1 gate Stereo (Waves)","fx::C1 gate Stereo"]
-->
# C1 gate

**Category:** gate · **Vendor:** Waves

## What it does

The standalone C1 gate/expander component reduces low-level material using its dynamics section.

## Usage

- Use expansion or limited attenuation when a hard gate would truncate decay or quiet notes.

## Controls read in REAPER

142 automatable parameters; 9 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Gate/Expander: Gate to Expander (default Gate)
- Hold: 0.01 ms to 5000.00 ms (default 0.01 ms)
- Attack: 0.01 ms to 1000.00 ms (default 2.00 ms)
- Release: 1 ms to 10000 ms (default 30 ms)
- Floor: -10.0 N dB to 12.0 dB (default -Inf dB)
- Gate Open: -Inf dB to 0.0 dB (default -Inf dB)
- Gate Close: -Inf dB to 0.0 dB (default -Inf dB)
- Output Gain: -40.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** passes the signal unchanged (difference below −80 dB).

**One control at a time, lowest → highest, the rest at their defaults:**

- Attack, 0.01 ms → 1000.00 ms: level 0.0 → −2.5 dB; loud-against-quiet gain 0.0 → +2.0 dB
- Output Gain, -40.0 dB → 18.0 dB: level −40.0 → +18.0 dB
- Gate Open, -Inf dB → 0.0 dB: silent at its highest setting
- No measurable change on this signal: Release, Gate/Expander, Hold, Floor, Gate Close

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: C1 gate Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/c360
tags: ["plugin-knowledge","plugin::waves/c360","category::compressor","vendor::Waves","fx::VST3: C360 5.0 (Waves) (5ch)","fx::C360 5.0","fx::C360","fx::VST3: C360 5.1 (Waves) (6ch)","fx::C360 5.1"]
-->
# C360

**Category:** compressor · **Vendor:** Waves

## What it does

Surround soft-knee compressor with flexible channel linking, lookahead and automatic release behavior. The component name specifies its 5.0 channel layout. Surround soft-knee compressor with flexible channel linking, lookahead and automatic release behavior. The component name specifies its 5.1 channel layout.

## Usage

- Choose linked channel groups to preserve the intended surround image, then monitor gain reduction across the loudest passage.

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

- Thresh L, -48.0 dB → 0.0 dB: level +16.6 → 0.0 dB; loud-against-quiet gain −12.2 → 0.0 dB; hits' peak-to-average −6.9 → 0.0 dB
- Thresh R, -48.0 dB → 0.0 dB: level +16.6 → 0.0 dB; loud-against-quiet gain −12.2 → 0.0 dB; hits' peak-to-average −6.9 → 0.0 dB
- Thresh C, -48.0 dB → 0.0 dB: level +16.6 → 0.0 dB; loud-against-quiet gain −12.2 → 0.0 dB; hits' peak-to-average −6.9 → 0.0 dB
- Thresh LS, -48.0 dB → 0.0 dB: level +16.6 → 0.0 dB; loud-against-quiet gain −12.2 → 0.0 dB; hits' peak-to-average −6.9 → 0.0 dB
- Thresh RS, -48.0 dB → 0.0 dB: level +16.6 → 0.0 dB; loud-against-quiet gain −12.2 → 0.0 dB; hits' peak-to-average −6.9 → 0.0 dB
- Ceiling L, -48.0 dB → 0.0 dB: level −48.0 → 0.0 dB
- Ceiling R, -48.0 dB → 0.0 dB: level −48.0 → 0.0 dB
- Ceiling C, -48.0 dB → 0.0 dB: level −48.0 → 0.0 dB
- Ceiling LS, -48.0 dB → 0.0 dB: level −48.0 → 0.0 dB
- Ceiling RS, -48.0 dB → 0.0 dB: level −48.0 → 0.0 dB
- No measurable change on this signal: Dither

**With Thresh L at -24.1 dB, Thresh R at -24.1 dB, Thresh C at -24.1 dB, Thresh LS at -24.1 dB, Thresh RS at -24.1 dB** (so it works on this signal): level +14.6 dB on the quiet noise and +4.3 dB on the loud noise; so it turns loud input down by 10.3 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); drum hits' peak-to-average −6.4 dB (peaks reduced or body raised).

- Ceiling L, -48.0 dB → 0.0 dB: level −33.4 → +14.6 dB
- Ceiling R, -48.0 dB → 0.0 dB: level −33.4 → +14.6 dB
- Ceiling C, -48.0 dB → 0.0 dB: level −33.4 → +14.6 dB
- Ceiling LS, -48.0 dB → 0.0 dB: level −33.4 → +14.6 dB
- Ceiling RS, -48.0 dB → 0.0 dB: level −33.4 → +14.6 dB

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: C360 5.0 (Waves) (5ch)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/c4
tags: ["plugin-knowledge","plugin::waves/c4","category::multiband","vendor::Waves","fx::VST3: C4 Mono (Waves)","fx::C4 Mono","fx::C4","fx::VST3: C4 Stereo (Waves)","fx::C4 Stereo"]
-->
# C4

**Category:** multiband · **Vendor:** Waves

## What it does

Four-band dynamics processor combining crossover-based compression/expansion, fixed band gain and bounded dynamic gain ranges.

## Usage

- Identify the problem band and keep its range modest before applying processing across all four bands.

## Controls read in REAPER

170 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Release: ARC to Manual (default ARC)
- Behavior: Electro to Opto (default Electro)
- Knee: Soft to Hard (default 0.50)
- Output Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Low Crossover: 16 Hz to 21357 Hz (default 92 Hz)
- Mid Crossover: 16 Hz to 21357 Hz (default 4000 Hz)
- High Crossover: 16 Hz to 21357 Hz (default 11071 Hz)
- Crossover Q: 0.10 to 0.75 (default 0.60)
- Band 1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Range: -24.0 dB to 18.0 dB (default -8.0 dB)
- Band 1 Attack: 0.50 ms to 500.00 ms (default 34.99 ms)
- Band 1 Release: 5.00 ms to 5000.00 ms (default 40.27 ms)
- Band 1 Solo: Off to Solo (default Off)
- Band 1 Bypass: Off to Bypass (default Off)
- Band 1 Thresh: -80.0 dB to 0.0 dB (default -27.0 dB)
- Band 2 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 2 Range: -24.0 dB to 18.0 dB (default -8.0 dB)
- Band 2 Attack: 0.50 ms to 500.00 ms (default 16.03 ms)
- Band 2 Release: 5.00 ms to 5000.00 ms (default 25.00 ms)
- Band 2 Solo: Off to Solo (default Off)
- Band 2 Bypass: Off to Bypass (default Off)
- Band 2 Thresh: -80.0 dB to 0.0 dB (default -19.2 dB)
- Band 3 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level −1.3 dB on the quiet noise and −4.1 dB on the loud noise; so it turns loud input down by 2.9 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −2.0 dB above 8 kHz; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Knee, Soft → Hard: level −1.8 → −0.9 dB
- Output Gain, -18.0 dB → 18.0 dB: level −19.3 → +16.8 dB
- Low Crossover, 16 Hz → 21357 Hz: delay 5 → 68 samples
- Mid Crossover, 16 Hz → 21357 Hz: level −3.1 → −1.3 dB; below 80 Hz +2.4 → +0.7 dB; delay 377 → 4 samples
- High Crossover, 16 Hz → 21357 Hz: above 8 kHz −3.2 → −1.6 dB; hits' peak-to-average −1.6 → +1.0 dB
- Band 1 Gain, -18.0 dB → 18.0 dB: level −2.7 → +10.0 dB; below 80 Hz −9.5 → +6.5 dB; 2.5–8 kHz +0.9 → −11.8 dB; hits' peak-to-average +7.3 → −1.6 dB; delay 5 → 189 samples
- Band 1 Range, -24.0 dB → 18.0 dB: level −1.7 → −0.9 dB; loud-against-quiet gain −3.4 → +0.4 dB; below 80 Hz −0.9 → +1.6 dB; hits' peak-to-average +0.6 → −2.7 dB
- Band 1 Attack, 0.50 ms → 500.00 ms: hits' peak-to-average +1.4 → −2.0 dB
- Band 1 Thresh, -80.0 dB → 0.0 dB: level −2.3 → −1.1 dB; below 80 Hz −4.2 → +1.0 dB; hits' peak-to-average +0.8 → −2.2 dB
- Band 2 Gain, -18.0 dB → 18.0 dB: level −5.7 → +13.8 dB; above 8 kHz +2.3 → −15.8 dB; 250–800 Hz −12.4 → +3.1 dB; hits' peak-to-average −0.2 → +1.4 dB; delay 199 → 5 samples
- Band 2 Range, -24.0 dB → 18.0 dB: level −3.0 → +0.3 dB; loud-against-quiet gain −4.0 → +5.1 dB; above 8 kHz −0.3 → −3.5 dB; 250–800 Hz −1.6 → +1.2 dB
- Band 2 Attack, 0.50 ms → 500.00 ms: level −1.6 → −1.0 dB
- Band 2 Thresh, -80.0 dB → 0.0 dB: level −4.2 → −0.7 dB; 250–800 Hz −3.7 → +0.6 dB; 0.8–2.5 kHz −3.2 → +0.5 dB
- Band 3 Gain, -18.0 dB → 18.0 dB: level −2.0 → +6.2 dB; 2.5–8 kHz −4.3 → +5.2 dB; below 80 Hz +1.5 → −6.7 dB; hits' peak-to-average −1.6 → +11.0 dB; delay 165 → 5 samples
- No measurable change on this signal: Release, Band 1 Release, Band 2 Release

**With Band 1 Thresh at -24.1 dB, Band 2 Thresh at -24.1 dB, Band 3 Thresh at -24.1 dB, Band 4 Thresh at -24.1 dB** (so it works on this signal): level −1.4 dB on the quiet noise and −4.1 dB on the loud noise; so it turns loud input down by 2.7 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

- Knee, Soft → Hard: level −1.8 → −1.2 dB
- Output Gain, -18.0 dB → 18.0 dB: level −19.4 → +16.6 dB
- Band 1 Gain, -18.0 dB → 18.0 dB: level −2.8 → +10.1 dB; loud-against-quiet gain −3.0 → −1.9 dB; below 80 Hz −10.0 → +6.6 dB; 0.8–2.5 kHz +0.8 → −12.1 dB; hits' peak-to-average +7.6 → −1.8 dB; delay 5 → 199 samples
- Band 1 Range, -24.0 dB → 18.0 dB: loud-against-quiet gain −3.5 → −0.5 dB; hits' peak-to-average +0.6 → −2.5 dB
- No measurable change on this signal: Release

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: C4 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/c6
tags: ["plugin-knowledge","plugin::waves/c6","category::multiband","vendor::Waves","fx::VST3: C6 Mono (Waves)","fx::C6 Mono","fx::C6","fx::VST3: C6 Stereo (Waves)","fx::C6 Stereo"]
-->
# C6

**Category:** multiband · **Vendor:** Waves

## What it does

Six-band dynamics processor combining four crossover bands with two freely tunable floating bands.

## Usage

- Use floating bands for localized resonances and keep crossover-band processing gentle to preserve balance.

## Controls read in REAPER

188 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Output Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Release: ARC to Manual (default Manual)
- Behavior: Electro to Opto (default Opto)
- Knee: Soft to Hard (default 0.50)
- Low Crossover: 16 Hz to 21357 Hz (default 92 Hz)
- Mid Crossover: 16 Hz to 21357 Hz (default 4000 Hz)
- High Crossover: 16 Hz to 21357 Hz (default 11071 Hz)
- Crossover Q: 0.10 to 0.75 (default 0.60)
- Band 1 Solo: Off to Solo (default Off)
- Band 1 Bypass: Off to Bypass (default Off)
- Band 1 Threshold: -80.0 dB to 0.0 dB (default 0.0 dB)
- Band 1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Range: -24.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Attack: 0.50 ms to 500.00 ms (default 16.03 ms)
- Band 1 Release: 5.00 ms to 5000.00 ms (default 160.31 ms)
- Band 1 Q: 0.35 to 60.00 (default 1.65)
- Band 1 Frequency: 16 Hz to 21357 Hz (default 1000 Hz)
- Band 2 Solo: Off to Solo (default Off)
- Band 2 Bypass: Off to Bypass (default Off)
- Band 2 Threshold: -80.0 dB to 0.0 dB (default 0.0 dB)
- Band 2 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 2 Range: -24.0 dB to 18.0 dB (default -8.0 dB)
- Band 2 Attack: 0.50 ms to 500.00 ms (default 34.99 ms)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Output Gain, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB
- Low Crossover, 16 Hz → 21357 Hz: delay 5 → 68 samples
- High Crossover, 16 Hz → 21357 Hz: hits' peak-to-average −1.5 → +0.6 dB
- Band 1 Gain, -18.0 dB → 18.0 dB: level −0.9 → +7.6 dB; 0.8–2.5 kHz −4.1 → +6.2 dB; below 80 Hz +0.9 → −7.6 dB; hits' peak-to-average −1.4 → +1.7 dB; delay 5 → 24 samples
- Band 2 Threshold, -80.0 dB → 0.0 dB: level −0.9 → −0.0 dB; below 80 Hz −5.2 → 0.0 dB; hits' peak-to-average +1.5 → −1.0 dB
- Band 2 Gain, -18.0 dB → 18.0 dB: level −1.2 → +10.5 dB; below 80 Hz −10.3 → +6.5 dB; 2.5–8 kHz +1.2 → −10.5 dB; hits' peak-to-average +7.7 → −2.5 dB; delay 5 → 199 samples
- No measurable change on this signal: Release, Knee, Mid Crossover, Band 1 Threshold, Band 1 Range, Band 1 Attack, Band 1 Release, Band 1 Frequency, Band 2 Range, Band 2 Attack, Band 2 Release

**With Band 1 Threshold at -24.1 dB, Band 2 Threshold at -24.1 dB, Band 3 Threshold at -24.1 dB, Band 4 Threshold at -24.1 dB, Band 5 Threshold at -24.1 dB, Band 6 Threshold at -24.1 dB** (so it works on this signal): level −1.6 dB on the quiet noise and −4.2 dB on the loud noise; so it turns loud input down by 2.6 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

- Output Gain, -18.0 dB → 18.0 dB: level −19.6 → +16.4 dB
- Knee, Soft → Hard: level −2.0 → −1.4 dB
- Band 1 Gain, -18.0 dB → 18.0 dB: level −2.4 → +5.6 dB; 0.8–2.5 kHz −4.8 → +6.1 dB; below 80 Hz +1.5 → −6.4 dB; hits' peak-to-average −0.8 → +2.2 dB; delay 5 → 24 samples
- Band 1 Range, -24.0 dB → 18.0 dB: level −2.1 → −1.1 dB; loud-against-quiet gain −2.7 → −0.5 dB; 0.8–2.5 kHz −3.0 → +1.1 dB
- No measurable change on this signal: Release

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: C6 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/c6-sidechain
tags: ["plugin-knowledge","plugin::waves/c6-sidechain","category::multiband","vendor::Waves","fx::VST3: C6-SideChain Mono (Waves)","fx::C6-SideChain Mono","fx::C6-SideChain","fx::VST3: C6-SideChain Stereo (Waves)","fx::C6-SideChain Stereo"]
-->
# C6-SideChain

**Category:** multiband · **Vendor:** Waves

## What it does

Six-band dynamics processor combining four crossover bands with two freely tunable floating bands. SideChain component exposes external sidechain-driven band processing.

## Usage

- Use floating bands for localized resonances and keep crossover-band processing gentle to preserve balance.

## Controls read in REAPER

195 automatable parameters; 24 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Output Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Release: ARC to Manual (default Manual)
- Behavior: Electro to Opto (default Opto)
- Knee: Soft to Hard (default 0.50)
- Low Crossover: 16 Hz to 21357 Hz (default 92 Hz)
- Mid Crossover: 16 Hz to 21357 Hz (default 4000 Hz)
- High Crossover: 16 Hz to 21357 Hz (default 11071 Hz)
- Crossover Q: 0.10 to 0.75 (default 0.60)
- Band 1 Solo: Off to Solo (default Off)
- Band 1 Bypass: Off to Bypass (default Off)
- Band 1 Threshold: -80.0 dB to 0.0 dB (default 0.0 dB)
- Band 1 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Range: -24.0 dB to 18.0 dB (default 0.0 dB)
- Band 1 Attack: 0.50 ms to 500.00 ms (default 16.03 ms)
- Band 1 Release: 5.00 ms to 5000.00 ms (default 160.31 ms)
- Band 1 SC: Internal to External (default Internal)
- Band 1 Q: 0.35 to 60.00 (default 1.65)
- Band 1 Frequency: 16 Hz to 21357 Hz (default 1000 Hz)
- Band 2 Solo: Off to Solo (default Off)
- Band 2 Bypass: Off to Bypass (default Off)
- Band 2 Threshold: -80.0 dB to 0.0 dB (default 0.0 dB)
- Band 2 Gain: -18.0 dB to 18.0 dB (default 0.0 dB)
- Band 2 Range: -24.0 dB to 18.0 dB (default -8.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Output Gain, -18.0 dB → 18.0 dB: level −18.0 → +18.0 dB
- Low Crossover, 16 Hz → 21357 Hz: delay 5 → 68 samples
- High Crossover, 16 Hz → 21357 Hz: hits' peak-to-average −1.5 → +0.6 dB
- Band 1 Gain, -18.0 dB → 18.0 dB: level −0.9 → +7.6 dB; 0.8–2.5 kHz −4.1 → +6.2 dB; below 80 Hz +0.9 → −7.6 dB; hits' peak-to-average −1.4 → +1.7 dB; delay 5 → 24 samples
- Band 2 Threshold, -80.0 dB → 0.0 dB: level −0.9 → −0.0 dB; below 80 Hz −5.2 → 0.0 dB; hits' peak-to-average +1.5 → −1.0 dB
- Band 2 Gain, -18.0 dB → 18.0 dB: level −1.2 → +10.5 dB; below 80 Hz −10.3 → +6.5 dB; 2.5–8 kHz +1.2 → −10.5 dB; hits' peak-to-average +7.7 → −2.5 dB; delay 5 → 199 samples
- No measurable change on this signal: Release, Knee, Mid Crossover, Band 1 Threshold, Band 1 Range, Band 1 Attack, Band 1 Release, Band 1 Frequency, Band 2 Range, Band 2 Attack, Band 2 Release

**With Band 1 Threshold at -24.1 dB, Band 2 Threshold at -24.1 dB, Band 3 Threshold at -24.1 dB, Band 4 Threshold at -24.1 dB, Band 5 Threshold at -24.1 dB, Band 6 Threshold at -24.1 dB** (so it works on this signal): level −1.6 dB on the quiet noise and −4.2 dB on the loud noise; so it turns loud input down by 2.6 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

- Output Gain, -18.0 dB → 18.0 dB: level −19.6 → +16.4 dB
- Knee, Soft → Hard: level −2.0 → −1.4 dB
- Band 1 Gain, -18.0 dB → 18.0 dB: level −2.4 → +5.6 dB; 0.8–2.5 kHz −4.8 → +6.1 dB; below 80 Hz +1.5 → −6.4 dB; hits' peak-to-average −0.8 → +2.2 dB; delay 5 → 24 samples
- Band 1 Range, -24.0 dB → 18.0 dB: level −2.1 → −1.1 dB; loud-against-quiet gain −2.7 → −0.5 dB; 0.8–2.5 kHz −3.0 → +1.1 dB
- No measurable change on this signal: Release

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: C6-SideChain Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/center
tags: ["plugin-knowledge","plugin::waves/center","category::stereo-imager","vendor::Waves","fx::VST3: Center Stereo (Waves)","fx::Center Stereo","fx::Center"]
-->
# Center

**Category:** stereo-imager · **Vendor:** Waves

## What it does

Separates a stereo signal's perceived center and side content for independent level and tonal balance adjustment.

## Usage

- Use small center/side changes and confirm mono compatibility and lead-vocal balance.

## Controls read in REAPER

140 automatable parameters; 7 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Center: Off to 6.0 dB (default 0.0 dB)
- Sides: Off to 6.0 dB (default 0.0 dB)
- Low: 0.0 to 100.0 (default 50.0)
- High: 0.0 to 100.0 (default 50.0)
- Punch: 0.0 to 100.0 (default 50.0)
- Master Gain: -24.0 dB to 6.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level unchanged; tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %); output no longer lines up with the input (pitch, time or heavy processing).

**One control at a time, lowest → highest, the rest at their defaults:**

- Master Gain, -24.0 dB → 6.0 dB: level −24.0 → +6.0 dB
- Center, Off → 6.0 dB: level −5.4 → +3.9 dB; 0.8–2.5 kHz −12.0 → +1.5 dB; 2.5–8 kHz −8.1 → +1.1 dB; hits' peak-to-average −2.6 → +1.0 dB; stereo side +7.8 → −4.3 dB
- Sides, Off → 6.0 dB: level −4.1 → +3.4 dB; below 80 Hz −4.9 → +0.9 dB; 0.8–2.5 kHz +2.9 → −2.3 dB; hits' peak-to-average +3.7 → −1.9 dB; stereo side −52.1 → +3.3 dB; delay 15 → 288 samples
- No measurable change on this signal: Low, High, Punch

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: Center Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cla-2a
tags: ["plugin-knowledge","plugin::waves/cla-2a","category::compressor","vendor::Waves","fx::VST3: CLA-2A Mono (Waves)","fx::CLA-2A Mono","fx::CLA-2A","fx::VST3: CLA-2A Stereo (Waves)","fx::CLA-2A Stereo"]
-->
# CLA-2A

**Category:** compressor · **Vendor:** Waves

## What it does

Models the tube Teletronix-style optical leveling amplifier, with program-dependent reduction and release behavior.

## Usage

- Set peak reduction for smooth phrase leveling, then match gain and listen for pumping on sustained notes.

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Gain: 0.00 to 100.00 (default 40.00)
- Peak Reduction: 0.00 to 100.00 (default 46.00)
- Comp/Limiter: Comp to Limit (default Comp)
- Hi Freq: 0.0 to 100.0 (default 50.0)
- Analog: 50Hz to Off (default Off)
- VU Display: In to Out (default GR)
- Mix: 0.0 % to 100.0 % (default 100.0 %)
- Trim: -18.0 dB to 18.0 dB (default 0.0 dB)
- Auto Makeup: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +8.1 dB on the quiet noise and +2.4 dB on the loud noise; so it turns loud input down by 5.7 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.33 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +1.6 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Gain, 0.00 → 100.00: level −51.8 → +38.4 dB; distortion 0.039 → 4.4 %; hits' peak-to-average +1.4 → −4.7 dB; clipped the test at one end (over +24 dBFS)
- Hi Freq, 0.0 → 100.0: level +8.3 → +7.2 dB; loud-against-quiet gain −3.4 → −6.5 dB; hits' peak-to-average +1.1 → +3.0 dB
- Mix, 0.0 % → 100.0 %: level 0.0 → +8.1 dB; loud-against-quiet gain 0.0 → −5.7 dB; distortion 0.000 → 0.33 %; hits' peak-to-average 0.0 → +1.6 dB
- Peak Reduction, 0.00 → 100.00: level +8.3 → −10.1 dB; loud-against-quiet gain +0.1 → −7.6 dB; above 8 kHz −0.5 → +2.4 dB; below 80 Hz 0.0 → −2.0 dB; hits' peak-to-average −0.1 → +13.2 dB
- Analog, 50Hz → Off: noise with no input -89 → -216 dBFS
- Trim, -18.0 dB → 18.0 dB: level −9.9 → +26.1 dB
- No measurable change on this signal: Auto Makeup, Comp/Limiter

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA-2A Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cla-3a
tags: ["plugin-knowledge","plugin::waves/cla-3a","category::compressor","vendor::Waves","fx::VST3: CLA-3A Mono (Waves)","fx::CLA-3A Mono","fx::CLA-3A","fx::VST3: CLA-3A Stereo (Waves)","fx::CLA-3A Stereo"]
-->
# CLA-3A

**Category:** compressor · **Vendor:** Waves

## What it does

Models the solid-state LA-3A-style optical compressor and its program-dependent dynamics behavior.

## Usage

- Adjust peak reduction gradually and judge sustained notes as well as attacks before matching output gain.

## Controls read in REAPER

143 automatable parameters; 10 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Gain: 0.00 to 10.00 (default 5.50)
- Peak Reduction: 0.00 to 10.00 (default 4.00)
- VU Display: In to Out (default GR)
- Comp/Limiter: Comp to Limit (default Comp)
- Analog: 50Hz to Off (default Off)
- Hi Freq: 0.0 to 100.0 (default 50.0)
- Mix: 0.0 % to 100.0 % (default 100.0 %)
- Trim: -18.0 dB to 18.0 dB (default 0.0 dB)
- Auto Makeup: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +7.2 dB on the quiet noise and +6.0 dB on the loud noise; so it turns loud input down by 1.2 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; no harmonic distortion on the 1 kHz sine (below 0.01 %).

**One control at a time, lowest → highest, the rest at their defaults:**

- Gain, 0.00 → 10.00: level −20.3 → +29.8 dB; clipped the test at one end (over +24 dBFS)
- Hi Freq, 0.0 → 100.0: loud-against-quiet gain −3.6 → −0.9 dB
- Mix, 0.0 % → 100.0 %: level 0.0 → +7.2 dB; loud-against-quiet gain 0.0 → −1.2 dB
- Peak Reduction, 0.00 → 10.00: level +7.2 → −5.2 dB; loud-against-quiet gain +0.0 → −8.6 dB; distortion 0.005 → 0.19 %; hits' peak-to-average +0.8 → +10.8 dB
- Analog, 50Hz → Off: noise with no input -87 → -216 dBFS
- Trim, -18.0 dB → 18.0 dB: level −10.8 → +25.2 dB
- No measurable change on this signal: Auto Makeup, Comp/Limiter

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA-3A Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cla-76
tags: ["plugin-knowledge","plugin::waves/cla-76","category::compressor","vendor::Waves","fx::VST3: CLA-76 Mono (Waves)","fx::CLA-76 Mono","fx::CLA-76","fx::VST3: CLA-76 Stereo (Waves)","fx::CLA-76 Stereo"]
-->
# CLA-76

**Category:** compressor · **Vendor:** Waves

## What it does

Models two revisions of the classic FET limiting amplifier, including Bluey and Blacky characters and fast attack/release controls.

## Usage

- Remember the time knobs follow the modeled hardware convention; audition attack preservation and recovery before adding more input drive.

## Controls read in REAPER

146 automatable parameters; 13 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Input: -Inf dB to 0.0 dB (default -30.0 dB)
- Output: -Inf dB to 0.0 dB (default -18.0 dB)
- Attack: 1.00 to 7.00 (default 3.00)
- Release: 1.00 to 7.00 (default 4.00)
- Ratio: 20 to All (default 4)
- Analog: 50Hz to Off (default Off)
- Revision: Bluey to Blacky (default Blacky)
- Meter: GR to Out (default GR)
- Comp Off: Cmp On to Cmp Off (default Cmp On)
- Mix: 0.0 % to 100.0 % (default 100.0 %)
- Trim: -18.0 dB to 18.0 dB (default 0.0 dB)
- Auto Makeup: Off to On (default Off)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +5.8 dB on the quiet noise and −2.3 dB on the loud noise; so it turns loud input down by 8.1 dB more than quiet input (compression, limiting or clipping); tone flat within 1 dB in every band; 0.31 % harmonic distortion on the 1 kHz sine; drum hits' peak-to-average +2.4 dB (peaks sharper or body reduced).

**One control at a time, lowest → highest, the rest at their defaults:**

- Input, -Inf dB → 0.0 dB: silent at its lowest setting
- Output, -Inf dB → 0.0 dB: level −55.8 → +18.2 dB
- Release, 1.00 → 7.00: loud-against-quiet gain −8.5 → −6.9 dB
- Ratio, 20 → All: level +6.1 → +7.4 dB; loud-against-quiet gain −7.2 → −9.8 dB; hits' peak-to-average +2.5 → +7.2 dB
- Mix, 0.0 % → 100.0 %: level 0.0 → +5.8 dB; loud-against-quiet gain 0.0 → −8.1 dB; distortion 0.000 → 0.31 %; hits' peak-to-average 0.0 → +2.4 dB
- Analog, 50Hz → Off: noise with no input -84 → -216 dBFS
- Revision, Bluey → Blacky: loud-against-quiet gain −9.4 → −8.1 dB; above 8 kHz −2.0 → −0.3 dB; hits' peak-to-average +4.1 → +2.4 dB
- Comp Off, Cmp On → Cmp Off: loud-against-quiet gain −8.1 → +0.0 dB; hits' peak-to-average +2.4 → +0.4 dB
- Trim, -18.0 dB → 18.0 dB: level −12.2 → +23.8 dB
- No measurable change on this signal: Attack, Auto Makeup

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA-76 Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).

<!-- lorekit-record
key: plugins::waves/cla-bass
tags: ["plugin-knowledge","plugin::waves/cla-bass","category::multi-effect","vendor::Waves","fx::VST3: CLA Bass Stereo (Waves)","fx::CLA Bass Stereo","fx::CLA Bass","fx::VST3: CLA Bass Mono/Stereo (Waves)","fx::CLA Bass Mono/Stereo"]
-->
# CLA Bass

**Category:** multi-effect · **Vendor:** Waves

## What it does

Chris Lord-Alge bass processor with tone, compression, distortion and spatial-effect sections tailored to bass mixing.

## Usage

- Set input sensitivity from the loudest passage; add effects individually while preserving the fundamental.

## Controls read in REAPER

149 automatable parameters; 15 listed here. Each line gives the readout at the bottom and top of the control's travel, then its default.

- Bypass: Off to On (default Off)
- Bass Color: Bypass to Upper (default Sub)
- Treble Color: Bypass to Cut (default Honk)
- Compress Color: Bypass to Wall (default Push)
- Distortion Color: Mute to Rip (default Growl)
- Sub Color: Mute to ON (default ON)
- Pitch Color: Mute to Spreader (default Chorus)
- Sensitivity: -10.0 dB to 10.0 dB (default 0.0 dB)
- Bass: -10.0 to 10.0 (default 0.0)
- Treble: -10.0 to 10.0 (default 0.0)
- Compress: -10.0 to 10.0 (default 0.0)
- Sub: -10.0 to 10.0 (default 0.0)
- Distortion: -10.0 to 10.0 (default 0.0)
- Pitch: -10.0 to 10.0 (default 0.0)
- Output: -10.0 dB to 10.0 dB (default 0.0 dB)

## Measured in REAPER

One instance on a track playing a test signal (pink noise at −28 and −16 dBFS RMS, a 1 kHz sine at −12 dBFS, four drum-like hits peaking at −6 dBFS, then silence), rendered at 44.1 kHz and compared with the unprocessed signal.

**At its defaults:** level +7.2 dB on the quiet noise and +1.2 dB on the loud noise; so it turns loud input down by 6.0 dB more than quiet input (compression, limiting or clipping); tone, relative to its overall level: −3.3 dB 250–800 Hz, −3.3 dB above 8 kHz, +1.9 dB 0.8–2.5 kHz, −1.5 dB 80–250 Hz; 2.0 % harmonic distortion on the 1 kHz sine.

**One control at a time, lowest → highest, the rest at their defaults:**

- Compress Color, Bypass → Wall: level +1.4 → +4.2 dB; loud-against-quiet gain −0.3 → −3.9 dB
- Distortion Color, Mute → Rip: level +7.5 → +10.5 dB; loud-against-quiet gain −6.0 → −7.5 dB; distortion 0.33 → 6.2 %; above 8 kHz −3.6 → −6.7 dB; below 80 Hz +0.8 → −1.5 dB; noise with no input -101 → -91 dBFS
- Sub Color, Mute → ON: below 80 Hz −0.4 → +1.1 dB
- Sensitivity, -10.0 dB → 10.0 dB: level −2.1 → +12.5 dB; loud-against-quiet gain −0.9 → −9.6 dB; 250–800 Hz −5.6 → −2.6 dB; hits' peak-to-average +0.0 → +1.8 dB
- Bass, -10.0 → 10.0: level +6.0 → +10.1 dB; loud-against-quiet gain −5.1 → −8.2 dB; below 80 Hz −3.7 → +4.7 dB; above 8 kHz −2.1 → −6.6 dB; hits' peak-to-average +6.7 → −2.0 dB
- Treble, -10.0 → 10.0: level +6.0 → +10.0 dB; loud-against-quiet gain −4.9 → −8.7 dB; 250–800 Hz −8.0 → +2.0 dB; above 8 kHz −2.2 → −6.8 dB
- Compress, -10.0 → 10.0: level +0.1 → +11.5 dB; loud-against-quiet gain −1.2 → −9.3 dB; 250–800 Hz −5.1 → −2.7 dB; hits' peak-to-average −0.2 → +1.4 dB; noise with no input -108 → -94 dBFS
- Pitch, -10.0 → 10.0: level +6.8 → +10.4 dB; below 80 Hz +1.5 → −2.2 dB; 80–250 Hz −1.3 → −3.8 dB; hits' peak-to-average +0.6 → +3.4 dB; stereo side −0.3 → +5.1 dB
- Output, -10.0 dB → 10.0 dB: level −2.9 → +17.1 dB; noise with no input -110 → -90 dBFS
- Sub, -10.0 → 10.0: level +6.8 → +10.2 dB; below 80 Hz −0.2 → +5.3 dB; above 8 kHz −2.9 → −6.4 dB; hits' peak-to-average +0.5 → −4.3 dB; stereo side +1.0 → −2.6 dB
- Distortion, -10.0 → 10.0: level +7.3 → +10.3 dB; loud-against-quiet gain −5.9 → −8.2 dB; distortion 0.53 → 16 %; 250–800 Hz −1.7 → −5.1 dB; below 80 Hz +1.0 → −2.0 dB; hits' peak-to-average −0.4 → +5.0 dB; delay 0 → 19 samples
- No measurable change on this signal: Bass Color, Treble Color, Pitch Color

Measured in REAPER 7.86 on Windows on 2026-12-18. Only each control's two ends were tried, one at a time; these are measurements on a test signal, not a listening test on music.

**Source:** the official manual for what it does. Controls, ranges and defaults were read from the plugin loaded in REAPER 7.86 on Windows on 2026-12-18 (as `VST3: CLA Bass Stereo (Waves)`), with every control set to its lowest and then its highest position. Its sound was then measured with a test signal (see Measured in REAPER).
