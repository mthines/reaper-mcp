/**
 * The crest factor and correlation meters, run on real signals (jsfx-runner.ts): what the bridge reads from shared
 * memory for a given sound.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { silence, sine, startJsfx } from './__fixtures__/jsfx-runner.js';
import type { Signal } from './__fixtures__/jsfx-runner.js';

const jsfx = (name: string) => readFileSync(join(__dirname, '../../../reaper', name), 'utf8');
const CREST = jsfx('mcp_crest_factor.jsfx');
const CORRELATION = jsfx('mcp_correlation_meter.jsfx');

const SLOTS = 4096;
const memory = () => new Float64Array(SLOTS * 8);
const block = (gmem: Float64Array, slot: number) => [...gmem.subarray(slot * 8, slot * 8 + 8)];
const inverted = (signal: Signal): Signal => (n) => -signal(n);

function crestMeter(gmem = memory(), slot = 1) {
  const meter = startJsfx(CREST, gmem, { gmem_slot: slot });
  return {
    play: meter.play,
    read: () => {
      const [crest = NaN, peak = NaN, rms = NaN] = block(gmem, slot);
      return { crest, peak, rms };
    },
  };
}

function correlationMeter(gmem = memory(), slot = 1) {
  const meter = startJsfx(CORRELATION, gmem, { gmem_slot: slot });
  return {
    play: meter.play,
    read: () => {
      const [correlation = NaN, width = NaN, mid = NaN, side = NaN] = block(gmem, slot);
      return { correlation, width, mid, side };
    },
  };
}

describe('MCP crest factor meter', () => {
  it.each([
    ['the same signal on both channels', sine(-10)],
    ['the channels in opposite polarity, whose mono sum is silent', inverted(sine(-10))],
  ])('reads a sine as 3 dB of crest with %s', (_what, right) => {
    const meter = crestMeter();
    meter.play(2, sine(-10), right);
    const { crest, peak, rms } = meter.read();
    expect(peak).toBeCloseTo(-10, 1);
    expect(rms).toBeCloseTo(-13.01, 1);
    expect(crest).toBeCloseTo(3.01, 1);
  });

  // The hold runs in periods of a second: one loud moment just after a period starts, one just before it ends
  it.each([0.05, 0.9])('holds a loud moment at %s s for the hold time, then lets it go', (at) => {
    const meter = crestMeter();
    meter.play(at, sine(-30));
    meter.play(0.05, sine(-6));
    meter.play(0.9, sine(-30));
    expect(meter.read().peak).toBeCloseTo(-6, 1);
    meter.play(1.5, sine(-30));
    expect(meter.read().peak).toBeCloseTo(-30, 1);
    expect(meter.read().crest).toBeCloseTo(3.01, 1);
  });
});

describe('MCP correlation meter', () => {
  it.each([
    ['mono', sine(-10), { correlation: 1, width: 0, mid: -13.01, side: -150 }],
    ['opposite polarity', inverted(sine(-10)), { correlation: -1, width: 2, mid: -150, side: -13.01 }],
  ])('tells %s apart', (_what, right, expected) => {
    const meter = correlationMeter();
    meter.play(1, sine(-10), right);
    const read = meter.read();
    for (const key of ['correlation', 'width', 'mid', 'side'] as const) expect(read[key], key).toBeCloseTo(expected[key], 1);
  });

  it('reads no width on silence, also after a wide sound', () => {
    const meter = correlationMeter();
    meter.play(1, silence);
    expect(meter.read()).toMatchObject({ correlation: 0, width: 0 });
    meter.play(1, sine(-10), inverted(sine(-10)));
    expect(meter.read().width).toBeCloseTo(2, 1);
    meter.play(1, silence);
    expect(meter.read()).toMatchObject({ correlation: 0, width: 0 });
  });
});

describe.each([
  ['crest factor', CREST],
  ['correlation', CORRELATION],
])('MCP %s meters on several tracks', (_name, source) => {
  const alone = (slot: number, left: Signal, right: Signal) => {
    const gmem = memory();
    startJsfx(source, gmem, { gmem_slot: slot }).play(1, left, right);
    return block(gmem, slot);
  };

  it('keep to their own block of the shared memory', () => {
    const gmem = memory();
    const first = startJsfx(source, gmem, { gmem_slot: 1 });
    const second = startJsfx(source, gmem, { gmem_slot: 2 });
    for (let i = 0; i < 10; i++) {
      first.play(0.1, sine(-10));
      second.play(0.1, sine(-40), silence);
    }
    first.play(0.1, sine(-10));
    second.play(0.1, sine(-40), silence);

    const close = (read: number[], expected: number[]) => read.forEach((value, i) => expect(value).toBeCloseTo(expected[i] ?? NaN, 1));
    close(block(gmem, 1), alone(1, sine(-10), sine(-10)));
    close(block(gmem, 2), alone(2, sine(-40), silence));
    expect(block(gmem, 1)).not.toEqual(block(gmem, 2));
    gmem.fill(0, 8, 24);
    expect(gmem.every((value) => value === 0)).toBe(true); // nothing anywhere else
  });

  it('stay out of the master block until the bridge gives them one', () => {
    const gmem = memory();
    startJsfx(source, gmem).play(1, sine(-10));
    expect(block(gmem, 0)).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('start with an empty block, not with what another meter left there', () => {
    const gmem = memory();
    startJsfx(source, gmem, { gmem_slot: 1 }).play(1, sine(-10));
    startJsfx(source, gmem, { gmem_slot: 1 });
    expect(block(gmem, 1)).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
  });
});
