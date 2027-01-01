import { useState } from 'react';
import { attempt } from './remote.js';
import styles from './Navigator.module.css';

/** The code from the QR code's address (/phone#code=ABCD2345), which only this phone sees */
const codeInAddress = () => new URLSearchParams(location.hash.slice(1)).get('code') ?? '';

export function Pairing({ onPaired }: { onPaired: () => void }) {
  const [code, setCode] = useState(codeInAddress);
  const [error, setError] = useState<string | null>(null);
  const [pairing, setPairing] = useState(false);

  async function pair() {
    if (pairing) return;
    const typed = code.trim();
    if (!typed) return setError('Enter the code shown on the computer.');
    setPairing(true);
    setError(null);
    const answer = await attempt('/api/pair', { code: typed });
    setPairing(false);
    if (answer.error) return setError(answer.error.message);
    history.replaceState(null, '', location.pathname); // the code is used up
    onPaired();
  }

  return (
    <form
      className={styles.pairing}
      noValidate
      onSubmit={(ev) => {
        ev.preventDefault();
        void pair();
      }}
    >
      <h1>Pair this phone</h1>
      <p>On the computer, open the MCP Bridge page, then Settings → Phone remote. Scan the QR code there, or type the code below it.</p>
      <label htmlFor="pairing-code">Pairing code</label>
      <input
        id="pairing-code"
        className="mono"
        value={code}
        onChange={(ev) => setCode(ev.target.value)}
        autoComplete="off"
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        maxLength={64}
        aria-invalid={error !== null}
        aria-describedby={error ? 'pairing-error' : undefined}
      />
      {error && <p id="pairing-error" className={styles.fieldError} role="alert">{error}</p>}
      <button className={styles.primary} type="submit" disabled={pairing}>{pairing ? 'Pairing…' : 'Pair'}</button>
    </form>
  );
}
