import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { DEMO_INFLUENCES, DEMO_OWN } from '../../demo/demo-influences.js';
import { EXAMPLE_NOW } from '../../demo/examples.js';
import { Influences, listInfluences } from './index.js';

const meta = {
  title: 'Features/Influences/InfluencesView',
  component: Influences,
  args: { feed: DEMO_INFLUENCES, query: '', now: EXAMPLE_NOW, onOpenSettings: fn() },
  argTypes: { query: { control: 'text' } },
  decorators: [(Story) => <div style={{ height: 640, display: 'flex', flexDirection: 'column' }}><Story /></div>],
} satisfies Meta<typeof Influences>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Yours and the built-in ones, with what a style is built on */
export const Default: Story = {};

export const Playground: Story = {};

export const Loading: Story = { args: { feed: { influences: [], loading: true, userLayer: 'on' } } };

export const LoadingFailed: Story = { args: { feed: { influences: listInfluences(DEMO_OWN, []), loading: false, userLayer: 'on', problem: 'Built-in influences couldn’t be loaded: it answered 503.', retry: fn() } } };

/** No built-in influences exist yet and no LoreKit is connected: what most viewers see first */
export const NothingYetNotConnected: Story = { args: { feed: { influences: [], loading: false, userLayer: 'off' } } };

export const NoBuiltInYet: Story = { args: { feed: { ...DEMO_INFLUENCES, influences: listInfluences(DEMO_OWN, []) } } };
