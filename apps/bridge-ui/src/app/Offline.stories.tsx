import type { Meta, StoryObj } from '@storybook/react-vite';
import { Offline } from './Offline.js';

const meta = {
  title: 'App/Offline',
  component: Offline,
  args: { reachable: true },
} satisfies Meta<typeof Offline>;
export default meta;
type Story = StoryObj<typeof meta>;

/** REAPER answers but the bridge script isn't running, REAPER's web interface doesn't answer at all, or the phone's server says why it can't */
export const Default: Story = {
  render: () => (
    <div className="story-stack">
      <Offline reachable />
      <Offline reachable={false} />
      <Offline reachable={false} refusal="REAPER is rendering the mix. Wait until it is done." />
    </div>
  ),
};

export const Playground: Story = {};
