---
title: The live-REAPER witness — what a criterion of this witness must establish
---

# Live REAPER

A criterion with `proof: custom reaper` is proven in a second REAPER instance, on a scratch project, through the checkout's own build.
Its surface is `[cli:<check>]` and the target names the check `probe.mjs` runs (`dry-read-lanes`, `render-vs-live`, `state-restored`, `no-modal-focus`); a target with no check is a `skipped` row.
Write one criterion per item the change touches; an item the change cannot affect is `n/a — <reason>`.

## Items

- `dry-read-lanes` — a dry read of a fixed-lane track hears only the lanes that play: a lane that holds audio but does not play adds nothing to what the read returns. The probe calls `detect_transients` as the proxy for the dry-read path that `detect_transients`, `detect_key`, `detect_chords`, and `detect_vocal_pitch` all share (`[cli:dry-read-lanes]`) — proof: custom
- `render-vs-live` — what an offline read of a track returns equals what live playback of the same range measures, for a track whose fixed lanes do not all play, within 1 LU (`[cli:render-vs-live]`) — proof: custom
- `state-restored` — after the offline reads and the live measurement, the project has the same tracks, items, lane play states, effect counts and transport as before them (`[cli:state-restored]`) — proof: custom
- `no-modal-focus` — afterwards the bridge still answers within 3 s (no modal dialog holds it) and the instance did not take the frontmost app (it was not frontmost before the workload; a person switching apps during the run is not a failure; both apps are recorded) (`[cli:no-modal-focus]`) — proof: custom
