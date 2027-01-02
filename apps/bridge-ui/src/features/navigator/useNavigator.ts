import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { attempt, call, playedOn, projectKey, projectOf, remember, RemoteError, target, type Command, type KnownState, type Project, type RemoteState } from './remote.js';
import { sectionAt, type Song } from './song.js';

/** Where the sound comes out: the rendered mix on this phone, or REAPER on the computer */
export type Mode = 'phone' | 'live';

const MODE_KEY = 'reaper-navigator-mode';
const STATE = ['state'];
const TICK_MS = 100;

function storedMode(): Mode {
  try {
    return localStorage.getItem(MODE_KEY) === 'live' ? 'live' : 'phone';
  } catch {
    return 'phone';
  }
}

function storeMode(mode: Mode): void {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    // private browsing: the choice lasts until the page closes
  }
}

/** Asking again does not help: the person has to pair */
const unpaired = (error: unknown) => error instanceof RemoteError && error.code === 'not_paired';

/** Everything the Navigator shows and does (`nav`), and the props of the page's <audio> element (`player`) */
export function useNavigator() {
  const audio = useRef<HTMLAudioElement>(null);
  const client = useQueryClient();
  const [mode, setMode] = useState(storedMode);
  const [phone, setPhone] = useState({ playing: false, position: 0 });
  const [notice, setNotice] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  // Commands on their way to REAPER: a second tap of the same one is dropped, and of several seeks only the last is sent
  const busy = useRef(new Set<string>());
  const nextSeek = useRef(new Map<string, number>());
  // Where the audio should be once the phone knows its length; until then iOS ignores a seek
  const wanted = useRef(0);

  const state = useQuery({
    queryKey: STATE,
    queryFn: async () => {
      const before = client.getQueryData<KnownState>(STATE);
      const next = await call<RemoteState>('/api/state' + target(before?.instance)).catch((error: unknown) => {
        if (!(error instanceof RemoteError && error.code === 'instance_gone')) throw error;
        // Refresh the picker from the host. Never replay a command there.
        return call<RemoteState>('/api/state');
      });
      return remember(before, next);
    },
    refetchInterval: ({ state: { data, error } }) => {
      if (unpaired(error)) return false;
      return data?.transport?.playing && mode === 'live' ? 500 : 1500;
    },
  });
  const known = state.data;
  const transport = known?.transport ?? null;
  const last = known?.lastTransport ?? null;
  const instance = known?.instance;
  const project = last ? projectKey(projectOf(last.changes), instance) : undefined;
  const song = useQuery({
    queryKey: ['song', instance, transport?.changes],
    queryFn: () => call<Song>('/api/song' + target(instance)),
    enabled: transport !== null,
    // A refused song would stay refused: the state recovers without it, and nothing else asks again
    retry: (_, error) => !unpaired(error),
    retryDelay: 1500,
    // The song as it was, until its new version is here; never another project's
    placeholderData: (before, query) => (before && query?.queryKey[1] === instance && projectKey(projectOf(before.changes), instance) === project ? before : undefined),
  });

  const error = (state.error ?? song.failureReason) as RemoteError | null; // the song's last failure, which stays while it is asked for again
  const connected = transport !== null && !error;
  const repeat = last?.repeat ?? false;
  const loop = last?.loopStart !== undefined && last.loopEnd !== undefined ? { start: last.loopStart, end: last.loopEnd } : undefined;
  const playing = mode === 'phone' ? phone.playing : connected && transport.playing;
  const livePosition = last ? playedOn(last, connected ? (now - state.dataUpdatedAt) / 1000 : 0) : 0;
  const position = mode === 'phone' ? phone.position : livePosition;

  const followAudio = () => {
    const el = audio.current;
    if (!el || el.readyState < 1 || el.paused) return;
    const at = el.currentTime;
    // Only a pass over the loop's end goes back, as in REAPER: starting after it plays on
    if (repeat && loop && phone.position < loop.end && at >= loop.end) {
      el.currentTime = loop.start;
      setPhone({ playing: true, position: loop.start });
    } else setPhone({ playing: true, position: at });
  };
  const tick = useEffectEvent(() => (mode === 'phone' ? followAudio() : setNow(Date.now())));
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => tick(), TICK_MS);
    return () => clearInterval(timer);
  }, [playing]);

  /** Sends a command; false when it was refused or dropped */
  async function send(command: Command, destination = instance): Promise<boolean> {
    const { action } = command;
    if (busy.current.has('project') || (action === 'project' && busy.current.size)) return false;
    // A poll can fall back to the host while a peer's seek is still in flight.
    const path = '/api/transport' + target(destination);
    const key = action === 'seek' ? path : action;
    if (busy.current.has(key)) {
      if (command.action === 'seek') nextSeek.current.set(path, command.position);
      return false;
    }
    busy.current.add(key);
    setNotice(null);
    let answer = await attempt<RemoteState>(path, command);
    while (action === 'seek') {
      const position = nextSeek.current.get(path);
      if (position === undefined) break;
      nextSeek.current.delete(path);
      answer = await attempt<RemoteState>(path, { action, position });
    }
    busy.current.delete(key);
    if (client.getQueryData<KnownState>(STATE)?.instance !== instance) return false;
    const { value, error } = answer;
    // A poll that left before this answer would put the old state back
    await client.cancelQueries({ queryKey: STATE });
    if (value) client.setQueryData<KnownState>(STATE, (before) => remember(before, value));
    else {
      setNotice(error.message);
      void client.invalidateQueries({ queryKey: STATE });
    }
    return value !== undefined;
  }

  function seekPhone(to: number) {
    const el = audio.current;
    wanted.current = to;
    if (el && el.readyState >= 1) el.currentTime = to;
    setPhone((p) => ({ ...p, position: to }));
  }

  // Another project, chosen here or on the computer: its mix is not this one's, and it has its own playhead
  const changeSong = useEffectEvent(() => {
    audio.current?.pause();
    seekPhone(last?.position ?? 0);
  });
  const shown = useRef(project);
  useEffect(() => {
    if (shown.current !== undefined && project !== shown.current) changeSong();
    shown.current = project;
  }, [project]);

  function seek(to: number) {
    const at = Math.min(Math.max(0, to), song.data?.length ?? 0);
    if (mode === 'phone') return seekPhone(at);
    // Shown at once, so a second tap on a step button counts from here
    client.setQueryData<KnownState>(STATE, (s) => s && (s.transport ? remember(s, { ...s, transport: { ...s.transport, position: at } }) : s));
    setNow(Date.now());
    void send({ action: 'seek', position: at });
  }

  function togglePlay() {
    if (mode === 'live') {
      // One Play or Pause at a time, whichever it is
      if (busy.current.has('play') || busy.current.has('pause')) return;
      void send({ action: playing ? 'pause' : 'play' });
      return;
    }
    const el = audio.current;
    if (!el) return;
    setNotice(null);
    if (!el.paused) el.pause();
    else {
      el.play().catch((err: unknown) => {
        // AbortError: paused again before it began
        if (!(err instanceof DOMException && err.name === 'AbortError')) setNotice('This phone could not play the mix. Try again, or prepare it again.');
      });
    }
  }

  function chooseMode(next: Mode) {
    if (next === mode) return;
    storeMode(next);
    setMode(next);
    setNotice(null);
    if (next === 'phone') {
      seekPhone(livePosition);
      if (transport?.playing) void send({ action: 'pause' });
    } else {
      audio.current?.pause();
      // REAPER goes where the phone was, unless someone is listening to it
      if (transport && !transport.playing) void send({ action: 'seek', position: phone.position });
    }
  }

  async function setLoop(range?: { start: number; end: number }) {
    const set = await send({ action: 'loop', ...range });
    if (set && range && !repeat) await send({ action: 'repeat', on: true });
  }

  /** The loop starts or ends at the playhead; the other end stays, or is the section's */
  function loopEdge(edge: 'start' | 'end') {
    if (!song.data) return;
    const section = sectionAt(song.data, position);
    const range = edge === 'start'
      ? { start: position, end: loop && loop.end > position ? loop.end : section?.end ?? song.data.length }
      : { start: loop && loop.start < position ? loop.start : section && section.start < position ? section.start : 0, end: position };
    if (range.end > range.start) void setLoop(range);
  }

  async function prepareMix() {
    if (busy.current.has('mix') || busy.current.has('project')) return;
    busy.current.add('mix');
    setPreparing(true);
    setNotice(null);
    const { error } = await attempt('/api/mix' + target(instance), {});
    if (error) setNotice(error.message);
    await client.cancelQueries({ queryKey: STATE });
    await client.refetchQueries({ queryKey: STATE });
    busy.current.delete('mix');
    setPreparing(false);
  }

  const mix = known?.mix;
  const player = {
    ref: audio,
    src: known?.audio ? `/api/mix/${known.audio.id}${target(instance)}` : undefined,
    onPlay: () => setPhone((p) => ({ ...p, playing: true })),
    onPause: () => {
      // Stopped because another project took over, which has set the playhead already
      if (!known?.audio) return setPhone((p) => ({ ...p, playing: false }));
      wanted.current = audio.current?.currentTime ?? 0;
      setPhone({ playing: false, position: wanted.current });
    },
    // A newer mix took this one's place: it carries on from the same spot when Play is pressed
    onEmptied: () => {
      wanted.current = phone.position;
      setPhone((p) => ({ ...p, playing: false }));
    },
    onLoadedMetadata: () => {
      if (audio.current) audio.current.currentTime = wanted.current;
    },
    // iOS slows timers behind a locked screen, but keeps sending this
    onTimeUpdate: followAudio,
    onEnded: () => {
      const el = audio.current;
      if (!el || !repeat) return setPhone((p) => ({ ...p, playing: false }));
      el.currentTime = loop?.start ?? 0;
      void el.play().catch(() => setPhone((p) => ({ ...p, playing: false })));
    },
    onError: () => setNotice('The mix could not be loaded from the computer. Check the connection, or prepare it again.'),
  };
  const nav = {
    mode,
    song: song.data ?? null,
    projects: last?.projects ?? [],
    project,
    openProject: (p: Project) => void send({ action: 'project', id: p.id }, p.instance),
    error: error ? { code: error.code, message: error.message } : null,
    notice,
    playing,
    position,
    repeat,
    loop,
    /** REAPER answers: its transport, loop and markers can be changed */
    connected,
    mix: {
      state: preparing ? 'rendering' as const : mix?.state ?? 'none',
      error: mix?.state === 'failed' ? mix.error : undefined,
      playable: known?.audio != null,
      outdated: known?.audio != null && last !== null && known.audio.changes !== last.changes,
    },
    retry: () => void client.refetchQueries({ type: 'active' }),
    seek,
    togglePlay,
    chooseMode,
    toggleRepeat: () => void send({ action: 'repeat', on: !repeat }),
    setLoop: (range?: { start: number; end: number }) => void setLoop(range),
    loopEdge,
    addMarker: (at: number, name: string) => send({ action: 'marker', position: at, ...(name.trim() ? { name: name.trim() } : {}) }),
    prepareMix: () => void prepareMix(),
  };
  return { player, nav };
}

export type NavigatorModel = ReturnType<typeof useNavigator>['nav'];
