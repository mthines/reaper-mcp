import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Icon } from '../../components/index.js';
import { useCopy } from '../../lib/useCopy.js';
import { MarkIcon, PauseIcon, PlayIcon, RepeatIcon, StepIcon, ZoomIcon } from './icons.js';
import { Pairing } from './Pairing.js';
import { SongMap } from './SongMap.js';
import { barLabel, describePosition, rulerLabel, sectionAt, stepBar, stepMark, stops, type Song } from './song.js';
import { useView } from './view.js';
import { useNavigator, type Mode, type NavigatorModel } from './useNavigator.js';
import styles from './Navigator.module.css';

const MODES: { mode: Mode; label: string }[] = [
  { mode: 'phone', label: 'On this phone' },
  { mode: 'live', label: 'On the Mac' },
];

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
  const { song, error } = nav;
  if (error?.code === 'not_paired') return <main className={styles.page}><Pairing onPaired={nav.retry} /></main>;
  return (
    <main className={styles.page}>
      {nav.projects.length > 1 ? <ProjectPicker nav={nav} /> : <h1 className={styles.title}>{song?.project || 'Navigator'}</h1>}
      <div className={styles.modes} role="radiogroup" aria-label="Listen">
        {MODES.map(({ mode, label }) => (
          <label key={mode} className={styles.mode}>
            <input type="radio" name="listen" checked={nav.mode === mode} onChange={() => nav.chooseMode(mode)} />
            <span>{label}</span>
          </label>
        ))}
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
    </main>
  );
}

/** The page's title while several projects are open: the active one, and the others to go to */
function ProjectPicker({ nav }: { nav: NavigatorModel }) {
  const { projects } = nav;
  return (
    <h1 className={styles.project}>
      <select aria-label="Project" value={nav.project} disabled={!nav.connected} onChange={(ev) => nav.openProject(ev.target.value)}>
        {projects.map(({ id, name }, i) => {
          const alike = projects.filter((p) => p.name === name).length > 1;
          return <option key={id} value={id}>{name || 'Unsaved project'}{alike && ` (tab ${i + 1})`}</option>;
        })}
      </select>
      <Icon.Chevron />
    </h1>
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
        <div className={styles.section}>{section?.name ?? 'No section'}</div>
        <div className={styles.bar} role="group" aria-label="Position">
          <span>Bar <b className="mono">{barLabel(song, position)}</b></span>
          <span className={styles.time}>{rulerLabel(song, position)}</span>
        </div>
        <button className={styles.button} onClick={() => copy(describePosition(song, position, loop), 'position')}>
          {copied ? <Icon.Check /> : <Icon.Copy />}
          <span aria-live="polite">{copied ? 'Copied' : 'Copy position'}</span>
        </button>
      </div>

      <SongMap song={song} position={position} loop={loop} looping={nav.repeat} disabled={!canSeek} map={map} onSeek={go} />
      <div className={styles.zoom} role="group" aria-label="Zoom">
        <button className={styles.button} aria-label="Zoom out" disabled={!map.zoomed} onClick={() => map.zoomBy(0.5)}><ZoomIcon /></button>
        <button className={styles.button} disabled={!map.zoomed} onClick={map.showWhole}>Whole song</button>
        <button className={styles.button} aria-label="Zoom in" disabled={map.closest} onClick={() => map.zoomBy(2)}><ZoomIcon closer /></button>
      </div>
      {song.moreItems > 0 && <p className={styles.hint}>{song.moreItems} more items are not drawn.</p>}

      <div className={styles.transport} role="group" aria-label="Playback">
        <button className={styles.round} aria-label="Previous marker" disabled={!canSeek} onClick={() => goToMark(stepMark(song, position, -1, playing) ?? 0)}><MarkIcon back /></button>
        <button className={styles.round} aria-label="Previous bar" disabled={!canSeek} onClick={() => go(stepBar(song, position, -1, playing))}><StepIcon back /></button>
        <button className={styles.play} aria-label={playing ? 'Pause' : 'Play'} disabled={!canPlay} onClick={nav.togglePlay}>{playing ? <PauseIcon /> : <PlayIcon />}</button>
        <button className={styles.round} aria-label="Next bar" disabled={!canSeek} onClick={() => go(stepBar(song, position, 1))}><StepIcon /></button>
        <button className={styles.round} aria-label="Next marker" disabled={!canSeek || nextMark === undefined} onClick={() => nextMark !== undefined && goToMark(nextMark)}><MarkIcon /></button>
      </div>

      <div className={styles.loopRow} role="group" aria-label="Loop">
        <button className={styles.button} aria-pressed={nav.repeat} disabled={!nav.connected} onClick={nav.toggleRepeat}><RepeatIcon />Repeat</button>
        <button className={styles.button} aria-pressed={sectionLoops} disabled={!nav.connected || !section} onClick={() => section && nav.setLoop({ start: section.start, end: section.end })}>Loop section</button>
        <button className={styles.button} disabled={!nav.connected} onClick={() => nav.loopEdge('start')}>Loop from here</button>
        <button className={styles.button} disabled={!nav.connected} onClick={() => nav.loopEdge('end')}>Loop to here</button>
        {loop && <button className={styles.button} disabled={!nav.connected} onClick={() => nav.setLoop()}>Clear loop</button>}
      </div>
      {loop && (
        <p className={styles.hint}>
          {nav.repeat ? 'Looping' : 'Loop set, Repeat is off:'} bar {barLabel(song, loop.start)} to {barLabel(song, loop.end)} ({rulerLabel(song, loop.start)} to {rulerLabel(song, loop.end)})
        </p>
      )}

      {parts.length > 0 && (
        <section aria-labelledby="sections-title">
          <h2 id="sections-title" className={styles.heading}>Sections and markers</h2>
          <ul className={styles.sections}>
            {parts.map((s) => (
              <li key={s.key}>
                <button className={styles.part} aria-current={s.key === section?.key || undefined} disabled={!canSeek} onClick={() => go(s.start, s.end)}>
                  <span className={styles.partName}>{s.name}</span>
                  <span className={styles.partAt}>bar {barLabel(song, s.start)} · {rulerLabel(song, s.start)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <AddMarker nav={nav} />
    </>
  );
}

function AddMarker({ nav }: { nav: NavigatorModel }) {
  const [name, setName] = useState('');
  return (
    <form
      className={styles.addMarker}
      onSubmit={(ev) => {
        ev.preventDefault();
        void nav.addMarker(name).then((added) => added && setName(''));
      }}
    >
      <label className={styles.heading} htmlFor="marker-name">Marker at the playhead</label>
      <input id="marker-name" value={name} onChange={(ev) => setName(ev.target.value)} placeholder="Name (optional)" maxLength={200} autoComplete="off" />
      <button className={styles.button} type="submit" disabled={!nav.connected}>Add marker</button>
    </form>
  );
}
