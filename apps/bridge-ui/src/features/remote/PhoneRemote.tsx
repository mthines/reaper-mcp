import { useState } from 'react';
import { encode } from 'uqr';
import { Toggle } from '../../components/index.js';
import { track } from '../../lib/analytics.js';
import type { PhoneRemoteStatus } from '../../lib/status.js';
import type { BridgeAction } from '../../lib/update.js';
import styles from './PhoneRemote.module.css';

export type PhoneRemoteAction = Extract<BridgeAction, 'remoteon' | 'remoteoff' | 'remotepair'>;

const NETWORK_NAME = { name: 'Any Wi-Fi or hotspot you share (always the same address)', network: 'This Wi-Fi or hotspot', tailscale: 'Anywhere (Tailscale)' } as const;

/** Settings → Phone remote: turns the phone's server on, and shows what a phone needs to pair with it */
export function PhoneRemote({ remote, onRequest }: { remote: PhoneRemoteStatus; onRequest: (action: PhoneRemoteAction) => void }) {
  return (
    <div className={styles.group}>
      <h3>Phone remote</h3>
      <Toggle
        label="Control REAPER from your phone"
        hint="See the song, move around in it and listen, on your phone’s browser. Devices on your network can reach it while this is on, and only paired ones can use it. Turning it off forgets every paired phone. Persists."
        on={remote.on}
        onChange={(on) => {
          track({ name: 'setting_changed', setting: 'phone_remote', enabled: on, source: 'settings' });
          onRequest(on ? 'remoteon' : 'remoteoff');
        }}
      />
      {remote.on && remote.running && <Pair remote={remote} onNewCode={() => onRequest('remotepair')} />}
      {remote.on && !remote.running && (remote.error ? (
        <div className={styles.failed} role="alert">
          <p>{remote.error}</p>
          <button className="btn btn-sm" onClick={() => onRequest('remoteon')}>Try again</button>
        </div>
      ) : <p className={styles.hint} role="status">Starting…</p>)}
    </div>
  );
}

function Pair({ remote, onNewCode }: { remote: PhoneRemoteStatus; onNewCode: () => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const addresses = Array.isArray(remote.urls) ? remote.urls : []; // Lua writes an empty list as {}
  const address = addresses.find((a) => a.url === picked) ?? addresses[0];
  const phones = remote.phones ?? 0;
  return (
    <div className={styles.pair}>
      {!address && <p className={styles.hint}>This computer is on no network a phone can reach. Join the same Wi-Fi as your phone, or the phone’s hotspot.</p>}
      {address && remote.code && <QrCode text={`${address.url}#code=${remote.code}`} />}
      {address && (
        <fieldset className={styles.addresses}>
          <legend>Open on your phone</legend>
          {addresses.map((a) => (
            <label key={a.url} className={styles.address}>
              <input type="radio" name="phone-address" checked={a === address} onChange={() => setPicked(a.url)} />
              <span>{NETWORK_NAME[a.kind]}<span className="mono">{a.url}</span></span>
            </label>
          ))}
        </fieldset>
      )}
      <div className={styles.code}>
        {remote.code ? (
          <div>
            <div className={styles.hint}>Pairing code, for one phone within 10 minutes</div>
            <output className={styles.codeText} aria-label="Pairing code">{remote.code}</output>
          </div>
        ) : (
          <div className={styles.hint}>The pairing code was used or has expired.</div>
        )}
        <button className="btn btn-sm" onClick={onNewCode}>New code</button>
      </div>
      <p className={styles.hint}>{phones === 0 ? 'No phone is paired yet.' : phones === 1 ? '1 phone is paired.' : `${phones} phones are paired.`}</p>
    </div>
  );
}

/** Dark on light, whatever the page's theme: many cameras read no inverted code */
function QrCode({ text }: { text: string }) {
  const { size, data } = encode(text, { border: 3 });
  const path = data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ''))).join('');
  return (
    <svg className={styles.qr} viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" role="img" aria-label="QR code that opens the Navigator on your phone" data-text={text}>
      <path d={path} />
    </svg>
  );
}
