import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, within } from 'storybook/test';
import { flagStore } from '../../lib/flag-store.js';
import { ACTIVITY_LOG, ACTIVITY_SESSIONS, EXAMPLE_NOW } from '../activity/activity-fixtures.js';
import { Log, openingView } from './index.js';

/** The page opens on the view openingView() picks; the flag decides whether Activity is on offer at all */
function Page({ flag }: { flag: boolean }) {
  return (
    <div style={{ height: 640, display: 'flex', flexDirection: 'column' }}>
      <Log
        log={ACTIVITY_LOG}
        selection={null}
        rangeKey="1h"
        onRange={fn()}
        oldestKept={null}
        older={{ more: false, loading: false }}
        onLoadOlder={fn()}
        onClearSelection={fn()}
        sessions={ACTIVITY_SESSIONS}
        view={openingView(flag)}
        onView={fn()}
        paused={false}
        onTogglePause={fn()}
        onClear={fn()}
        now={EXAMPLE_NOW}
      />
    </div>
  );
}

const meta = {
  title: 'Features/Log/Activity/Tests',
  component: Page,
  tags: ['test'],
  parameters: { chromatic: { disableSnapshot: true } },
  beforeEach: () => {
    localStorage.removeItem('mcp-bridge-view');
    return () => flagStore.setOverride('activity-view', null);
  },
} satisfies Meta<typeof Page>;
export default meta;
type Story = StoryObj<typeof meta>;

export const OpensOnActivityAsTheDefaultViewWhenTheFlagIsOn: Story = {
  args: { flag: true },
  beforeEach: () => flagStore.setOverride('activity-view', 'on'),
  play: async ({ canvasElement }) => {
    const tabs = within(canvasElement).getByRole('tablist', { name: 'View' });
    await expect(within(tabs).getByRole('tab', { name: 'Activity', selected: true })).toBeInTheDocument();
    await expect(within(canvasElement).getByRole('radiogroup', { name: 'Compare' })).toBeInTheDocument();
  },
};

export const OpensOnCallsAsTheDefaultViewWithNoActivityTabWhenTheFlagIsOff: Story = {
  args: { flag: false },
  play: async ({ canvasElement }) => {
    const tabs = within(canvasElement).getByRole('tablist', { name: 'View' });
    await expect(within(tabs).getByRole('tab', { name: 'Calls', selected: true })).toBeInTheDocument();
    await expect(within(tabs).queryByRole('tab', { name: 'Activity' })).toBeNull();
  },
};
