// The site's one Vercel function: /api/plugins, /api/plugins/index and /api/plugins/record (rewrites in vercel.json).
// Code: apps/site-api, bundled by the site's build command.
export { default } from '../dist/apps/site-api/plugins.mjs';
