import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import meta from './OverviewBar.stories.js';

const tests = { ...meta, title: 'App/OverviewBar/Tests', tags: ['test'] } satisfies Meta<typeof meta.component>;
export default tests;
type Story = StoryObj<typeof tests>;

export const OverviewBarShowsTheTotalsAndOpensTheStatsOnClick: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText('766')).toBeInTheDocument();
    await expect(c.getByText('31')).toBeInTheDocument();
    await expect(c.queryByText('Stats and timeline drawn here')).toBeNull();
    await userEvent.click(c.getByRole('button', { name: /Show stats & timeline/ }));
    await expect(c.getByText('Stats and timeline drawn here')).toBeInTheDocument();
    await userEvent.click(c.getByRole('button', { name: /Hide stats & timeline/ }));
    await expect(c.queryByText('Stats and timeline drawn here')).toBeNull();
  },
};
