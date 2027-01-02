import { useState } from 'react';
import { fetchText } from '../lib/fetch-text.js';
import { settingUrl, type BridgeSettings, type BridgeStatus, type SettingKey } from '../lib/status.js';
import { DEMO } from './demo-mode.js';

const SETTING_FIELD: Record<SettingKey, keyof BridgeSettings> = {
  cfg_paused: 'paused',
  cfg_readonly: 'readonly',
  cfg_open_on_start: 'openOnStart',
  cfg_dev: 'dev',
  cfg_autostart: 'autostart',
};

/**
 * Bridge settings as echoed in the status, with the user's last click applied on top until the
 * bridge confirms it (a poll takes up to 500ms, and the toggle shouldn't flicker back meanwhile).
 */
export function useSettings(status: BridgeStatus | null): [BridgeSettings | null, (key: SettingKey, on: boolean) => void] {
  const [pending, setPending] = useState<Partial<BridgeSettings>>({});
  const echoed = status?.settings ?? null;

  // Each new echo drops the clicks the bridge has confirmed (adjusted while rendering, as React suggests)
  const echoedKey = echoed && `${echoed.paused}/${echoed.readonly}/${echoed.openOnStart}/${echoed.dev}/${echoed.autostart}`;
  const [seenEcho, setSeenEcho] = useState(echoedKey);
  if (echoed && echoedKey !== seenEcho) {
    setSeenEcho(echoedKey);
    const left = Object.fromEntries(Object.entries(pending).filter(([k, v]) => echoed[k as keyof BridgeSettings] !== v));
    if (Object.keys(left).length !== Object.keys(pending).length) setPending(left);
  }

  const set = (key: SettingKey, on: boolean) => {
    setPending((p) => ({ ...p, [SETTING_FIELD[key]]: on }));
    if (DEMO) DEMO.set(key, on);
    // Not delivered (on a phone also: refused while REAPER is busy): the toggle goes back to what the bridge has
    else
      void fetchText(settingUrl(key, on)).then((body) => {
        if (body !== null) return;
        setPending((p) => {
          const rest = { ...p };
          delete rest[SETTING_FIELD[key]];
          return rest;
        });
      });
  };
  return [echoed ? { ...echoed, ...pending } : null, set];
}
