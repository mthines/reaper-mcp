/**
 * What the `vocal-pitch-correction` flag does to the pitch tools while the server runs: each call follows the
 * flag at once, and what the server advertises (the lane tool, the shape of correct_vocal_pitch) follows on sync().
 * The tool bodies are covered in pitch.test.ts (flag on) and pitch-split.test.ts (flag off).
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../bridge.js', () => ({ sendCommand: vi.fn() }));
vi.mock('../sidecar.js', () => ({ getSidecarClient: vi.fn() }));
vi.mock('node:fs/promises', () => ({ unlink: vi.fn() }));

import { sendCommand } from '../bridge.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerPitchTools } from './pitch.js';

const sendCommandMock = sendCommand as unknown as ReturnType<typeof vi.fn>;

type ToolResult = { content: { type: string; text: string }[]; isError?: boolean };
type Callback = (params: Record<string, unknown>) => Promise<ToolResult>;
interface Registered { cb: Callback; description: string; handle: { update: ReturnType<typeof vi.fn>; remove: ReturnType<typeof vi.fn> } }

/** A server that keeps what is registered, like the real one: a removed tool is gone from the list. */
function fakeServer() {
  const tools: Record<string, Registered> = {};
  const tool = vi.fn((name: string, description: string, _schema: unknown, cb: Callback) => {
    const handle = { update: vi.fn(), remove: vi.fn(() => { delete tools[name]; }) };
    tools[name] = { cb, description, handle };
    return handle;
  });
  return { server: { tool } as unknown as McpServer, tools, tool };
}

let on = false;
const options = { flagNow: () => on, flagForCall: async () => on };

beforeEach(() => {
  vi.clearAllMocks();
  on = false;
  sendCommandMock.mockImplementation(async (type: string) => ({
    id: 'r', success: true, timestamp: 0, data: type === '_pitch_lane_apply' ? { applied: true } : {},
  }));
});

describe('a call follows the flag at once', () => {
  it('refuses the envelope options while it is off, and runs them on the very next call once it is on', async () => {
    const { server, tools } = fakeServer();
    registerPitchTools(server, options);

    const refused = await tools['correct_vocal_pitch'].cb({ trackIndex: 1, fromTargets: 3 });
    expect(refused.isError).toBe(true);
    expect(refused.content[0].text).toMatch(/vocal-pitch-correction.*flags set/);
    expect(sendCommandMock.mock.calls.some(([type]) => type === '_pitch_lane_apply')).toBe(false);

    on = true; // reaper-mcp flags set vocal-pitch-correction on: no restart, no sync in between
    const applied = await tools['correct_vocal_pitch'].cb({ trackIndex: 1, fromTargets: 3 });
    expect(applied.isError).toBeUndefined();
    expect(JSON.parse(applied.content[0].text)).toEqual({ applied: true });
  });

  it('refuses a call to the lane tool that races the flag being turned off, and writes nothing', async () => {
    on = true;
    const { server, tools } = fakeServer();
    registerPitchTools(server, options);
    on = false;

    const result = await tools['create_pitch_lane'].cb({ trackIndex: 1 });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toMatch(/vocal-pitch-correction/);
    expect(sendCommandMock.mock.calls.filter(([type]) => type !== '_log_result')).toEqual([]);
  });
});

describe('what the server advertises follows the flag on sync()', () => {
  it('offers the lane tool and the envelope shape of correct_vocal_pitch only while it is on', () => {
    const { server, tools } = fakeServer();
    const pitch = registerPitchTools(server, options);

    expect(tools['create_pitch_lane']).toBeUndefined();
    expect(pitch.hidden()).toEqual(['create_pitch_lane']);
    expect(tools['correct_vocal_pitch'].description).toMatch(/split its audio item/);

    on = true;
    pitch.sync();
    expect(tools['create_pitch_lane']).toBeDefined();
    expect(pitch.hidden()).toEqual([]);
    expect(tools['correct_vocal_pitch'].handle.update).toHaveBeenLastCalledWith(
      expect.objectContaining({ description: expect.stringMatching(/Pitch envelope/) }),
    );

    const lane = tools['create_pitch_lane'];
    on = false;
    pitch.sync();
    expect(lane.handle.remove).toHaveBeenCalled();
    expect(tools['create_pitch_lane']).toBeUndefined();
    expect(pitch.hidden()).toEqual(['create_pitch_lane']);
    expect(tools['correct_vocal_pitch'].handle.update).toHaveBeenLastCalledWith(
      expect.objectContaining({ description: expect.stringMatching(/split its audio item/) }),
    );
  });

  it('does nothing while the flag has not changed, so the client is not sent a list change every second', () => {
    const { server, tools, tool } = fakeServer();
    const pitch = registerPitchTools(server, options);
    const registrations = tool.mock.calls.length;

    pitch.sync();
    pitch.sync();
    expect(tool.mock.calls.length).toBe(registrations);
    expect(tools['correct_vocal_pitch'].handle.update).not.toHaveBeenCalled();
  });
});
