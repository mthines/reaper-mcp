// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import type { TrackEvent } from '../../lib/analytics.js';
import { DEMO_INFLUENCES } from '../../demo/demo-influences.js';
import { EXAMPLE_NOW } from '../../demo/examples.js';
import { Influences } from './index.js';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const analytics = vi.hoisted(() => ({ track: vi.fn<(event: TrackEvent) => void>() }));
vi.mock('../../lib/analytics.js', () => analytics);

it('counts a switch to another part, and not a press on the open one', async () => {
  window.history.replaceState(null, '', '?influence=june-okafor%2Fbass');
  // jsdom has neither
  vi.stubGlobal('CSS', { escape: (s: string) => s });
  Element.prototype.scrollIntoView = () => undefined;
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  await act(async () => root.render(<Influences feed={DEMO_INFLUENCES} query="" now={EXAMPLE_NOW} />));
  const press = (part: string) =>
    act(async () => [...host.querySelectorAll<HTMLButtonElement>('[role="group"][aria-label="Part"] button')].find((b) => b.textContent === part)!.click());
  const switches = () => analytics.track.mock.calls.map(([event]) => event).filter((event) => event.name === 'influence_part_switched');

  await press('bass');
  expect(switches()).toEqual([]);
  await press('drums');
  await press('drums');
  expect(switches()).toEqual([{ name: 'influence_part_switched', layer: 'user', style: false }]);

  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});
