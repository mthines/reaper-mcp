import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { DEMO_KNOWLEDGE } from '../../demo/demo-plugins.js';
import { StoryCard } from '../../demo/StoryCard.js';
import { notInstalled, recordRow } from './plugins.js';
import { RecordLibrary } from './RecordLibrary.js';
import type { RecordLibraryState } from './useRecordLibrary.js';

const rows = notInstalled(DEMO_KNOWLEDGE).slice(0, 3).map(recordRow);
const library = (state: RecordLibraryState['state'], loaded = true): RecordLibraryState => ({ rows: loaded ? rows : [], state, retry: fn(), endRef: () => undefined });

const meta = {
  title: 'Features/Plugins/RecordLibrary',
  component: RecordLibrary,
  // The Plugins view draws the rows itself, so they match the installed ones (see PluginsView)
  args: { library: library('more'), total: 1004, query: '', renderRow: (row) => <p key={row.fx.name}>{row.label}</p> },
} satisfies Meta<typeof RecordLibrary>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Every state: loading the first page and the next, nothing to list, and a failure before and after some rows loaded */
export const Default: Story = {
  render: (args) => (
    <div className="story-stack">
      <StoryCard title="Loading" note="first page">
        <RecordLibrary {...args} library={library('loading', false)} />
      </StoryCard>
      <StoryCard title="Loading" note="next page">
        <RecordLibrary {...args} library={library('loading')} />
      </StoryCard>
      <StoryCard title="No match" note="a search">
        <RecordLibrary {...args} library={library('done', false)} total={undefined} query="tape echo" />
      </StoryCard>
      <StoryCard title="Nothing left" note="all installed">
        <RecordLibrary {...args} library={library('done', false)} total={0} />
      </StoryCard>
      <StoryCard title="Failed" note="first page">
        <RecordLibrary {...args} library={library('failed', false)} />
      </StoryCard>
      <StoryCard title="Failed" note="next page">
        <RecordLibrary {...args} library={library('failed')} />
      </StoryCard>
    </div>
  ),
};

export const Playground: Story = {};
