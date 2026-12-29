import type { Meta, StoryObj } from '@storybook/react-vite';
import { useMemo, useState } from 'react';
import type { TrackEvent } from '../../lib/analytics.js';
import { CommandProvider } from '../command/index.js';
import { NewPlugins } from './NewPlugins.js';
import type { PluginRecord } from './plugins.js';
import { localRecords } from './record-source.js';

const DAY = 86_400_000;
const NOW = Date.parse('2026-12-19T12:00:00Z');

const rec = (key: string, name: string, vendor: string, category: string, contributors: string[], daysAgo: number): PluginRecord => ({
  key, name, vendor, category, layer: 'built-in', matches: [], contributors, updatedAt: NOW - daysAgo * DAY, preview: '',
});

/** Contributed records: three by @KristjanKruusPriv, two by @viNclinedv, one by both, one older that nobody is credited for */
export const RECORDS: PluginRecord[] = [
  rec('plugins::waves/cla-76', 'Waves CLA-76', 'Waves', 'compressor', ['KristjanKruusPriv'], 1),
  rec('plugins::waves/ssl-g-master-buss-compressor', 'Waves SSL G-Master Buss Compressor', 'Waves', 'compressor', ['KristjanKruusPriv'], 1),
  rec('plugins::waves/renaissance-axx', 'Waves Renaissance Axx', 'Waves', 'dynamics', ['KristjanKruusPriv'], 1),
  rec('plugins::kilohearts/khs-reverb', 'Kilohearts Reverb', 'Kilohearts', 'reverb', ['viNclinedv'], 2),
  rec('plugins::cockos/js-delay-w-tone-control', 'JS: Delay w/ Tone Control', 'Cockos', 'delay', ['viNclinedv'], 2),
  rec('plugins::chmaha/zamdelay', 'ZamDelay', 'chmaha', 'delay', ['viNclinedv', 'KristjanKruusPriv'], 2),
  rec('plugins::fabfilter/pro-q-3', 'FabFilter Pro-Q 3', 'FabFilter', 'eq', [], 60),
];

/** The page's part: the banner when something is new, the drawer when it is open, and a line saying what `open` is */
export function Harness({ records = RECORDS, startOpen = false, onTrack }: { records?: PluginRecord[]; startOpen?: boolean; onTrack?: (event: TrackEvent) => void }) {
  const [open, setOpen] = useState(startOpen);
  // A reload of the page: the component mounts again and reads what is in storage
  const [mount, setMount] = useState(0);
  const source = useMemo(() => localRecords(records), [records]);
  return (
    <div>
      <NewPlugins key={mount} source={source} open={open} onOpenChange={setOpen} onTrack={onTrack} />
      <button onClick={() => setMount(mount + 1)}>Reload page</button>
      <p>
        Drawer: <span data-testid="drawer-state">{open ? 'open' : 'closed'}</span>
      </p>
    </div>
  );
}

const meta = {
  title: 'Features/Plugins/NewPlugins',
  component: Harness,
  decorators: [
    (Story) => (
      <CommandProvider>
        <Story />
      </CommandProvider>
    ),
  ],
  loaders: [() => void localStorage.clear()],
} satisfies Meta<typeof Harness>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Seven credited plugins nobody has looked at yet: the banner thanks the contributors */
export const Default: Story = {};

export const Playground: Story = {};

/** The drawer, as the banner (or the palette) opens it */
export const DrawerOpen: Story = { args: { startOpen: true } };

/** More than three contributors: the first three by name, the rest counted */
export const ManyContributors: Story = {
  args: {
    records: [
      ...RECORDS,
      rec('plugins::acme/one', 'Acme One', 'Acme', 'eq', ['amy'], 1),
      rec('plugins::acme/two', 'Acme Two', 'Acme', 'eq', ['bob'], 1),
    ],
  },
};

/** One new plugin: singular wording */
export const OneNewPlugin: Story = { args: { records: [RECORDS[0], RECORDS[6]] } };

/** Nobody is credited yet: no banner */
export const NothingCredited: Story = { args: { records: [RECORDS[6]] } };
