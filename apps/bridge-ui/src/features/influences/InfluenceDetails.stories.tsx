import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { DEMO_INFLUENCES } from '../../demo/demo-influences.js';
import { EXAMPLE_NOW } from '../../demo/examples.js';
import { StoryCard } from '../../demo/StoryCard.js';
import { Influences } from './index.js';

const byId = (id: string) => DEMO_INFLUENCES.influences.find((i) => i.id === id) ?? DEMO_INFLUENCES.influences[0];
const examples = [
  { note: 'your own style', influence: byId('my-style/drums') },
  { note: 'a player you saved', influence: byId('june-okafor/drums') },
  { note: 'built-in', influence: byId('metalcore/drums') },
];

const meta = {
  title: 'Features/Influences/InfluenceDetails',
  component: Influences.Details,
  args: { influence: examples[0].influence, all: DEMO_INFLUENCES.influences, now: EXAMPLE_NOW, onPart: fn(), onClose: fn(), onContribute: fn() },
  decorators: [(Story) => <div className="story-drawer"><Story /></div>],
} satisfies Meta<typeof Influences.Details>;
export default meta;
type Story = StoryObj<typeof meta>;

/** One part of an influence: your style, a player you saved, and a built-in one */
export const Default: Story = {
  decorators: [],
  render: (args) => (
    <div className="story-stack">
      {examples.map(({ note, influence }) => (
        <StoryCard key={influence.id} title={influence.name} note={note}>
          <div className="story-drawer">
            <Influences.Details {...args} influence={influence} />
          </div>
        </StoryCard>
      ))}
    </div>
  ),
};

export const Playground: Story = {};
