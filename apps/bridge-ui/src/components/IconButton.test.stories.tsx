import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, userEvent, waitFor, within } from 'storybook/test';
import { Icon } from './index.js';
import { IconButton } from './IconButton.js';

const meta = {
  title: 'Components/IconButton/Tests',
  component: IconButton,
  tags: ['test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: { label: 'Add marker', children: <Icon.Copy />, onClick: fn() },
} satisfies Meta<typeof IconButton>;
export default meta;
type Story = StoryObj<typeof meta>;

// Not userEvent.setup(), which a held finger would need: it takes over typing for every story that runs after it
const press = (el: HTMLElement) => fireEvent.pointerDown(el, { pointerType: 'touch' });
const lift = async (el: HTMLElement) => {
  await fireEvent.pointerUp(el, { pointerType: 'touch' });
  await fireEvent.click(el, { detail: 1 });
};

export const LongPressNamesAndATapPresses: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Add marker' });
    await press(button);
    await waitFor(() => expect(canvas.getByText('Add marker')).toBeInTheDocument());
    await lift(button);
    await expect(args.onClick).not.toHaveBeenCalled();
    await expect(canvas.getByText('Add marker')).toBeInTheDocument();
    await waitFor(() => expect(canvas.queryByText('Add marker')).toBeNull(), { timeout: 3000 });
    await press(button);
    await lift(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await expect(canvas.queryByText('Add marker')).toBeNull();
  },
};

// jsdom has no PointerEvent
const systemMenu = () => Object.assign(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }), { pointerType: 'touch' });

export const TheSystemsOwnLongPressNamesAtOnce: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Add marker' });
    await press(button);
    const menu = systemMenu();
    button.dispatchEvent(menu);
    await expect(menu.defaultPrevented).toBe(true);
    await waitFor(() => expect(canvas.getByText('Add marker')).toBeInTheDocument(), { timeout: 300 });
    await lift(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

/** Windows sends its long press once the finger is up */
export const ASystemMenuAfterTheLiftLetsTheNameGo: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Add marker' });
    await press(button);
    await waitFor(() => expect(canvas.getByText('Add marker')).toBeInTheDocument());
    await fireEvent.pointerUp(button, { pointerType: 'touch' });
    button.dispatchEvent(systemMenu());
    await waitFor(() => expect(canvas.queryByText('Add marker')).toBeNull(), { timeout: 3000 });
    // A busy page can hear of the lift before its own hold is up
    await press(button);
    await fireEvent.pointerUp(button, { pointerType: 'touch' });
    button.dispatchEvent(systemMenu());
    await waitFor(() => expect(canvas.getByText('Add marker')).toBeInTheDocument(), { timeout: 300 });
    await waitFor(() => expect(canvas.queryByText('Add marker')).toBeNull(), { timeout: 3000 });
  },
};

export const TabNamesAndEnterPresses: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByText('Add marker')).toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await expect(canvas.queryByText('Add marker')).toBeNull();
  },
};

export const NamesItselfWhileDisabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    // A disabled button lets the press through to what holds it
    const host = canvas.getByRole('button', { name: 'Add marker' }).parentElement as HTMLElement;
    await press(host);
    await waitFor(() => expect(canvas.getByText('Add marker')).toBeInTheDocument());
    await lift(host);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const SaysWhenItIsDone: Story = {
  args: { done: 'Copied' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Copied').closest('[aria-live="polite"]')).not.toBeNull();
    await expect(canvas.getByRole('button', { name: 'Add marker' })).toBeInTheDocument();
  },
};
