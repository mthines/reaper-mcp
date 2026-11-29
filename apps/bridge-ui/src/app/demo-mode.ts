import { createDemo, seededRandom } from '../demo/demo.js';

// The hosted build (public demo on Vercel, at /demo) has no bridge, so it is always the demo; `/demo` is also the demo under `pnpm dev:bridge`.
// Seeded dice: every load logs the same calls under the same numbers, so a link to one (`entry`) opens it again
export const DEMO = __HOSTED__ || location.pathname === '/demo' || new URLSearchParams(location.search).has('demo')
    ? createDemo({ tour: true, random: seededRandom(42), instance: new URLSearchParams(location.search).get('instance') ?? undefined })
    : null;
