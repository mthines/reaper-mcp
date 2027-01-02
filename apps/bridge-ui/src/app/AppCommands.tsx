import { Icon } from '../components/index.js';
import { useCommand, useCommandPalette, type Command } from '../features/command/index.js';
import { RANGES, type RangeKey } from '../features/timeline/index.js';
import type { UsageStatsState } from '../lib/analytics.js';
import type { BridgeSettings, SettingKey } from '../lib/status.js';
import { GuideCommands, useRemoteGuideIndex } from '../features/docs/index.js';
import { DISCORD_URL, DOCS_SITE, GUIDES_URL, NAVIGATOR_PATH, REPO_URL, guideUrl, hereUrl, onPhone } from '../lib/links.js';

const open = (url: string) => () => void window.open(url, '_blank', 'noreferrer');

/**
 * The page-level commands: the timeline's range, the bridge's settings and the header's actions.
 * What a view owns (its filters, its rows) registers inside that view. Rules: .claude/rules/command-palette.md.
 */
export function AppCommands({
  rangeKey,
  onRange,
  settings,
  onSet,
  onOpenSettings,
  overview,
  onToggleOverview,
  onRebuild,
  onRestart,
  onInstallSidecar,
  onOpenChangelog,
  onUpdate,
  updateVersion,
  notify,
  onNotify,
  usageStats,
  onUsageStats,
  onResetFlags,
  onOpenDeveloper,
}: {
  rangeKey: RangeKey;
  onRange: (k: RangeKey) => void;
  settings: BridgeSettings | null;
  onSet: (key: SettingKey, on: boolean) => void;
  onOpenSettings?: () => void;
  overview: boolean;
  onToggleOverview?: () => void;
  onRebuild?: () => void;
  onRestart?: () => void;
  onOpenChangelog: () => void;
  /** Present when a tool failed for a missing sidecar and the bridge can install it, not while an install runs */
  onInstallSidecar?: () => void;
  /** Present when a newer release is out and the bridge can install it */
  onUpdate?: () => void;
  updateVersion?: string;
  notify: boolean;
  onNotify: (on: boolean) => void;
  usageStats: UsageStatsState;
  onUsageStats: (on: boolean) => void;
  /** Present in developer mode while a feature flag is forced */
  onResetFlags?: () => void;
  /** Opens the Developer drawer; present only in developer mode */
  onOpenDeveloper?: () => void;
}) {
  const palette = useCommandPalette();
  const toggle = (id: string, key: SettingKey, on: boolean | undefined, labels: [string, string]): Command => ({
    id,
    label: on ? labels[1] : labels[0],
    group: 'Bridge',
    onSelect: () => onSet(key, !on),
  });
  const ready = settings !== null;
  useCommand(toggle('bridge-pause', 'cfg_paused', settings?.paused, ['Pause agent control', 'Resume agent control']), ready);
  useCommand(toggle('bridge-readonly', 'cfg_readonly', settings?.readonly, ['Turn on read-only mode', 'Turn off read-only mode']), ready);
  useCommand(toggle('bridge-open-on-start', 'cfg_open_on_start', settings?.openOnStart, ['Open this page when the bridge starts', 'Stop opening this page when the bridge starts']), ready);
  useCommand(toggle('bridge-dev', 'cfg_dev', settings?.dev, ['Turn on developer mode', 'Turn off developer mode']), ready);
  // Only on bridges that report it; turning it on does nothing until setup has written the startup block
  useCommand(toggle('bridge-autostart', 'cfg_autostart', settings?.autostart, ['Start the bridge with REAPER', 'Stop starting the bridge with REAPER']), ready && settings?.autostart !== undefined);

  // One entry; the ranges are its menu (a search finds them too)
  useCommand({
    id: 'timeline-range',
    label: 'Timeline range…',
    group: 'Timeline',
    description: 'time window of the chart and the log',
    children: RANGES.map((r) => ({ id: `range-${r.key}`, label: r.label, hint: r.key === rangeKey ? 'current' : undefined, onSelect: () => onRange(r.key) })),
  });
  useCommand({ id: 'go-navigator', label: 'Go to the Navigator', group: 'Go to', icon: <Icon.Phone />, description: 'phone player song map', onSelect: () => window.location.assign(NAVIGATOR_PATH) }, onPhone());
  useCommand({ id: 'settings-open', label: 'Open settings', group: 'Bridge', icon: <Icon.Gear />, onSelect: () => onOpenSettings?.() }, Boolean(onOpenSettings));
  useCommand({ id: 'bridge-rebuild', label: 'Rebuild & reload', group: 'Bridge', description: 'developer mode working tree changed', onSelect: () => onRebuild?.() }, Boolean(onRebuild));
  useCommand({ id: 'bridge-update', label: `Update reaper-mcp to v${updateVersion ?? ''}`, group: 'Bridge', description: 'upgrade new release', onSelect: () => onUpdate?.() }, Boolean(onUpdate && updateVersion));
  useCommand({ id: 'help-whats-new', label: 'What’s new', group: 'Help', description: 'changelog releases update version', onSelect: onOpenChangelog });
  useCommand({ id: 'bridge-install-sidecar', label: 'Install the audio analysis add-on', group: 'Bridge', description: 'python sidecar setup-sidecar stems loudness masking chords', onSelect: () => onInstallSidecar?.() }, Boolean(onInstallSidecar));
  useCommand({ id: 'bridge-restart', label: 'Restart bridge', group: 'Bridge', onSelect: () => onRestart?.() }, Boolean(onRestart));
  useCommand({ id: 'page-overview', label: overview ? 'Hide stats & timeline' : 'Show stats & timeline', group: 'Page', onSelect: () => onToggleOverview?.() }, Boolean(onToggleOverview));
  useCommand({ id: 'page-notify', label: notify ? 'Turn off error notifications' : 'Turn on error notifications', group: 'Page', onSelect: () => onNotify(!notify) });
  useCommand({ id: 'page-usage-stats', label: usageStats.on ? 'Turn off usage statistics' : 'Turn on usage statistics', group: 'Page', description: 'privacy telemetry analytics', onSelect: () => onUsageStats(!usageStats.on) }, usageStats.on || usageStats.reason === 'user');
  useCommand({ id: 'bridge-developer-open', label: 'Open developer tools', group: 'Bridge', description: 'developer mode feature flags experiment variant', onSelect: () => onOpenDeveloper?.() }, Boolean(onOpenDeveloper));
  useCommand({ id: 'bridge-flags-reset', label: 'Reset feature flag overrides', group: 'Bridge', description: 'developer mode feature flags experiment variant', onSelect: () => onResetFlags?.() }, Boolean(onResetFlags));
  useCommand({ id: 'help-shortcuts', label: 'Keyboard shortcuts', group: 'Help', shortcut: ['?'], onSelect: () => palette?.setHelpOpen(true) });
  // The guides live on the hosted site; their list is asked for the first time the palette opens, and each opens there with the way back to this page
  const guides = useRemoteGuideIndex(Boolean(palette?.open), DOCS_SITE);
  const here = hereUrl();
  const onOpenGuide = (slug: string) => void window.open(guideUrl(slug, here), '_blank', 'noreferrer');
  const guideList = guides.status === 'ready' ? guides.guides : undefined;
  useCommand({ id: 'help-github', label: 'Open reaper-mcp on GitHub', group: 'Help', icon: <Icon.GitHub />, onSelect: open(REPO_URL) });
  useCommand({ id: 'help-issue', label: 'Report an issue', group: 'Help', onSelect: open(`${REPO_URL}/issues`) });
  useCommand({ id: 'help-discord', label: 'Join the Discord', group: 'Help', onSelect: open(DISCORD_URL) });

  return <GuideCommands guides={guideList} onOpen={onOpenGuide} fallback={open(GUIDES_URL)} />;
}
