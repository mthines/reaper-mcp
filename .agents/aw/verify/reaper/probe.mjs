#!/usr/bin/env node
// The live-REAPER witness's probe (verify.yml, driver: command). Run by aw-verify's custom-verify.mjs from the repo root,
// after setup.sh started the second REAPER (instance "aw-verify") on an empty scratch project.
//
// Drives this checkout's built server (dist/.../main.js serve) through a Node MCP client, against that instance only,
// then writes the fixed output contract into $AW_VERIFY_OUT: probes.jsonl (one row per criterion), findings.jsonl, and the
// evidence files the rows cite. A criterion's target names its check: render-vs-live, state-restored, no-modal-focus.
//
//   node .agents/aw/verify/reaper/probe.mjs --self-test     # the pure parts (parsing, comparison, snapshots), no REAPER
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const INSTANCE = "aw-verify";
const TOLERANCE_LU = 1.0; // a live reading and a render of the same range agreed to 0.06 LU on a plain track; 1 LU is far below the 6 LU the bug adds
const CHECKS = ["dry-read-lanes", "render-vs-live", "state-restored", "no-modal-focus"];
// Tone bursts the fixture puts on the lane that plays and on the lane that does not. The expected answer of a read is
// where the playing lane's bursts are: known from how the files are written, never from what the product returns.
export const PLAYED_BURSTS = [0.5, 1.5, 2.5, 3.5];
export const SILENT_BURSTS = [1.0, 2.0, 3.0];
const ONSET_TOLERANCE_S = 0.06;
const iso = () => new Date().toISOString().replace(/\.\d+Z$/, "Z");

// ─────────────── Pure parts ───────────────

// A tool answers JSON, then sometimes a "Bridge page (before/after view): <url>" line.
export function parseResult(text) {
  const body = String(text ?? "").split("\nBridge page")[0].trim();
  try { return JSON.parse(body); } catch { return { text: body }; }
}
const list = (x, ...keys) => (Array.isArray(x) ? x : keys.map((k) => x?.[k]).find(Array.isArray) ?? []);

// What "the project is the same" means: the facts a measurement or render must not change.
export function snapshotOf({ info, tracks, items, lanes }) {
  const pick = (o, ks) => Object.fromEntries(ks.map((k) => [k, o?.[k] ?? null]));
  return {
    project: pick(info, ["trackCount", "tempo", "cursorPosition", "isPlaying", "isRecording", "timeSignatureNumerator", "timeSignatureDenominator"]),
    tracks: list(tracks, "tracks").map((t) => pick(t, ["index", "name", "fxCount", "volume", "pan", "mute", "solo", "sendCount", "receiveCount"])),
    items: Object.fromEntries(Object.entries(items).map(([i, v]) => [i, list(v, "items").map((m) => pick(m, ["position", "length", "name"]))])),
    lanes: Object.fromEntries(Object.entries(lanes).map(([i, v]) => [i, { fixedLanes: v?.fixedLanes ?? null, lanes: list(v, "lanes").map((l) => ({ lane: l.lane, plays: l.plays, items: list(l, "items").length })) }])),
  };
}

// Every difference between two snapshots, as `path: before → after`.
export function diffSnapshots(a, b, path = "") {
  if (a === b) return [];
  if (a && b && typeof a === "object" && typeof b === "object") {
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => diffSnapshots(a[k], b[k], path ? `${path}.${k}` : k));
  }
  if (typeof a === "number" && typeof b === "number" && Math.abs(a - b) < 1e-6) return [];
  return [`${path}: ${JSON.stringify(a)} → ${JSON.stringify(b)}`];
}

// The integrated loudness a live measure_tracks reading and an analyze_track_offline render report.
export const liveLufs = (r, trackIndex) => list(r, "tracks").find((t) => t.trackIndex === trackIndex)?.lufs?.integrated;
export const renderLufs = (r) => r?.loudness?.integratedLufs;

// dry-read-lanes: a dry read (detect_transients) of the lane track hears the lane that plays and nothing of the lane that does not.
export function judgeDryRead({ detected, played = PLAYED_BURSTS, silent = SILENT_BURSTS, tolerance = ONSET_TOLERANCE_S }) {
  const near = (t, list) => list.some((x) => Math.abs(x - t) <= tolerance);
  const heardSilent = detected.filter((t) => near(t, silent));
  const missed = played.filter((x) => !near(x, detected));
  const stray = detected.filter((t) => !near(t, played) && !near(t, silent));
  const evidence = { played_bursts: played, silent_lane_bursts: silent, detected_onsets: detected, tolerance_s: tolerance, heard_from_silent_lane: heardSilent, missed_from_playing_lane: missed, stray };
  if (heardSilent.length) return { result: "fail", observed: `the read heard ${heardSilent.length} onset${heardSilent.length === 1 ? "" : "s"} of the lane that does not play (at ${heardSilent.map((t) => t.toFixed(2)).join(", ")} s); it returned ${detected.length}, the playing lane has ${played.length}`, expected: `only the playing lane's ${played.length} onsets (${played.join(", ")} s)`, evidence };
  if (missed.length || stray.length) return { result: "fail", observed: `the read returned ${detected.length} onsets (${detected.map((t) => t.toFixed(2)).join(", ")} s); missed ${missed.join(", ") || "none"}, unexplained ${stray.map((t) => t.toFixed(2)).join(", ") || "none"}`, expected: `the playing lane's ${played.length} onsets (${played.join(", ")} s)`, evidence };
  return { result: "pass", evidence };
}

// render-vs-live: the control track calibrates the setup; the lane track is the claim.
export function compareRenderLive({ control, lanes, lanePlays }) {
  const delta = (x) => (typeof x.live === "number" && typeof x.render === "number" ? +(x.render - x.live).toFixed(2) : null);
  const c = { ...control, delta: delta(control) };
  const l = { ...lanes, delta: delta(lanes) };
  const evidence = { tolerance_lu: TOLERANCE_LU, control: c, lanes: l, lane_play_states: lanePlays };
  if (c.delta === null || l.delta === null) return { result: "fail", observed: "a loudness reading is missing from a tool answer", evidence };
  if (typeof c.live === "number" && typeof l.live === "number" && Math.abs(l.live - c.live) > TOLERANCE_LU) return { result: "skipped", reason: `the lane that does not play is audible live (the lane track reads ${l.live} LUFS, the plain track with the same audio ${c.live}), so the fixture is not what it claims`, evidence };
  const playing = lanePlays.filter((p) => p !== "off");
  if (!lanePlays.includes("off") || playing.length !== 1) return { result: "skipped", reason: `the fixture is not one playing lane beside a silent one (${lanePlays.join(",")})`, evidence };
  if (Math.abs(c.delta) > TOLERANCE_LU) return { result: "skipped", reason: `calibration failed: the plain control track reads ${c.delta} LU apart live and rendered, so this setup cannot tell`, evidence };
  if (Math.abs(l.delta) > TOLERANCE_LU) return { result: "fail", observed: `the fixed-lane track renders ${l.delta} LU away from its live reading (${l.render} vs ${l.live} LUFS); the control track agrees to ${c.delta} LU`, evidence };
  return { result: "pass", evidence };
}

// Only a check a criterion's target names writes anything: an evidence file, a probe row, or a finding (a finding only for a failure).
export const requestedChecks = (criteria) => CHECKS.filter((c) => criteria.some((x) => x.target === c));
export function outputsFor({ check, r, wanted, window, surface, file, findingId }) {
  if (!wanted.includes(check)) return { row: null, finding: null };
  const row = { result: r.result, window_start: window[0], window_end: window[1], evidence: [file], ...(r.reason ? { reason: r.reason } : {}), measured: r.evidence };
  const finding = r.result === "fail" ? { id: findingId, kind: "functional", severity: "high", source: check, surface, observed: r.observed, expected: r.expected, evidence: [file], in_scope: true, status: "open" } : null;
  return { row, finding };
}

// no-modal-focus: the bridge answers and is alive, and the instance did not take the frontmost app. A person switching to another
// app during the run is not a failure, so only the instance's own bundle id as the frontmost app afterwards fails; both apps are evidence.
export function judgeNoModalFocus({ answered, age, frontBefore, frontAfter, instanceId }) {
  const focusMeasured = typeof instanceId === "string" && typeof frontAfter === "string";
  const problems = [];
  if (answered === null || answered > 3) problems.push(`the bridge did not answer within 3 s (${answered === null ? "no answer" : answered.toFixed(1) + " s"}): a modal dialog may hold it`);
  if (age === null || age > 5) problems.push(`the bridge heartbeat is ${age === null ? "missing" : age.toFixed(1) + " s old"}`);
  // Focus the instance already held before the workload cannot be blamed on it: nothing to judge.
  const alreadyFront = focusMeasured && frontBefore === instanceId;
  if (focusMeasured && !alreadyFront && frontAfter === instanceId) problems.push(`the instance took the frontmost app (${frontBefore} → ${frontAfter})`);
  const evidence = { bridge_answer_seconds: answered, heartbeat_age_seconds: age, frontmost_before: frontBefore, frontmost_after: frontAfter, instance_bundle_id: instanceId };
  if (problems.length) return { result: "fail", observed: problems.join("; "), expected: "a responsive bridge, and the instance not the frontmost app", evidence };
  if (alreadyFront) return { result: "skipped", reason: "the instance was already the frontmost app before the workload, so the run cannot tell whether it took focus", evidence };
  if (!focusMeasured) return { result: "skipped", reason: "the frontmost app cannot be read on this host (needs macOS lsappinfo and a GUI session); the bridge answered and its heartbeat is fresh", evidence };
  return { result: "pass", evidence };
}

// The probe adds tracks, so it runs only in the empty scratch project setup.sh opened: a person's project must never get a fixture.
export function judgeScratch(info) {
  const name = String(info?.name ?? info?.path ?? "");
  const evidence = { project_name: info?.name ?? null, project_path: info?.path ?? null, track_count: info?.trackCount ?? null };
  if (info?.trackCount === 0 && name.endsWith("scratch.rpp")) return { ok: true, evidence };
  return { ok: false, reason: `refusing to add a fixture: the open project is ${name || "unnamed"} with ${info?.trackCount ?? "an unknown number of"} tracks, not the empty scratch.rpp`, evidence };
}

// ─────────────── The instance and the MCP client ───────────────

const instancesRoot = () => process.env.REAPER_MCP_INSTANCES_DIR || join(homedir(), ".reaper-mcp", "instances");

function instanceInfo() {
  const file = join(instancesRoot(), INSTANCE, "instance.json");
  if (!existsSync(file)) throw new Error(`no instance ${INSTANCE} (setup.sh starts it)`);
  const info = JSON.parse(readFileSync(file, "utf8"));
  // Never drive a REAPER that is not the witness's own: the person's resource folder is not under instances/aw-verify/.
  if (!String(info.resourcePath).includes(`/instances/${INSTANCE}/`)) throw new Error(`refusing: ${info.resourcePath} is not the ${INSTANCE} instance's resource folder`);
  return info;
}

// `lsappinfo info -only bundleid <asn>` prints `"CFBundleIdentifier"="com.x.y"`.
export const bundleIdOf = (text) => String(text ?? "").match(/"CFBundleIdentifier"="([^"]+)"/)?.[1] ?? null;
const frontApp = () => {
  if (process.platform !== "darwin") return null;
  const asn = spawnSync("lsappinfo", ["front"], { encoding: "utf8" }).stdout.trim();
  if (!asn.startsWith("ASN:")) return null;
  return bundleIdOf(spawnSync("lsappinfo", ["info", "-only", "bundleid", asn], { encoding: "utf8" }).stdout);
};

const heartbeatAgeSeconds = (info) => {
  try { return (Date.now() - JSON.parse(readFileSync(join(info.resourcePath, "Scripts", "mcp_bridge_data", "heartbeat.json"), "utf8")).timestamp) / 1000; } catch { return null; }
};

// 16-bit mono WAV of `seconds`; sampleAt(i, sr) is the sample as a fraction of full scale.
function writeWav(path, sampleAt, seconds = 6, sr = 48000) {
  const n = sr * seconds;
  const b = Buffer.alloc(44 + n * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(32767 * sampleAt(i, sr)), 44 + i * 2);
  writeFileSync(path, b);
}
// A decaying 150 ms tone burst (0.04 s time constant) starting at each time, silence between.
const writeBursts = (path, times, amp, hz) => writeWav(path, (i, sr) => {
  for (const t0 of times) { const k = i - Math.round(t0 * sr); if (k >= 0 && k < sr * 0.15) return amp * Math.exp(-k / (sr * 0.04)) * Math.sin((2 * Math.PI * hz * k) / sr); }
  return 0;
});
const writeTone = (path, amp, hz) => writeWav(path, (i, sr) => amp * Math.sin((2 * Math.PI * hz * i) / sr));

async function connect(info) {
  const req = createRequire(join(process.cwd(), "package.json"));
  const sdk = (p) => import(pathToFileURL(req.resolve(`@modelcontextprotocol/sdk/${p}`)).href);
  const { Client } = await sdk("client/index.js");
  const { StdioClientTransport } = await sdk("client/stdio.js");
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [join(process.cwd(), "dist", "apps", "reaper-mcp-server", "main.js"), "serve"],
    stderr: "ignore",
    env: { ...process.env, REAPER_MCP_TELEMETRY: "off", REAPER_RESOURCE_PATH: info.resourcePath, REAPER_WEB_PORT: String(info.port), REAPER_MCP_INSTANCE: info.name },
  });
  const client = new Client({ name: "aw-verify-reaper", version: "1" });
  await client.connect(transport);
  const call = async (name, args = {}) => {
    const r = await client.callTool({ name, arguments: args });
    const text = (r.content ?? []).map((c) => c.text).join("\n");
    if (r.isError) throw new Error(`${name}: ${text.slice(0, 300)}`);
    return parseResult(text);
  };
  return { call, close: () => client.close() };
}

// ─────────────── The run ───────────────

async function main() {
  const out = process.env.AW_VERIFY_OUT;
  if (!out) throw new Error("AW_VERIFY_OUT is not set: run this through custom-verify.mjs");
  const criteria = JSON.parse(readFileSync(process.env.AW_VERIFY_CRITERIA, "utf8"));
  const prefix = process.env.AW_VERIFY_FINDING_PREFIX || "REAPER";
  const info = instanceInfo();
  mkdirSync(out, { recursive: true });
  const { call, close } = await connect(info);
  const rows = {};
  let findingN = 0;
  const wanted = requestedChecks(criteria);
  const finish = (check, r, window, surface) => {
    const file = join(out, `${check}.json`);
    const { row, finding } = outputsFor({ check, r, wanted, window, surface, file, findingId: `${prefix}-${findingN + 1}` });
    if (!row) return;
    writeFileSync(file, JSON.stringify(r.evidence, null, 2) + "\n");
    rows[check] = row;
    if (finding) { findingN++; appendFileSync(join(out, "findings.jsonl"), JSON.stringify(finding) + "\n"); }
  };
  const writeProbes = () => {
    const stamp = iso();
    for (const c of criteria) {
      const row = rows[c.target];
      const base = { id: c.id, window_start: stamp, window_end: stamp };
      appendFileSync(join(out, "probes.jsonl"), JSON.stringify(row ? { id: c.id, ...row } : { ...base, result: "skipped", reason: `no check named ${c.target} (checks: ${CHECKS.join(", ")})`, evidence: [] }) + "\n");
    }
  };
  const scratch = judgeScratch(await call("get_project_info").catch(() => null));
  if (!scratch.ok) {
    const now = iso();
    for (const check of wanted) finish(check, { result: "skipped", reason: scratch.reason, evidence: scratch.evidence }, [now, now], "cli:get_project_info");
    await close().catch(() => undefined);
    writeProbes();
    return;
  }
  try {
    // Fixture: a fixed-lane track whose lane 0 holds bursts that never play (a comp of its last second, which is silent,
    // is the lane that plays, and the playing bursts are added to that lane), and a plain control track with the playing
    // bursts only. A reader that ignores lane play states hears the silent lane's bursts too.
    writeBursts(join(out, "played.wav"), PLAYED_BURSTS, 0.5, 880);
    writeBursts(join(out, "silent-lane.wav"), SILENT_BURSTS, 0.5, 1320);
    const lanesTrack = (await call("add_track", { name: "lanes" })).index;
    await call("insert_audio_file", { trackIndex: lanesTrack, filePath: join(out, "silent-lane.wav"), position: 0 });
    await call("set_track_lanes", { track: lanesTrack, fixedLanes: true, laneCount: 2 });
    await call("comp_lanes", { track: lanesTrack, ranges: [{ start: 5, end: 6, lane: 0 }] });
    await call("insert_audio_file", { trackIndex: lanesTrack, filePath: join(out, "played.wav"), position: 0 });
    // The same shape with steady tones, for a loudness comparison that does not depend on where a burst falls in a window:
    // the lane that does not play holds a louder tone, whose last second is the comp the playing lane starts from.
    writeTone(join(out, "tone-quiet.wav"), 0.063, 440);
    writeTone(join(out, "tone-loud.wav"), 0.25, 440);
    const toneLanes = (await call("add_track", { name: "lanes-tone" })).index;
    await call("insert_audio_file", { trackIndex: toneLanes, filePath: join(out, "tone-loud.wav"), position: 0 });
    await call("set_track_lanes", { track: toneLanes, fixedLanes: true, laneCount: 2 });
    await call("comp_lanes", { track: toneLanes, ranges: [{ start: 5, end: 6, lane: 0 }] });
    await call("insert_audio_file", { trackIndex: toneLanes, filePath: join(out, "tone-quiet.wav"), position: 0 });
    const controlTrack = (await call("add_track", { name: "control" })).index;
    await call("insert_audio_file", { trackIndex: controlTrack, filePath: join(out, "tone-quiet.wav"), position: 0 });
    const snap = async () => {
      const tracks = await call("list_tracks");
      const idx = list(tracks, "tracks").map((t) => t.index);
      const items = {}; const lanes = {};
      for (const i of idx) items[i] = await call("list_media_items", { trackIndex: i });
      for (const i of [lanesTrack, toneLanes]) lanes[i] = await call("get_track_lanes", { track: i });
      return snapshotOf({ info: await call("get_project_info"), tracks, items, lanes });
    };
    const before = await snap();
    const frontBefore = frontApp();

    // The dry read comes first: a render of the same range would sit in the render cache and answer it.
    const d1 = iso();
    const lanePlays = list(await call("get_track_lanes", { track: lanesTrack }), "lanes").map((l) => l.plays);
    const dry = await call("detect_transients", { trackIndex: lanesTrack, startTime: 0, endTime: 4 });
    const detected = list(dry, "transients").map((x) => x.time).filter((x) => typeof x === "number");
    const rd = judgeDryRead({ detected });
    if (rd.result === "pass" && !(lanePlays.includes("off") && lanePlays.filter((x) => x !== "off").length === 1)) { rd.result = "skipped"; rd.reason = `the fixture is not one playing lane beside a silent one (${lanePlays.join(",")})`; }
    finish("dry-read-lanes", rd, [d1, iso()], "cli:detect_transients");

    // The workload the other checks judge: a live reading and an offline read of the same four seconds of each track.
    const t1 = iso();
    const live = {};
    const render = {};
    for (const i of [controlTrack, toneLanes]) live[i] = liveLufs(await call("measure_tracks", { trackIndices: [i], metrics: ["lufs"], durationSeconds: 4, startPosition: 0 }), i);
    for (const i of [controlTrack, toneLanes]) render[i] = renderLufs(await call("analyze_track_offline", { trackIndex: i, startTime: 0, endTime: 4 }));
    const t2 = iso();
    const r1 = compareRenderLive({ control: { live: live[controlTrack], render: render[controlTrack] }, lanes: { live: live[toneLanes], render: render[toneLanes] }, lanePlays: list(await call("get_track_lanes", { track: toneLanes }), "lanes").map((l) => l.plays) });
    finish("render-vs-live", { ...r1, expected: `a render within ${TOLERANCE_LU} LU of the live reading` }, [t1, t2], "cli:analyze_track_offline");

    const after = await snap();
    const changes = diffSnapshots(before, after);
    finish("state-restored", { result: changes.length ? "fail" : "pass", observed: `the project changed: ${changes.slice(0, 6).join("; ")}`, expected: "the same tracks, items, lane play states, effect counts and transport as before", evidence: { before, after, changes } }, [t2, iso()], "cli:measure_tracks");

    const t4 = iso();
    const asked = Date.now();
    let answered = null;
    try { await call("get_project_info"); answered = (Date.now() - asked) / 1000; } catch { /* the bridge is held */ }
    const age = heartbeatAgeSeconds(info);
    const frontAfter = frontApp();
    finish("no-modal-focus", judgeNoModalFocus({ answered, age, frontBefore, frontAfter, instanceId: info.bundleId }), [t4, iso()], "cli:reaper-mcp");
  } finally {
    await close().catch(() => undefined);
  }
  writeProbes();
}

// ─────────────── Self-test ───────────────

// teardown.sh run in a temp folder against a stub build (no REAPER, no dist, no real HOME): `instance stop` does nothing and
// `instance remove` deletes the instance folder under the same root the server reads.
const STUB_MAIN = `const fs = require("fs"), path = require("path"), os = require("os");
const root = process.env.REAPER_MCP_INSTANCES_DIR || path.join(os.homedir(), ".reaper-mcp", "instances");
if (process.argv[2] === "instance" && process.argv[3] === "remove") fs.rmSync(path.join(root, process.argv[4]), { recursive: true, force: true });
`;
// With `processes`, two long sleeps run under the instance's private app path: one whose command line starts with it (what the
// instance's REAPER looks like) and one that only carries it as an argument (a shell, an editor). Only the first may be ended.
const startBackground = (args) => Number(spawnSync("sh", ["-c", '"$@" >/dev/null 2>&1 & echo $!', "sh", ...args], { encoding: "utf8" }).stdout.trim());
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
function runTeardown({ instancesDir, processes = false }) {
  const home = mkdtempSync(join(tmpdir(), "aw-teardown-"));
  try {
    const root = instancesDir ? join(home, instancesDir) : join(home, ".reaper-mcp", "instances");
    mkdirSync(join(root, INSTANCE), { recursive: true });
    mkdirSync(join(home, "dist", "apps", "reaper-mcp-server"), { recursive: true });
    writeFileSync(join(home, "dist", "apps", "reaper-mcp-server", "main.js"), STUB_MAIN);
    const app = join(root, INSTANCE, "REAPER.app", "Contents", "MacOS", "REAPER");
    let real = 0, decoy = 0;
    if (processes) {
      mkdirSync(dirname(app), { recursive: true });
      symlinkSync("/bin/sleep", app);
      real = startBackground([app, "30"]);
      decoy = startBackground(["sh", "-c", 'sleep 60; :', app]);
    }
    const env = { ...process.env, HOME: home };
    delete env.REAPER_MCP_INSTANCES_DIR;
    if (instancesDir) env.REAPER_MCP_INSTANCES_DIR = root;
    const r = spawnSync("sh", [fileURLToPath(new URL("./teardown.sh", import.meta.url))], { cwd: home, env, encoding: "utf8" });
    const result = { status: r.status, removed: !existsSync(join(root, INSTANCE)), appEnded: !alive(real), decoyAlive: alive(decoy) };
    if (decoy && alive(decoy)) process.kill(decoy);
    if (real && alive(real)) process.kill(real);
    return result;
  } finally { rmSync(home, { recursive: true, force: true }); }
}

function selfTest() {
  let pass = 0, fail = 0;
  const t = (name, cond) => { if (cond) pass++; else { fail++; console.error(`FAIL ${name}`); } };
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  t("a tool answer with the bridge-page line parses", eq(parseResult('{"a":1}\nBridge page (before/after view): http://x'), { a: 1 }));
  t("a non-JSON answer is kept as text", parseResult("nope").text === "nope");
  t("a bundle id is read from lsappinfo output", bundleIdOf('"CFBundleIdentifier"="com.ampcode.amp.macos"') === "com.ampcode.amp.macos" && bundleIdOf("") === null);
  t("live and render readings are found", liveLufs({ tracks: [{ trackIndex: 2, lufs: { integrated: -20 } }] }, 2) === -20 && renderLufs({ loudness: { integratedLufs: -21 } }) === -21);
  t("the playing lane's onsets alone pass", judgeDryRead({ detected: [0.4989, 1.4989, 2.4989, 3.4989] }).result === "pass");
  const leaked = judgeDryRead({ detected: [0.4998, 0.9997, 1.4998, 1.9997, 2.4998, 2.9997, 3.4998] });
  t("✗ the onsets of the lane that does not play fail, and name where", leaked.result === "fail" && leaked.evidence.heard_from_silent_lane.length === 3 && /3 onsets of the lane that does not play/.test(leaked.observed));
  t("✗ a missing playing onset fails", judgeDryRead({ detected: [0.5, 1.5, 2.5] }).result === "fail");
  t("✗ an onset nothing explains fails", judgeDryRead({ detected: [0.5, 1.5, 2.5, 3.5, 3.9] }).result === "fail");
  t("an onset just inside the tolerance of a playing burst passes, just outside fails", judgeDryRead({ detected: [0.55, 1.5, 2.5, 3.5] }).result === "pass" && judgeDryRead({ detected: [0.57, 1.5, 2.5, 3.5] }).result === "fail");
  const plays = ["off", "off", "exclusive"];
  const ok = { control: { live: -24.76, render: -24.7 }, lanes: { live: -24.76, render: -24.7 }, lanePlays: plays };
  t("agreeing readings pass", compareRenderLive(ok).result === "pass");
  t("✗ a render 6 LU louder than live (the lanes summed) fails", compareRenderLive({ ...ok, lanes: { live: -24.76, render: -18.7 } }).result === "fail");
  t("✗ a render 6 LU quieter than live fails too", compareRenderLive({ ...ok, lanes: { live: -24.76, render: -30.8 } }).result === "fail");
  t("a drift just inside the tolerance passes, just outside fails", compareRenderLive({ ...ok, lanes: { live: -24, render: -24.9 } }).result === "pass" && compareRenderLive({ ...ok, lanes: { live: -24, render: -25.1 } }).result === "fail");
  t("a control track that disagrees makes the run skip, not fail", compareRenderLive({ ...ok, control: { live: -24, render: -18 } }).result === "skipped");
  t("a silent lane that is audible live makes the run skip", compareRenderLive({ ...ok, control: { live: -30, render: -30 }, lanes: { live: -24, render: -24 } }).result === "skipped");
  t("a fixture with no silent lane is skipped", compareRenderLive({ ...ok, lanePlays: ["exclusive"] }).result === "skipped");
  t("a missing reading is a failure, never a pass", compareRenderLive({ ...ok, lanes: { live: -24, render: undefined } }).result === "fail");
  const snap = { info: { trackCount: 2, tempo: 120, cursorPosition: 0 }, tracks: [{ index: 0, name: "a", fxCount: 0 }], items: { 0: [{ position: 0, length: 6, name: "x" }] }, lanes: { 0: { fixedLanes: true, lanes: [{ lane: 0, plays: "off", items: [1] }] } } };
  const a = snapshotOf(snap);
  t("identical snapshots differ nowhere", diffSnapshots(a, snapshotOf(snap)).length === 0);
  const moved = snapshotOf({ ...snap, tracks: [{ index: 0, name: "a", fxCount: 1 }] });
  t("✗ a leftover meter effect is a difference", diffSnapshots(a, moved).some((d) => d.startsWith("tracks.0.fxCount: 0 → 1")));
  t("✗ a lane that changed play state is a difference", diffSnapshots(a, snapshotOf({ ...snap, lanes: { 0: { fixedLanes: true, lanes: [{ lane: 0, plays: "exclusive", items: [1] }] } } })).some((d) => d.includes("plays")));
  t("float noise is not a difference", diffSnapshots({ x: 0.5 }, { x: 0.5000000001 }).length === 0);
  const asked = [{ id: "AC-1", target: "state-restored" }, { id: "AC-2", target: "nope" }];
  t("only a check a criterion names is requested", eq(requestedChecks(asked), ["state-restored"]) && eq(requestedChecks([]), []));
  const failed = { result: "fail", observed: "o", expected: "e", evidence: { k: 1 } };
  const out = (check, r) => outputsFor({ check, r, wanted: requestedChecks(asked), window: ["a", "b"], surface: "s", file: "f.json", findingId: "REAPER-1" });
  t("✗ a failing check no criterion asked for writes no finding and no row", eq(out("dry-read-lanes", failed), { row: null, finding: null }));
  const named = out("state-restored", failed);
  t("a failing check a criterion names writes its row and an open finding", named.row.result === "fail" && named.finding.id === "REAPER-1" && named.finding.source === "state-restored" && named.finding.status === "open");
  t("a passing check a criterion names writes a row and no finding", out("state-restored", { result: "pass", evidence: {} }).finding === null);
  const scratchInfo = { name: "/tmp/out/scratch.rpp", path: "/tmp/out", trackCount: 0 };
  t("the empty scratch project is accepted", judgeScratch(scratchInfo).ok === true);
  t("✗ a project with tracks is refused", judgeScratch({ ...scratchInfo, trackCount: 3 }).ok === false && /3 tracks/.test(judgeScratch({ ...scratchInfo, trackCount: 3 }).reason));
  t("✗ an empty project that is not scratch.rpp is refused", judgeScratch({ ...scratchInfo, name: "/Users/x/song.rpp" }).ok === false && judgeScratch({ ...scratchInfo, name: "" }).ok === false);
  t("✗ an unreadable project info is refused", judgeScratch(null).ok === false && judgeScratch({ name: "scratch.rpp" }).ok === false);
  const focus = (o) => judgeNoModalFocus({ answered: 0.1, age: 1, frontBefore: "com.a", frontAfter: "com.a", instanceId: "com.reaper.aw", ...o });
  t("the same frontmost app, and a live bridge, pass", focus({}).result === "pass");
  const switched = focus({ frontAfter: "com.b" });
  t("a person switching apps during the run passes, and both apps are evidence", switched.result === "pass" && switched.evidence.frontmost_before === "com.a" && switched.evidence.frontmost_after === "com.b");
  const taken = focus({ frontAfter: "com.reaper.aw" });
  t("✗ the instance as the frontmost app afterwards fails", taken.result === "fail" && /took the frontmost app/.test(taken.observed));
  t("✗ a bridge that does not answer fails whatever is frontmost", focus({ answered: null }).result === "fail" && focus({ age: 9 }).result === "fail");
  t("a frontmost app that cannot be read skips when the bridge is fine", focus({ frontAfter: null }).result === "skipped" && focus({ frontBefore: null, frontAfter: "com.b" }).result === "pass");
  t("the instance already frontmost before the workload skips, never fails", focus({ frontBefore: "com.reaper.aw", frontAfter: "com.reaper.aw" }).result === "skipped");
  t("an unknown instance bundle id skips instead of passing vacuously", focus({ instanceId: null }).result === "skipped");
  if (process.platform !== "win32") {
    const custom = runTeardown({ instancesDir: "elsewhere/instances" });
    t("teardown removes an instance under REAPER_MCP_INSTANCES_DIR", custom.status === 0 && custom.removed);
    const home = runTeardown({});
    t("teardown removes an instance under the default folder", home.status === 0 && home.removed);
    const procs = runTeardown({ instancesDir: "elsewhere/instances", processes: true });
    t("teardown ends the process that runs from the instance's app path", procs.appEnded);
    t("✗ teardown leaves a process that only carries the app path as an argument", procs.decoyAlive);
  }
  console.log(`reaper probe self-test: ${pass} passed, ${fail} failed`);
  return fail ? 1 : 0;
}

const isMain = () => { try { return Boolean(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } };
if (isMain()) {
  if (process.argv.includes("--self-test")) process.exit(selfTest());
  main().catch((e) => { console.error(`reaper witness: ${e.message}`); process.exit(1); });
}
