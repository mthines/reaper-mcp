// The site's one Vercel function: /api/plugins and its /index, /record and /influences views (rewrites in vercel.json).
// Code: apps/site-api, bundled by the site's build command.
export { default } from '../dist/apps/site-api/plugins.mjs';
