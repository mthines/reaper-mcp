#!/usr/bin/env python3
"""Listening clips: MIDI parts through real instruments in a second REAPER, as audio, and on request as video.

  clips.py check                                  are ffmpeg, Pillow and numpy there?
  clips.py project JOB                            make the working copy of the project (or a blank one)
  clips.py extract JOB --instance NAME            read the MIDI of tracks the job names
  clips.py prepare JOB                            map notes for the instruments, write what the strip draws
  clips.py render  JOB --instance NAME [--parts]  probe every part, render, write one MP3 per clip
                                                  (--parts: also each part alone, for `verify`)
  clips.py video   JOB [--clip NAME] [--still S]  opt-in: a video with a scrolling MIDI strip (--still: one frame)
  clips.py verify  JOB                            timing, and with --parts renders silent notes and octave
  clips.py call    --instance NAME TOOL [JSON]    any reaper MCP tool on the instance
  clips.py close   JOB --instance NAME            end the instance's REAPER without saving (--force: whatever is open)

The job file format is in ../reference/job.md.
"""
import argparse
import json
import os
import sys
import tempfile

sys.dont_write_bytecode = True  # the skill folder is installed files: leave no caches in it
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from clipvideo.clock import Clock  # noqa: E402
from clipvideo.job import Job, JobError, load  # noqa: E402


def say(line: str) -> None:
    print(line, flush=True)


def project(job: Job) -> None:
    from clipvideo import rpp

    if job.project_source:
        result = rpp.copy_project(job.project_source, job.project_file, tracks=job.project_tracks,
                                  keep_items=job.track_sources or bool(job.backing), bpm=job.clips[0].bpm, beats_per_bar=job.beats_per_bar)
        say(f"Copied {len(result['tracks'])} track(s), left out {result['tracksLeftOut']}, removed {result['itemsRemoved']} item(s)")
        for number, name in enumerate(result["tracks"], 1):
            say(f"  #{number} {name}")
        say(f"Source unchanged (sha256 {result['sourceSha256'][:16]})")
        if len(result["tracks"]) > 64:
            say("Too many tracks to render from: name the ones the clips need in project.tracks")
    else:
        os.makedirs(os.path.dirname(job.project_file), exist_ok=True)
        with open(job.project_file, "w", encoding="utf-8") as handle:
            handle.write(rpp.blank(job.clips[0].bpm, job.beats_per_bar, job.sample_rate))
        say("Blank project (each part needs \"fx\" so render can add its instrument)")
    say(job.project_file)
    say(f"Open it in the second REAPER: reaper-mcp instance start <name> \"{job.project_file}\"")


def run(args, job: Job) -> int:
    """The commands that work on a job file."""
    if args.command == "project":
        project(job)
    elif args.command == "prepare":
        from clipvideo import notes

        say(json.dumps(notes.prepare(job), indent=2))
    elif args.command in ("extract", "render"):
        from clipvideo import reaper

        client = reaper.connect(args.instance, args.server, job.dir)
        try:
            if args.command == "extract":
                reaper.extract(job, client, say)
            else:
                report = reaper.render(job, client, say, args.parts)
                for track in report["tracks"]:
                    fx = ", ".join(f["name"] + (f" [{f['preset']}]" if f["preset"] else "") + ("" if f["enabled"] else " (bypassed)")
                                   for f in track["fx"]) or "no FX"
                    say(f"track {track['name']!r}: {track['volumeDb']:.1f} dB{' MUTED' if track['mute'] else ''}; {fx}")
                for problem in report["problems"]:
                    say(f"PROBLEM  {problem}")
                if report["problems"]:
                    return 1
        finally:
            client.close()
    elif args.command == "video":
        from clipvideo import video

        video.make(job, say, only=args.clip, still=args.still)
    elif args.command == "verify":
        from clipvideo import verify

        return 0 if verify.verify(job, say) else 1
    return 0


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(prog="clips.py", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("check")
    for name in ("project", "extract", "prepare", "render", "video", "verify"):
        command = commands.add_parser(name)
        command.add_argument("job")
        if name in ("extract", "render"):
            command.add_argument("--instance", required=True, help="a `reaper-mcp instance`, never your own REAPER")
            command.add_argument("--server", help='how to start the MCP server, e.g. "reaper-mcp serve"')
        if name == "render":
            command.add_argument("--parts", action="store_true", help="also render each part alone, after the audio")
        if name == "video":
            command.add_argument("--clip", action="append")
            command.add_argument("--still", type=float, help="write one frame at this many seconds instead of the video")
    call = commands.add_parser("call")
    call.add_argument("--instance", required=True)
    call.add_argument("--server")
    call.add_argument("tool")
    call.add_argument("args", nargs="?", default="{}")
    close = commands.add_parser("close")
    close.add_argument("job", nargs="?")
    close.add_argument("--instance", required=True)
    close.add_argument("--server")
    close.add_argument("--force", action="store_true", help="do not look at what is open; unsaved work in it is lost")
    args = parser.parse_args(argv)

    try:
        if args.command == "check":
            from clipvideo import tools

            return 0 if tools.check(say) else 1
        if args.command == "close":
            from clipvideo import reaper

            job = load(args.job) if args.job and not args.force else None
            reaper.close(args.instance, say, job, args.server, args.force)
            return 0
        if args.command == "call":
            from clipvideo import reaper

            client = reaper.connect(args.instance, args.server, tempfile.gettempdir())  # no log file in the caller's folder
            try:
                result = client.call(args.tool, json.loads(args.args), timeout=900)
                say(result if isinstance(result, str) else json.dumps(result, indent=2))
            finally:
                client.close()
            return 0

        job = load(args.job)
        with Clock(say).step(args.command):
            return run(args, job)
    except JobError as error:
        print(f"error: {error}", file=sys.stderr)
        return 1
    except ModuleNotFoundError as error:
        print(f"error: {error}. Run `clips.py check` for what is missing", file=sys.stderr)
        return 1
    except json.JSONDecodeError as error:
        print(f"error: the arguments are not valid JSON: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
