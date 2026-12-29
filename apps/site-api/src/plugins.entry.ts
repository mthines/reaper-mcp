import { getCache } from '@vercel/functions';
import { createPluginsApi } from './plugins.js';

declare const __LOREKIT_API__: string;
declare const __LOREKIT_TOKEN__: string;

const cache = getCache();

export default {
  fetch: createPluginsApi({
    // Its own token keeps the site's few requests apart from the public one every install shares
    lorekit: { api: __LOREKIT_API__, token: process.env.LOREKIT_READ_TOKEN || __LOREKIT_TOKEN__ },
    shared: { get: (key) => cache.get(key), set: (key, value, options) => cache.set(key, value, options) },
  }),
};
