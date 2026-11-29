import { describe, expect, it } from 'vitest';
import { legacyDemoAddress } from './legacy-demo.js';

describe('old demo links', () => {
  it('send a root address that carries the bridge page’s state to the demo, keeping the state', () => {
    expect(legacyDemoAddress({ pathname: '/', search: '?view=tools&entry=12', hash: '' })).toBe('/demo?view=tools&entry=12');
    expect(legacyDemoAddress({ pathname: '/', search: '?demo', hash: '#x' })).toBe('/demo?demo#x');
    expect(legacyDemoAddress({ pathname: '/', search: '?changelog=true&release=0.80.0', hash: '' })).toBe('/demo?changelog=true&release=0.80.0');
  });

  it('leave the docs home, the guides and the demo itself alone', () => {
    expect(legacyDemoAddress({ pathname: '/', search: '', hash: '' })).toBeUndefined();
    expect(legacyDemoAddress({ pathname: '/', search: '?utm_source=x', hash: '' })).toBeUndefined();
    expect(legacyDemoAddress({ pathname: '/docs/install', search: '?view=x', hash: '' })).toBeUndefined();
    expect(legacyDemoAddress({ pathname: '/demo', search: '?view=tools', hash: '' })).toBeUndefined();
  });
});
