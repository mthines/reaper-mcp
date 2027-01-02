import { NAVIGATOR_PATH, onPhone } from './links.js';

/** A no-store GET's body, or null when REAPER's web interface (on a phone: the phone's server) didn't answer. */
export async function fetchText(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { cache: 'no-store' });
    // The pairing ended while the page was open: the Navigator asks for a new code
    if (res.status === 401 && onPhone()) window.location.replace(NAVIGATOR_PATH);
    return res.ok || !onPhone() ? await res.text() : null;
  } catch {
    return null;
  }
}
