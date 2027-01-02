import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Drawer, Icon } from './index.js';

const meta = {
  title: 'Components/Drawer',
  component: Drawer,
  args: {
    label: 'Notes', title: 'Notes', closeLabel: 'Close notes', onClose: fn(),
    actions: <a className="icon-btn" href="#page" aria-label="Open as a page"><Icon.Expand /></a>,
    children: <Drawer.Body>{Array.from({ length: 30 }, (_, i) => <p key={i} style={{ margin: 0 }}>A line of the panel, which scrolls by itself.</p>)}</Drawer.Body>,
  },
  argTypes: { children: { control: false }, actions: { control: false } },
} satisfies Meta<typeof Drawer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** A panel with few controls keeps one width */
export const FixedWidth: Story = { args: { resizable: false, actions: undefined } };
