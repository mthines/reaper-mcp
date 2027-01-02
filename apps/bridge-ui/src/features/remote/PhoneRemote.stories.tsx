import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { PhoneRemote } from './index.js';

const meta = {
  title: 'Features/Settings/PhoneRemote',
  component: PhoneRemote,
  args: {
    remote: {
      on: true,
      running: true,
      urls: [{ url: 'http://Studio-Mac.local:8097/phone', kind: 'name' }, { url: 'http://192.168.1.20:8097/phone', kind: 'network' }, { url: 'http://100.101.102.103:8097/phone', kind: 'tailscale' }],
      code: 'ABCD2345',
      phones: 1,
    },
    onRequest: fn(),
  },
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
} satisfies Meta<typeof PhoneRemote>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Off: Story = { args: { remote: { on: false } } };
export const Starting: Story = { args: { remote: { on: true, running: false } } };
export const FailedToStart: Story = { args: { remote: { on: true, running: false, error: 'Other programs use all of its ports (8097 to 8106). Close one of them, or restart the computer, then try again.' } } };
/** The code was used; the Mac is on no network a phone reaches */
export const NoCodeNoNetwork: Story = { args: { remote: { on: true, running: true, urls: {}, phones: 2 } } };
