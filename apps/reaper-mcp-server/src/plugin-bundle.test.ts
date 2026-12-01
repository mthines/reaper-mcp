import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The Claude plugin that carries reaper-mcp into Anthropic's directory (plugins/reaper-mcp). `claude plugin validate`
// and the portal's Validate run the real checks; these tests keep the rules we can state in the repo.
const root = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const dir = join(root, 'plugins', 'reaper-mcp');
const json = (...p: string[]) => JSON.parse(readFileSync(join(dir, ...p), 'utf-8'));

const manifest = json('.claude-plugin', 'plugin.json');
const mcp = json('.mcp.json');
const readme = readFileSync(join(dir, 'README.md'), 'utf-8');

function walk(d: string): string[] {
  return readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
}

describe('the Claude plugin bundle', () => {
  it('has what the directory requires: a manifest, a README of at least 40 words, a license and an icon', () => {
    expect(manifest.name).toBe('reaper-mcp');
    expect(manifest.license).toBe('MIT');
    expect(existsSync(join(dir, 'LICENSE'))).toBe(true);
    expect(existsSync(join(dir, manifest.icon))).toBe(true);
    const words = readme.replace(/```[\s\S]*?```/g, '').split(/\s+/).filter(Boolean).length;
    expect(words).toBeGreaterThanOrEqual(40);
    for (const url of [manifest.documentationUrl, manifest.supportUrl, manifest.privacyPolicyUrl]) expect(url).toMatch(/^https:\/\//);
  });

  it('runs one exactly pinned npx package: the directory refuses @latest and ranges', () => {
    const server = mcp.mcpServers.reaper;
    expect(server.command).toBe('npx');
    const pinned = (server.args as string[]).find((a) => a.startsWith('@mthines/reaper-mcp@'));
    expect(pinned).toMatch(/^@mthines\/reaper-mcp@\d+\.\d+\.\d+$/);
    expect(pinned?.split('@').pop()).toBe(manifest.version);
  });

  it('agrees with itself on the pinned version: `node scripts/pin-plugin.mjs --check` passes', () => {
    expect(() => execFileSync('node', [join(root, 'scripts', 'pin-plugin.mjs'), '--check'], { stdio: 'pipe' })).not.toThrow();
  });

  it('asks before sending telemetry: off by default, and the server is told it runs as the plugin', () => {
    expect(manifest.userConfig.telemetry).toMatchObject({ type: 'boolean', default: false });
    expect(mcp.mcpServers.reaper.env).toMatchObject({ REAPER_MCP_DISTRIBUTION: 'plugin', REAPER_MCP_TELEMETRY: '${user_config.telemetry}' });
    expect(readme).toMatch(/off by default/i);
  });

  it('offers every tool set the server knows, with the full set as the default', async () => {
    const { PROFILES } = await import('./profile.js');
    expect(manifest.userConfig.profile.default).toBe('full');
    expect([...manifest.userConfig.profile.options].sort()).toEqual(['full', ...Object.keys(PROFILES)].sort());
    expect(mcp.mcpServers.reaper.env.REAPER_MCP_PROFILE).toBe('${user_config.profile}');
  });

  it('only references user options the manifest declares', () => {
    const used = [...JSON.stringify(mcp).matchAll(/\$\{user_config\.(\w+)\}/g)].map((m) => m[1]);
    expect(used.length).toBeGreaterThan(0);
    for (const key of used) expect(Object.keys(manifest.userConfig)).toContain(key);
  });

  it('discloses every host it can reach and the privacy sections the directory looks for', () => {
    for (const host of ['ingress.europe-west4.gcp.dash0-dev.com', 'pqokxlhvnosogizsjztg.supabase.co']) expect(readme).toContain(host);
    expect(readme).toMatch(/^## Privacy policy$/m);
    for (const topic of ['Collected and used', 'Third-party sharing', 'Retention', 'Contact']) expect(readme).toContain(topic);
    expect(readme).toContain('Scripts/__startup.lua');
  });

  it('holds plain files only: no symlinks, no binaries but the icon, and nothing over the 256 KiB text limit', () => {
    for (const file of walk(dir)) {
      expect(lstatSync(file).isSymbolicLink(), file).toBe(false);
      if (!file.endsWith('.png')) expect(lstatSync(file).size, file).toBeLessThan(256 * 1024);
    }
    expect(walk(dir).filter((f) => /\.(png)$/.test(f)).map((f) => f.slice(dir.length + 1))).toEqual([manifest.icon.replace('./', '')]);
  });
});
