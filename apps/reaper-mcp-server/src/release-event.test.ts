import { describe, expect, it } from 'vitest';
import { buildReleaseEvent, sendEvent, toOtlpPayload } from './release-event.mjs';

const NOTES = `## What's Changed

- feat(instance): name the instance on the page (#218)
- fix(bridge): keep the socket count honest (#212)
- feat(memory): user preferences in LoreKit (#220)
- chore(release): v0.107.0

## Install

\`\`\`bash
git clone https://github.com/mthines/reaper-mcp.git
\`\`\`
`;
const release = { tag: 'v0.107.0', url: 'https://github.com/mthines/reaper-mcp/releases/tag/v0.107.0', body: NOTES };
const NOW = new Date('2026-12-02T10:00:00.000Z');

const attr = (payload: any, key: string) =>
  payload.resourceLogs[0].scopeLogs[0].logRecords[0].attributes.find((a: any) => a.key === key)?.value.stringValue;

describe('the release changelog event', () => {
  it('is recorded at the moment of the release under the changelog event name', () => {
    const event = buildReleaseEvent(release, NOW);
    expect(event).toMatchObject({
      eventName: 'dash0.changelog.published',
      body: 'reaper-mcp v0.107.0',
      time: '2026-12-02T10:00:00.000Z',
      resourceAttributes: { 'service.name': 'reaper-mcp' },
    });
  });

  it('carries the version, the release link, the change count and the kinds of change', () => {
    const { logAttributes } = buildReleaseEvent(release, NOW);
    expect(logAttributes['changelog.slug']).toBe('v0.107.0');
    expect(logAttributes['changelog.version']).toBe('0.107.0');
    expect(logAttributes['changelog.url']).toBe(release.url);
    expect(logAttributes['changelog.changes']).toBe('3');
    expect(logAttributes['changelog.tags']).toBe('feat,fix');
  });

  it('describes the changes without the release-bump commit or the sections after them', () => {
    const { logAttributes } = buildReleaseEvent(release, NOW);
    expect(logAttributes['changelog.description']).toBe(
      '3 changes: feat(instance): name the instance on the page (#218); fix(bridge): keep the socket count honest (#212); feat(memory): user preferences in LoreKit (#220)',
    );
  });

  it('calls a release with no listed changes a maintenance release and sets no tags', () => {
    const { logAttributes } = buildReleaseEvent({ ...release, body: '## What\'s Changed\n\n- chore(release): v0.107.0\n' }, NOW);
    expect(logAttributes['changelog.description']).toBe('Maintenance release');
    expect(logAttributes['changelog.changes']).toBe('0');
    expect(logAttributes).not.toHaveProperty('changelog.tags');
  });

  it('reads no changes from notes without a What\'s Changed heading, whatever bullets they hold', () => {
    const { logAttributes } = buildReleaseEvent({ ...release, body: '## Install\n\n- clone the repo\n- run the installer\n' }, NOW);
    expect(logAttributes['changelog.changes']).toBe('0');
    expect(logAttributes['changelog.description']).toBe('Maintenance release');
  });

  it('does not count the placeholder CI writes for a release with no commits as a change', () => {
    const { logAttributes } = buildReleaseEvent({ ...release, body: "## What's Changed\n\n- Maintenance release\n\n## Install\n" }, NOW);
    expect(logAttributes['changelog.changes']).toBe('0');
    expect(logAttributes['changelog.description']).toBe('Maintenance release');
    expect(logAttributes).not.toHaveProperty('changelog.tags');
  });

  it('keeps the release time when it was published inside the window Dash0 still ingests', () => {
    const event = buildReleaseEvent({ ...release, publishedAt: '2026-12-02T09:00:00Z' }, NOW);
    expect(event.time).toBe('2026-12-02T09:00:00.000Z');
    expect(event.logAttributes['changelog.date']).toBe('2026-12-02T09:00:00.000Z');
  });

  it('records a hand re-send of an older release now, and keeps its real date in changelog.date', () => {
    const event = buildReleaseEvent({ ...release, publishedAt: '2026-11-29T11:29:57Z' }, NOW);
    expect(event.time).toBe('2026-12-02T10:00:00.000Z');
    expect(event.logAttributes['changelog.date']).toBe('2026-11-29T11:29:57.000Z');
  });

  it('cuts a long description to fit an attribute', () => {
    const body = `## What's Changed\n\n${Array.from({ length: 40 }, (_, i) => `- feat(area): a change number ${i} with some words`).join('\n')}\n`;
    const description = buildReleaseEvent({ ...release, body }, NOW).logAttributes['changelog.description'];
    expect(description.length).toBeLessThanOrEqual(500);
    expect(description.endsWith('…')).toBe(true);
    expect(description.startsWith('40 changes: ')).toBe(true);
  });
});

describe('sending the event to Dash0', () => {
  it('posts OTLP logs with the token and dataset, the time in nanoseconds and every attribute as a string', async () => {
    let call: { url: string; init: RequestInit } | undefined;
    const fetchStub = (async (url: string, init: RequestInit) => {
      call = { url, init };
      return new Response('{}', { status: 200 });
    }) as unknown as typeof fetch;

    await sendEvent(buildReleaseEvent(release, NOW), { otlpUrl: 'https://ingress.example.com/', token: 'auth_x', dataset: 'reaper-mcp' }, fetchStub);

    expect(call?.url).toBe('https://ingress.example.com/v1/logs');
    expect(call?.init.headers).toMatchObject({ Authorization: 'Bearer auth_x', 'Dash0-Dataset': 'reaper-mcp' });
    const payload = JSON.parse(call?.init.body as string);
    const record = payload.resourceLogs[0].scopeLogs[0].logRecords[0];
    expect(record.eventName).toBe('dash0.changelog.published');
    expect(record.timeUnixNano).toBe('1796205600000000000');
    expect(attr(payload, 'changelog.slug')).toBe('v0.107.0');
    expect(payload.resourceLogs[0].resource.attributes).toEqual([{ key: 'service.name', value: { stringValue: 'reaper-mcp' } }]);
  });

  it('leaves the dataset header out when none is set, so Dash0 uses its default', async () => {
    let headers: Record<string, string> = {};
    const fetchStub = (async (_url: string, init: RequestInit) => {
      headers = init.headers as Record<string, string>;
      return new Response('{}', { status: 200 });
    }) as unknown as typeof fetch;
    await sendEvent(buildReleaseEvent(release, NOW), { otlpUrl: 'https://ingress.example.com', token: 'auth_x' }, fetchStub);
    expect(headers).not.toHaveProperty('Dash0-Dataset');
  });

  it('fails with what Dash0 said when it refuses the event', async () => {
    const fetchStub = (async () => new Response('invalid token', { status: 401 })) as unknown as typeof fetch;
    await expect(
      sendEvent(buildReleaseEvent(release, NOW), { otlpUrl: 'https://ingress.example.com', token: 'bad' }, fetchStub),
    ).rejects.toThrow('Dash0 answered 401: invalid token');
  });

  it('builds the same payload the dry run prints', () => {
    expect(attr(toOtlpPayload(buildReleaseEvent(release, NOW)), 'changelog.tags')).toBe('feat,fix');
  });
});
