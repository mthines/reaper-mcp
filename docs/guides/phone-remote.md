---
title: Listen and steer from your phone
nav: Phone remote
summary: See your song on your phone, jump to any part and loop it, and hear it on the phone or through the computer.
section: know
order: 6
duration: 3 min
keywords: phone mobile navigator remote playback transport timeline tailscale hotspot iphone android
---

You ask for a change from the sofa, and then you want to hear bar 33 to 41, not a bounce of the whole song. The phone remote puts REAPER's timeline in your phone's browser: every track, your markers and regions, and the playback buttons.

It's a preview, so it's hidden until you ask for it. It needs a Mac or Linux computer.

## Turn it on

Show the switch once, in a terminal:

```
reaper-mcp flags set phone-remote on
```

Then, in the status window next to REAPER, open **Settings** and switch on **Control REAPER from your phone**. A QR code appears. Scan it with your phone's camera, open the page and tap **Pair**. No camera handy? Type the address and the code below the QR code.

A code pairs one phone and lasts 10 minutes. **New code** makes another. The phone stays paired until you turn the switch off. Quitting REAPER stops the page too, and it comes back when you open REAPER again.

## Two ways to listen

- **On this phone.** REAPER renders the song once and your phone plays the result. Tap **Prepare mix** and wait: REAPER can't do anything else while it renders, and a long song with heavy plugins takes a while. When the project changes, the page says so and offers **Update mix**.
- **On the Mac.** Your phone is a remote, and the sound comes out of the computer. (On Linux it's still called that. We know.)

Switching stops the one you were listening to and keeps your place.

## Get to the right part

Tap or drag on the song map, tap a section or marker in the list, or step by bars and markers with the buttons beside Play. **Loop section** repeats the section you're in. **Loop from here** and **Loop to here** set the ends by ear. The loop is also REAPER's time selection, so your assistant can see it.

## Tell the assistant where you are

The page shows the section, the bar and beat, and the time on REAPER's ruler. **Copy position** copies all three, and the loop if there is one. Paste it into your chat:

> say: Chorus, bar 33.1 (1:04.0), looping bar 33.1 to 41.1 (1:04.0 to 1:20.0). The snare is too loud here, bring it down a little.

You can also drop a marker at the playhead with a name like "snare too loud", and ask your assistant to work through the markers.

## Away from your Wi-Fi

- **On your phone's hotspot.** Connect the computer to the hotspot. The address changes with the network, so scan the new QR code. Your phone has to pair again at the new address.
- **On mobile data, with the computer at home.** Install [Tailscale](https://tailscale.com/download) on both and sign in with the same account. Pick **Anywhere (Tailscale)** above the pairing code and scan that one. The computer has to be awake.

Listening **On this phone** uses about 1.5 MB of data per minute of music.

## What a paired phone can do

It can see the project's name, tracks, markers and regions, hear the mix, move the playhead, play, pause, loop, and add markers. It can't edit tracks, change plugins, open files or close REAPER. Read-only mode and Pause are for the assistant, so they don't stop your phone.

On your own network the page is not encrypted, so use it on networks you trust. Over Tailscale it is encrypted. More in [undo and safety](undo-and-safety.md).

Turning the switch off stops it and forgets every paired phone.

> your-call: Trust your ears on speakers you know. A phone is fine for "is the fill too early", and hopeless for "is the sub too loud".
