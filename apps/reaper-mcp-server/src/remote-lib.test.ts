/**
 * The Phone remote switch (reaper/mcp_remote_lib.lua) in real Lua (wasmoon): what it starts, what it leaves on disk for the
 * server, and what it tells the page. The control token is the bridge's own check: bridge-status.test.ts.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LuaFactory, type LuaEngine } from 'wasmoon';

const LIB = readFileSync(join(__dirname, '../../../reaper/mcp_remote_lib.lua'), 'utf8');

let engine: LuaEngine | undefined;
afterEach(() => {
  engine?.global.close();
  engine = undefined;
});

async function start(saved = '') {
  const factory = new LuaFactory();
  await factory.mountFile('/lib/remote.lua', LIB);
  const l = await factory.createEngine();
  engine = l;
  l.global.set('SAVED', saved);
  await l.doString(`
    files, launched, wall, now = {}, 0, 1000, 0
    ext = { ["MCPBridge/cfg_remote"] = SAVED }
    persisted = nil
    remote = dofile("/lib/remote.lua")
    remote.init({
      api = {
        GetExtState = function(s, k) return ext[s .. "/" .. k] or "" end,
        SetExtState = function(s, k, v, persist) ext[s .. "/" .. k] = v; persisted = persist end,
      },
      section = "MCPBridge", dir = "/b/",
      read_file = function(p) return files[p] end,
      write_file = function(p, text) files[p] = text end,
      remove = function(p) files[p] = nil end,
      decode = function(text)
        local at, code = text:match("^(%d+) (%w+)$")
        if not at then error("bad json") end
        return { at = tonumber(at), code = code ~= "USED" and code or nil, codeExpires = code_expires, port = 8097, urls = { "http://192.168.1.5:8097" }, phones = 1 }
      end,
      clock = function() return wall end,
      launch = function(r) launched, run = launched + 1, r; return true end,
    })
    function tick(s) now = now + s; wall = wall + s; remote.poll(now) end
  `);
  return {
    run: (code: string) => l.doString(code),
    request: (action: string) => l.doString(`return remote.request("${action}", now)`),
    status: () => l.doString('return remote.status()') as Promise<Record<string, unknown>>,
    launched: () => l.doString('return launched') as Promise<number>,
    has: (file: string) => l.doString(`return files["/b/${file}"] ~= nil`) as Promise<boolean>,
  };
}

describe('phone remote switch', () => {
  it('starts nothing until it is turned on', async () => {
    const s = await start();
    await s.run('for _ = 1, 200 do tick(1) end');
    expect(await s.launched()).toBe(0);
    expect(await s.status()).toEqual({ on: false });
  });

  it('starts the server when turned on, remembers it, and reports the address once the server is up', async () => {
    const s = await start();
    expect(await s.request('remoteon')).toBe(true);
    expect(await s.launched()).toBe(1);
    expect(await s.has('remote.on')).toBe(true);
    expect(await s.run('return persisted')).toBe(true);
    expect(await s.status()).toMatchObject({ on: true, running: false });
    await s.run('files["/b/remote.json"] = (wall * 1000) .. " ABCD2345"; tick(2)');
    expect(await s.status()).toMatchObject({ on: true, running: true, code: 'ABCD2345', urls: ['http://192.168.1.5:8097'] });
  });

  it('turning it on twice starts one server', async () => {
    const s = await start();
    await s.request('remoteon');
    await s.run('files["/b/remote.json"] = (wall * 1000) .. " ABCD2345"');
    await s.request('remoteon');
    expect(await s.launched()).toBe(1);
  });

  it('names every start anew, so a server from before the switch was turned off knows it is not the one', async () => {
    const s = await start();
    await s.request('remoteon');
    const first = await s.run('return files["/b/remote.on"]');
    await s.request('remoteoff');
    await s.request('remoteon');
    expect(await s.launched()).toBe(2);
    expect(await s.run('return files["/b/remote.on"]')).not.toBe(first);
    expect(await s.run('return files["/b/remote.on"] == run')).toBe(true);
  });

  it('starts again with the bridge while it stays on', async () => {
    const s = await start('1');
    await s.run('tick(1)');
    expect(await s.launched()).toBe(1);
  });

  it('replaces a server from before the bridge started, which may be an older version, once and without showing its code', async () => {
    const s = await start('1');
    const answers = (code: string) => `files["/b/remote.json"] = (wall * 1000) .. " ${code}"`;
    await s.run(`files["/b/remote.on"] = "before"; ${answers('OLDC2345')}; tick(1)`);
    expect(await s.launched()).toBe(1);
    expect(await s.run('return files["/b/remote.on"] == run and run ~= "before"')).toBe(true); // the old one stops on reading this
    await s.run(`${answers('OLDC2345')}; tick(1)`); // its last write can land after its file was removed
    expect((await s.status())['code']).toBeUndefined();
    await s.run(`for _ = 1, 100 do ${answers('NEWC2345')}; tick(1) end`);
    expect(await s.launched()).toBe(1);
    expect(await s.status()).toMatchObject({ running: true, code: 'NEWC2345' });
  });

  it('keeps the port of a server that did not save it yet (before 0.145), so a paired phone finds the new one', async () => {
    const s = await start('1');
    await s.run('files["/b/remote.json"] = (wall * 1000) .. " OLDC2345"; tick(1)');
    expect(await s.run('return files["/b/remote.port"]')).toBe('8097');
    const moved = await start('1');
    await moved.run('files["/b/remote.port"] = "8099"; files["/b/remote.json"] = (wall * 1000) .. " OLDC2345"; tick(1)');
    expect(await moved.run('return files["/b/remote.port"]')).toBe('8099'); // the one it saved is its own, this one was only taken for now
  });

  it('tells at once why the new server could not start, not that the one it replaced still runs', async () => {
    const s = await start('1');
    await s.run('files["/b/remote.json"] = (wall * 1000) .. " OLDC2345"; tick(1)');
    await s.run('files["/b/remote.log"] = "Phone remote could not start. Its page is missing from this install.\\n"; tick(1)');
    expect(await s.status()).toMatchObject({ on: true, running: false, error: 'Its page is missing from this install.' });
  });

  it('leaves a server started by hand alone while the switch is off', async () => {
    const s = await start();
    await s.run('files["/b/remote.on"] = "terminal-1"; for _ = 1, 5 do files["/b/remote.json"] = (wall * 1000) .. " ABCD2345"; tick(1) end');
    expect(await s.launched()).toBe(0);
    expect(await s.run('return files["/b/remote.on"]')).toBe('terminal-1');
  });

  it('starts a server that died again, but not in a tight loop', async () => {
    const s = await start('1');
    await s.run('tick(1); for _ = 1, 50 do tick(1) end');
    expect(await s.launched()).toBe(1);
    await s.run('for _ = 1, 20 do tick(1) end');
    expect(await s.launched()).toBe(2);
  });

  it('leaves the server alone when the computer wakes from sleep, and starts another only if it is really gone', async () => {
    const s = await start('1');
    const serverWrites = 'files["/b/remote.json"] = (wall * 1000) .. " ABCD2345"';
    await s.run(`for _ = 1, 70 do tick(1); ${serverWrites} end`);
    await s.run(`wall = wall + 3600; tick(1); ${serverWrites}; tick(1)`);
    expect(await s.launched()).toBe(1);
    expect(await s.status()).toMatchObject({ running: true });
    await s.run('wall = wall + 3600; for _ = 1, 20 do tick(1) end');
    expect(await s.launched()).toBe(2);
  });

  it('tells why the server could not start, and forgets it once one runs', async () => {
    const s = await start();
    await s.request('remoteon');
    await s.run(`files["/b/remote.log"] = "[reaper-mcp] Telemetry off\\nPhone remote could not start. Other programs use all of its ports.\\n"; tick(1)`);
    expect(await s.status()).toMatchObject({ on: true, running: false, error: 'Other programs use all of its ports.' });
    await s.run('for _ = 1, 65 do tick(1) end'); // it tries again by itself meanwhile
    expect(await s.launched()).toBe(2);
    expect((await s.status())['error']).toBe('Other programs use all of its ports.');
    await s.request('remoteon');
    await s.run('tick(1)');
    expect((await s.status())['error']).toBeUndefined();
    await s.run('files["/b/remote.json"] = (wall * 1000) .. " ABCD2345"; tick(1)');
    expect(await s.status()).toMatchObject({ running: true });
  });

  it('gives a hint when the server never says anything', async () => {
    const s = await start();
    await s.request('remoteon');
    await s.run('for _ = 1, 10 do tick(1) end');
    expect((await s.status())['error']).toBeUndefined();
    await s.run('for _ = 1, 10 do tick(1) end');
    expect((await s.status())['error']).toMatch(/did not start.*reaper-mcp setup/);
  });

  it('turning it off stops the server and forgets the paired phones', async () => {
    const s = await start('1');
    await s.run('files["/b/remote_phones.json"] = "x"; files["/b/remote.on"] = "1"; files["/b/remote.json"] = (wall * 1000) .. " ABCD2345"');
    await s.request('remoteoff');
    expect(await s.has('remote.on')).toBe(false);
    expect(await s.has('remote_phones.json')).toBe(false);
    await s.run('for _ = 1, 200 do tick(1) end');
    expect(await s.launched()).toBe(0);
    expect(await s.status()).toEqual({ on: false });
  });

  it('asks for a new pairing code only while it is on', async () => {
    const off = await start();
    await off.request('remotepair');
    expect(await off.has('remote.pair')).toBe(false);
    const on = await start('1');
    await on.request('remotepair');
    const first = await on.run('return files["/b/remote.pair"]');
    await on.request('remotepair');
    expect(await on.run('return files["/b/remote.pair"]')).not.toBe(first);
  });

  it('leaves other page requests to the bridge', async () => {
    const s = await start();
    expect(await s.request('update')).toBe(false);
  });

  describe('agent opens it', () => {
    const open = (s: Awaited<ReturnType<typeof start>>) => s.run('return remote.open(now)') as Promise<Record<string, unknown>>;
    /** The server's feed, as the fake decoder reads it: written now, with a code that lasts `left` seconds */
    const feed = (code: string, left = 600) => `files["/b/remote.json"] = (wall * 1000) .. " ${code}"; code_expires = (wall + ${left}) * 1000`;

    it('turns it on, remembered, and starts one server', async () => {
      const s = await start();
      expect(await open(s)).toMatchObject({ on: true, running: false });
      expect(await s.launched()).toBe(1);
      expect(await s.run('return persisted')).toBe(true);
      await s.run(`${feed('ABCD2345')}; tick(2)`);
      expect(await open(s)).toMatchObject({ running: true, code: 'ABCD2345' });
      expect(await s.launched()).toBe(1);
      expect(await s.has('remote.pair')).toBe(false);
    });

    it.each([
      ['was used', 'USED', 600],
      ['runs out within a minute', 'ABCD2345', 59],
      ['has just over a minute, which is under one by the time the tool looks', 'ABCD2345', 63],
    ])('asks for a new code when the last one %s', async (_what, code, left) => {
      const s = await start();
      await s.request('remoteon');
      await s.run(`${feed(code, left)}; tick(2)`);
      expect((await open(s))['code']).toBeUndefined(); // the old one stops working any moment
      expect(await s.has('remote.pair')).toBe(true);
      expect(await s.launched()).toBe(1);
      await s.run(`${feed('NEWC2345')}; tick(2)`);
      expect(await s.status()).toMatchObject({ code: 'NEWC2345' });
    });

    it('never hands out the code of a server from before the bridge started', async () => {
      const s = await start('1');
      await s.run(feed('OLDC2345'));
      expect((await open(s))['code']).toBeUndefined();
      expect(await s.launched()).toBe(1);
      await s.run(`${feed('NEWC2345')}; tick(1)`);
      expect(await open(s)).toMatchObject({ code: 'NEWC2345' });
      expect(await s.launched()).toBe(1);
    });

    it('waits for a server that is starting, and starts another once that one gave up', async () => {
      const s = await start();
      await open(s);
      await s.run('tick(1)');
      await open(s);
      expect(await s.launched()).toBe(1);
      await s.run('files["/b/remote.log"] = "Phone remote could not start. Other programs use all of its ports.\\n"; tick(1)');
      expect(await open(s)).toMatchObject({ running: false });
      expect(await s.launched()).toBe(2);
    });

    it('leaves a server alone that slept with the computer, and has a new code made for when it is back', async () => {
      const s = await start();
      await s.request('remoteon');
      await s.run(`${feed('ABCD2345')}; tick(1); now = now + 1; wall = wall + 3600`);
      await open(s);
      expect(await s.launched()).toBe(1);
      expect(await s.has('remote.pair')).toBe(true);
    });
  });
});

describe('the bridge page on a phone', () => {
  it('reads and writes the bridge’s own values in order, and keeps over a restart only what is asked', async () => {
    const s = await start();
    await s.run('ext["Other/status"] = "not ours"');
    const order = await s.run(`
      local r = remote.page_values({ { set = "status", value = "new" }, { get = "status" }, { set = "status", value = "newer", persist = true }, { get = "status" }, { get = "unset" } })
      local out = {}
      for _, v in ipairs(r.values) do out[#out + 1] = v.key .. "=" .. v.value end
      return table.concat(out, ",") .. "|" .. tostring(persisted) .. "|" .. ext["Other/status"]
    `);
    expect(order).toBe('status=new,status=newer,unset=|true|not ours');
    expect(await s.run('remote.page_values({ { set = "cfg_paused", value = "1" } }); return tostring(persisted)')).toBe('false');
  });

  it.each(['{ { set = "a", value = "1" }, { get = "no/slash" } }', '{ { set = "a", value = "1" }, { set = "b" } }', '{ { set = "a", value = "1" }, 5 }', 'nil'])('changes nothing for %s', async (ops) => {
    const s = await start();
    expect(await s.run(`local r, err = remote.page_values(${ops}); return tostring(r) .. tostring(err ~= nil) .. tostring(ext["MCPBridge/a"])`)).toBe('niltruenil');
  });
});
