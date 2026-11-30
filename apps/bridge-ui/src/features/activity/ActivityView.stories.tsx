import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Activity, type Compare } from './index.js';
import { ACTIVITY_LOG, ACTIVITY_SESSIONS, EXAMPLE_NOW } from './activity-fixtures.js';
import { toolTitle } from '../log/tools.js';

function Harness({ width, start = null, compare: c = 'both' }: { width?: number; start?: number | null; compare?: Compare }) {
  const [open, setOpen] = useState<number | null>(start);
  const [compare, setCompare] = useState<Compare>(c);
  const [selected, setSelected] = useState<number | undefined>();
  return (
    <div style={{ width, height: 640, display: 'flex', flexDirection: 'column', background: 'var(--panel)' }}>
      <Activity
        log={ACTIVITY_LOG}
        query=""
        now={EXAMPLE_NOW}
        sessionOf={(id) => ACTIVITY_SESSIONS.get(id) ?? { id, first: 0, last: 0, commands: 0, errors: 0 }}
        showAgent={false}
        open={open}
        onOpen={setOpen}
        compare={compare}
        onCompare={setCompare}
        selectedN={selected}
        onSelect={(e) => setSelected(e.n)}
        titleOf={(e) => toolTitle(e.c)}
      />
    </div>
  );
}

const meta = { title: 'Features/Activity/ActivityView', component: Harness, parameters: { layout: 'fullscreen' } } satisfies Meta<typeof Harness>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Both chunks: the check on Lead Vox with its level and plugin changes, then the later one with a refused call */
export const Default: Story = {};
export const Playground: Story = { args: { compare: 'both' } };
export const Narrow: Story = { args: { width: 320 } };
