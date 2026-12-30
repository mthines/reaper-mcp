---
scope: "project::reaper-mcp"
key: "user::influences::sleep-token/drums/grooves"
tags: ["influence","influence::sleep-token/drums","layer::user","origin::original"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-30T06:52:29.024Z"
updated: "2026-12-30T06:52:29.024Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "6b4ed38b-e792-41b5-91cc-6880906234b2"
attributes: {}
content_type: null
supersedes: null
version: 1
---
## verse, plain
Default verse.

```drum-grid
meter: 4/4
step: 1/8
velocity: X=114-124 x=96-108
velocity.hat_closed: X=92-104 o=56-70
timing.snare: +4..+10
hat_closed | Xo Xo Xo Xo | Xo Xo Xo Xo |
snare      | .. X. .. X. | .. X. .. X. |
kick       | x. .. x. .. | x. .. xx .. |
```

## verse, syncopated
Verse over a syncopated riff.

```drum-grid
meter: 4/4
step: 1/8
velocity: X=114-124 x=96-108
velocity.hat_closed: X=92-104 o=56-70
timing.snare: +4..+10
hat_closed | Xo Xo Xo Xo | Xo Xo Xo Xo |
snare      | .. X. .. X. | .. X. .. X. |
kick       | x. .x .x .. | x. .. x. .x |
```

## chorus, open hats
Default chorus. Use the kit's half-open hat for hat_open if it has one.

```drum-grid
meter: 4/4
step: 1/8
velocity: X=114-124 x=98-110 o=78-90
velocity.hat_open: x=88-100 o=68-82
timing.snare: +4..+10
crash      | X. .. .. .. | X. .. .. .. |
hat_open   | .o xo xo xo | .o xo xo xo |
snare      | .. X. .. X. | .. X. .. X. |
kick       | x. .. x. .. | x. .. xx .. |
```

## chorus, four on the floor
Bigger or last chorus.

```drum-grid
meter: 4/4
step: 1/8
velocity: X=114-124 x=98-110
velocity.hat_open: x=86-98 o=66-80
timing.snare: +3..+8
crash      | X. .. .. .. | X. .. .. .. |
hat_open   | .o xo xo xo | .o xo xo xo |
snare      | .. X. .. X. | .. X. .. X. |
kick       | x. x. x. x. | x. x. x. x. |
```

## breakdown, no snare
Soft section or the run-up to a re-entry.

```drum-grid
meter: 4/4
step: 1/8
velocity: x=88-100
velocity.hat_closed: x=62-76
hat_closed | x. x. x. x. | x. x. x. x. |
kick       | x. x. x. x. | x. x. x. x. |
```

## uptempo drive
Faster songs.

```drum-grid
meter: 4/4
step: 1/8
velocity: X=116-125 x=100-112
velocity.hat_closed: X=98-110 o=68-82
timing.snare: +2..+6
hat_closed | Xo Xo Xo Xo | Xo Xo Xo Xo |
snare      | .. X. .. X. | .. X. .. X. |
kick       | x. .x x. .. | x. .x x. .x |
```

## riff lock with push
When the riff anticipates the next bar.

```drum-grid
meter: 4/4
step: 1/8
velocity: X=114-125 x=98-110
velocity.hat_closed: X=92-104 o=56-70
timing.snare: +4..+10
crash      | .. .. .. .X | .. .. .. .. |
hat_closed | Xo Xo Xo X. | .. Xo Xo Xo |
snare      | .. X. .. X. | .. X. .. X. |
kick       | x. .x .. .x | .. .. x. .. |
```

