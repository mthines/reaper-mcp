import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { LONG_SONG, SONG } from './fixtures.js';
import { Navigator } from './index.js';
import type { NavigatorModel } from './useNavigator.js';

const nav: NavigatorModel = {
  mode: 'phone',
  song: SONG,
  projects: [{ id: 'a', name: 'Night Drive' }],
  project: 'a',
  instance: undefined,
  playFrom: fn(),
  error: null,
  notice: null,
  playing: false,
  position: 37.3,
  repeat: false,
  loop: undefined,
  connected: true,
  mix: { state: 'ready', error: undefined, playable: true, outdated: false },
  retry: fn(), seek: fn(), togglePlay: fn(), chooseMode: fn(), toggleRepeat: fn(), openProject: fn(), setLoop: fn(), loopEdge: fn(), addMarker: fn(async () => true), prepareMix: fn(),
};

const meta = {
  title: 'Features/Navigator',
  component: Navigator,
  parameters: { layout: 'fullscreen' },
  args: { nav },
} satisfies Meta<typeof Navigator>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SeveralProjects: Story = { args: { nav: { ...nav, projects: [{ id: 'a', name: 'Night Drive, the long version with the second chorus and the new bridge v12.rpp' }, { id: 'b', name: 'Slow Song.rpp' }, { id: 'c', name: '' }] } } };
export const PlayingALoop: Story = { args: { nav: { ...nav, mode: 'live', playing: true, repeat: true, loop: { start: 32, end: 56 } } } };
export const LongSong: Story = { args: { nav: { ...nav, mode: 'live', song: LONG_SONG, position: 70, repeat: true } } };
export const NoMixYet: Story = { args: { nav: { ...nav, mix: { state: 'none', error: undefined, playable: false, outdated: false } } } };
export const Rendering: Story = { args: { nav: { ...nav, connected: false, mix: { state: 'rendering', error: undefined, playable: true, outdated: false } } } };
export const RenderFailed: Story = { args: { nav: { ...nav, mix: { state: 'failed', error: 'REAPER could not render the mix. Look at REAPER on the computer for a message.', playable: false, outdated: false } } } };
export const ProjectChanged: Story = { args: { nav: { ...nav, mix: { state: 'ready', error: undefined, playable: true, outdated: true } } } };
export const ReaperNotAnswering: Story = { args: { nav: { ...nav, mode: 'live', connected: false, error: { code: 'reaper_unreachable', message: 'REAPER is not answering. Check that it is open on the computer.' } } } };
export const EmptyProject: Story = { args: { nav: { ...nav, song: { ...SONG, length: 0, tracks: [], markers: [], regions: [] } } } };
export const NotPaired: Story = { args: { nav: { ...nav, song: null, error: { code: 'not_paired', message: 'Pair this phone first.' } } } };
