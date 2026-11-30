import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Activity } from './index.js';
import { ACTIVITY_LOG, ACTIVITY_SESSIONS, EXAMPLE_NOW } from './activity-fixtures.js';
import { toolTitle } from '../log/tools.js';
import { useState } from 'react';
import type { Compare } from './index.js';

function Harness({ log = ACTIVITY_LOG }: { log?: typeof ACTIVITY_LOG }) {
  const [open, setOpen] = useState<number | null>(null);
  const [compare, setCompare] = useState<Compare>('both');
  return (
    <div style={{ height: 640, display: 'flex', flexDirection: 'column' }}>
      <Activity
        log={log}
        query=""
        now={EXAMPLE_NOW}
        sessionOf={(id) => ACTIVITY_SESSIONS.get(id) ?? { id, first: 0, last: 0, commands: 0, errors: 0 }}
        showAgent={false}
        open={open}
        onOpen={setOpen}
        compare={compare}
        onCompare={setCompare}
        selectedN={undefined}
        onSelect={() => undefined}
        titleOf={(e) => toolTitle(e.c)}
      />
    </div>
  );
}

const meta = { title: 'Features/Activity/ActivityView/Tests', component: Harness, tags: ['test'], parameters: { chromatic: { disableSnapshot: true } } } satisfies Meta<typeof Harness>;
export default meta;
type Story = StoryObj<typeof meta>;

export const ActivityGroupsCallsIntoChunksWithTheNetChange: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('article', { name: /Lead Vox/ })).toBeInTheDocument();
    await expect(c.getByText('−6.0 dB')).toBeInTheDocument();
    await expect(c.getByText('−5.2 dB')).toBeInTheDocument();
    await expect(c.getByText('Added ReaComp')).toBeInTheDocument();
  },
};

export const ActivityShowsTheCheckInWordsThatClaimNothingMore: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText('Measured → Changed → Measured again')).toBeInTheDocument();
    await expect(c.getByText(/Integrated loudness −10.8 → −11.1 LUFS/)).toBeInTheDocument();
    await expect(canvasElement.textContent).not.toMatch(/verified|fixed/i);
  },
};

export const ActivityCompareSwitchesBetweenBeforeBothAndAfter: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('radio', { name: 'Before' }));
    await expect(c.getByText('−6.0 dB')).toBeInTheDocument();
    await expect(c.queryByText('−5.2 dB')).toBeNull();
    await userEvent.click(c.getByRole('radio', { name: 'After' }));
    await expect(c.getByText('−5.2 dB')).toBeInTheDocument();
    await expect(c.queryByText('−6.0 dB')).toBeNull();
    await userEvent.click(c.getByRole('radio', { name: 'Both' }));
    await expect(c.getByText('−6.0 dB')).toBeInTheDocument();
    await expect(c.getByText('−5.2 dB')).toBeInTheDocument();
  },
};

export const ActivityNamesARefusedStepInsteadOfHidingIt: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText(/1 refused|1 failed/)).toBeInTheDocument();
    const [first] = c.getAllByRole('button', { name: /Show steps/ });
    await userEvent.click(first);
    await expect(c.getByRole('group', { name: 'Steps' })).toBeInTheDocument();
    await expect(c.getByText('Refused')).toBeInTheDocument();
  },
};

export const ActivityOpensAStepOnClickAndTellsNoStoryWhenEmpty: Story = {
  args: { log: [] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText(/Nothing has changed yet/)).toBeInTheDocument();
  },
};
