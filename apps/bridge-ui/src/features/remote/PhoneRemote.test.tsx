// @vitest-environment jsdom
import type { ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { expect, userEvent, within } from 'storybook/test';
import { afterEach, describe, it, vi } from 'vitest';
import { Settings } from '../settings/index.js';
import type { PhoneRemoteStatus } from '../../lib/status.js';

const WIFI = 'http://192.168.1.20:8097/phone';
const TAILSCALE = 'http://100.101.102.103:8097/phone';
const nothing = () => undefined;
const page = within(document.body);
let root: Root | undefined;

async function openSettings(phoneRemote: PhoneRemoteStatus | undefined) {
  const onPhoneRemote = vi.fn();
  const props: ComponentProps<typeof Settings> = {
    settings: { paused: false, readonly: false, openOnStart: true, dev: false },
    notify: false, usageStats: { on: true }, loreToken: null, publishToken: null, canUpdate: false,
    onSet: nothing, onNotify: nothing, onUsageStats: nothing, onLoreToken: nothing, onPublishToken: nothing, onClose: nothing,
    phoneRemote, onPhoneRemote,
  };
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(<Settings {...props} />);
  await page.findByText('Settings');
  return onPhoneRemote;
}
afterEach(() => {
  root?.unmount();
  document.body.innerHTML = '';
});
const toggle = () => page.getByRole('switch', { name: /Control REAPER from your phone/ });
const qrText = () => page.getByRole('img', { name: /QR code/ }).getAttribute('data-text');

describe('Phone remote in Settings', () => {
  it('is off at first, shows nothing to pair with, and asks the bridge to turn it on', async () => {
    const request = await openSettings({ on: false });
    expect(toggle()).not.toBeChecked();
    expect(page.getByText(/every managed instance on this computer/)).toBeInTheDocument();
    expect(page.queryByRole('img', { name: /QR code/ })).toBeNull();
    await userEvent.click(page.getByText('Control REAPER from your phone'));
    expect(request.mock.calls).toEqual([['remoteon']]);
  });

  it('shows the code, one address per network, and a QR code for the one picked', async () => {
    const request = await openSettings({ on: true, running: true, urls: [{ url: WIFI, kind: 'network' }, { url: TAILSCALE, kind: 'tailscale' }], code: 'ABCD2345', phones: 0 });
    expect(page.getByLabelText('Pairing code')).toHaveTextContent('ABCD2345');
    expect(page.getByText(WIFI)).toBeInTheDocument();
    expect(page.getByText(TAILSCALE)).toBeInTheDocument();
    expect(qrText()).toBe(`${WIFI}#code=ABCD2345`);
    await userEvent.click(page.getByRole('radio', { name: /Tailscale/ }));
    expect(qrText()).toBe(`${TAILSCALE}#code=ABCD2345`);
    await userEvent.click(page.getByRole('button', { name: 'New code' }));
    await userEvent.click(page.getByText('Control REAPER from your phone'));
    expect(request.mock.calls).toEqual([['remotepair'], ['remoteoff']]);
  });

  it('puts the address by name first, for a home-screen icon that keeps working, and keeps the number one', async () => {
    const byName = 'http://Studio-Mac.local:8097/phone';
    await openSettings({ on: true, running: true, urls: [{ url: byName, kind: 'name' }, { url: WIFI, kind: 'network' }], code: 'ABCD2345', phones: 0 });
    expect(page.getAllByRole('radio')[0]).toBe(page.getByRole('radio', { name: /always the same address/ }));
    expect(qrText()).toBe(`${byName}#code=ABCD2345`);
    await userEvent.click(page.getByRole('radio', { name: /This Wi-Fi or hotspot/ }));
    expect(qrText()).toBe(`${WIFI}#code=ABCD2345`);
  });

  it('offers a new code once the code is used, and says when no phone can reach the computer', async () => {
    await openSettings({ on: true, running: true, urls: {}, phones: 2 });
    expect(page.getByText(/on no network a phone can reach/)).toBeInTheDocument();
    expect(page.getByText(/was used or has expired/)).toBeInTheDocument();
    expect(page.getByText('2 phones are paired.')).toBeInTheDocument();
  });

  it('says why it could not start, and starts it again on request', async () => {
    const request = await openSettings({ on: true, running: false, error: 'Other programs use all of its ports.' });
    expect(page.getByRole('alert')).toHaveTextContent('Other programs use all of its ports.');
    expect(page.queryByText('Starting…')).toBeNull();
    await userEvent.click(page.getByRole('button', { name: 'Try again' }));
    expect(request.mock.calls).toEqual([['remoteon']]);
  });

  it('is absent where the bridge cannot start it', async () => {
    await openSettings(undefined);
    expect(page.queryByText('Phone remote')).toBeNull();
  });
});
