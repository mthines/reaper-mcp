/** The stretch of the song the map shows, in project seconds */
import { useState } from 'react';

export interface View { start: number; span: number }

/** About two bars: closer than this a finger is no more exact */
const CLOSEST = 4;
/** Where a position that was brought into view stands: a little in, so what comes before it shows */
const LEAD = 0.1;

const within = (view: View, at: number) => at >= view.start && at <= view.start + view.span;
const clamp = (v: number, low: number, high: number) => Math.min(Math.max(v, low), high);

/** A view of that start and length, kept inside the song */
export function viewOf(length: number, start: number, span: number): View {
  const fits = clamp(span, Math.min(CLOSEST, length), length);
  return { start: clamp(start, 0, length - fits), span: fits };
}

/** `factor` times closer; the second `at` keeps its place, or moves to the share `to` of the width */
export function zoomed(view: View, length: number, factor: number, at: number, to = (at - view.start) / view.span): View {
  const { span } = viewOf(length, 0, view.span / factor);
  return viewOf(length, at - to * span, span);
}

/** The view moved so `at` shows, and what follows it up to `end` as far as it fits; the same view when it does already */
export function revealed(view: View, length: number, at: number, end = at): View {
  const needed = Math.min(end, at + view.span * (1 - LEAD));
  return within(view, at) && within(view, needed) ? view : viewOf(length, at - view.span * LEAD, view.span);
}

/** The map's view of a song; it goes along with a playhead it shows, and leaves one alone that was scrolled away from */
export function useView(length: number, position: number) {
  const [zoom, setZoom] = useState<View | null>(null); // null: the whole song, also when that grows
  const [seen, setSeen] = useState(position);
  const view = zoom ? viewOf(length, zoom.start, zoom.span) : { start: 0, span: length };
  const show = (next: View) => setZoom(next.span >= length ? null : next);
  if (seen !== position) {
    setSeen(position);
    if (within(view, seen) && !within(view, position)) show(revealed(view, length, position));
  }
  return {
    view,
    zoomed: view.span < length,
    closest: view.span <= CLOSEST,
    show,
    showWhole: () => setZoom(null),
    /** Around the playhead, or the middle when that is out of view */
    zoomBy: (factor: number) => show(zoomed(view, length, factor, within(view, position) ? position : view.start + view.span / 2)),
    reveal: (at: number, end?: number) => show(revealed(view, length, at, end)),
  };
}

export type SongView = ReturnType<typeof useView>;
