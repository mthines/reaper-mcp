import { NAVIGATOR_PATH, PHONE_PAGE_HEADER, onPhone } from './links.js';

/** On a phone: the phone's server cannot be reached */
export const UNREACHABLE = 'The computer is not answering. Check that it is awake and that this phone is on the same network.';

/** What a no-store GET brought: its body, or null with the reason when the phone's server gives one to show */
export interface Reply {
  body: string | null;
  refusal?: string;
}

/** Every request this page makes to REAPER's web interface; on a phone the phone's server answers in its place. */
export async function fetchReply(url: string): Promise<Reply> {
  try {
    if (!onPhone()) return { body: await (await fetch(url, { cache: 'no-store' })).text() };
    const res = await fetch(url, { cache: 'no-store', headers: { [PHONE_PAGE_HEADER]: '1' } });
    if (res.ok) return { body: await res.text() };
    // The pairing ended while the page was open: the Navigator asks for a new code
    if (res.status === 401) window.location.replace(NAVIGATOR_PATH);
    const { error } = (await res.json()) as { error?: { message?: string } };
    return { body: null, refusal: error?.message };
  } catch {
    return { body: null, refusal: onPhone() ? UNREACHABLE : undefined };
  }
}

/** The body alone, or null when there was no answer or a refusal. */
export const fetchText = async (url: string): Promise<string | null> => (await fetchReply(url)).body;
