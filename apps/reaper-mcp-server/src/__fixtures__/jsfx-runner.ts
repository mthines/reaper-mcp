/**
 * Runs a JSFX meter on a signal: the @init, @slider and @sample sections of the real .jsfx file, translated from EEL2
 * to JavaScript. It covers the part of EEL2 the meters use and throws on anything else, so a test never passes on code
 * it did not run. It is not REAPER's engine: timing, denormals and the audio thread stay out of it.
 */

type Node =
  | { k: 'num'; v: number }
  | { k: 'var'; name: string }
  | { k: 'mem'; base: Node; at: Node }
  | { k: 'un'; op: string; a: Node }
  | { k: 'bin'; op: string; a: Node; b: Node }
  | { k: 'set'; op: string; to: Node; v: Node }
  | { k: 'if'; c: Node; a: Node; b?: Node }
  | { k: 'call'; name: string; args: Node[] }
  | { k: 'while'; c: Node; body: Node }
  | { k: 'seq'; items: Node[] };

interface Fn { params: string[]; locals: string[]; instance: string[]; body: Node }

const LEVELS = [['||'], ['&&'], ['==', '!=', '<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%'], ['^']];
const ASSIGN = ['=', '+=', '-=', '*=', '/='];
const MATH = ['min', 'max', 'abs', 'floor', 'ceil', 'exp', 'log', 'log10', 'sin', 'cos', 'tan'];

function parse(code: string, fns: Map<string, Fn>): Node {
  // EEL2 names are not case-sensitive
  const src = code.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/.*$/gm, '').toLowerCase();
  const tokens = src.match(/\d+\.?\d*|\.\d+|[$a-z_][\w.]*|[=!<>]=|&&|\|\||[-+*/]=|[^\s]/g) ?? [];
  let p = 0;
  const peek = () => tokens[p];
  const next = () => tokens[p++];
  const expect = (t: string) => {
    const got = next();
    if (got !== t) throw new Error(`JSFX: expected "${t}", got "${got}" after "${tokens.slice(Math.max(0, p - 8), p - 1).join(' ')}"`);
  };
  const names = (): string[] => {
    expect('(');
    const out: string[] = [];
    while (peek() !== ')') { const t = next(); if (t !== ',') out.push(t); }
    next();
    return out;
  };

  function sequence(...ends: (string | undefined)[]): Node {
    const items: Node[] = [];
    while (!ends.includes(peek())) {
      if (peek() === ';') { next(); continue; }
      if (peek() === 'function') define(); else items.push(expression());
      if (peek() !== ';' && !ends.includes(peek())) throw new Error(`JSFX: unexpected "${peek()}"`);
    }
    return { k: 'seq', items };
  }

  function define(): void {
    next();
    const name = next();
    const fn: Fn = { params: names(), locals: [], instance: [], body: { k: 'seq', items: [] } };
    while (peek() !== '(') {
      const kind = next();
      if (kind === 'local') fn.locals.push(...names());
      else if (kind === 'instance') fn.instance.push(...names());
      else throw new Error(`JSFX: unsupported "${kind}" in function ${name}`);
    }
    next();
    fn.body = sequence(')');
    next();
    fns.set(name, fn);
  }

  function expression(): Node {
    const left = binary(0);
    if (ASSIGN.includes(peek())) {
      if (left.k !== 'var' && left.k !== 'mem') throw new Error('JSFX: cannot assign to this');
      return { k: 'set', op: next(), to: left, v: expression() };
    }
    if (peek() !== '?') return left;
    next();
    const a = expression();
    if (peek() !== ':') return { k: 'if', c: left, a };
    next();
    const b = expression();
    // `c ? x = 1 : x = 2` read 2 for both in REAPER 7.86
    if (a.k === 'set' || b.k === 'set') throw new Error('JSFX: an assignment inside "? :" needs parentheses');
    return { k: 'if', c: left, a, b };
  }

  function binary(level: number): Node {
    if (level === LEVELS.length) return unary();
    let a = binary(level + 1);
    while (LEVELS[level].includes(peek())) a = { k: 'bin', op: next(), a, b: binary(level + 1) };
    return a;
  }

  function unary(): Node {
    if (peek() === '-' || peek() === '!') return { k: 'un', op: next(), a: unary() };
    let a = primary();
    while (peek() === '[') { next(); const at = expression(); expect(']'); a = { k: 'mem', base: a, at }; }
    return a;
  }

  function primary(): Node {
    const t = next();
    if (t === '(') { const s = sequence(')'); next(); return s; }
    if (/^[\d.]/.test(t ?? '')) return { k: 'num', v: Number(t) };
    if (t === '$pi') return { k: 'num', v: Math.PI };
    if (!/^[a-z_]/.test(t ?? '')) throw new Error(`JSFX: unexpected "${t}"`);
    if (peek() !== '(') return { k: 'var', name: t };
    next();
    const args: Node[] = [];
    while (peek() !== ')') { args.push(sequence(',', ')')); if (peek() === ',') next(); }
    next();
    if (t === 'while') { expect('('); const body = sequence(')'); next(); return { k: 'while', c: args[0], body }; }
    return { k: 'call', name: t, args };
  }

  return sequence(undefined);
}

function compile(sections: Record<string, string>): string {
  const fns = new Map<string, Fn>();
  const ast = Object.fromEntries(Object.entries(sections).map(([name, code]) => [name, parse(code, fns)]));
  const vars = new Set<string>();
  const made = new Map<string, string>();
  type Scope = (name: string) => string;
  const id = (name: string) => { const v = `v_${name.replace(/\./g, '$')}`; vars.add(v); return v; };

  /** One copy of a function per object it is called on (`tpl.tp_feed()`), as EEL2 does */
  function instantiate(call: string): { js: string; params: string[] } {
    const dot = call.lastIndexOf('.');
    const name = call.slice(dot + 1);
    const on = dot < 0 ? name : call.slice(0, dot);
    const fn = fns.get(name);
    if (!fn) throw new Error(`JSFX: unknown function ${call}`);
    const js = `f_${call.replace(/\./g, '$')}`;
    const own = (n: string) => id(`${call}.__${n}`);
    if (!made.has(js)) {
      made.set(js, '');
      const scope: Scope = (n) => (fn.params.includes(n) || fn.locals.includes(n) ? own(n) : fn.instance.includes(n) ? id(`${on}.${n}`) : id(n));
      made.set(js, `function ${js}() { ${stmt(fn.body, scope)} }`);
    }
    return { js, params: fn.params.map(own) };
  }

  // EEL2 takes anything closer to 0 than 0.00001 as false
  const test = (n: Node, s: Scope) => (n.k === 'bin' && LEVELS[2].includes(n.op) && n.op.length < 3 && !['==', '!='].includes(n.op) ? `(${expr(n.a, s)} ${n.op} ${expr(n.b, s)})` : `(Math.abs(${expr(n, s)}) >= 1e-5)`);

  function target(n: Node, s: Scope): string {
    if (n.k === 'var') return s(n.name);
    if (n.k !== 'mem') throw new Error('JSFX: cannot assign to this');
    if (n.base.k === 'var' && n.base.name === 'gmem') return `gmem[(${expr(n.at, s)} + 1e-5) | 0]`;
    return `mem[(${expr(n.base, s)} + ${expr(n.at, s)} + 1e-5) | 0]`;
  }

  function expr(n: Node, s: Scope): string {
    switch (n.k) {
      case 'num': return String(n.v);
      case 'var': case 'mem': return target(n, s);
      case 'un': return n.op === '-' ? `(-${expr(n.a, s)})` : `(${test(n.a, s)} ? 0 : 1)`;
      case 'set': return `(${target(n.to, s)} ${n.op} ${expr(n.v, s)})`;
      case 'if': return `(${test(n.c, s)} ? ${expr(n.a, s)} : ${n.b ? expr(n.b, s) : '0'})`;
      case 'seq': return n.items.length ? `(${n.items.map((i) => expr(i, s)).join(', ')})` : '0';
      case 'while': throw new Error('JSFX: a loop has no value here');
      case 'call': {
        const args = n.args.map((a) => expr(a, s));
        if (MATH.includes(n.name)) return `Math.${n.name}(${args.join(', ')})`;
        if (n.name === 'sqrt') return `Math.sqrt(Math.abs(${args[0]}))`;
        throw new Error(`JSFX: ${n.name}() is not supported as a value`);
      }
      case 'bin': {
        const [a, b] = [expr(n.a, s), expr(n.b, s)];
        if (n.op === '&&' || n.op === '||') return `(${test(n.a, s)} ${n.op} ${test(n.b, s)} ? 1 : 0)`;
        if (n.op === '==') return `(Math.abs(${a} - ${b}) < 1e-5 ? 1 : 0)`;
        if (n.op === '!=') return `(Math.abs(${a} - ${b}) < 1e-5 ? 0 : 1)`;
        if (n.op === '^') return `Math.pow(${a}, ${b})`;
        if (n.op === '%') return `(Math.trunc(Math.abs(${a})) % Math.trunc(Math.abs(${b})))`;
        return LEVELS[2].includes(n.op) ? `(${a} ${n.op} ${b} ? 1 : 0)` : `(${a} ${n.op} ${b})`;
      }
    }
  }

  function stmt(n: Node, s: Scope): string {
    if (n.k === 'seq') return n.items.map((i) => stmt(i, s)).join('\n');
    if (n.k === 'if') return `if ${test(n.c, s)} { ${stmt(n.a, s)} }${n.b ? ` else { ${stmt(n.b, s)} }` : ''}`;
    if (n.k === 'while') return `while (${test(n.c, s)}) { ${stmt(n.body, s)} }`;
    if (n.k === 'call') {
      if (n.name === 'loop') return `for (let n = Math.trunc(${expr(n.args[0], s)}); n > 0; n--) { ${stmt(n.args[1], s)} }`;
      if (n.name === 'memset') { const [at, v, len] = n.args.map((a) => expr(a, s)); return `mem.fill(${v}, ${at}, ${at} + ${len});`; }
      if (n.name === 'sliderchange') return '';
      if (!MATH.includes(n.name) && n.name !== 'sqrt') {
        const { js, params } = instantiate(n.name);
        return `${n.args.map((a, i) => `${params[i]} = ${expr(a, s)};`).join(' ')} ${js}();`;
      }
    }
    return `${expr(n, s)};`;
  }

  const bodies = Object.entries(ast).map(([name, node]) => `function s_${name}() { ${stmt(node, id)} }`);
  for (const v of ['srate', 'spl0', 'spl1']) id(v);
  return `let ${[...vars].map((v) => `${v} = 0`).join(', ')};
${[...made.values()].join('\n')}
${bodies.join('\n')}
return {
  start(rate, sliders) {
    v_srate = rate;
    for (const [name, value] of Object.entries(sliders)) set[name](value);
    s_init(); s_slider();
  },
  run(count, left, right) { for (let i = 0; i < count; i++) { v_spl0 = left(i); v_spl1 = right(i); s_sample(); } },
};`.replace('return {', `const set = { ${[...vars].map((v) => `"${v.slice(2)}": (x) => { ${v} = x; }`).join(', ')} };\nreturn {`);
}

export type Signal = (sample: number) => number;

export interface JsfxMeter {
  /** Feeds `seconds` of audio; the right channel is the left one unless given */
  play(seconds: number, left: Signal, right?: Signal): void;
}

/** Starts a meter on the shared memory `gmem`, with its sliders at their defaults except the ones given. */
export function startJsfx(source: string, gmem: Float64Array, sliders: Record<string, number> = {}, srate = 48000): JsfxMeter {
  const defaults = Object.fromEntries([...source.matchAll(/^slider\d+:(\w+)=([-\d.]+)</gm)].map((m) => [m[1].toLowerCase(), Number(m[2])]));
  for (const name of Object.keys(sliders)) if (!(name in defaults)) throw new Error(`JSFX: no slider ${name}`);
  const parts = source.split(/^@(\w+).*$/m);
  const sections: Record<string, string> = { init: '', slider: '', sample: '' };
  for (let i = 1; i < parts.length; i += 2) {
    if (!(parts[i] in sections)) throw new Error(`JSFX: unsupported section @${parts[i]}`);
    sections[parts[i]] = parts[i + 1];
  }
  // 8M values, REAPER's default
  const fx = new Function('mem', 'gmem', compile(sections))(new Float64Array(1 << 23), gmem) as {
    start(srate: number, sliders: Record<string, number>): void;
    run(count: number, left: Signal, right: Signal): void;
  };
  fx.start(srate, { ...defaults, ...sliders });
  return { play: (seconds, left, right = left) => fx.run(Math.round(seconds * srate), left, right) };
}

/** A sine at `db` dBFS (peak) */
export const sine = (db: number, hz = 997, srate = 48000): Signal => {
  const amp = 10 ** (db / 20);
  return (n) => amp * Math.sin((2 * Math.PI * hz * n) / srate);
};

export const silence: Signal = () => 0;
