import { useEffect, useRef, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Icon, IconButton, LogoMark, SiteFooter } from '../../components/index.js';
import { PHONE_BRIDGE_PATH, guideUrl } from '../../lib/links.js';
import { useCopy } from '../../lib/useCopy.js';
import { ClearIcon, ComputerIcon, FlagIcon, LoopEdgeIcon, LoopSectionIcon, MarkIcon, MicIcon, OptionsIcon, PauseIcon, PlayIcon, RepeatIcon, StepIcon, ZoomIcon } from './icons.js';
import { Pairing } from './Pairing.js';
import { projectKey, projectOf } from './remote.js';
import { SongMap } from './SongMap.js';
import { VoiceSketches } from './VoiceSketches.js';
import { barLabel, cssColor, describePosition, rulerLabel, sectionAt, stepBar, stepMark, stops, type Section, type Song } from './song.js';
import { useView } from './view.js';
import { useNavigator, type Mode, type NavigatorModel } from './useNavigator.js';
import styles from './Navigator.module.css';

const MODES: { mode: Mode; label: string; icon: ReactNode }[] = [
  { mode: 'phone', label: 'On this phone', icon: <Icon.Phone /> },
  { mode: 'live', label: 'On the Mac', icon: <ComputerIcon /> },
];

/** How long the tags stay where a person scrolled or pressed them */
const HANDS_OFF_MS = 4000;

/** For a row that opens below what was pressed, which can be the bottom of the screen; out here so it runs once, when the row appears */
const bringIntoView = (row: HTMLElement | null) => row?.scrollIntoView?.({ block: 'nearest' });

/** Connects the page to the phone's server, which serves this page */
export function NavigatorPage() {
  const [client] = useState(
    () => new QueryClient({
      // `always`: a phone on a hotspot can say it is offline while the computer is one hop away
      defaultOptions: { queries: { retry: false, networkMode: 'always' } },
    }),
  );
  return (
    <QueryClientProvider client={client}>
      <Connected />
    </QueryClientProvider>
  );
}

function Connected() {
  const { player, nav } = useNavigator();
  return (
    <>
      <audio preload="metadata" {...player} />
      <NavigatorView nav={nav} />
    </>
  );
}

export function NavigatorView({ nav }: { nav: NavigatorModel }) {
  return (
    <div className={styles.page}>
      <main className={styles.main}>{nav.error?.code === 'not_paired' ? <><SiteLink /><Pairing onPaired={nav.retry} /></> : <Paired nav={nav} />}</main>
      <SiteFooter docsHref={guideUrl()} />
    </div>
  );
}

function Paired({ nav }: { nav: NavigatorModel }) {
  const { song, error } = nav;
  return (
    <>
      <div className={styles.head}>
        <a className={styles.site} href={PHONE_BRIDGE_PATH} aria-label="MCP Bridge"><LogoMark size={32} /></a>
        {nav.projects.length > 1 ? <ProjectPicker nav={nav} /> : <h1 className={styles.title}>{song?.project || 'Navigator'}</h1>}
        <ListenPicker nav={nav} />
      </div>
      {error && (
        <div className={styles.message} data-tone="bad" role="alert">
          <p>{error.message}</p>
          <button className={styles.button} onClick={nav.retry}>Try again</button>
        </div>
      )}
      {nav.notice && <div className={styles.message} data-tone="bad" role="alert"><p>{nav.notice}</p></div>}
      <MixStatus nav={nav} />
      {song ? <SongControls key={nav.project} nav={nav} song={song} /> : !error && nav.mix.state !== 'rendering' && <p className={styles.loading} role="status">Reading the song…</p>}
    </>
  );
}

/** Before the phone is paired, when the bridge page is not open to it yet */
function SiteLink() {
  return <a className={styles.site} href={guideUrl()} target="_blank" rel="noreferrer" aria-label="reaper-mcp website"><LogoMark size={32} /></a>;
}

/** The page's title while several projects are open: the active one, and the others to go to */
function ProjectPicker({ nav }: { nav: NavigatorModel }) {
  const { projects } = nav;
  const groups = [...new Set(projects.map((p) => p.instance))];
  function choose(value: string) {
    const project = projects.find((p) => projectKey(p.id, p.instance) === value);
    if (project) nav.openProject(project);
  }
  return (
    <h1 className={styles.project}>
      <select aria-label="Project" value={nav.project} disabled={!nav.connected} onChange={(ev) => choose(ev.target.value)}>
        {groups.map((instance) => {
          const tabs = projects.filter((p) => p.instance === instance);
          const options = tabs.map(({ id, name }, i) => {
            const alike = tabs.filter((p) => p.name === name).length > 1;
            return <option key={id} value={projectKey(id, instance)}>{name || 'Unsaved project'}{alike && ` (tab ${i + 1})`}</option>;
          });
          if (groups.length === 1) return options;
          const label = !instance || instance === 'default' ? 'Main REAPER' : instance;
          return <optgroup key={label} label={label}>{options}</optgroup>;
        })}
      </select>
      <Icon.Chevron />
    </h1>
  );
}

/** Where the song plays, as an icon button: a native list, like the project's, lies invisible over the icon of the current choice */
function ListenPicker({ nav }: { nav: NavigatorModel }) {
  return (
    <div className={styles.listen}>
      {MODES.find(({ mode }) => mode === nav.mode)?.icon}
      <select aria-label="Listen" title="Listen" value={nav.mode} onChange={(ev) => nav.chooseMode(ev.target.value as Mode)}>
        {MODES.map(({ mode, label }) => <option key={mode} value={mode}>{label}</option>)}
      </select>
    </div>
  );
}

/** How the mix for this phone is doing. While REAPER renders, it also explains why the live controls wait. */
function MixStatus({ nav }: { nav: NavigatorModel }) {
  const { state, error, playable, outdated } = nav.mix;
  if (state === 'rendering') {
    return (
      <div className={styles.message} role="status">
        <p><strong>Preparing the mix…</strong> REAPER renders the whole song and answers nothing else until it is done.{playable && nav.mode === 'phone' && ' You can keep listening to the previous mix.'}</p>
      </div>
    );
  }
  // A render started before the song arrived would hide it, and Play with it, until the end
  if (nav.mode === 'live' || !nav.song?.length) return null;
  if (state === 'failed') {
    return (
      <div className={styles.message} data-tone="bad" role="alert">
        <p>{error}</p>
        <button className={styles.button} disabled={!nav.connected} onClick={nav.prepareMix}>Try again</button>
      </div>
    );
  }
  if (outdated) {
    return (
      <div className={styles.message} data-tone="warn" role="status">
        <p>The project changed since this mix.</p>
        <button className={styles.button} disabled={!nav.connected} onClick={nav.prepareMix}>Update mix</button>
      </div>
    );
  }
  if (playable) return null;
  return (
    <div className={styles.message}>
      <p>To hear the song here, REAPER renders it once and this phone plays the result.</p>
      <button className={styles.primary} disabled={!nav.connected} onClick={nav.prepareMix}>Prepare mix</button>
    </div>
  );
}

function SongControls({ nav, song }: { nav: NavigatorModel; song: Song }) {
  const [copied, copy] = useCopy();
  const { position, loop, playing } = nav;
  const map = useView(song.length, position);
  const [markerAt, setMarkerAt] = useState<number | null>(null);
  const [sketch, setSketch] = useState<{ url: string; at: number } | null>(null);
  const [loopOptions, setLoopOptions] = useState(false);
  const addMarker = useRef<HTMLButtonElement>(null);
  if (song.length === 0) return <p className={styles.loading} role="status">This project is empty. Add something in REAPER and it shows up here.</p>;

  const section = sectionAt(song, position);
  const parts = stops(song);
  const canSeek = nav.mode === 'phone' || nav.connected;
  const canPlay = nav.mode === 'phone' ? nav.mix.playable : nav.connected;
  const nextMark = stepMark(song, position, 1, playing);
  // The map shows where it goes, and as much of that part as fits
  const go = (to: number, end?: number) => {
    map.reveal(to, end);
    nav.seek(to);
  };
  const goToMark = (to: number) => go(to, sectionAt(song, to)?.end);
  const sectionLoops = section !== undefined && loop?.start === section.start && loop.end === section.end;

  return (
    <>
      <div className={styles.readout}>
        <div className={styles.section}>
          {section ? (
            <button className={styles.sectionName} aria-label={`Copy the name ${section.name}`} onClick={() => copy(section.name, 'section')}>
              <span>{section.name}</span>
              {copied === 'section' ? <Icon.Check /> : <Icon.Copy />}
            </button>
          ) : 'No section'}
          <span className={styles.hint} aria-live="polite">{copied === 'section' && 'Copied'}</span>
        </div>
        <div className={styles.bar} role="group" aria-label="Position">
          <span>Bar <b className="mono">{barLabel(song, position)}</b></span>
          <span className={styles.time}>{rulerLabel(song, position)}</span>
        </div>
        <div className={styles.here}>
          <IconButton label="Copy position" done={copied === 'position' && 'Copied'} onClick={() => copy(describePosition(song, position, loop), 'position')}>
            {copied === 'position' ? <Icon.Check /> : <Icon.Copy />}
          </IconButton>
          <IconButton ref={addMarker} label="Add marker" aria-expanded={markerAt !== null} disabled={!nav.connected} onClick={() => setMarkerAt(markerAt === null ? position : null)}><FlagIcon /></IconButton>
          <IconButton label="Voice sketches" aria-expanded={!!sketch} onClick={() => {
            const query = new URLSearchParams({ project: projectOf(song.changes) });
            if (nav.instance !== undefined) query.set('instance', nav.instance);
            setSketch(sketch ? null : { url: `/api/sketches?${query}`, at: position });
          }}><MicIcon /></IconButton>
        </div>
      </div>
      {sketch && <VoiceSketches {...sketch} song={song} canPlay={canPlay} playFrom={nav.playFrom} />}
      {markerAt !== null && (
        <MarkerForm
          nav={nav}
          at={markerAt}
          where={`bar ${barLabel(song, markerAt)} (${rulerLabel(song, markerAt)})`}
          onDone={() => {
            setMarkerAt(null);
            addMarker.current?.focus();
          }}
        />
      )}

      <SongMap song={song} position={position} loop={loop} looping={nav.repeat} disabled={!canSeek} map={map} onSeek={go} />
      {parts.length > 0 && <Tags song={song} parts={parts} current={section?.key} disabled={!canSeek} onPick={(s) => go(s.start, s.end)} />}
      <div className={styles.iconRow} role="group" aria-label="Zoom">
        <IconButton label="Zoom out" disabled={!map.zoomed} onClick={() => map.zoomBy(0.5)}><ZoomIcon /></IconButton>
        <IconButton label="Whole song" disabled={!map.zoomed} onClick={map.showWhole}><Icon.Whole /></IconButton>
        <IconButton label="Zoom in" disabled={map.closest} onClick={() => map.zoomBy(2)}><ZoomIcon closer /></IconButton>
      </div>
      {song.moreItems > 0 && <p className={styles.hint}>{song.moreItems} more items are not drawn.</p>}

      <div className={styles.transport} role="group" aria-label="Playback">
        <IconButton className={styles.round} label="Previous marker" disabled={!canSeek} onClick={() => goToMark(stepMark(song, position, -1, playing) ?? 0)}><MarkIcon back /></IconButton>
        <IconButton className={styles.round} label="Previous bar" disabled={!canSeek} onClick={() => go(stepBar(song, position, -1, playing))}><StepIcon back /></IconButton>
        <IconButton className={styles.play} label={playing ? 'Pause' : 'Play'} disabled={!canPlay} onClick={nav.togglePlay}>{playing ? <PauseIcon /> : <PlayIcon />}</IconButton>
        <IconButton className={styles.round} label="Next bar" disabled={!canSeek} onClick={() => go(stepBar(song, position, 1))}><StepIcon /></IconButton>
        <IconButton className={styles.round} label="Next marker" disabled={!canSeek || nextMark === undefined} onClick={() => nextMark !== undefined && goToMark(nextMark)}><MarkIcon /></IconButton>
      </div>

      <div className={styles.iconRow} role="group" aria-label="Loop">
        <IconButton label="Repeat" aria-pressed={nav.repeat} disabled={!nav.connected} onClick={nav.toggleRepeat}><RepeatIcon /></IconButton>
        <IconButton label="Loop section" aria-pressed={sectionLoops} disabled={!nav.connected || !section} onClick={() => section && nav.setLoop({ start: section.start, end: section.end })}><LoopSectionIcon /></IconButton>
        <IconButton label="Loop options" aria-expanded={loopOptions} onClick={() => setLoopOptions(!loopOptions)}><OptionsIcon /></IconButton>
      </div>
      {/* Stays open: the two ends are set one after the other, while the song plays */}
      {loopOptions && (
        <div ref={bringIntoView} className={styles.loopOptions} role="group" aria-label="Loop options">
          <IconButton className={styles.tool} label="Loop from here" disabled={!nav.connected} onClick={() => nav.loopEdge('start')}><LoopEdgeIcon edge="start" />From here</IconButton>
          <IconButton className={styles.tool} label="Loop to here" disabled={!nav.connected} onClick={() => nav.loopEdge('end')}><LoopEdgeIcon edge="end" />To here</IconButton>
          <IconButton className={styles.tool} label="Clear loop" disabled={!nav.connected || !loop} onClick={() => nav.setLoop()}><ClearIcon />Clear</IconButton>
        </div>
      )}
      {loop && (
        <p className={styles.hint}>
          {nav.repeat ? 'Looping' : 'Loop set, Repeat is off:'} bar {barLabel(song, loop.start)} to {barLabel(song, loop.end)} ({rulerLabel(song, loop.start)} to {rulerLabel(song, loop.end)})
        </p>
      )}
    </>
  );
}

/** The sections and markers in the song's order, in one line under the map; it goes along with the song */
function Tags({ song, parts, current, disabled, onPick }: { song: Song; parts: Section[]; current?: string; disabled: boolean; onPick: (part: Section) => void }) {
  const list = useRef<HTMLUListElement>(null);
  const touched = useRef(-HANDS_OFF_MS);
  const handsOn = () => { touched.current = performance.now(); };
  useEffect(() => {
    let timer: number | undefined;
    const follow = () => {
      // A tag the keyboard is on counts as hands on: it would leave the screen with the focus on it
      if (list.current?.querySelector(':focus-visible')) touched.current = performance.now();
      const wait = touched.current + HANDS_OFF_MS - performance.now();
      if (wait > 0) {
        timer = window.setTimeout(follow, wait);
        return;
      }
      const tag = list.current?.querySelector<HTMLElement>('[aria-current]')?.parentElement;
      if (!list.current || !tag) return;
      // A little in, so the one before it shows; scrollIntoView would move the page too
      list.current.scrollLeft = tag.offsetLeft - list.current.clientWidth * 0.1;
    };
    follow();
    return () => window.clearTimeout(timer);
  }, [current]);
  return (
    <ul ref={list} className={styles.tags} aria-label="Sections and markers" onPointerDown={handsOn} onWheel={handsOn} onTouchMove={handsOn}>
      {parts.map((s) => (
        <li key={s.key}>
          <button className={styles.tag} aria-label={s.marker ? `${s.name} bar ${barLabel(song, s.start)}, marker` : undefined} aria-current={s.key === current || undefined} disabled={disabled} onClick={() => onPick(s)}>
            <span className={styles.swatch} data-marker={s.marker || undefined} style={{ color: cssColor(s.color) }} aria-hidden>{s.marker && <FlagIcon />}</span>
            <span className={styles.tagName}>{s.name}</span>
            <span className={styles.tagAt}>bar {barLabel(song, s.start)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Names the spot that was taken when Add marker was pressed; the song can play on meanwhile */
function MarkerForm({ nav, at, where, onDone }: { nav: NavigatorModel; at: number; where: string; onDone: () => void }) {
  const [name, setName] = useState('');
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => field.current?.focus(), []);
  return (
    <form
      className={styles.addMarker}
      onSubmit={(ev) => {
        ev.preventDefault();
        // A slow answer can come after Cancel, when the next marker's form may be open: that one stays
        void nav.addMarker(at, name).then((added) => added && field.current && onDone());
      }}
      onKeyDown={(ev) => ev.key === 'Escape' && onDone()}
    >
      <label className={styles.heading} htmlFor="marker-name">Marker at {where}</label>
      <input ref={field} id="marker-name" value={name} onChange={(ev) => setName(ev.target.value)} placeholder="Name (optional)" maxLength={200} autoComplete="off" enterKeyHint="done" />
      <button className={styles.button} type="button" onClick={onDone}>Cancel</button>
      <button className={styles.primary} type="submit" disabled={!nav.connected}>Save</button>
    </form>
  );
}
