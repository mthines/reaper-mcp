import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { sendCommand } from '../bridge.js';
import { evaluateServerFlag } from '../flags.js';

/** mcp_remote_lib.lua's status(): running once the phone's server has published its addresses */
interface PhoneRemote {
  on: boolean;
  running?: boolean;
  error?: string;
  urls?: { url: string; kind: 'name' | 'network' | 'tailscale' }[];
  code?: string;
  codeExpires?: number;
  phones?: number;
}

const POLL_MS = 500;
/** The bridge says why a start failed after 15 s at the latest (STALE_S in mcp_remote_lib.lua) */
const WAIT_MS = 20_000;
/** Below this the bridge has asked for another code (CODE_LEFT_S there), which is still on its way */
const CODE_LEFT_MS = 60_000;

const SAME_NETWORK = 'the phone must be on the same Wi-Fi as the computer, or the computer on the phone’s hotspot';
const REACH = {
  name: `${SAME_NETWORK}. This link stays the same on every network, so it is the one to add to the phone’s home screen`,
  network: `${SAME_NETWORK}. For a phone that cannot open the link with the computer’s name`,
  tailscale: 'works from anywhere, with Tailscale on the phone',
};

const fail = (text: string) => ({ content: [{ type: 'text' as const, text: `Error: ${text}` }], isError: true });

export function registerPhoneRemoteTools(server: McpServer): void {
  server.tool(
    'open_phone_remote',
    'Open the phone remote: a page on the user\'s phone that shows REAPER\'s open projects and the song, plays any part on the phone or on the computer, and sets loops and markers. Use it only when the user asks to see, hear or control REAPER from a phone. Turns the remote on when it is off (the computer then listens on a port for paired phones, until the user turns it off in the bridge page\'s Settings) and returns a link per network. Show the user the link, tappable and unchanged (it carries the pairing code), with the code, how long it works and what the link needs. A code pairs one phone; call again for another one. A phone that is already paired opens the link without its #code part.',
    {},
    async () => {
      if (!(await evaluateServerFlag('phone-remote'))) {
        return fail('The phone remote is a preview that is turned off on this computer. The user can turn it on in a terminal with: reaper-mcp flags set phone-remote on. Ask them first; then call this again.');
      }
      const deadline = Date.now() + WAIT_MS;
      let res = await sendCommand('open_phone_remote');
      for (;;) {
        if (!res.success) return fail(res.error ?? 'REAPER did not answer.');
        const remote = res.data as PhoneRemote;
        const left = (remote.codeExpires ?? 0) - Date.now();
        if (remote.running && remote.code && left >= CODE_LEFT_MS) return { content: [{ type: 'text', text: JSON.stringify(describe(remote, remote.code, left), null, 2) }] };
        if (remote.error) return fail(remote.error);
        if (!remote.on) return fail('The phone remote was turned off again in REAPER.');
        if (Date.now() >= deadline) return fail('The phone remote is on but has not answered yet. Call this again in a moment.');
        await new Promise((resolve) => setTimeout(resolve, POLL_MS));
        res = await sendCommand('_phone_remote' as Parameters<typeof sendCommand>[0]);
      }
    },
  );
}

function describe(remote: PhoneRemote, code: string, left: number) {
  const links = (remote.urls ?? []).map(({ url, kind }) => ({ link: `${url}#code=${code}`, needs: REACH[kind] }));
  return {
    links,
    ...(links.length === 0 ? { warning: 'This computer is on no network a phone can reach. Connect it to Wi-Fi or the phone’s hotspot, then call this again.' } : {}),
    code,
    codeWorksForMinutes: Math.floor(left / 60_000),
    pairedPhones: remote.phones ?? 0,
  };
}
