import { describe, it, expect } from 'vitest';
import { createServer } from './server.js';
import { resolveProfile } from './profile.js';
import { toolKind, toolTitle } from './tool-annotations.js';

type Listed = { title?: string; annotations?: { title?: string; readOnlyHint?: boolean; destructiveHint?: boolean; openWorldHint?: boolean } };

// What a client sees in tools/list: the server's registered tools, read the way the SDK serves them
function listedTools(): Record<string, Listed> {
  return (createServer(resolveProfile('full')) as unknown as { _registeredTools: Record<string, Listed> })._registeredTools;
}

describe('tool annotations (Claude connector directory requirement)', () => {
  const tools = listedTools();

  it('gives every tool a title, readOnlyHint and destructiveHint', () => {
    const missing = Object.entries(tools)
      .filter(([, t]) => !t.title || !t.annotations?.title || typeof t.annotations.readOnlyHint !== 'boolean' || typeof t.annotations.destructiveHint !== 'boolean')
      .map(([name]) => name);
    expect(missing).toEqual([]);
  });

  it('never calls a tool both read-only and destructive', () => {
    const both = Object.entries(tools).filter(([, t]) => t.annotations?.readOnlyHint && t.annotations?.destructiveHint).map(([n]) => n);
    expect(both).toEqual([]);
  });

  it('marks inspection tools read-only and deletions destructive', () => {
    expect(tools['get_project_info']?.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false });
    expect(tools['list_tracks']?.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false });
    expect(tools['delete_track']?.annotations).toMatchObject({ readOnlyHint: false, destructiveHint: true });
    expect(tools['run_plan']?.annotations).toMatchObject({ readOnlyHint: false, destructiveHint: true });
    expect(tools['save_fx_chain']?.annotations).toMatchObject({ destructiveHint: true });
    expect(tools['quantize_audio']?.annotations).toMatchObject({ destructiveHint: true });
    expect(tools['measure_tracks']?.annotations).toMatchObject({ readOnlyHint: true });
    expect(tools['set_track_property']?.annotations).toMatchObject({ readOnlyHint: false, destructiveHint: false });
  });

  it('flags only the knowledge tools as reaching outside the machine', () => {
    const open = Object.entries(tools).filter(([, t]) => t.annotations?.openWorldHint).map(([n]) => n).sort();
    expect(open).toEqual(['get_builtin_knowledge', 'list_builtin_knowledge']);
  });

  it('keeps names within the directory limit of 64 characters', () => {
    expect(Object.keys(tools).filter((n) => n.length > 64)).toEqual([]);
  });

  it('writes readable titles', () => {
    expect(toolTitle('set_fx_parameter')).toBe('Set FX parameter');
    expect(toolTitle('insert_midi_cc')).toBe('Insert MIDI CC');
    expect(toolKind('read_track_lufs').readOnlyHint).toBe(true);
  });
});
