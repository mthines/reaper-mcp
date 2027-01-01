import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { expect, fn, spyOn, userEvent, waitFor, within } from 'storybook/test';
import { DEMO_INFLUENCES, DEMO_OWN } from '../../demo/demo-influences.js';
import { EXAMPLE_NOW } from '../../demo/examples.js';
import { CommandProvider, useCommand, useCommandPalette } from '../command/index.js';
import { Log, type View } from '../log/index.js';
import { Influences, listInfluences } from './index.js';

const copied = fn(async (_text: string) => undefined);
const lastCopied = () => copied.mock.lastCall?.[0] ?? '';

const meta = {
  title: 'Features/Influences/InfluencesView/Tests',
  component: Influences,
  tags: ['test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: { feed: DEMO_INFLUENCES, query: '', now: EXAMPLE_NOW, onOpenSettings: fn() },
  beforeEach: () => {
    // The filter and the open row live in the URL: each story starts without them
    window.history.replaceState(null, '', window.location.pathname);
    // What the page copies: not every test browser has a clipboard to read back
    copied.mockClear();
    const before = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: copied } });
    return () => {
      delete (navigator as { clipboard?: unknown }).clipboard;
      if (before) Object.defineProperty(navigator, 'clipboard', before);
    };
  },
} satisfies Meta<typeof Influences>;
export default meta;
type Story = StoryObj<typeof meta>;

const row = (canvas: ReturnType<typeof within>, name: RegExp) => canvas.getByRole('button', { name });
const rows = (canvasElement: HTMLElement) => [...canvasElement.querySelectorAll('[data-influence]')].map((el) => el.getAttribute('data-influence'));
const drawer = (canvas: ReturnType<typeof within>) => canvas.queryByRole('complementary', { name: /^Influence / });

export const OneEntryPerInfluenceTagsItsParts: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(rows(canvasElement)).toEqual(['june-okafor', 'my-style', 'metalcore', 'neo-soul']);
    const parts = (name: RegExp) => [...row(canvas, name).querySelectorAll('[data-part]')].map((el) => el.textContent);
    await expect(parts(/June Okafor/)).toEqual(['bass', 'drums']);
    await expect(parts(/Metalcore/)).toEqual(['bass', 'drums']);
    await expect(parts(/Neo soul/)).toEqual(['bass']);
    // the chips count influences, not parts
    await expect(canvas.getByRole('tab', { name: /^All/ })).toHaveTextContent('4');
  },
};

export const DrawerSwitchesBetweenTheParts: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(row(canvas, /June Okafor/));
    const panel = () => within(canvas.getByRole('complementary', { name: /^Influence June Okafor/ }));
    const part = (name: string) => within(panel().getByRole('group', { name: 'Part' })).getByRole('button', { name });
    await expect(part('bass')).toHaveAttribute('aria-pressed', 'true');
    await expect(panel().getByText('user::influences::june-okafor/bass')).toBeInTheDocument();
    part('drums').focus();
    await userEvent.keyboard('{Enter}');
    await expect(part('drums')).toHaveAttribute('aria-pressed', 'true');
    // the keyboard stays where it was, so the next part is one Tab away
    await expect(part('drums')).toHaveFocus();
    await expect(panel().getByText('user::influences::june-okafor/drums')).toBeInTheDocument();
    await expect(panel().getByText('3 records')).toBeInTheDocument();
    await userEvent.click(panel().getByRole('button', { name: /copy prompt/i }));
    await waitFor(() => expect(lastCopied()).toBe('Write the drums like June Okafor (saved influence june-okafor/drums).'));
    // pressing the open part again keeps it open, and the copied note belongs to the part it was copied from
    await userEvent.click(part('drums'));
    await expect(part('drums')).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(part('bass'));
    await expect(panel().queryByRole('button', { name: /Copied/ })).toBeNull();
    // one click on the row closes the influence, whichever part is open
    await userEvent.click(row(canvas, /June Okafor/));
    await expect(drawer(canvas)).toBeNull();
  },
};

const MIXED = listInfluences(DEMO_OWN.filter((r) => r.key === 'user::influences::june-okafor/drums'), [
  { ...DEMO_OWN.find((r) => r.key === 'user::influences::june-okafor/drums')!, key: 'influences::june-okafor/bass', value: '# June Okafor bass', patterns: 0 },
]);

export const FiltersAndSearchWorkByPart: Story = {
  args: { feed: { ...DEMO_INFLUENCES, influences: MIXED } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // yours and built-in parts of one influence are one entry, listed under both
    await expect(rows(canvasElement)).toEqual(['june-okafor']);
    await expect(row(canvas, /June Okafor/)).toHaveTextContent(/Yours.*Built-in/);
    for (const [tab, record] of [[/^Yours/, 'user::influences::june-okafor/drums'], [/^Built-in/, 'influences::june-okafor/bass']] as const) {
      await userEvent.click(canvas.getByRole('tab', { name: tab }));
      await expect(rows(canvasElement)).toEqual(['june-okafor']);
      // the entry opens on the part that matched
      await userEvent.click(row(canvas, /June Okafor/));
      await expect(within(canvas.getByRole('complementary')).getByText(record)).toBeInTheDocument();
      await userEvent.click(row(canvas, /June Okafor/));
    }
  },
};

export const SearchingForAPartOpensIt: Story = {
  args: { query: 'drums' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(rows(canvasElement)).toEqual(['june-okafor', 'my-style', 'metalcore']);
    await userEvent.click(row(canvas, /June Okafor/));
    await expect(canvas.getByRole('complementary', { name: 'Influence June Okafor drums' })).toBeInTheDocument();
  },
};

export const KeysPaletteOpensAPartAndArrowsStepInfluences: Story = {
  render: () => <InLog />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.keyboard('gi');
    await userEvent.click(row(canvas, /June Okafor/));
    await userEvent.keyboard('{Control>}k{/Control}');
    await userEvent.click(await body.findByRole('option', { name: /Open a part/ }));
    await userEvent.click(await body.findByRole('option', { name: /^drums/ }));
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await expect(canvas.getByRole('complementary', { name: 'Influence June Okafor drums' })).toBeInTheDocument();
    // one press moves to the next influence, not to the next part
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('complementary', { name: 'Influence My style drums' })).toBeInTheDocument();
    await userEvent.keyboard('{ArrowUp}');
    await expect(canvas.getByRole('complementary', { name: 'Influence June Okafor bass' })).toBeInTheDocument();
    // an influence with one part has nothing to pick
    await userEvent.click(row(canvas, /Neo soul/));
    await userEvent.keyboard('{Control>}k{/Control}');
    await body.findByRole('option', { name: /use Neo soul bass/ });
    await expect(body.queryByRole('option', { name: /Open a part/ })).toBeNull();
  },
};

export const ListsYoursAndTheBuiltInOnes: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Nothing uses these on its own.')).toBeInTheDocument();
    await expect(rows(canvasElement)).toEqual(['june-okafor', 'my-style', 'metalcore', 'neo-soul']);
    await expect(row(canvas, /My style/)).toHaveTextContent('built on metalcore/drums, june-okafor/drums');
    await expect(row(canvas, /My style/)).toHaveTextContent(/drums.*Yours/);
    await expect(row(canvas, /Neo soul/)).toHaveTextContent(/bass.*Built-in/);
  },
};

export const FiltersBySource: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: /^Built-in/ }));
    await expect(rows(canvasElement)).toEqual(['metalcore', 'neo-soul']);
    await userEvent.click(canvas.getByRole('tab', { name: /^Yours/ }));
    await expect(rows(canvasElement)).toEqual(['june-okafor', 'my-style']);
    await userEvent.click(canvas.getByRole('tab', { name: /^All/ }));
    await expect(rows(canvasElement)).toHaveLength(4);
  },
};

export const FiltersBySearch: Story = {
  args: { query: 'Neo' },
  play: async ({ canvasElement }) => {
    await expect(rows(canvasElement)).toEqual(['neo-soul']);
  },
};

export const DrawerOpensFromARowAndCopiesThePrompt: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    row(canvas, /June Okafor/).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.click(canvas.getByRole('button', { name: 'drums' }));
    const panel = within(canvas.getByRole('complementary', { name: 'Influence June Okafor drums' }));
    await expect(panel.getByRole('region', { name: 'Profile' })).toHaveTextContent('Identifies them most');
    await expect(panel.getByText('3 records')).toBeInTheDocument();
    await userEvent.click(panel.getByRole('button', { name: /copy prompt/i }));
    await waitFor(() => expect(lastCopied()).toBe('Write the drums like June Okafor (saved influence june-okafor/drums).'));
    await expect(panel.getByRole('button', { name: /Copied/ })).toBeInTheDocument();
    await userEvent.click(panel.getByRole('button', { name: 'Close' }));
    await expect(drawer(canvas)).toBeNull();
  },
};

export const DrawerShowsWhatAStyleIsBuiltOnAndContributesIt: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const open = spyOn(window, 'open').mockReturnValue(null);
    await userEvent.click(row(canvas, /My style/));
    const panel = within(canvas.getByRole('complementary', { name: 'Influence My style drums' }));
    await expect(panel.getByText('takes kick.riff, rhythm.cross_bars')).toBeInTheDocument();
    await expect(panel.getByText(/Adds june-okafor\/drums, which it is built on/)).toBeInTheDocument();
    // a player is shared under a style name, so it waits for one; your own style already has its own
    await expect(panel.getByRole('button', { name: /Contribute/ })).toBeDisabled();
    await expect(panel.getByRole('textbox', { name: 'Style name for My style drums' })).toHaveValue('My style');
    await userEvent.type(panel.getByRole('textbox', { name: 'Style name for June Okafor drums' }), 'Math rock');
    await userEvent.click(panel.getByRole('button', { name: /Contribute/ }));
    const url = new URL(String(open.mock.calls[0][0]));
    await expect(url.searchParams.get('filename')).toMatch(/^knowledge\/contributions\/\d{4}-\d\d-\d\d-my-style-drums-\w+\.md$/);
    // the file name and the pull request's title are public as well
    await expect(url.searchParams.get('message') ?? url.searchParams.get('quick_pull') ?? url.href).not.toContain('June');
    const file = lastCopied();
    await expect(file).toContain('key: influences::math-rock/drums/fills');
    await expect(file).not.toContain('june-okafor');
    await expect(file).not.toContain('From your MIDI');
    await expect(canvas.getByText(/GitHub/, { selector: '[role="status"]' })).toBeInTheDocument();
    open.mockRestore();
  },
};

export const DrawerForABuiltInOneHasNoContribute: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(row(canvas, /Metalcore/));
    await expect(drawer(canvas)).toHaveTextContent('Built-in');
    await expect(canvas.queryByRole('button', { name: /Contribute/ })).toBeNull();
  },
};

export const DrawerSaysWhyAStyleCantBeContributed: Story = {
  args: { feed: { ...DEMO_INFLUENCES, influences: listInfluences(DEMO_OWN, []) } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(row(canvas, /My style/));
    await expect(drawer(canvas)).toHaveTextContent('built on metalcore/drums, which is neither built-in nor one of yours');
    await expect(canvas.queryByRole('button', { name: /Contribute/ })).toBeNull();
  },
};

export const DrawerHoldsContributeWhileTheBuiltInListIsMissing: Story = {
  args: { feed: { ...DEMO_INFLUENCES, influences: listInfluences(DEMO_OWN, []), builtInMissing: true } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(row(canvas, /My style/));
    await expect(drawer(canvas)).toHaveTextContent('the built-in influences haven’t loaded');
    await expect(drawer(canvas)).not.toHaveTextContent('neither built-in');
    await expect(canvas.queryByRole('button', { name: /Contribute/ })).toBeNull();
  },
};

export const DrawerStepsWithTheArrowsAndClosesOnEscape: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scrolled: (string | null)[] = [];
    const scrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolled.push(this.getAttribute('data-influence'));
    };
    await userEvent.click(row(canvas, /June Okafor/));
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('complementary', { name: 'Influence My style drums' })).toBeInTheDocument();
    // The row stepped to is brought into view
    await waitFor(() => expect(scrolled.at(-1)).toBe('my-style'));
    Element.prototype.scrollIntoView = scrollIntoView;
    await userEvent.keyboard('{Escape}');
    await expect(drawer(canvas)).toBeNull();
  },
};

export const DrawerIsStillOpenAfterAReload: Story = {
  beforeEach: () => window.history.replaceState(null, '', '?influence=metalcore%2Fdrums'),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('complementary', { name: 'Influence Metalcore drums' })).toBeInTheDocument();
  },
};

export const StateLoading: Story = {
  args: { feed: { influences: [], loading: true, userLayer: 'on' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Loading influences…')).toBeInTheDocument();
    await expect(canvas.queryByText(/No influences/)).toBeNull();
  },
};

const retry = fn();
export const StateLoadFailed: Story = {
  args: { feed: { influences: [], loading: false, userLayer: 'error', problem: 'Your influences couldn’t be loaded: it answered 503.', retry } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('alert')).toHaveTextContent('Your influences couldn’t be loaded');
    await userEvent.click(canvas.getByRole('tab', { name: /^Yours/ }));
    await expect(canvas.queryByText(/haven’t saved|No influences/)).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }));
    await expect(retry).toHaveBeenCalledTimes(1);
  },
};

export const StateNothingYetAndNotConnected: Story = {
  args: { feed: { influences: [], loading: false, userLayer: 'off' } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('No influences yet. Add one with the buttons above.')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('tab', { name: /^Built-in/ }));
    await expect(canvas.getByText('No built-in influences yet.')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('tab', { name: /^Yours/ }));
    await expect(canvas.getByText('Yours show up once your LoreKit is connected.')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Connect your LoreKit' }));
    await expect(args.onOpenSettings).toHaveBeenCalled();
  },
};

export const AddCopiesAPromptForAPlayerOrYourOwnStyle: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const player = canvas.getByRole('button', { name: 'Add a player' });
    await userEvent.click(player);
    await userEvent.click(player);
    await waitFor(() => expect(lastCopied()).toMatch(/^\/add-influence — save how a player plays/));
    await userEvent.click(canvas.getByRole('button', { name: 'Add your style' }));
    await waitFor(() => expect(lastCopied()).toMatch(/^\/add-influence — my own style, built on other influences/));
  },
};

/** The view inside the log, which owns the view selector and `g` then a letter */
function InLog({ children }: { children?: ReactNode }) {
  const [view, setView] = useState<View>('calls');
  return (
    <CommandProvider>
      {children}
      <Log log={[]} selection={null} rangeKey="1h" onRange={fn()} oldestKept={null} older={{ more: false, loading: false }} onLoadOlder={fn()} onClearSelection={fn()} sessions={new Map()} influences={DEMO_INFLUENCES} view={view} onView={setView} paused={false} onTogglePause={fn()} onClear={fn()} now={EXAMPLE_NOW} />
    </CommandProvider>
  );
}

export const KeysOpenTheViewAndThePaletteFiltersIt: Story = {
  render: () => <InLog />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.keyboard('gi');
    await expect(canvas.getByRole('tab', { name: 'Influences' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByPlaceholderText('Filter influences')).toBeInTheDocument();
    await userEvent.keyboard('{Control>}k{/Control}');
    await userEvent.click(await body.findByRole('option', { name: /Filter influences/ }));
    await userEvent.click(await body.findByRole('option', { name: 'Built-in' }));
    await waitFor(() => expect(rows(canvasElement)).toEqual(['metalcore', 'neo-soul']));
    for (const [option, prompt] of [[/add a player/, /how a player plays/], [/add your own style/, /my own style/]]) {
      await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
      await userEvent.keyboard('{Control>}k{/Control}');
      await userEvent.click(await body.findByRole('option', { name: option }));
      await waitFor(() => expect(lastCopied()).toMatch(prompt));
    }
  },
};

export const KeysPaletteUsesAndContributesTheOpenInfluence: Story = {
  render: () => <InLog />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const open = spyOn(window, 'open').mockReturnValue(null);
    const run = async (option: RegExp) => {
      await userEvent.keyboard('{Control>}k{/Control}');
      await userEvent.click(await body.findByRole('option', { name: option }));
      await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    };
    await userEvent.keyboard('gi');
    await userEvent.click(row(canvas, /June Okafor/));
    await userEvent.click(canvas.getByRole('button', { name: 'drums' }));
    await run(/use June Okafor drums/);
    await waitFor(() => expect(lastCopied()).toBe('Write the drums like June Okafor (saved influence june-okafor/drums).'));
    await userEvent.type(await body.findByRole('textbox', { name: 'Style name for June Okafor drums' }), 'Math rock');
    await run(/Contribute June Okafor drums/);
    await waitFor(() => expect(open).toHaveBeenCalledTimes(1));
    await userEvent.click(row(canvas, /Metalcore/));
    await userEvent.keyboard('{Control>}k{/Control}');
    await expect(await body.findByRole('option', { name: /use Metalcore bass/ })).toBeInTheDocument();
    await expect(body.queryByRole('option', { name: /Contribute/ })).toBeNull();
    open.mockRestore();
  },
};

/** `?` as the page binds it (app/AppCommands.tsx) */
function HelpKey() {
  const palette = useCommandPalette();
  useCommand({ id: 'help-shortcuts', label: 'Keyboard shortcuts', shortcut: ['?'], onSelect: () => palette?.setHelpOpen(true) });
  return null;
}

export const KeysEscapeClosesThePaletteAndTheSheetBeforeTheDrawer: Story = {
  render: () => <InLog><HelpKey /></InLog>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.keyboard('gi');
    await userEvent.click(row(canvas, /June Okafor/));
    for (const [keys, name] of [['{Control>}k{/Control}', 'Command palette'], ['?', 'Keyboard shortcuts']]) {
      await userEvent.keyboard(keys);
      await body.findByRole('dialog', { name });
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
      await expect(drawer(canvas)).not.toBeNull();
    }
    await userEvent.keyboard('{Escape}');
    await expect(drawer(canvas)).toBeNull();
  },
};

export const KeysWithTheFlagOffShowTheCalls: Story = {
  render: () => (
    <CommandProvider>
      <Log log={[]} selection={null} rangeKey="1h" onRange={fn()} oldestKept={null} older={{ more: false, loading: false }} onLoadOlder={fn()} onClearSelection={fn()} sessions={new Map()} view="influences" onView={fn()} paused={false} onTogglePause={fn()} onClear={fn()} now={EXAMPLE_NOW} />
    </CommandProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('tab', { name: 'Influences' })).toBeNull();
    await expect(canvas.getByRole('tab', { name: 'Calls' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByPlaceholderText('Filter commands or errors')).toBeInTheDocument();
    await userEvent.keyboard('{Control>}k{/Control}');
    await expect(within(canvasElement.ownerDocument.body).queryByRole('option', { name: /influence/i })).toBeNull();
  },
};
