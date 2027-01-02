import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { barLabel, cssColor, describePosition, sections, stepBar, stepMark, type Song } from './song.js';
import { viewOf, zoomed, type SongView, type View } from './view.js';
import styles from './SongMap.module.css';

/** A finger that moved less than this tapped */
const TAP_PX = 8;

/** Where a position falls in the view, as CSS; the nearest edge for one outside it */
const percent = (view: View, at: number) => `${Math.min(100, Math.max(0, ((at - view.start) / view.span) * 100))}%`;
const overlaps = (view: View, { start, end }: { start: number; end: number }) => start < view.start + view.span && end > view.start;

/** About five bar numbers, on a round count of bars */
function barTicks(song: Song, view: View): number[] {
  const inView = (start: number) => start >= view.start && start < view.start + view.span * 0.95;
  const count = song.bars.filter(inView).length;
  const step = [1, 2, 4, 8, 16, 32, 64, 128, 256].find((n) => count / n <= 6) ?? 512;
  return song.bars.filter((start, i) => i % step === 0 && inView(start));
}

/** Apart from the lanes, so moving the view does not draw thousands of items again */
function Items({ song, thinnest }: { song: Song; thinnest: number }) {
  return song.tracks.map((track, lane) => (
    <g key={track.index}>
      {track.items.map((item, i) => (
        <rect
          key={i}
          className={styles.item}
          data-muted={track.muted || item.muted || undefined}
          x={item.start}
          y={lane + 0.1}
          width={Math.max(item.length, thinnest)}
          height={0.8}
          fill={cssColor(item.color ?? track.color) ?? 'var(--bar)'}
        />
      ))}
    </g>
  ));
}

/** The song as REAPER's Navigator draws it: a lane per track, its items in their colours, and the markers across */
function Lanes({ song, view }: { song: Song; view: View }) {
  const lanes = Math.max(song.tracks.length, 1);
  return (
    <svg className={styles.lanes} viewBox={`${view.start} 0 ${view.span} ${lanes}`} preserveAspectRatio="none" aria-hidden>
      {/* A hit of a few milliseconds is still a visible line; in steps, so a pinch redraws the items only now and then */}
      <Items song={song} thinnest={2 ** Math.round(Math.log2(view.span)) / 300} />
      {[...song.regions, ...song.markers].map((m, i) => (
        <line key={i} className={styles.mark} x1={m.start} x2={m.start} y1={0} y2={lanes} stroke={cssColor(m.color) ?? 'var(--accent)'} />
      ))}
    </svg>
  );
}

/** What the fingers on the map do, from where they began */
type Gesture =
  | { kind: 'move' } // drags the playhead, while the whole song shows
  | { kind: 'pan'; x: number; view: View; moved: boolean }
  | { kind: 'pinch'; gap: number; at: number; view: View }
  | { kind: 'done' }; // one finger of a pinch lifted: the other one means nothing any more

/**
 * Tap to move; drag to move, or to pan while zoomed in; pinch to zoom. The arrow keys go by bars, Page Up and Page Down
 * by markers, + and - zoom.
 */
export function SongMap({ song, position, loop, looping, disabled, map, onSeek }: {
  song: Song;
  position: number;
  loop?: { start: number; end: number };
  /** Repeat is on: the range is what plays over and over */
  looping: boolean;
  /** The song cannot be moved in now; looking around still works */
  disabled: boolean;
  map: SongView;
  onSeek: (position: number) => void;
}) {
  const { view } = map;
  // Where the finger is; the song moves when it lifts
  const [dragged, setDragged] = useState<number | null>(null);
  const fingers = useRef(new Map<number, number>()); // pointer id → x
  const gesture = useRef<Gesture>({ kind: 'done' });
  const shown = dragged ?? position;

  /** A screen x as a share of the map's width */
  const share = (el: HTMLElement, x: number) => {
    const box = el.getBoundingClientRect();
    return Math.min(1, Math.max(0, (x - box.left) / (box.width || 1)));
  };
  const at = (ev: PointerEvent<HTMLElement>) => view.start + share(ev.currentTarget, ev.clientX) * view.span;

  const onPointerDown = (ev: PointerEvent<HTMLElement>) => {
    if (ev.button !== 0) return;
    ev.currentTarget.setPointerCapture(ev.pointerId);
    fingers.current.set(ev.pointerId, ev.clientX);
    const xs = [...fingers.current.values()];
    if (xs.length === 2) {
      setDragged(null);
      gesture.current = { kind: 'pinch', gap: Math.abs(xs[0] - xs[1]), at: view.start + share(ev.currentTarget, (xs[0] + xs[1]) / 2) * view.span, view };
    } else if (xs.length > 2) gesture.current = { kind: 'done' };
    else if (map.zoomed) gesture.current = { kind: 'pan', x: ev.clientX, view, moved: false };
    else {
      gesture.current = { kind: 'move' };
      if (!disabled) setDragged(at(ev));
    }
  };
  const onPointerMove = (ev: PointerEvent<HTMLElement>) => {
    if (!fingers.current.has(ev.pointerId)) return;
    fingers.current.set(ev.pointerId, ev.clientX);
    const g = gesture.current;
    if (g.kind === 'move' && dragged !== null) setDragged(at(ev));
    if (g.kind === 'pan') {
      const by = ev.clientX - g.x;
      if (Math.abs(by) > TAP_PX) g.moved = true;
      if (g.moved) map.show(viewOf(song.length, g.view.start - (by / (ev.currentTarget.getBoundingClientRect().width || 1)) * g.view.span, g.view.span));
    }
    if (g.kind === 'pinch') {
      const [a, b] = [...fingers.current.values()];
      // Fingers above each other have no gap to grow from
      map.show(zoomed(g.view, song.length, Math.max(Math.abs(a - b), 20) / Math.max(g.gap, 20), g.at, share(ev.currentTarget, (a + b) / 2)));
    }
  };
  const onPointerEnd = (ev: PointerEvent<HTMLElement>) => {
    if (!fingers.current.delete(ev.pointerId)) return;
    const g = gesture.current;
    gesture.current = { kind: 'done' };
    setDragged(null);
    const tapped = g.kind === 'move' ? dragged !== null : g.kind === 'pan' && !g.moved;
    if (ev.type === 'pointerup' && tapped && !disabled) onSeek(at(ev));
  };

  const onKeyDown = (ev: KeyboardEvent) => {
    const to = {
      ArrowLeft: () => stepBar(song, position, -1),
      ArrowDown: () => stepBar(song, position, -1),
      ArrowRight: () => stepBar(song, position, 1),
      ArrowUp: () => stepBar(song, position, 1),
      PageDown: () => stepMark(song, position, -1, false),
      PageUp: () => stepMark(song, position, 1, false),
      Home: () => 0,
      End: () => song.length,
    }[ev.key];
    const zoom = { '+': 2, '=': 2, '-': 0.5 }[ev.key];
    if (zoom && !ev.ctrlKey && !ev.metaKey) map.zoomBy(zoom);
    if (!to || disabled) return;
    ev.preventDefault();
    const target = to();
    if (target !== undefined) onSeek(target);
  };

  return (
    <div
      className={styles.map}
      role="slider"
      tabIndex={0}
      aria-label="Position in the song"
      aria-disabled={disabled}
      aria-valuemin={0}
      aria-valuemax={Math.round(song.length)}
      aria-valuenow={Math.round(Math.min(shown, song.length))}
      aria-valuetext={describePosition(song, shown)}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <div className={styles.ruler} aria-hidden>
        {barTicks(song, view).map((start) => (
          <span key={start} className={styles.tick} style={{ left: percent(view, start) }}>{barLabel(song, start).split('.')[0]}</span>
        ))}
      </div>
      <div className={styles.names} aria-hidden>
        {sections(song).filter((s) => overlaps(view, s)).map((s) => (
          <span key={s.key} className={styles.name} style={{ left: percent(view, s.start), right: `calc(100% - ${percent(view, s.end)})` }}>{s.name}</span>
        ))}
      </div>
      <Lanes song={song} view={view} />
      {loop && overlaps(view, loop) && <div className={styles.loop} data-on={looping || undefined} style={{ left: percent(view, loop.start), right: `calc(100% - ${percent(view, loop.end)})` }} />}
      {overlaps(view, { start: shown, end: shown + 0.001 }) && <div className={styles.playhead} style={{ left: percent(view, shown) }} />}
      {map.zoomed && <div className={styles.part} aria-hidden style={{ left: `${(view.start / song.length) * 100}%`, width: `${(view.span / song.length) * 100}%` }} />}
      {dragged !== null && <div className={styles.dragged} aria-hidden>{describePosition(song, dragged)}</div>}
    </div>
  );
}
