import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { barLabel, cssColor, describePosition, sections, stepBar, stepMark, type Song } from './song.js';
import styles from './SongMap.module.css';

const percent = (song: Song, at: number) => `${Math.min(100, Math.max(0, (at / song.length) * 100))}%`;

/** About five bar numbers, on a round count of bars */
function barTicks(song: Song): number[] {
  const step = [1, 2, 4, 8, 16, 32, 64, 128, 256].find((n) => song.bars.length / n <= 6) ?? 512;
  return song.bars.filter((start, i) => i % step === 0 && start < song.length * 0.95);
}

/** The whole song, as REAPER's Navigator draws it: a lane per track, its items in their colours, and the markers across */
function Lanes({ song }: { song: Song }) {
  const lanes = Math.max(song.tracks.length, 1);
  // A hit of a few milliseconds is still a visible line
  const thinnest = song.length / 300;
  return (
    <svg className={styles.lanes} viewBox={`0 0 ${song.length} ${lanes}`} preserveAspectRatio="none" aria-hidden>
      {song.tracks.map((track, lane) => (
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
      ))}
      {[...song.regions, ...song.markers].map((m, i) => (
        <line key={i} className={styles.mark} x1={m.start} x2={m.start} y1={0} y2={lanes} stroke={cssColor(m.color) ?? 'var(--accent)'} />
      ))}
    </svg>
  );
}

/** Tap or drag to move; the arrow keys go by bars, Page Up and Page Down by markers */
export function SongMap({ song, position, loop, looping, disabled, onSeek }: {
  song: Song;
  position: number;
  loop?: { start: number; end: number };
  /** Repeat is on: the range is what plays over and over */
  looping: boolean;
  disabled: boolean;
  onSeek: (position: number) => void;
}) {
  // Where the finger is; the song moves when it lifts
  const [dragged, setDragged] = useState<number | null>(null);
  const shown = dragged ?? position;

  const at = (ev: PointerEvent<HTMLElement>) => {
    const box = ev.currentTarget.getBoundingClientRect();
    return Math.min(1, Math.max(0, (ev.clientX - box.left) / (box.width || 1))) * song.length;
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
      onPointerDown={(ev) => {
        if (disabled || ev.button !== 0) return;
        ev.currentTarget.setPointerCapture(ev.pointerId);
        setDragged(at(ev));
      }}
      onPointerMove={(ev) => dragged !== null && setDragged(at(ev))}
      onPointerUp={(ev) => {
        if (dragged === null) return;
        setDragged(null);
        onSeek(at(ev));
      }}
      onPointerCancel={() => setDragged(null)}
    >
      <div className={styles.ruler} aria-hidden>
        {barTicks(song).map((start) => (
          <span key={start} className={styles.tick} style={{ left: percent(song, start) }}>{barLabel(song, start).split('.')[0]}</span>
        ))}
      </div>
      <div className={styles.names} aria-hidden>
        {sections(song).map((s) => (
          <span key={s.key} className={styles.name} style={{ left: percent(song, s.start), width: `${((s.end - s.start) / song.length) * 100}%` }}>{s.name}</span>
        ))}
      </div>
      <Lanes song={song} />
      {loop && <div className={styles.loop} data-on={looping || undefined} style={{ left: percent(song, loop.start), right: `calc(100% - ${percent(song, loop.end)})` }} />}
      <div className={styles.playhead} style={{ left: percent(song, shown) }} />
      {dragged !== null && <div className={styles.dragged} aria-hidden>{describePosition(song, dragged)}</div>}
    </div>
  );
}
