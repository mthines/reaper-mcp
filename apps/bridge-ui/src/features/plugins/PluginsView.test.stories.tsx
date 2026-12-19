import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { DEMO_KNOWLEDGE } from '../../demo/demo-plugins.js';
import { EXAMPLE_NOW } from '../../demo/examples.js';
import { Plugins } from './index.js';

const meta = {
  title: 'Features/Plugins/PluginsView/Tests',
  component: Plugins,
  tags: ['test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: { feed: DEMO_KNOWLEDGE, query: '', now: EXAMPLE_NOW, onOpenSettings: fn() },
} satisfies Meta<typeof Plugins>;
export default meta;
type Story = StoryObj<typeof meta>;

export const OpensAPluginInTheDrawer: Story = {
  args: { query: 'Pro-Q' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getAllByRole('button', { name: /Pro-Q/ })[0]);
    const drawer = canvas.getByRole('complementary', { name: /^Plugin Pro-Q/ });
    await expect(drawer).toBeInTheDocument();
    await userEvent.click(within(drawer).getByRole('button', { name: 'Close' }));
    await expect(canvas.queryByRole('complementary', { name: /^Plugin/ })).toBeNull();
  },
};

export const FiltersToTheUnknownPlugins: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const unknown = canvas.getByRole('tab', { name: /Unknown/ });
    await userEvent.click(unknown);
    await expect(unknown).toHaveAttribute('aria-selected', 'true');
    // Every row left is one to teach, as many as the tab counts
    const count = Number(unknown.textContent?.match(/\d+/)?.[0]);
    await expect(count).toBeGreaterThan(0);
    await expect(canvas.getAllByRole('button', { name: /^Teach$/ })).toHaveLength(count);
  },
};

const many = Array.from({ length: 40 }, (_, i) => ({ ...DEMO_KNOWLEDGE.records[0], key: `plugins::acme/plug-${i}`, name: `Plug ${String(i).padStart(2, '0')}`, matches: [`Plug ${i}`], id: undefined }));

export const NamesOnlyAFewKnownButNotInstalledPlugins: Story = {
  args: { feed: { ...DEMO_KNOWLEDGE, records: many } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The coverage tab lives in the URL and an earlier story may have left it on another one
    await userEvent.click(canvas.getByRole('tab', { name: /^All/ }));
    const line = canvas.getByText(/Also known but not installed here/);
    await expect(line).toHaveTextContent('Plug 11');
    await expect(line).not.toHaveTextContent('Plug 12');
    await expect(line).toHaveTextContent('and 28 more');
  },
};
