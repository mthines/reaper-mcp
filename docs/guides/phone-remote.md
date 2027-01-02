---
title: Listen and steer from your phone
nav: Phone remote
summary: See your song on your phone, jump to any part and loop it, and hear it on the phone or through the computer.
section: know
order: 6
duration: 3 min
keywords: phone mobile navigator remote playback transport timeline tailscale hotspot iphone android app pwa home screen install
---

From the sofa, you want to hear bar 33 to 41, not a bounce of the whole song. The phone remote puts REAPER's timeline in your phone's browser: every track, your markers and regions, and the playback buttons.

It's a preview, hidden until you ask for it, and needs a Mac or Linux computer.

## Turn it on

Show the switch once, in a terminal:

```
reaper-mcp flags set phone-remote on
```

Then, in the status window next to REAPER, open **Settings** and switch on **Control REAPER from your phone**. A QR code appears. Scan it with your phone's camera, open the page and tap **Pair**. No camera handy? Type the address and the code below the QR code.

Or ask your assistant:

> say: Open the phone remote.

It answers with a link you can tap, with the code already in it. With `REAPER_MCP_PROFILE=mixing` the assistant can't: use the switch.

A code pairs one phone and lasts 10 minutes. **New code** makes another. The phone stays paired until you turn the switch off. Quitting REAPER stops the page until you open REAPER again.

## Keep it on your home screen

Open the address with your Mac's name in it (`.local`). It stays the same when the Mac changes network. Pair, then:

- **iPhone:** in Safari, tap Share, then **Add to Home Screen**. It opens full screen and stays paired.
- **Android:** in Chrome's menu, tap **Add to Home screen**. It opens in the browser.

If it asks for a code, type a new one from Settings. If it opens nothing, check that the computer is awake, REAPER is open and both are on the same network. No `.local` address, or it doesn't load? Use the one with numbers, until it changes.

## Pick a project

Tap the project name to switch tabs. Running a [second REAPER](second-reaper.md)? The menu groups tabs by instance. Each phone chooses independently. Switching tabs stops playback only in that instance.

Let your assistant finish first or its remaining edits land in the other song.

Each project needs its own mix.

## Two ways to listen

- **On this phone.** REAPER renders the song once and your phone plays the result. Tap **Prepare mix** and wait: REAPER can't do anything else meanwhile. When the project changes, the page offers **Update mix**.
- **On the Mac.** Your phone is a remote, and the sound comes out of the computer. (On Linux it's still called that. We know.)

The button right of the project's name switches between them. That stops the other and keeps your place.

## Get to the right part

Tap or drag on the song map, press one of the tags under the song map (your sections, and your markers with a flag), or step by bars and markers with the buttons beside Play. Under Play, **Loop section** repeats the section you're in. **Loop options** holds **From here** and **To here**, which set the ends by ear, and **Clear**. Hold any of these icons to see its name. The loop is also REAPER's time selection, so your assistant can see it.

In a long song, pinch the song map to zoom in, or use the magnifiers under it. Then drag to look around and tap to go somewhere. Picking a section or marker moves the map there, and the arrows between the magnifiers show the whole song again.

## Tell the assistant where you are

The page shows the section, the bar and beat, and the time on REAPER's ruler. **Copy position** copies all three, and any loop. Paste it into your chat:

> say: Chorus, bar 33.1 (1:04.0), looping bar 33.1 to 41.1 (1:04.0 to 1:20.0). The snare is too loud here, bring it down a little.

To copy only the section's name, press it.

Or press **Add marker**, the flag beside **Copy position**, the moment you hear something. It keeps that spot while you type a name like "snare too loud". Then ask your assistant to work through the markers.

## Away from your Wi-Fi

- **On your phone's hotspot.** Connect the computer to the hotspot. The `.local` address should open as before. If not, scan the one with numbers and pair again.
- **On mobile data, with the computer at home.** Install [Tailscale](https://tailscale.com/download) on both and sign in with the same account. Pick **Anywhere (Tailscale)** above the pairing code and scan that one. The computer has to be awake.

Listening **On this phone** uses about 1.5 MB of data per minute of music.

## What a paired phone can do

Pair only phones you trust. Navigator controls the main REAPER and all managed instances, even ones you start later with their own remote off. Turn off each switch you paired through to forget the phone.

Tap the logo for Settings, snapshots and updates on the instance you paired through. Tap the phone icon to return.

On your own network the page is not encrypted, so use it on networks you trust. Over Tailscale it is encrypted. More in [undo and safety](undo-and-safety.md).

Your phone can't edit tracks, change plugins, open files or close REAPER. Read-only mode and Pause only affect the assistant.

> your-call: Trust your ears on speakers you know. A phone is fine for "is the fill too early", and hopeless for "is the sub too loud".
