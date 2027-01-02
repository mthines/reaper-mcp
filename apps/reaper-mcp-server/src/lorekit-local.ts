import { join } from 'node:path';
import { HARNESSES, connectHarness, serverExists, type ConnectResult, type HarnessEnv, type HarnessId, type Runner, type ServerSpec } from './harnesses.js';

/**
 * A local LoreKit as the user's memory: the `lorekit mcp` stdio server from the LoreKit CLI, which offers the same
 * `memory.*` tools as the hosted one over Markdown files in `~/.lorekit`. No account, works offline. The mix skills
 * keep using scope `project::reaper-mcp` and their `user::` keys; nothing about them changes.
 */

export const LOREKIT_SERVER = 'lorekit';
export const LOREKIT_PACKAGE = '@lorekit/cli';

/** The LoreKit CLI: the `lorekit` command when it is installed, else the one npx fetches */
export function lorekitCli(hasBinary: (name: string) => boolean): { bin: string; args: string[] } {
  return hasBinary('lorekit') ? { bin: 'lorekit', args: [] } : { bin: 'npx', args: ['-y', LOREKIT_PACKAGE] };
}

/**
 * The server to register. LOREKIT_STORE pins the notes to one folder in the home directory: without it the CLI writes
 * a project-scope note into `<cwd>/.lorekit` whenever the harness runs in a repository that has one, so notes would
 * end up scattered across folders.
 */
export function localServerSpec(env: HarnessEnv): ServerSpec {
  const cli = lorekitCli(env.hasBinary);
  return {
    name: LOREKIT_SERVER,
    env: { LOREKIT_MODE: 'local', LOREKIT_STORE: join(env.home, '.lorekit') },
    command: { bin: cli.bin, args: [...cli.args, 'mcp'] },
  };
}

/** `--lorekit local` (or `--lorekit=local`) in the arguments; null without the flag. Anything else throws. */
export function parseLoreKitFlag(argv: string[]): 'local' | null {
  const i = argv.findIndex((a) => a === '--lorekit' || a.startsWith('--lorekit='));
  if (i < 0) return null;
  const value = argv[i].includes('=') ? argv[i].split('=')[1] : argv[i + 1];
  if (value !== 'local') throw new Error(`Unknown --lorekit value: ${value ?? '(none given)'}. The only one is: --lorekit local`);
  return 'local';
}

export interface LocalLoreKitResult {
  id: HarnessId;
  /**
   * `kept`: the harness already has a `lorekit` server (the hosted one, or an earlier local one); it is left as it is.
   * `unsupported`: the harness would drop every LoreKit tool, so nothing was added.
   */
  status: 'connected' | 'kept' | 'unsupported' | 'failed';
  detail?: string;
  manual?: string;
}

/** True when a harness can call LoreKit's tools at all, local or hosted */
export const canUseLoreKit = (id: HarnessId): boolean => !HARNESSES.find((h) => h.id === id)?.noDottedTools;

/** Register the local LoreKit in one harness, unless it already has a `lorekit` server of any kind or cannot use one. */
export function connectLocalLoreKit(id: HarnessId, node: string, mainJs: string, env: HarnessEnv, run?: Runner): LocalLoreKitResult {
  if (serverExists(id, env, LOREKIT_SERVER)) return { id, status: 'kept' };
  if (!canUseLoreKit(id)) return { id, status: 'unsupported' };
  const r: ConnectResult = connectHarness(id, node, mainJs, env, run, localServerSpec(env));
  return r.status === 'failed' ? { id, status: 'failed', detail: r.detail, manual: r.manual } : { id, status: 'connected' };
}

export const harnessName = (id: HarnessId): string => HARNESSES.find((h) => h.id === id)?.name ?? id;
