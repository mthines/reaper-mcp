import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Icon } from './index.js';
import { IconButton } from './IconButton.js';

const meta = {
  title: 'Components/IconButton',
  component: IconButton,
  args: { label: 'Copy position', children: <Icon.Copy />, done: false, disabled: false, onClick: fn() },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof IconButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8, paddingTop: 32 }}>
      <IconButton label="Copy"><Icon.Copy /></IconButton>
      <IconButton label="Copy" done="Copied"><Icon.Check /></IconButton>
      <IconButton label="Search" aria-pressed><Icon.Search /></IconButton>
      <IconButton label="Settings" disabled><Icon.Gear /></IconButton>
    </div>
  ),
};

export const Playground: Story = {};
