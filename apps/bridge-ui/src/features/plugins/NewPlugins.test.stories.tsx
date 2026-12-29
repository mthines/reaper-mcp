import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { CommandProvider } from '../command/index.js';
import { BANNER_KEY, SEEN_KEY } from './contributors.js';
import { Harness, RECORDS } from './NewPlugins.stories.js';

const NEWEST = Math.max(...RECORDS.filter((r) => r.contributors?.length).map((r) => r.updatedAt));

const meta = {
  title: 'Features/Plugins/NewPlugins/Tests',
  component: Harness,
  tags: ['test'],
  parameters: { chromatic: { disableSnapshot: true } },
  decorators: [
    (Story) => (
      <CommandProvider>
        <Story />
      </CommandProvider>
    ),
  ],
  loaders: [() => void localStorage.clear()],
} satisfies Meta<typeof Harness>;
export default meta;
type Story = StoryObj<typeof meta>;

const drawerOf = (canvas: ReturnType<typeof within>) => canvas.findByRole('complementary', { name: 'New plugins' });
/** Long enough for a banner that should not be there to have drawn */
const settled = () => new Promise((resolve) => setTimeout(resolve, 100));
const body = (c: HTMLElement) => within(c.ownerDocument.body);

export const ThanksTheContributorsAndCountsTheNewPlugins: Story = {
  play: async ({ canvasElement }) => {
    const banner = await within(canvasElement).findByRole('status');
    await expect(banner).toHaveTextContent('6 new plugins');
    await expect(banner).toHaveTextContent('@KristjanKruusPriv');
    await expect(banner).toHaveTextContent('@viNclinedv');
    await expect(await within(canvasElement).findByRole('button', { name: /See what/ })).toBeVisible();
  },
};

export const NamesThreeContributorsAndCountsTheRest: Story = {
  args: { records: [...RECORDS.slice(0, 3), { ...RECORDS[3], contributors: ['amy'] }, { ...RECORDS[4], contributors: ['bob'] }, { ...RECORDS[5], contributors: ['cat'] }] },
  play: async ({ canvasElement }) => {
    const banner = await within(canvasElement).findByRole('status');
    await expect(banner).toHaveTextContent('@KristjanKruusPriv, @amy, @bob and 1 more');
  },
};

export const OpensTheDrawerFromTheBannerAndRemembersItWasSeen: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: /See what/ }));
    const drawer = await drawerOf(canvas);
    await expect(await within(drawer).findByRole('heading', { name: /Added by @KristjanKruusPriv/ })).toHaveTextContent('4');
    await expect(within(drawer).getByRole('heading', { name: /Added by @viNclinedv/ })).toHaveTextContent('3');
    await expect(within(drawer).getByRole('link', { name: /full list of supported plugins/ })).toHaveAttribute('href', expect.stringMatching(/docs\/PLUGINS\.md$/));
    await expect(canvas.queryByRole('status')).toBeNull();
    await expect(localStorage.getItem(SEEN_KEY)).toBe(String(NEWEST));
    await userEvent.click(within(drawer).getByRole('button', { name: 'Close' }));
    await expect(canvas.queryByRole('complementary', { name: 'New plugins' })).toBeNull();
    await expect(canvas.queryByRole('status')).toBeNull();
  },
};

export const DismissingMarksThemSeenWithoutOpening: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Dismiss' }));
    await expect(canvas.queryByRole('status')).toBeNull();
    await expect(canvas.getByTestId('drawer-state')).toHaveTextContent('closed');
    await expect(localStorage.getItem(SEEN_KEY)).toBe(String(NEWEST));
  },
};

export const ShowsOnlyWhatArrivedSinceTheViewerLooked: Story = {
  loaders: [() => void localStorage.setItem(SEEN_KEY, String(NEWEST - 12 * 3_600_000))],
  play: async ({ canvasElement }) => {
    const banner = await within(canvasElement).findByRole('status');
    // Only the 1-day-old records count: the three Waves plugins
    await expect(banner).toHaveTextContent('3 new plugins');
    await expect(banner).not.toHaveTextContent('@viNclinedv');
  },
};

export const ShowsNoBannerForAViewerWhoHasSeenEverything: Story = {
  loaders: [() => void localStorage.setItem(SEEN_KEY, String(NEWEST))],
  play: async ({ canvasElement }) => {
    await settled();
    await expect(within(canvasElement).queryByRole('status')).toBeNull();
  },
};

export const ShowsNoBannerWhenNobodyIsCredited: Story = {
  args: { records: RECORDS.slice(6) },
  play: async ({ canvasElement }) => {
    await settled();
    await expect(within(canvasElement).queryByRole('status')).toBeNull();
  },
};

export const OptsOutFromTheDrawerAndStillReachesTheList: Story = {
  args: { startOpen: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const drawer = await drawerOf(canvas);
    const toggle = within(drawer).getByRole('switch', { name: /Show a banner when new plugins arrive/ });
    const label = within(drawer).getByText('Show a banner when new plugins arrive');
    await expect(toggle).toBeChecked();
    await userEvent.click(label);
    await expect(toggle).not.toBeChecked();
    await expect(localStorage.getItem(BANNER_KEY)).toBe('0');
    await userEvent.click(label);
    await expect(toggle).toBeChecked();
    await expect(localStorage.getItem(BANNER_KEY)).toBe('1');
  },
};

export const ShowsNoBannerToAViewerWhoOptedOut: Story = {
  loaders: [() => void localStorage.setItem(BANNER_KEY, '0')],
  play: async ({ canvasElement }) => {
    await settled();
    await expect(within(canvasElement).queryByRole('status')).toBeNull();
  },
};

export const SearchesTheListAcrossContributors: Story = {
  args: { startOpen: true },
  play: async ({ canvasElement }) => {
    const drawer = await drawerOf(within(canvasElement));
    await userEvent.type(within(drawer).getByRole('searchbox', { name: 'Search new plugins' }), 'delay');
    await expect(await within(drawer).findByText('JS: Delay w/ Tone Control')).toBeVisible();
    await expect(within(drawer).queryByText('Waves CLA-76')).toBeNull();
    await userEvent.clear(within(drawer).getByRole('searchbox'));
    await userEvent.type(within(drawer).getByRole('searchbox'), 'nothing matches this');
    await expect(within(drawer).getByText(/No plugin matches/)).toBeVisible();
  },
};

export const MarksTheNewOnesWhenTheListIsOpenedLater: Story = {
  loaders: [() => void localStorage.setItem(SEEN_KEY, String(NEWEST - 12 * 3_600_000))],
  args: { startOpen: true },
  play: async ({ canvasElement }) => {
    const drawer = await drawerOf(within(canvasElement));
    // Opened already, so these three were new when it opened; the older ones carry no mark
    await expect(await within(drawer).findAllByText('New')).toHaveLength(3);
  },
};

export const ReopensTheListFromThePaletteAfterItWasSeen: Story = {
  loaders: [() => void localStorage.setItem(SEEN_KEY, String(NEWEST))],
  play: async ({ canvasElement }) => {
    await userEvent.keyboard('{Control>}k{/Control}');
    await userEvent.type(await body(canvasElement).findByRole('combobox', { name: 'Search commands' }), 'new plugins');
    await userEvent.click(await body(canvasElement).findByRole('option', { name: /What.s new in plugins/ }));
    await waitFor(() => expect(within(canvasElement).getByTestId('drawer-state')).toHaveTextContent('open'));
    await drawerOf(within(canvasElement));
  },
};

export const TurnsTheBannerOffAndOnFromThePalette: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.keyboard('{Control>}k{/Control}');
    await userEvent.type(await body(canvasElement).findByRole('combobox', { name: 'Search commands' }), 'banner');
    await userEvent.click(await body(canvasElement).findByRole('option', { name: /Turn off the new plugins banner/ }));
    await waitFor(() => expect(within(canvasElement).queryByRole('status')).toBeNull());
    await expect(localStorage.getItem(BANNER_KEY)).toBe('0');
  },
};

export const PressingTheBannerActionTwiceFastOpensOneDrawer: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.dblClick(await canvas.findByRole('button', { name: /See what/ }));
    await expect(canvas.getAllByRole('complementary', { name: 'New plugins' })).toHaveLength(1);
    await expect(canvasElement.ownerDocument.querySelectorAll('canvas').length).toBeLessThanOrEqual(1);
  },
};

export const ListsEverythingForASearchOfOnlySpaces: Story = {
  args: { startOpen: true },
  play: async ({ canvasElement }) => {
    const drawer = await drawerOf(within(canvasElement));
    await userEvent.type(within(drawer).getByRole('searchbox', { name: 'Search new plugins' }), '   ');
    await expect(await within(drawer).findByText('Waves CLA-76')).toBeVisible();
    await expect(within(drawer).queryByText(/No plugin matches/)).toBeNull();
  },
};

export const ShowsNoBannerAfterARemountOnceTheListWasOpened: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: /See what/ }));
    await drawerOf(canvas);
    await userEvent.keyboard('{Escape}');
    await expect(canvas.queryByRole('complementary', { name: 'New plugins' })).toBeNull();
    // A fresh page: the same storage, a new mount
    await userEvent.click(canvas.getByRole('button', { name: 'Reload page' }));
    await settled();
    await expect(canvas.queryByRole('status')).toBeNull();
    await expect(localStorage.getItem(SEEN_KEY)).toBe(String(NEWEST));
  },
};

export const ReachesTheBannerControlsWithTheKeyboardAndNamesEveryControl: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole('status');
    await userEvent.tab();
    await expect(await canvas.findByRole('button', { name: /See what/ })).toHaveFocus();
    await userEvent.tab();
    await expect(await canvas.findByRole('button', { name: 'Dismiss' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await userEvent.keyboard('{Enter}');
    const drawer = await drawerOf(canvas);
    for (const control of within(drawer).getAllByRole('button')) await expect(control).toHaveAccessibleName();
    for (const control of within(drawer).getAllByRole('link')) await expect(control).toHaveAccessibleName();
    await expect(within(drawer).getByRole('searchbox')).toHaveAccessibleName();
    await expect(within(drawer).getByRole('switch')).toHaveAccessibleName();
    await userEvent.keyboard('{Escape}');
    await expect(canvas.queryByRole('complementary', { name: 'New plugins' })).toBeNull();
  },
};

export const EscapeClosesTheCommandPaletteBeforeTheDrawerUnderIt: Story = {
  args: { startOpen: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await drawerOf(canvas);
    await userEvent.keyboard('{Control>}k{/Control}');
    await body(canvasElement).findByRole('dialog', { name: 'Command palette' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body(canvasElement).queryByRole('dialog', { name: 'Command palette' })).toBeNull());
    await expect(canvas.getByRole('complementary', { name: 'New plugins' })).toBeVisible();
    await expect(canvas.getByTestId('drawer-state')).toHaveTextContent('open');
    // With the palette gone, the next Esc closes the drawer
    await userEvent.keyboard('{Escape}');
    await expect(canvas.queryByRole('complementary', { name: 'New plugins' })).toBeNull();
  },
};

/** What a viewer's actions on the banner and the drawer send as usage events: one each, and closed values only */
const sent = (spy: ReturnType<typeof fn>) => spy.mock.calls.map(([e]) => e);

export const OpeningFromTheBannerSendsOneEventWithItsSource: Story = {
  args: { onTrack: fn() },
  play: async ({ canvasElement, args }) => {
    const spy = args.onTrack as ReturnType<typeof fn>;
    await userEvent.click(await within(canvasElement).findByRole('button', { name: /See what/ }));
    await drawerOf(within(canvasElement));
    await expect(sent(spy)).toEqual([{ name: 'new_plugins_opened', source: 'banner' }]);
  },
};

export const OpeningFromThePaletteSendsOneEventWithItsSource: Story = {
  args: { onTrack: fn() },
  loaders: [() => void localStorage.setItem(SEEN_KEY, String(NEWEST))],
  play: async ({ canvasElement, args }) => {
    const spy = args.onTrack as ReturnType<typeof fn>;
    await userEvent.keyboard('{Control>}k{/Control}');
    await userEvent.type(await body(canvasElement).findByRole('combobox', { name: 'Search commands' }), 'new plugins');
    await userEvent.click(await body(canvasElement).findByRole('option', { name: /What.s new in plugins/ }));
    await waitFor(() => expect(within(canvasElement).getByTestId('drawer-state')).toHaveTextContent('open'));
    await expect(sent(spy)).toEqual([{ name: 'new_plugins_opened', source: 'palette' }]);
  },
};

export const DismissingTheBannerSendsOneEvent: Story = {
  args: { onTrack: fn() },
  play: async ({ canvasElement, args }) => {
    const spy = args.onTrack as ReturnType<typeof fn>;
    await userEvent.click(await within(canvasElement).findByRole('button', { name: 'Dismiss' }));
    await expect(sent(spy)).toEqual([{ name: 'new_plugins_banner_dismissed' }]);
  },
};

export const TheBannerSwitchSendsOneEventPerChange: Story = {
  args: { startOpen: true, onTrack: fn() },
  play: async ({ canvasElement, args }) => {
    const spy = args.onTrack as ReturnType<typeof fn>;
    const drawer = await drawerOf(within(canvasElement));
    const label = within(drawer).getByText('Show a banner when new plugins arrive');
    await userEvent.click(label);
    await expect(sent(spy)).toEqual([{ name: 'new_plugins_banner_toggled', enabled: false }]);
    await userEvent.click(label);
    await expect(sent(spy)).toEqual([
      { name: 'new_plugins_banner_toggled', enabled: false },
      { name: 'new_plugins_banner_toggled', enabled: true },
    ]);
  },
};

export const MarksTheNewOnesWhenTheRecordsLoadAfterTheDrawerOpened: Story = {
  render: function Render() {
    const [records, setRecords] = useState<typeof RECORDS>([]);
    return (
      <>
        <button onClick={() => setRecords(RECORDS)}>Load the records</button>
        <Harness records={records} startOpen />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Load the records' }));
    const drawer = await drawerOf(canvas);
    await expect(await within(drawer).findAllByText('New')).toHaveLength(7); // six plugins, one listed under both its contributors
  },
};
