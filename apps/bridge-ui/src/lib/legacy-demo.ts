/**
 * The demo used to be the hosted site's root, so shared links look like `/?view=tools&entry=12`. The root is the docs
 * home now and the demo is `/demo`: a root address that carries a state key of the bridge page (or `?demo`) is an old
 * demo link, and this is where it should go. Undefined for any other address.
 */
const DEMO_KEYS = ['demo', 'view', 'range', 'span', 'filter', 'entry', 'agent', 'sort', 'settings', 'developer', 'changelog', 'release', 'plugin', 'coverage', 'inProject', 'install'];

export function legacyDemoAddress(loc: { pathname: string; search: string; hash: string }): string | undefined {
  if (loc.pathname !== '/') return undefined;
  const params = new URLSearchParams(loc.search);
  if (!DEMO_KEYS.some((k) => params.has(k))) return undefined;
  return `/demo${loc.search}${loc.hash}`;
}
