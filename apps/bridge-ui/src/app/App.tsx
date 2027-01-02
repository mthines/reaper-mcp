import { useEffect, useMemo, useState } from 'react';
import { setUsageStats, startAnalytics, track, trackView, type UsageStatsState } from '../lib/analytics.js';
import { isBoolean, useUrlState } from '../lib/url-state.js';
import { liveness, pageTitle, type SettingKey, type Liveness } from '../lib/status.js';
import { livenessReporter } from '../lib/liveness-report.js';
import { AppCommands } from './AppCommands.js';
import { Header } from './Header.js';
import { Notices } from './Notices.js';
import { Offline } from './Offline.js';
import { BridgeBoundary } from './BridgeBoundary.js';
import { DEMO } from './demo-mode.js';
import { useBridgeFeed } from './useBridgeFeed.js';
import { CloseNotice } from './CloseNotice.js';
import { useCloseWithReaper } from './useCloseWithReaper.js';
import { useChangelogReadTime } from './useChangelogReadTime.js';
import { useBridgeRequest } from './useBridgeRequest.js';
import { useErrorNotifications } from './useErrorNotifications.js';
import { useHistory } from './useHistory.js';
import { useSettings } from './useSettings.js';
import { useFlag, useFlagRows } from './useFlag.js';
import { useSharedFlags } from './useSharedFlags.js';
import { DISCORD_URL, REPO_URL, guideUrl, hereUrl } from '../lib/links.js';
import { load, save } from '../lib/storage.js';
import { useNow } from '../lib/useNow.js';
import { deriveSeries } from '../lib/log.js';
import { formatAgo } from '../lib/format.js';
import { inSpan, type Span } from '../lib/timeline.js';
import { labelSessions } from '../lib/sessions.js';
import { Log, VIEW_KEY, isSpanOrNull, isView, loadView, type View } from '../features/log/index.js';
import { NewPlugins, useKnowledge, useLoreKitTokens } from '../features/plugins/index.js';
import { useInfluences } from '../features/influences/index.js';
import { SETTING_NAME, Settings } from '../features/settings/index.js';
import { Developer } from '../features/developer/index.js';
import { CommandPaletteButton } from '../features/command/index.js';
import { InstallBanner } from '../components/index.js';
import { Changelog, availableUpdate, parseReleases, useHighlights, useReleases } from '../features/changelog/index.js';
import { exampleReleaseJson } from '../demo/examples.js';
import { DEMO_INFLUENCES } from '../demo/demo-influences.js';
import { updateOffer, useLatestRelease, useUpdateReady, type Release } from '../lib/update.js';
import { UpdateToasts } from './UpdateToasts.js';
import { Sidecar } from '../features/sidecar/index.js';
import { missingSidecar, sidecarAction } from '../lib/sidecar.js';
import type { TrackEvent } from '../lib/analytics.js';
import { blockedBy, useSnapshots } from '../features/snapshots/index.js';
import { Stats } from '../features/stats/index.js';
import { RANGE_STORAGE_KEY, Timeline, isRangeKey, loadRange, type RangeKey } from '../features/timeline/index.js';
import { cx } from '../lib/cx.js';
import styles from './App.module.css';

const UPDATE_SKIP_KEY = 'mcp-bridge-update-skipped';

const OVERVIEW_KEY = 'mcp-bridge-overview';
// ?demo: fixed releases around the running version, so the update pill and What's new have something to show
// The hosted demo shows the real releases (a build-time snapshot); a local ?demo shows made-up ones
const DEMO_RELEASES = __HOSTED__ ? parseReleases(__RELEASES_SNAPSHOT__) : DEMO ? parseReleases(exampleReleaseJson(__VERSION__)) : undefined;
const DEMO_LATEST: Release | null = DEMO_RELEASES ? (availableUpdate(DEMO_RELEASES, __VERSION__) ?? null) : null;

type ChangelogSource = Extract<TrackEvent, { name: 'changelog_opened' }>['source'];

export function App() {
  const [paused, setPaused] = useState(false);

  // Opened by the bridge as a Chromium --app window: settle on a compact size once
  useEffect(() => {
    if (new URLSearchParams(location.search).has('app') && window.outerWidth > 1100) {
      window.resizeTo(980, 720);
    }
  }, []);
  const { status, history, longHistory, reachable, refusal, lastChangeAt, log, older, loadOlder, clearLog, clearedAt } = useBridgeFeed(paused);
  // Closes the bridge's own window once REAPER quits (not a tab, the installed app or ?demo)
  const closing = useCloseWithReaper(reachable, !DEMO && new URLSearchParams(location.search).get('app') === 'window');
  // A span picked on the timeline filters the log views; the timeline's range stays as it is
  const [selection, setSelection] = useUrlState<Span | null>('span', null, { validate: isSpanOrNull });
  const shownLog = useMemo(() => inSpan(log, selection), [log, selection]);
  const now = useNow(1000);
  // The timeline's range also windows the log; a selected span replaces it
  // In the URL (`?range="1h"`) so Back/Forward step through ranges; a link without it opens the last one picked
  const [openedRange] = useState<RangeKey>(loadRange);
  const [rangeKey, setRangeKey] = useUrlState<RangeKey>('range', openedRange, { validate: isRangeKey });
  const chooseRange = (key: RangeKey) => {
    if (key === rangeKey) return;
    track({ name: 'timeline_range_changed', range: key });
    setRangeKey(key);
    save(RANGE_STORAGE_KEY, key);
    setSelection(null); // a selection is a span of the old range's bars
  };
  const state: Liveness = liveness(status, lastChangeAt, now);
  const samples = useHistory(status, now);
  const series = useMemo(() => deriveSeries(samples, log), [samples, log]);
  const sessions = useMemo(() => new Map(labelSessions(status?.sessions ?? []).map((x) => [x.id, x])), [status?.sessions]);
  const [openedView] = useState<View>(loadView);
  const [view, setView] = useUrlState<View>('view', openedView, { validate: isView });
  const chooseView = (v: View) => {
    if (v !== view) trackView(v);
    setView(v);
    save(VIEW_KEY, v);
  };
  const [settings, setSetting] = useSettings(status);
  const flagState = useFlagRows();
  // With a bridge the overrides are the bridge's flags.json too, so the MCP server follows the Developer drawer
  const flagsShared = useSharedFlags(!DEMO && Boolean(status), status?.control?.token);
  const changeSetting = (source: 'settings' | 'notice') => (key: SettingKey, on: boolean) => {
    track({ name: 'setting_changed', setting: SETTING_NAME[key], enabled: on, source });
    setSetting(key, on);
  };
  const [notify, setNotifyState] = useErrorNotifications(log, sessions);
  const setNotify = (on: boolean) => {
    track({ name: 'setting_changed', setting: 'error_notifications', enabled: on, source: 'settings' });
    setNotifyState(on);
  };
  const [usageStats, setUsageStatsState] = useState<UsageStatsState>(() => startAnalytics(Boolean(DEMO), view));
  const chooseUsageStats = (on: boolean) => setUsageStatsState(setUsageStats(on, Boolean(DEMO)));
  // `?install`: opened from the bridge window's Install button, so show the install setting straight away
  const request = useBridgeRequest(status, settings?.dev === true);
  const [settingsOpen, setSettingsOpen] = useUrlState('settings', false, { validate: isBoolean });
  // Developer tools (feature flags): developer mode only, so the param does nothing once that is off
  const [developerOpen, setDeveloperOpen] = useUrlState('developer', false, { validate: isBoolean });
  // The new plugins list: the banner's drawer (in the URL, so the palette and a link reopen it)
  const [newPluginsOpen, setNewPluginsOpen] = useUrlState('newplugins', false, { validate: isBoolean });
  // What's new: the drawer, and the releases it reads once it opens
  const [changelogOpen, setChangelogOpen] = useUrlState('changelog', false, { validate: isBoolean });
  const liveRelease = useLatestRelease(!DEMO, status?.control?.updateSource ?? 'clone');
  const release = DEMO ? DEMO_LATEST : liveRelease;
  // One offer for the pill, the ⋯ menu, the palette and the notice (rules in updateOffer)
  const [skipped, setSkipped] = useState(() => load(UPDATE_SKIP_KEY));
  const skipUpdate = (version: string) => {
    save(UPDATE_SKIP_KEY, version);
    setSkipped(version);
  };
  const updateReady = useUpdateReady();
  const missingPart = status ? missingSidecar(status.recent) : null;
  const updateAvailable = updateOffer(release, __VERSION__, { skipped, update: status?.control?.update, ready: updateReady });
  const changelogClosedVia = useChangelogReadTime(changelogOpen);
  const releases = useReleases(changelogOpen, DEMO_RELEASES);
  const highlights = useHighlights(changelogOpen);
  const openChangelog = (source: ChangelogSource) => () => {
    if (!changelogOpen) track({ name: 'changelog_opened', source, update_available: updateAvailable !== null });
    setSettingsOpen(false);
    setDeveloperOpen(false);
    setNewPluginsOpen(false);
    setChangelogOpen(true);
  };
  useEffect(() => {
    if (new URLSearchParams(location.search).has('install')) setSettingsOpen(true, 'replace');
  }, [setSettingsOpen]);
  // The LoreKit tokens, kept by the bridge in ~/.config/reaper-mcp so every way of opening the page shares them
  const tokens = useLoreKitTokens(!DEMO, status?.control?.token);
  const loreToken = tokens.read;
  const publishToken = tokens.publish;
  const chooseLoreToken = (token: string | null) => {
    track({ name: 'lorekit_token_changed', kind: 'read', connected: token !== null });
    tokens.setRead(token);
  };
  const choosePublishToken = (token: string | null) => {
    track({ name: 'lorekit_token_changed', kind: 'publish', connected: token !== null });
    tokens.setPublish(token);
  };
  const liveKnowledge = useKnowledge(!DEMO, loreToken, publishToken);
  const knowledge = DEMO ? status?.knowledge : liveKnowledge;
  // The Influences view (preview): read only while it is open, and only with the flag on
  const influencesOn = useFlag('influence-styles');
  const phoneRemoteFlag = useFlag('phone-remote');
  // Already on, it stays in Settings whatever the flag says: a server on the network must have an off switch
  const phoneRemote = phoneRemoteFlag || status?.control?.phoneRemote?.on ? status?.control?.phoneRemote : undefined;
  const liveInfluences = useInfluences(!DEMO && influencesOn && view === 'influences', loreToken);
  const influences = !influencesOn ? undefined : DEMO ? DEMO_INFLUENCES : liveInfluences;
  // One drawer at a time on the right
  const openNewPlugins = (open: boolean) => {
    if (open) {
      setSettingsOpen(false);
      setDeveloperOpen(false);
      setChangelogOpen(false);
    }
    setNewPluginsOpen(open);
  };
  // The Snapshots tab: only a bridge that serves it (control.snapshots), read only while the view is open
  const snapshotsServed = Boolean(DEMO) || status?.control?.snapshots === true;
  const snapshots = useSnapshots(snapshotsServed && view === 'snapshots', status?.control?.token, Boolean(DEMO));

  useEffect(() => {
    document.title = pageTitle(state === 'live', status?.instance);
  }, [state, status?.instance]);
  // The bridge as viewers see it: going stale or offline while the page is open, reported once the change has
  // held (a throttled tab or a REAPER busy in a render bounces live and stale every few seconds)
  const [stateReporter] = useState(() => livenessReporter((s) => track({ name: 'bridge_state_changed', state: s })));
  useEffect(() => {
    stateReporter.observe(state);
  }, [stateReporter, state]);
  useEffect(() => () => stateReporter.stop(), [stateReporter]);
  // Short windows show only the log; the stats and timeline are opt-in from the header menu
  const [overview, setOverview] = useState(() => load(OVERVIEW_KEY) === '1');
  const toggleOverview = () => {
    save(OVERVIEW_KEY, overview ? '0' : '1');
    setOverview(!overview);
  };
  const openSettings = (toggle: boolean) => () => {
    const next = toggle ? !settingsOpen : true;
    if (next && !settingsOpen) track({ name: 'settings_opened' });
    if (next) {
      if (changelogOpen) changelogClosedVia('settings');
      setChangelogOpen(false);
      setDeveloperOpen(false);
      setNewPluginsOpen(false);
    }
    setSettingsOpen(next);
  };
  const openDeveloper = () => {
    if (changelogOpen) changelogClosedVia('settings');
    setChangelogOpen(false);
    setSettingsOpen(false);
    setNewPluginsOpen(false);
    setDeveloperOpen(true);
  };

  return (
    <div className={cx(styles.shell, overview ? styles.overviewOn : '')}>
      {__HOSTED__ && <InstallBanner />}
      <AppCommands
        rangeKey={rangeKey}
        onRange={chooseRange}
        settings={settings}
        onSet={changeSetting('settings')}
        onOpenSettings={settings ? openSettings(true) : undefined}
        onOpenChangelog={openChangelog('palette')}
        onUpdate={updateAvailable && status?.control?.canUpdate && status.control.sidecar?.state !== 'running' ? () => request('update', 'palette') : undefined}
        updateVersion={updateAvailable?.version}
        overview={overview}
        onToggleOverview={status ? toggleOverview : undefined}
        onRebuild={
          settings?.dev && status?.control?.canUpdate && status.control.changed && status.control.update?.state !== 'running'
            ? () => request('rebuild')
            : undefined
        }
        onRestart={status?.control?.canRestart ? () => request('restart') : undefined}
        onInstallSidecar={missingPart && status?.control?.canInstallSidecar && status.control.sidecar?.state !== 'running' && status.control.update?.state !== 'running' ? () => request(sidecarAction(missingPart.command)) : undefined}
        notify={notify}
        onNotify={setNotify}
        usageStats={usageStats}
        onUsageStats={chooseUsageStats}
        onResetFlags={settings?.dev && flagState.hasOverrides ? flagState.resetAll : undefined}
        onOpenDeveloper={settings?.dev ? openDeveloper : undefined}
      />
      <Header
        status={status}
        state={state}
        reachable={reachable}
        now={now}
        sessions={sessions}
        onShowAgents={() => chooseView('sessions')}
        onOpenSettings={settings ? openSettings(true) : undefined}
        onOpenChangelog={openChangelog('menu')}
        updateVersion={updateAvailable?.version}
        onOpenUpdate={openChangelog('header')}
        overview={overview}
        onToggleOverview={status ? toggleOverview : undefined}
        onRebuild={
          settings?.dev && status?.control?.canUpdate && status.control.changed && status.control.update?.state !== 'running'
            ? () => request('rebuild')
            : undefined
        }
      />
      <UpdateToasts status={status} onOpenChangelog={openChangelog('toast')} />
      <Sidecar.Toasts status={status} />
      {closing.secondsLeft !== null && <CloseNotice secondsLeft={closing.secondsLeft} onCancel={closing.cancel} />}
      <Sidecar.Provider value={{ control: status?.control, request }}>
      <BridgeBoundary resetKey={`${state}-${reachable}`}>
        {status ? (
          <>
            {knowledge?.library && <NewPlugins source={knowledge.library} open={newPluginsOpen} onOpenChange={openNewPlugins} />}
            <Notices status={status} settings={settings} onSet={changeSetting('notice')} request={request} release={updateAvailable} onSkip={skipUpdate} onWhatsNew={openChangelog('notice')} />
            <div className={styles.overview}>
              <Stats status={status} log={log} now={now} series={series} />
              <Timeline
                history={history}
                longHistory={longHistory}
                now={now}
                rangeKey={rangeKey}
                onRange={chooseRange}
                selection={selection}
                onSelect={setSelection}
                clearedAt={clearedAt}
              />
            </div>
            <Log
              log={shownLog}
              selection={selection}
              rangeKey={selection ? null : rangeKey}
              onRange={chooseRange}
              oldestKept={log[log.length - 1]?.t ?? null}
              older={older}
              onLoadOlder={loadOlder}
              onClearSelection={() => setSelection(null)}
              sessions={sessions}
              knowledge={knowledge}
              influences={influences}
              snapshots={snapshotsServed ? { ...snapshots, blocked: blockedBy(settings) } : undefined}
              onOpenSettings={settings ? openSettings(false) : undefined}
              view={view}
              onView={chooseView}
              paused={paused}
              onTogglePause={() => {
                track({ name: 'log_paused', paused: !paused });
                setPaused(!paused);
              }}
              onClear={clearLog}
              now={now}
            />
            {settingsOpen && settings && (
              <Settings
                settings={settings}
                onSet={changeSetting('settings')}
                notify={notify}
                onNotify={setNotify}
                usageStats={usageStats}
                onUsageStats={chooseUsageStats}
                loreToken={loreToken}
                onLoreToken={chooseLoreToken}
                publishToken={publishToken}
                tokensShared={tokens.shared}
                onPublishToken={choosePublishToken}
                onClose={() => setSettingsOpen(false)}
                canUpdate={status.control?.canUpdate === true}
                onRestart={status.control?.canRestart ? () => request('restart') : undefined}
                autostartInstalled={status.health?.autostart}
                onOpenDeveloper={openDeveloper}
                phoneRemote={phoneRemote}
                onPhoneRemote={request}
              />
            )}
            {developerOpen && settings?.dev === true && (
              <Developer shared={flagsShared} rows={flagState.rows} onSet={flagState.setOverride} onResetAll={flagState.resetAll} onClose={() => setDeveloperOpen(false)} />
            )}
            <footer className={styles.footer}>
              <span className="mono" title="Bridge IPC directory">{status.bridgeDir}</span>
              <span className={styles.footerMeta}>
                <button className={styles.footerLink} onClick={openChangelog('footer')} title="What’s new">Updated {formatAgo(now - lastChangeAt)}</button>
                <span className="dot-sep" />
                <button className={styles.footerLink} onClick={openChangelog('footer')} title="What’s new">reaper-mcp v{__VERSION__}</button>
                {import.meta.env.DEV && !__HOSTED__ && (
                  <>
                    <span className="dot-sep" />
                    <span className={styles.devBadge} title="Served by the dev server (pnpm dev:bridge), not the installed page">dev</span>
                  </>
                )}
                <span className="dot-sep" />
                <a href={guideUrl(undefined, hereUrl())} target="_blank" rel="noreferrer">Docs</a>
                <span className="dot-sep" />
                <a href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer">Report an issue</a>
                <span className="dot-sep" />
                <a href={DISCORD_URL} target="_blank" rel="noreferrer">Discord</a>
              </span>
            </footer>
          </>
        ) : (
          <Offline reachable={reachable} refusal={refusal} />
        )}
      </BridgeBoundary>
      </Sidecar.Provider>
      {/* Outside the bridge's branch: the pill (from the cached release) and the palette open it offline too */}
      {changelogOpen && (
        <Changelog
          releases={releases}
          highlights={highlights}
          current={__VERSION__}
          canUpdate={status?.control?.canUpdate === true}
          busy={status?.control?.sidecar?.state === 'running' || status?.control?.update?.state === 'running'}
          reapack={status?.control?.reapack === true}
          update={status?.control?.update}
          onUpdate={() => request('update', 'changelog')}
          installableUpTo={updateReady ? __VERSION__ : status?.control?.updateSource === 'npm' ? (release?.version ?? __VERSION__) : undefined}
          onClose={() => {
            changelogClosedVia('close');
            setChangelogOpen(false);
          }}
        />
      )}
      {/* Narrow screens only; last, so it comes after the page in tab order */}
      <CommandPaletteButton floating />
    </div>
  );
}
