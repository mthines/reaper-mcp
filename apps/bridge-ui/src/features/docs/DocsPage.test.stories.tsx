import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Docs } from './index.js';
import { EXAMPLE_GUIDES } from './docs-examples.js';

const meta = {
  title: 'Features/Docs/DocsPage/Tests',
  component: Docs.Page,
  tags: ['test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: { index: { status: 'ready', guides: EXAMPLE_GUIDES }, slug: undefined, guide: { status: 'missing' }, onNavigate: fn(), demoHref: '/demo-here' },
} satisfies Meta<typeof Docs.Page>;
export default meta;
type Story = StoryObj<typeof meta>;

export const ListsGuidesBySectionAndLinksToTheDemo: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = within(canvas.getByRole('navigation', { name: 'Docs' }));
    for (const title of ['Getting started', 'Mix it', 'Reference']) await expect(nav.getByText(title)).toBeInTheDocument();
    await expect(nav.queryByText('Safety and privacy')).not.toBeInTheDocument(); // no guide in it yet
    await expect(canvas.getByRole('link', { name: 'See the demo' })).toHaveAttribute('href', '/demo-here');
  },
};

/** The front page offers the demo beside "Start here" for someone still deciding, but not to someone who came from their own bridge */
export const OffersTheDemoInTheHeroUnlessTheyCameFromTheirBridge: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(within(canvasElement).getByTestId('hero')).getByRole('link', { name: 'See the live demo' })).toHaveAttribute('href', '/demo-here');
  },
};

/** The front page has one obvious first click, then the path in order */
export const OffersOneWayInAndTheStepsInOrder: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('A music assistant inside REAPER');
    await userEvent.click(canvas.getByRole('link', { name: 'Start here' }));
    await expect(args.onNavigate).toHaveBeenCalledWith('what-this-is', undefined);
    const steps = within(canvas.getByRole('region', { name: 'Getting started' })).getAllByRole('listitem');
    await expect(steps[0]).toHaveTextContent('Install and connect'); // order 1 in the example data
  },
};

export const OpensAGuideFromTheNavWithoutLeavingThePage: Story = {
  play: async ({ canvasElement, args }) => {
    const nav = within(within(canvasElement).getByRole('navigation', { name: 'Docs' }));
    await userEvent.click(nav.getByRole('link', { name: 'Install and connect' }));
    await expect(args.onNavigate).toHaveBeenCalledWith('install', undefined);
  },
};

export const MarksTheCurrentGuideAndOffersTheNextOne: Story = {
  args: { slug: 'install', guide: { status: 'ready', guide: EXAMPLE_GUIDES[0] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: 'Install and connect', current: 'page' })).toBeInTheDocument();
    await expect(canvas.getByRole('heading', { level: 1, name: 'Install and connect' })).toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: /Next\s*What this is/ })).toHaveAttribute('href', '/docs/what-this-is');
  },
};

/** The index as the hosted site has it: the guide behind "Start here" has a video */
const WITH_INTRO_VIDEO = EXAMPLE_GUIDES.map((g) => (g.slug === 'what-this-is' ? { ...g, youtube: 'NdFvgc2js9M', duration: '2 min' } : g));

/** The front page shows that guide's video in the hero, after the way in, and loads nothing until play */
export const ShowsTheIntroVideoInTheHeroAfterTheWayIn: Story = {
  args: { index: { status: 'ready', guides: WITH_INTRO_VIDEO } },
  play: async ({ canvasElement }) => {
    const hero = within(within(canvasElement).getByTestId('hero'));
    const start = hero.getByRole('link', { name: 'Start here' });
    await expect(start).toHaveAttribute('href', '/docs/what-this-is');
    const play = hero.getByRole('button', { name: 'Play video: What this is' });
    await expect(hero.getByText('Watch it work · 2 min')).toBeInTheDocument();
    // Reading order, which a phone shows top to bottom: the buttons first, then the video
    await expect(start.compareDocumentPosition(play) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await expect(canvasElement.querySelector('iframe')).toBeNull();
    await userEvent.click(play);
    await expect(canvasElement.querySelector('iframe')?.getAttribute('src')).toContain('youtube-nocookie.com/embed/NdFvgc2js9M');
  },
};

/** No video id on that guide: the hero is the text alone, never a "coming soon" box */
export const KeepsTheHeroToTextWhenTheIntroHasNoVideo: Story = {
  play: async ({ canvasElement }) => {
    const hero = within(within(canvasElement).getByTestId('hero'));
    await expect(hero.getByRole('link', { name: 'Start here' })).toBeInTheDocument();
    await expect(hero.queryByRole('button', { name: /Play video/ })).not.toBeInTheDocument();
    await expect(hero.queryByText(/Video coming soon|Watch it work/)).not.toBeInTheDocument();
  },
};

/** While the index loads, the hero already holds the video's place, so the text doesn't jump when it arrives */
export const HoldsTheVideosPlaceWhileTheIndexLoads: Story = {
  args: { index: { status: 'loading' } },
  play: async ({ canvasElement }) => {
    const hero = within(canvasElement).getByTestId('hero');
    await expect(hero).toHaveAttribute('data-video', 'true');
    await expect(within(hero).queryByRole('button', { name: /Play video/ })).not.toBeInTheDocument();
  },
};

/** Nothing reaches YouTube until the viewer presses play */
export const LoadsTheVideoOnlyAfterAClick: Story = {
  args: { slug: 'install', guide: { status: 'ready', guide: EXAMPLE_GUIDES[0] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector('iframe')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Play video: Install and connect' }));
    await expect(canvasElement.querySelector('iframe')?.getAttribute('src')).toContain('youtube-nocookie.com/embed/dQw4w9WgXcQ');
  },
};

export const SaysSoWhenTheVideoIsNotThereYet: Story = {
  args: { slug: 'second-opinion', guide: { status: 'ready', guide: EXAMPLE_GUIDES[2] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Video coming soon/)).toBeInTheDocument();
    await expect(canvasElement.querySelector('iframe')).toBeNull();
  },
};

export const ShowsThePromptToCopyAndWhatStaysYours: Story = {
  args: { slug: 'second-opinion', guide: { status: 'ready', guide: EXAMPLE_GUIDES[2] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('/critique Roast my mix')).toBeInTheDocument();
    await expect(canvas.getByLabelText('Your call')).toHaveTextContent('A critique is a to-do list.');
    await expect(canvas.getByRole('button', { name: 'Copy the prompt' })).toBeInTheDocument();
  },
};

export const SaysWhenAGuideDoesNotExist: Story = {
  args: { slug: 'nope', guide: { status: 'missing' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: /isn’t here/ })).toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: 'Back to all docs' })).toHaveAttribute('href', '/docs');
  },
};

export const ShowsCommandsInABlockWithOneCopyButton: Story = {
  args: { slug: 'install', guide: { status: 'ready', guide: EXAMPLE_GUIDES[0] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Terminal')).toBeInTheDocument();
    await expect(canvas.getByText(/npm install -g @mthines\/reaper-mcp/)).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Copy the terminal commands' })).toBeInTheDocument();
  },
};

export const OffersTheWayBackToTheBridgeAndOpensGuidesFromThePalette: Story = {
  args: { bridgeUrl: 'http://127.0.0.1:8099/mcp_bridge.html' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: /Back to the bridge/ })).toHaveAttribute('href', 'http://127.0.0.1:8099/mcp_bridge.html');
    await expect(canvas.queryByRole('link', { name: 'See the demo' })).not.toBeInTheDocument();
    await expect(canvas.queryByRole('link', { name: 'See the live demo' })).not.toBeInTheDocument();
  },
};

/** A guide with two reading levels opens on the simple one, and the switch shows the detail instead */
export const SwitchesBetweenSimpleAndSpecifics: Story = {
  args: {
    slug: 'install',
    guide: { status: 'ready', guide: { ...EXAMPLE_GUIDES[0], body: '::: simple\n\nPlain words only.\n\n:::\n\n::: specifics\n\nEvery detail named.\n\n:::\n\nFor everyone.\n' } },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Plain words only.')).toBeInTheDocument();
    await expect(canvas.queryByText('Every detail named.')).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Specifics' }));
    await expect(canvas.getByText('Every detail named.')).toBeInTheDocument();
    await expect(canvas.queryByText('Plain words only.')).not.toBeInTheDocument();
    await expect(canvas.getByText('For everyone.')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Simple' })); // leave the address as it was
  },
};

/** The link texts of a nav, in order */
const linkNames = (nav: HTMLElement) => within(nav).getAllByRole('link').map((a) => a.textContent);

/** The phone's header button opens the guide list as a dialog, the same links in the same order as the sidebar */
export const BurgerOpensTheGuideListOnTheFrontPage: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('dialog', { name: 'Docs menu' })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Open the docs menu' }));
    const drawer = canvas.getByRole('dialog', { name: 'Docs menu' });
    await expect(linkNames(within(drawer).getByRole('navigation', { name: 'Guides' }))).toEqual(linkNames(canvas.getByRole('navigation', { name: 'Docs' })));
    await userEvent.click(within(drawer).getByRole('button', { name: 'Close the docs menu' }));
  },
};

/** On a guide the drawer marks the open one; choosing another opens it and closes the drawer */
export const BurgerOpensAnotherGuideAndCloses: Story = {
  args: { slug: 'install', guide: { status: 'ready', guide: EXAMPLE_GUIDES[0] } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Open the docs menu' }));
    const drawer = within(canvas.getByRole('dialog', { name: 'Docs menu' }));
    await expect(drawer.getByRole('link', { name: 'Install and connect', current: 'page' })).toBeInTheDocument();
    await userEvent.click(drawer.getByRole('link', { name: 'Words you will hear' }));
    await expect(args.onNavigate).toHaveBeenCalledWith('glossary', undefined);
    await expect(canvas.queryByRole('dialog', { name: 'Docs menu' })).not.toBeInTheDocument();
  },
};

/** Pressing the button again while the drawer is open leaves one drawer; the close button, Escape and the dim area each close it */
export const BurgerDrawerClosesThreeWays: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const burger = canvas.getByRole('button', { name: 'Open the docs menu' });
    const gone = () => expect(canvas.queryByRole('dialog', { name: 'Docs menu' })).not.toBeInTheDocument();
    await userEvent.click(burger);
    await userEvent.click(burger);
    await expect(canvas.getAllByRole('dialog', { name: 'Docs menu' })).toHaveLength(1);
    await userEvent.click(canvas.getByRole('button', { name: 'Close the docs menu' }));
    await gone();
    await userEvent.click(burger);
    await userEvent.keyboard('{Escape}');
    await gone();
    await userEvent.click(burger);
    // The dialog itself, not its panel, is the dim area beside the drawer
    await userEvent.click(canvas.getByRole('dialog', { name: 'Docs menu' }));
    await gone();
  },
};

/** While the index loads the drawer says so, instead of an empty panel */
export const BurgerDrawerSaysItIsLoading: Story = {
  args: { index: { status: 'loading' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Open the docs menu' }));
    await expect(within(canvas.getByRole('dialog', { name: 'Docs menu' })).getByText('Loading…')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
  },
};

/** The burger is in the header of every page the site draws, a page that isn't there included */
export const BurgerIsOnThePageThatIsNotThere: Story = {
  args: { slug: 'nope', guide: { status: 'missing' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 1, name: 'That page isn’t here' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Open the docs menu' }));
    await expect(within(canvas.getByRole('dialog', { name: 'Docs menu' })).getAllByRole('link').length).toBe(EXAMPLE_GUIDES.length);
    await userEvent.keyboard('{Escape}');
  },
};

/** When the index can't be loaded the drawer says so instead of showing an empty panel */
export const BurgerDrawerSaysWhenTheDocsCouldNotLoad: Story = {
  args: { index: { status: 'error' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Open the docs menu' }));
    await expect(within(canvas.getByRole('dialog', { name: 'Docs menu' })).getByText('Couldn’t load the docs.')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
  },
};

/** From the top of the page Tab reaches "Skip to the page" first and the burger second: the skip link stays first, nothing sits between them */
const expectBurgerIsTheSecondTabStop = async (canvasElement: HTMLElement) => {
  const canvas = within(canvasElement);
  await userEvent.tab();
  await expect(canvas.getByRole('link', { name: 'Skip to the page' })).toHaveFocus();
  await userEvent.tab();
  await expect(canvas.getByRole('button', { name: 'Open the docs menu' })).toHaveFocus();
};

export const BurgerIsTheSecondTabStopOnTheFrontPage: Story = {
  play: async ({ canvasElement }) => expectBurgerIsTheSecondTabStop(canvasElement),
};

export const BurgerIsTheSecondTabStopOnAGuide: Story = {
  args: { slug: 'install', guide: { status: 'ready', guide: EXAMPLE_GUIDES[0] } },
  play: async ({ canvasElement }) => expectBurgerIsTheSecondTabStop(canvasElement),
};
