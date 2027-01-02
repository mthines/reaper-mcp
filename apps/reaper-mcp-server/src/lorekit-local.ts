import { join } from 'node:path';
import { HARNESSES, connectHarness, serverExists, type ConnectResult, type HarnessEnv, type HarnessId, type Runner, type ServerSpec } from './harnesses.js';

/**
 * A local LoreKit as the user's memory: the `lorekit mcp` stdio server from the LoreKit CLI, which offers the same
 * `memory.*` tools as the hosted one over Markdown files in `~/.lorekit`. No account, works offline. The mix skills
 * keep using scope `project::reaper-mcp` and their `user::` keys; nothing about them changes.
 */

export const LOREKIT_SERVER = 'lorekit';
export const LOREKIT_PACKAGE = '@lorekit/cli';
/** The releases that honour `LOREKIT_TOOL_NAMES` */
const UNDERSCORE_NAMES_PACKAGE = `${LOREKIT_PACKAGE}@^1.87.0`;

/** The LoreKit CLI: the `lorekit` command when it is installed, else the one npx fetches */
export function lorekitCli(hasBinary: (name: string) => boolean): { bin: string; args: string[] } {
  return hasBinary('lorekit') ? { bin: 'lorekit', args: [] } : { bin: 'npx', args: ['-y', LOREKIT_PACKAGE] };
}

/**
 * The server to register. LOREKIT_STORE pins the notes to one folder in the home directory: without it the CLI writes
 * a project-scope note into `<cwd>/.lorekit` whenever the harness runs in a repository that has one, so notes would
 * end up scattered across folders.
 *
 * A harness that drops dotted tool names needs LoreKit's underscore names. An installed `lorekit` may predate that
 * setting and would lose every tool without a word, so such a harness always runs a release that has it through npx.
 */
export function localServerSpec(env: HarnessEnv, id?: HarnessId): ServerSpec {
  const underscore = HARNESSES.find((h) => h.id === id)?.noDottedTools;
  const cli = underscore ? { bin: 'npx', args: ['-y', UNDERSCORE_NAMES_PACKAGE] } : lorekitCli(env.hasBinary);
  return {
    name: LOREKIT_SERVER,
    env: { LOREKIT_MODE: 'local', LOREKIT_STORE: join(env.home, '.lorekit'), ...(underscore ? { LOREKIT_TOOL_NAMES: 'underscore' } : {}) },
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
  /** `kept`: the harness already has a `lorekit` server (the hosted one, or an earlier local one); it is left as it is */
  status: 'connected' | 'kept' | 'failed';
  detail?: string;
  manual?: string;
}

/** Register the local LoreKit in one harness, unless it already has a `lorekit` server of any kind. */
export function connectLocalLoreKit(id: HarnessId, node: string, mainJs: string, env: HarnessEnv, run?: Runner): LocalLoreKitResult {
  if (serverExists(id, env, LOREKIT_SERVER)) return { id, status: 'kept' };
  const r: ConnectResult = connectHarness(id, node, mainJs, env, run, localServerSpec(env, id));
  return r.status === 'failed' ? { id, status: 'failed', detail: r.detail, manual: r.manual } : { id, status: 'connected' };
}

export const harnessName = (id: HarnessId): string => HARNESSES.find((h) => h.id === id)?.name ?? id;
