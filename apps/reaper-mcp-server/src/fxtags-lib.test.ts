/** The FX browser's categories (reaper/mcp_fxtags_lib.lua) in real Lua (wasmoon). */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LuaFactory, type LuaEngine } from 'wasmoon';

const LIB = readFileSync(join(__dirname, '../../../reaper/mcp_fxtags_lib.lua'), 'utf8');

// The shapes REAPER 7.86 on Windows writes
const INI = [
  '[developer]',
  'reaeq.dll=Cockos',
  '[category]',
  'reaeq.dll=EQ',
  'FabFilter_Pro_Q_3.vst3=EQ',
  'Archetype_Gojira_X.vst3=Distortion|Dynamics|Reverb',
  'WaveShell1_VST3_16.0_x64.vst3<799588655=Surround',
  'com.tone3000.plugin=Distortion',
  'empty.dll=',
].join('\r\n');

let lua: LuaEngine;
beforeAll(async () => {
  const factory = new LuaFactory();
  await factory.mountFile('/lib/mcp_fxtags_lib.lua', LIB);
  await factory.mountFile('/res/reaper-fxtags.ini', INI);
  lua = await factory.createEngine();
  await lua.doString('lib = dofile("/lib/mcp_fxtags_lib.lua"); cats = lib.load("/res")');
});
afterAll(() => lua.global.close());

const categories = (type: string, ident: string) => {
  lua.global.set('T', type);
  lua.global.set('I', ident);
  return lua.doString('local c = cats[lib.key(T, I) or ""]; return c and table.concat(c, "|")');
};

describe('FX browser categories', () => {
  it.each([
    ['VST', 'C:\\Program Files\\REAPER (x64)\\Plugins\\FX\\reaeq.dll', 'EQ'],
    ['VST3', 'C:\\Program Files\\Common Files\\VST3\\FabFilter\\FabFilter Pro-Q 3.vst3', 'EQ'],
    ['VST3', '/Library/Audio/Plug-Ins/VST3/Archetype Gojira X.vst3', 'Distortion|Dynamics|Reverb'],
    ['VST3', 'C:\\VST3\\WaveShell1-VST3 16.0_x64.vst3<799588655', 'Surround'],
    ['CLAP', 'com.tone3000.plugin', 'Distortion'],
  ])('finds a %s by its ident: %s', async (type, ident, expected) => {
    expect(await categories(type, ident)).toBe(expected);
  });

  it('has none for another plugin of a shell, a JSFX, an empty value or an FX without an ident', async () => {
    expect(await categories('VST3', 'C:\\VST3\\WaveShell1-VST3 16.0_x64.vst3<1')).toBeFalsy();
    expect(await categories('JS', 'analysis/gfxanalyzer')).toBeFalsy();
    expect(await categories('VST', 'C:\\empty.dll')).toBeFalsy();
    expect(await categories('AU', '')).toBeFalsy();
  });

  it('matches a whole category or its subcategories, ignoring case', async () => {
    const match = (tag: string, filter: string) => lua.doString(`return lib.matches({ "${tag}" }, "${filter}")`);
    expect(await match('EQ', 'eq')).toBe(true);
    expect(await match('Dynamics - Multiband', 'dynamics')).toBe(true);
    expect(await match('Spatial', 'spat')).toBe(false);
    expect(await match('Dynamics', 'Dynamics - Multiband')).toBe(false);
  });

  it('is empty when REAPER has not written the file', async () => {
    expect(await lua.doString('return next(lib.load("/nowhere")) == nil')).toBe(true);
  });
});
