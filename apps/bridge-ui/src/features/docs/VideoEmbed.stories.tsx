import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { VideoEmbed } from './VideoEmbed.js';

const meta = {
  title: 'Features/Docs/VideoEmbed',
  component: VideoEmbed,
  args: { title: 'Install and connect', duration: '3 min' },
} satisfies Meta<typeof VideoEmbed>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Not recorded yet, and one with a video waiting for its play click */
export const Default: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 640 }}>
      <VideoEmbed {...args} />
      <VideoEmbed {...args} youtube="dQw4w9WgXcQ" />
    </div>
  ),
};

/** One part of a longer video: the caption says where it starts, and play loads only that part */
export const PartOfAVideo: Story = {
  args: { youtube: 'dQw4w9WgXcQ', duration: '1 min', start: 179, end: 248 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/From 2:59/)).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: /Play video/ }));
    await expect(canvasElement.querySelector('iframe')?.getAttribute('src')).toContain('&start=179&end=248');
  },
};

export const Playground: Story = {};
