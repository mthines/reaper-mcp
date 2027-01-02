/**
 * A second REAPER instance: what `reaper-mcp instance …` leaves on disk and in the agent's harness, run for real
 * against temp folders (REAPER, the app copy and the setup subprocess are the injected boundary).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { instanceCommand, type InstanceDeps } from './instance-cli.js';
import { iniForInstance, launchCommand, listInstances, readInstance, bridgeAlive, serverSpecFor, instanceLines, instanceText, instancesCheck } from './instance.js';
import { addCommand, connectHarness, registeredServer, type HarnessEnv } from './harnesses.js';

let tmp: string;
let main: string;
let lines: string[];
const savedEnv = process.env['REAPER_MCP_INSTANCES_DIR'];

const MAIN_INI = ['[REAPER]', 'audiodev=CoreAudio', 'csurf_cnt=2', "csurf_0=HTTP 0 8099 '' 'mcp_bridge.html' 0 ''", 'csurf_1=OSC "x" 3 8000 "1.2.3.4" 9000 1024 10 ""', 'projects=1'].join('\n');

beforeEach(() => {
  tmp = mkdtempSync(join(tmpdir(), 'instance-'));
  process.env['REAPER_MCP_INSTANCES_DIR'] = join(tmp, 'instances');
  main = join(tmp, 'REAPER');
  mkdirSync(join(main, 'Effects', 'reaper-mcp'), { recursive: true });
  mkdirSync(join(main, 'Effects', 'Mine'), { recursive: true });
  mkdirSync(join(main, 'UserPlugins'), { recursive: true });
  mkdirSync(join(main, 'presets'), { recursive: true });
  writeFileSync(join(main, 'presets', 'js-my-own-plugin.ini'), 'my presets');
  writeFileSync(join(main, 'presets', 'js-reaper-mcp-generated_examples_tape_jsfx.ini'), 'main example presets');
  mkdirSync(join(main, 'Effects', 'reaper-mcp-generated', 'examples'), { recursive: true });
  writeFileSync(join(main, 'Effects', 'reaper-mcp-generated', 'examples', '.installed.json'), 'main bookkeeping');
  writeFileSync(join(main, 'Effects', 'reaper-mcp-generated', 'my-generated.jsfx'), 'mine');
  writeFileSync(join(main, 'reaper.ini'), MAIN_INI);
  writeFileSync(join(main, 'reaper-vstplugins_arm64.ini'), 'cache');
  writeFileSync(join(main, 'reaper-extstate.ini'), 'mine');
  writeFileSync(join(main, 'reapack.ini'), '[remotes]\nremote0=Mine|https://example.com/index.xml|1|2\n');
  mkdirSync(join(main, 'ReaPack'), { recursive: true });
  writeFileSync(join(main, 'ReaPack', 'registry.db'), 'what the main REAPER installed');
  lines = [];
});
afterEach(() => {
  rmSync(tmp, { recursive: true, force: true });
  if (savedEnv === undefined) delete process.env['REAPER_MCP_INSTANCES_DIR'];
  else process.env['REAPER_MCP_INSTANCES_DIR'] = savedEnv;
});

function deps(over: Partial<InstanceDeps> = {}): InstanceDeps & { launched: Array<{ bin: string; args: string[] }>; ran: string[][]; quitPorts: number[] } {
  const quitPorts: number[] = [];
  const launched: Array<{ bin: string; args: string[] }> = [];
  const ran: string[][] = [];
  return {
    mainResource: main,
    runSetup: (info) => {
      // What setup does for the instance's folder: the bridge, the example plugins and their presets go in
      mkdirSync(join(info.resourcePath, 'Scripts'), { recursive: true });
      mkdirSync(join(info.resourcePath, 'Effects', 'reaper-mcp'), { recursive: true });
      mkdirSync(join(info.resourcePath, 'Effects', 'reaper-mcp-generated', 'examples'), { recursive: true });
      writeFileSync(join(info.resourcePath, 'Effects', 'reaper-mcp-generated', 'examples', '.installed.json'), 'instance bookkeeping');
      mkdirSync(join(info.resourcePath, 'presets'), { recursive: true });
      writeFileSync(join(info.resourcePath, 'presets', 'js-reaper-mcp-generated_examples_tape_jsfx.ini'), 'instance example presets');
      writeFileSync(join(info.resourcePath, 'Scripts', 'mcp_bridge.lua'), '-- bridge');
      return true;
    },
    findReaper: () => '/Applications/REAPER.app',
    requestQuit: async (port) => {
      quitPorts.push(port);
      return 'sent';
    },
    runner: (bin, args) => {
      ran.push([bin, ...args]);
      if (bin === 'ditto') mkdirSync(args[1], { recursive: true }); // the app copy exists afterwards
    },
    launch: (bin, args) => void launched.push({ bin, args }),
    mtimeMs: () => 1000,
    os: 'darwin',
    log: (l) => void lines.push(l),
    launched,
    ran,
    quitPorts,
    ...over,
  };
}

describe('the instance reaper.ini', () => {
  it('has exactly one control surface, the web page on the instance port, and keeps the audio setup', () => {
    const ini = iniForInstance(MAIN_INI, 8100);
    expect(ini).toContain('audiodev=CoreAudio');
    expect(ini).toContain('projects=1');
    expect(ini.match(/^csurf_\d+=/gm)).toHaveLength(1);
    expect(ini).toMatch(/^csurf_0=HTTP 0 8100 /m);
    expect(ini).toContain('csurf_cnt=1');
    expect(ini).not.toContain('OSC');
  });

  it('starts empty instead of reopening the last project of the main REAPER', () => {
    const ini = iniForInstance(`${MAIN_INI}\nloadlastproj=1`, 8100);
    expect(ini.match(/^loadlastproj=.*$/gm)).toEqual(['loadlastproj=0']);
    expect(iniForInstance('audiodev=x', 8100).match(/^loadlastproj=.*$/gm)).toEqual(['loadlastproj=0']);
  });
});

describe('reaper-mcp instance create', () => {
  it('makes a folder of its own with the bridge in it, shares the plugin caches, and leaves the main REAPER untouched', async () => {
    const before = readdirSync(main).sort();
    const code = await instanceCommand(['create', 'background'], deps());
    const info = readInstance('background');
    expect(code).toBe(0);
    expect(info?.port).toBe(8100);
    expect(existsSync(join(info!.resourcePath, 'Scripts', 'mcp_bridge.lua'))).toBe(true);
    expect(readFileSync(join(info!.resourcePath, 'reaper.ini'), 'utf-8')).toMatch(/^csurf_0=HTTP 0 8100 /m);
    // shared: the plugin cache and the plugin folder, and the person's own JSFX; not the settings, not the bridge's JSFX
    expect(readFileSync(join(info!.resourcePath, 'reaper-vstplugins_arm64.ini'), 'utf-8')).toBe('cache');
    // Windows without the privilege for file links gets a copy
    if (process.platform !== 'win32') expect(lstatSync(join(info!.resourcePath, 'reaper-vstplugins_arm64.ini')).isSymbolicLink()).toBe(true);
    expect(lstatSync(join(info!.resourcePath, 'UserPlugins')).isSymbolicLink()).toBe(true);
    expect(existsSync(join(info!.resourcePath, 'Effects', 'Mine'))).toBe(true);
    expect(existsSync(join(info!.resourcePath, 'Effects', 'reaper-mcp'))).toBe(true); // its own, put there by setup
    expect(lstatSync(join(info!.resourcePath, 'Effects', 'reaper-mcp')).isSymbolicLink()).toBe(false);
    expect(existsSync(join(info!.resourcePath, 'reaper-extstate.ini'))).toBe(false);
    // the person's own plugins and presets are visible in the instance too
    expect(readFileSync(join(info!.resourcePath, 'Effects', 'reaper-mcp-generated', 'my-generated.jsfx'), 'utf-8')).toBe('mine');
    expect(readFileSync(join(info!.resourcePath, 'presets', 'js-my-own-plugin.ini'), 'utf-8')).toBe('my presets');
    // what setup installed went into the instance's own files, never through a link into the main folder
    expect(readFileSync(join(main, 'presets', 'js-reaper-mcp-generated_examples_tape_jsfx.ini'), 'utf-8')).toBe('main example presets');
    expect(readFileSync(join(main, 'Effects', 'reaper-mcp-generated', 'examples', '.installed.json'), 'utf-8')).toBe('main bookkeeping');
    expect(readFileSync(join(info!.resourcePath, 'presets', 'js-reaper-mcp-generated_examples_tape_jsfx.ini'), 'utf-8')).toBe('instance example presets');
    expect(readdirSync(main).sort()).toEqual(before);
    expect(readFileSync(join(main, 'reaper.ini'), 'utf-8')).toBe(MAIN_INI);
  });

  it('gives each instance its own port and its own identity on macOS', async () => {
    const d = deps();
    await instanceCommand(['create', 'one'], d);
    await instanceCommand(['create', 'two', '--visible'], d);
    expect(listInstances().map((i) => [i.name, i.port])).toEqual([['one', 8100], ['two', 8101]]);
    expect(readInstance('one')?.bundleId).toBe('com.cockos.reaper.mcp-one');
    // background: no Dock icon and no focus; visible: a normal app
    expect(d.ran.some((c) => c.join(' ').includes('Set :LSUIElement true'))).toBe(true);
    expect(d.ran.filter((c) => c.join(' ').includes('LSUIElement'))).toHaveLength(1);
  });

  it('refuses a taken name, a bad name and a port another instance uses, changing nothing', async () => {
    await instanceCommand(['create', 'background'], deps());
    expect(await instanceCommand(['create', 'background'], deps())).toBe(1);
    expect(await instanceCommand(['create', 'Bad Name'], deps())).toBe(1);
    expect(await instanceCommand(['create', 'default'], deps())).toBe(1);
    expect(await instanceCommand(['create', 'other', '--port', '8100'], deps())).toBe(1);
    expect(listInstances().map((i) => i.name)).toEqual(['background']);
  });

  it('removes what it made when installing the bridge fails', async () => {
    const code = await instanceCommand(['create', 'broken'], deps({ runSetup: () => false }));
    expect(code).toBe(1);
    expect(readInstance('broken')).toBeNull();
    expect(existsSync(join(tmp, 'instances', 'broken'))).toBe(false);
  });

  it('says so when the main REAPER has never run', async () => {
    rmSync(join(main, 'reaper.ini'));
    expect(await instanceCommand(['create', 'background'], deps())).toBe(1);
    expect(listInstances()).toEqual([]);
  });
});

describe('ReaPack in an instance', () => {
  it('starts as a configured install, so its first-run repositories window does not open on every new instance', async () => {
    await instanceCommand(['create', 'background'], deps());
    const info = readInstance('background')!;
    expect(readFileSync(join(info.resourcePath, 'reapack.ini'), 'utf-8')).toContain('remote0=Mine');
    // a copy: ReaPack writes its window positions into it, which must not reach the main REAPER's file
    expect(lstatSync(join(info.resourcePath, 'reapack.ini')).isSymbolicLink()).toBe(false);
    // not the registry: it lists what is installed in the main folder
    expect(existsSync(join(info.resourcePath, 'ReaPack', 'registry.db'))).toBe(false);
  });

  it('leaves an instance without ReaPack alone', async () => {
    rmSync(join(main, 'reapack.ini'));
    expect(await instanceCommand(['create', 'background'], deps())).toBe(0);
    expect(existsSync(join(readInstance('background')!.resourcePath, 'reapack.ini'))).toBe(false);
  });
});

describe('starting, stopping and removing', () => {
  it('starts the instance from its own app copy and settings, with the project', async () => {
    const d = deps();
    await instanceCommand(['create', 'background'], d);
    const project = join(tmp, 'song.rpp');
    writeFileSync(project, '');
    expect(await instanceCommand(['start', 'background', project], d)).toBe(0);
    const { bin, args } = d.launched[0];
    expect(bin).toBe('open');
    expect(args).toContain(readInstance('background')!.app);
    expect(args.join(' ')).toContain(`-cfgfile ${join(readInstance('background')!.resourcePath, 'reaper.ini')}`);
    expect(args).toContain(args.find((a) => a.endsWith('song.rpp')));
  });

  it('copies REAPER again when REAPER itself was updated', async () => {
    const d = deps();
    await instanceCommand(['create', 'background'], d);
    const copies = () => d.ran.filter((c) => c[0] === 'ditto').length;
    await instanceCommand(['start', 'background'], d);
    expect(copies()).toBe(1); // unchanged REAPER: no new copy
    await instanceCommand(['start', 'background'], { ...d, mtimeMs: () => 2000 });
    expect(copies()).toBe(2);
  });

  it('refuses to start with a project that is not there', async () => {
    const d = deps();
    await instanceCommand(['create', 'background'], d);
    expect(await instanceCommand(['start', 'background', join(tmp, 'nope.rpp')], d)).toBe(1);
    expect(d.launched).toHaveLength(0);
  });

  it('asks a macOS instance to quit normally, never kills it', async () => {
    const d = deps();
    await instanceCommand(['create', 'background'], d);
    await instanceCommand(['stop', 'background'], d);
    const quit = d.ran.at(-1)!;
    expect(quit[0]).toBe('osascript');
    expect(quit.join(' ')).toContain('com.cockos.reaper.mcp-background');
    expect(quit.join(' ')).toContain('to quit');
  });

  it('refuses to remove an instance whose bridge is answering, and removes a stopped one', async () => {
    await instanceCommand(['create', 'background'], deps());
    const info = readInstance('background')!;
    const bridgeData = join(info.resourcePath, 'Scripts', 'mcp_bridge_data');
    mkdirSync(bridgeData, { recursive: true });
    writeFileSync(join(bridgeData, 'heartbeat.json'), JSON.stringify({ timestamp: Date.now() }));
    expect(bridgeAlive(info.resourcePath)).toBe(true);
    expect(await instanceCommand(['remove', 'background'], deps())).toBe(1);
    expect(readInstance('background')).not.toBeNull();
    rmSync(join(bridgeData, 'heartbeat.json'));
    expect(await instanceCommand(['remove', 'background'], deps())).toBe(0);
    expect(readInstance('background')).toBeNull();
    // what the links pointed at is still there
    expect(existsSync(join(main, 'reaper-vstplugins_arm64.ini'))).toBe(true);
    expect(existsSync(join(main, 'UserPlugins'))).toBe(true);
  });
});

describe('launch command off macOS', () => {
  it('runs the reaper executable with the instance folder', () => {
    const info = { name: 'bg', resourcePath: '/i/bg/REAPER', app: null } as Parameters<typeof launchCommand>[0];
    const cmd = launchCommand(info, 'C:\\song.rpp', 'win32', 'C:\\REAPER\\reaper.exe');
    expect(cmd.bin).toBe('C:\\REAPER\\reaper.exe');
    expect(cmd.args).toEqual(['-newinst', '-nosplash', '-cfgfile', join('/i/bg/REAPER', 'reaper.ini'), 'C:\\song.rpp']);
  });
});

describe('connecting an agent to an instance', () => {
  const info = { name: 'background', resourcePath: '/i/background/REAPER', port: 8100 } as Parameters<typeof serverSpecFor>[0];
  const env = (home: string): HarnessEnv => ({ home, hasBinary: () => true });

  it('registers a "reaper-background" server that carries the instance folder and port, next to the main one', () => {
    const home = join(tmp, 'home');
    mkdirSync(home);
    const server = serverSpecFor(info);
    expect(connectHarness('cursor', '/n/node', '/m/main.js', env(home), undefined, server).status).toBe('connected');
    expect(connectHarness('cursor', '/n/node', '/m/main.js', env(home)).status).toBe('connected');
    const config = JSON.parse(readFileSync(join(home, '.cursor', 'mcp.json'), 'utf-8')).mcpServers;
    expect(Object.keys(config).sort()).toEqual(['reaper', 'reaper-background']);
    expect(config['reaper-background'].env).toMatchObject({ REAPER_RESOURCE_PATH: '/i/background/REAPER', REAPER_WEB_PORT: '8100' });
    expect(config['reaper'].env).toBeUndefined(); // the person's own REAPER is unchanged
    expect(registeredServer('cursor', env(home), 'reaper-background')?.args).toEqual(['/m/main.js', 'serve']);
  });

  it('passes the environment through each harness\'s own add command', () => {
    const server = serverSpecFor(info);
    const claude = addCommand('claude', '/n/node', '/m/main.js', server)!;
    expect(claude.args).toEqual(expect.arrayContaining(['--env', 'REAPER_RESOURCE_PATH=/i/background/REAPER']));
    // right after an --env, Claude Code would read the name as one more variable
    expect(claude.args.slice(-7)).toEqual(['--scope', 'user', 'reaper-background', '--', '/n/node', '/m/main.js', 'serve']);
    expect(addCommand('codex', '/n/node', '/m/main.js', server)!.args).toContain('REAPER_WEB_PORT=8100');
    expect(addCommand('gemini', '/n/node', '/m/main.js', server)!.args).toContain('-e');
    // the default entry is exactly what it was
    expect(addCommand('claude', '/n/node', '/m/main.js')!.args).toEqual(['mcp', 'add', '--scope', 'user', 'reaper', '--', '/n/node', '/m/main.js', 'serve']);
  });
});

/** What REAPER's own bridge writes while it runs */
function bridgeAnswers(name: string): void {
  const bridgeData = join(readInstance(name)!.resourcePath, 'Scripts', 'mcp_bridge_data');
  mkdirSync(bridgeData, { recursive: true });
  writeFileSync(join(bridgeData, 'heartbeat.json'), JSON.stringify({ timestamp: Date.now() }));
}

describe('instance name file', () => {
  it('names the instance for its bridge, and the main REAPER gets none', async () => {
    await instanceCommand(['create', 'background'], deps());
    const info = readInstance('background')!;
    expect(readFileSync(join(info.resourcePath, 'Scripts', 'mcp_instance.conf'), 'utf-8')).toBe('name=background\n');
    expect(existsSync(join(main, 'Scripts', 'mcp_instance.conf'))).toBe(false);
  });

  it('is added when an instance made before it existed is started', async () => {
    await instanceCommand(['create', 'background'], deps());
    const file = join(readInstance('background')!.resourcePath, 'Scripts', 'mcp_instance.conf');
    rmSync(file);
    await instanceCommand(['start', 'background'], deps());
    expect(readFileSync(file, 'utf-8')).toBe('name=background\n');
  });
});

describe('doctor instances', () => {
  it('lists each instance with its port and whether its bridge answers', async () => {
    await instanceCommand(['create', 'background'], deps());
    await instanceCommand(['create', 'second'], deps());
    bridgeAnswers('background');
    const row = instancesCheck(instanceLines())!;
    expect(row.label).toBe('Instances');
    expect(row.detail).toBe('background: port 8100, bridge answers · second: port 8101, not running');
    expect(row.fix).toContain('instance start');
  });

  it('adds nothing when there are no instances', () => {
    expect(instancesCheck(instanceLines())).toBeNull();
  });
});

describe('status instances', () => {
  it('has one line per instance, running or not', async () => {
    await instanceCommand(['create', 'background'], deps());
    await instanceCommand(['create', 'second'], deps());
    bridgeAnswers('second');
    expect(instanceLines().map(instanceText)).toEqual(['background: port 8100, not running', 'second: port 8101, bridge answers']);
  });

  it('has none without instances, so status prints only the bridge line', () => {
    expect(instanceLines()).toEqual([]);
  });
});

describe('stop off macOS', () => {
  const linux = (over: Partial<InstanceDeps> = {}) => deps({ os: 'linux', ...over });

  it('asks the running instance to quit through its bridge, and says REAPER asks about unsaved changes', async () => {
    const d = linux();
    await instanceCommand(['create', 'background'], d);
    bridgeAnswers('background');
    expect(await instanceCommand(['stop', 'background'], d)).toBe(0);
    expect(d.quitPorts).toEqual([8100]);
    expect(lines.join('\n')).toContain('unsaved changes');
  });

  it('says so and sends nothing when the instance is not running', async () => {
    const d = linux();
    await instanceCommand(['create', 'background'], d);
    expect(await instanceCommand(['stop', 'background'], d)).toBe(1);
    expect(d.quitPorts).toEqual([]);
    expect(lines.join('\n')).toContain('not running');
  });

  it('sends nothing and explains when the bridge has no instance name (made before the name file)', async () => {
    const d = linux({ requestQuit: async () => 'not-an-instance' });
    await instanceCommand(['create', 'background'], d);
    bridgeAnswers('background');
    lines.length = 0;
    expect(await instanceCommand(['stop', 'background'], d)).toBe(1);
    const said = lines.join('\n');
    expect(said).toContain('does not know it is an instance');
    expect(said).toContain('instance start background');
    expect(said).not.toContain('nothing answers');
  });

  it('says what to do when its bridge is too old to take the request', async () => {
    const d = linux({ requestQuit: async () => 'no-token' });
    await instanceCommand(['create', 'background'], d);
    bridgeAnswers('background');
    expect(await instanceCommand(['stop', 'background'], d)).toBe(1);
    expect(lines.join('\n')).toContain('reaper-mcp setup');
  });
});
