/**
 * What drum grids (drum-grid.ts) and note grids (note-grid.ts) share: fenced blocks, their settings
 * (meter, step, repeat, velocity, timing), lanes split into bars, and a seeded generator.
 */

/** Step lengths a block may use, in quarter-note beats. `t` = triplet. */
const STEPS: Record<string, number> = {
  '1/4': 1, '1/8': 0.5, '1/16': 0.25, '1/32': 0.125,
  '1/4t': 2 / 3, '1/8t': 1 / 3, '1/16t': 1 / 6, '1/32t': 1 / 12,
};

/** Velocity range per symbol, when a grid names none */
export const VELOCITY: Record<string, [number, number]> = { X: [112, 127], x: [90, 106], o: [62, 80], g: [22, 40] };

export const MAX_BARS = 256;
export const EPS = 1e-6;

export interface Block {
  meter: [number, number];
  step: number;
  stepName: string;
  repeat: number;
  velocity: Record<string, [number, number]>;
  laneVelocity: Record<string, Record<string, [number, number]>>;
  timing: Record<string, [number, number]>;
  /** Settings a kind of grid adds, such as a note grid's chords */
  extra: Record<string, string[]>;
  /** lane → bars, each the text between two bar lines */
  lanes: { lane: string; bars: string[]; line: number }[];
}

/** The fenced blocks of one kind in a Markdown text, or the whole text when it has no such fence. */
function blockTexts(source: string, fence: string): { text: string; line: number }[] {
  const lines = source.split(/\r?\n/);
  const out: { text: string; line: number }[] = [];
  let open: { at: number; body: string[] } | null = null;
  for (const [i, l] of lines.entries()) {
    if (open) {
      if (/^\s*```\s*$/.test(l)) {
        out.push({ text: open.body.join('\n'), line: open.at });
        open = null;
      } else open.body.push(l);
    } else if (new RegExp(`^\\s*\`\`\`\\s*${fence}\\s*$`).test(l)) open = { at: i + 2, body: [] };
  }
  if (open) throw new Error(`line ${open.at - 1}: the ${fence} fence is never closed`);
  return out.length ? out : [{ text: source, line: 1 }];
}

export function range(text: string, where: string): [number, number] {
  const m = text.match(/^([+-]?\d+(?:\.\d+)?)(?:(?:\.\.|(?<=\d)-)([+-]?\d+(?:\.\d+)?))?$/);
  if (!m) throw new Error(`${where}: "${text}" is not a number or a range such as 20-35 or -4..+8`);
  const a = Number(m[1]);
  const b = m[2] === undefined ? a : Number(m[2]);
  return a <= b ? [a, b] : [b, a];
}

export function velocities(text: string, where: string): Record<string, [number, number]> {
  const out: Record<string, [number, number]> = {};
  for (const part of text.trim().split(/[\s,]+/)) {
    const [symbol, value] = part.split('=');
    if (!VELOCITY[symbol] || value === undefined) throw new Error(`${where}: "${part}" must be X=, x=, o= or g= with a range`);
    const [lo, hi] = range(value, where);
    if (lo < 1 || hi > 127) throw new Error(`${where}: velocity ${value} is outside 1-127`);
    out[symbol] = [lo, hi];
  }
  return out;
}

function parseBlock(text: string, firstLine: number, setting?: (block: Block, key: string, value: string, where: string) => boolean): Block {
  const block: Partial<Block> & Pick<Block, 'repeat' | 'velocity' | 'laneVelocity' | 'timing' | 'extra' | 'lanes'> =
    { repeat: 1, velocity: {}, laneVelocity: {}, timing: {}, extra: {}, lanes: [] };
  for (const [i, raw] of text.split('\n').entries()) {
    // `#4` is a degree in a note grid, not a comment
    const line = raw.replace(/\s+#(?![1-7]).*$/, '').trim();
    const where = `line ${firstLine + i}`;
    if (!line || line.startsWith('#')) continue;
    const lane = line.match(/^([a-z][a-z0-9_]*)\s*\|(.*)$/);
    if (lane) {
      const bars = lane[2].split('|').map((b) => b.trim());
      if (bars[bars.length - 1] === '') bars.pop();
      if (!bars.length) throw new Error(`${where}: lane "${lane[1]}" has no bars`);
      if (block.lanes.some((l) => l.lane === lane[1])) throw new Error(`${where}: lane "${lane[1]}" appears twice`);
      block.lanes.push({ lane: lane[1], bars, line: firstLine + i });
      continue;
    }
    const field = line.match(/^([a-z]+)(?:\.([a-z][a-z0-9_]*))?\s*:\s*(.+)$/);
    if (!field) throw new Error(`${where}: "${line}" is neither a setting (meter:, step:, ...) nor a lane (name | ... |)`);
    const [, key, sub, value] = field;
    if (key === 'name') continue;
    if (key === 'meter') {
      const m = value.match(/^(\d{1,2})\/(2|4|8|16)$/);
      if (!m || Number(m[1]) < 1) throw new Error(`${where}: meter "${value}" must look like 4/4 or 7/8`);
      block.meter = [Number(m[1]), Number(m[2])];
    } else if (key === 'step') {
      if (!STEPS[value]) throw new Error(`${where}: step "${value}" must be one of ${Object.keys(STEPS).join(', ')}`);
      block.step = STEPS[value];
      block.stepName = value;
    } else if (key === 'repeat') {
      const n = Number(value);
      if (!Number.isInteger(n) || n < 1 || n > 64) throw new Error(`${where}: repeat must be a whole number from 1 to 64`);
      block.repeat = n;
    } else if (key === 'velocity') {
      if (sub) block.laneVelocity[sub] = velocities(value, where);
      else Object.assign(block.velocity, velocities(value, where));
    } else if (key === 'timing') {
      const ms = range(value.replace(/\s*ms$/, ''), where);
      if (Math.abs(ms[0]) > 100 || Math.abs(ms[1]) > 100) throw new Error(`${where}: timing is in milliseconds, at most 100 either way`);
      block.timing[sub ?? '*'] = ms;
    } else if (!setting?.(block as Block, key, value, where)) throw new Error(`${where}: unknown setting "${key}"`);
  }
  if (!block.meter) throw new Error(`line ${firstLine}: the block states no meter: (for example meter: 4/4)`);
  if (!block.step) throw new Error(`line ${firstLine}: the block states no step: (for example step: 1/16)`);
  if (!block.lanes.length) throw new Error(`line ${firstLine}: the block has no lanes`);
  for (const [key, set] of [['velocity', block.laneVelocity], ['timing', block.timing]] as const) {
    const unknown = Object.keys(set).find((sub) => sub !== '*' && !block.lanes.some((l) => l.lane === sub));
    if (unknown) throw new Error(`line ${firstLine}: ${key}.${unknown} names no lane in this block`);
  }
  return block as Block;
}

/** Deterministic 0..1 generator, so the same seed writes the same part */
export function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The blocks of a grid text, checked for what every kind of grid needs.
 * @param setting takes a `key: value` line this kind adds; false refuses it
 */
export function parseGrid(source: string, fence: string, setting?: (block: Block, key: string, value: string, where: string) => boolean): Block[] {
  return blockTexts(source, fence).map((b) => parseBlock(b.text, b.line, setting));
}

/** Steps in one bar of a block; a bar that is not a whole number of steps refuses the grid */
export function stepsPerBar(block: Block): { barBeats: number; steps: number } {
  const [num, den] = block.meter;
  const barBeats = (num * 4) / den;
  const steps = barBeats / block.step;
  if (Math.abs(steps - Math.round(steps)) > EPS) throw new Error(`a ${num}/${den} bar is not a whole number of ${block.stepName} steps`);
  return { barBeats, steps: Math.round(steps) };
}
