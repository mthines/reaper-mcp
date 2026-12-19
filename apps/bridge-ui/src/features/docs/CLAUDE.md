# The guides page (`/`, and `/docs/<guide>`)

Guides for musicians new to AI, as a page on the hosted build (`BRIDGE_HOSTED=1`, Vercel): the front page is the site's root (`/docs` redirects to it), a guide is `/docs/<slug>`, and the live demo is `/demo`. The front page offers the demo twice (the header's "See the demo", the hero's "See the live demo"); both go to `/demo`, and neither shows to someone who came from their own bridge. The source is Markdown in
[`docs/guides/`](../../../../../docs/guides/README.md) (frontmatter and writing rules are there); this folder draws it.
The REAPER page never bundles the guides: the hosted build copies them next to the page and writes `docs/pages.json`,
`/llms.txt` and `/llms-full.txt` (`hostedDocs()` in `vite.config.ts`, rendering in `docs.ts`).

- **`keywords:`** in a guide's frontmatter are words the palette's search reads but nobody sees (`tools features capabilities`), for guides whose title and summary don't use the word a reader types.
- **`docs.ts`** is pure: frontmatter parsing, section order (`SECTIONS`), previous/next, headings, the `llms.txt` text. A bad
  guide throws `guide "slug": …`, so the hosted build fails instead of shipping it.
- **`useDocs.ts`** fetches the index and a guide, reads the slug from the path, and holds the bridge link (`?bridge=`, only
  an `http://localhost` / `127.0.0.1` `…/mcp_bridge.html` address, remembered in localStorage, then dropped from the
  address bar, since page views send the referrer). Never ping REAPER's web port
  from the hosted page: stray connections leak its sockets. The way back to the bridge exists only for someone who came from it.
- **Phone menu**: below 720 px the sidebar is hidden and a burger button at the left of the header (`Open the docs menu`, on every page `DocsPage` draws, the front page and not-found included) opens the same guide list (`GuideNav`) in `Drawer`, a modal `<dialog>` sliding in from the left (focus kept inside, Esc / the close button / the dim area close it, choosing a guide closes it, widening the window past 720 px closes it, `@starting-style` slide cut to 1 ms under reduced motion). Mounted only while open. The burger is the second Tab stop, right after the "Skip to the page" link, which stays first (`BurgerIsTheSecondTabStop*` stories). No palette command: "Docs…" already lists every guide.
- **No sideways scroll**: `.page` clips its overflow on the x axis at every width, so the hero's glow (it reaches past the column) never makes the document wider than the window. `apps/bridge-ui/e2e/docs-overflow.mjs` loads the built hosted site in a real browser (front page, a guide and not-found at 375–1280 px, and the demo's footer at phone widths) and fails on a page that scrolls sideways; `--baseline <url>` also compares the desktop boxes with another build.
- **Palette**: `GuideCommands` registers "Docs…" (each guide a child, found by a search from the top level). The bridge page
  asks the hosted site for the list the first time the palette opens (`useRemoteGuideIndex`), never at load.
- **Markdown** renders with `MarkdownDoc` (`components/Markdown.tsx`): `> say:` → `PromptBox`, `> your-call:` → `YourCall`,
  fenced code → `CodeBlock`, `::: gallery Title` (a list of `- ![alt](media/x) **Name**: text` items) → `Gallery`,
  a scroll-snap carousel (a plain bullet list on GitHub) with a **Full screen** button (and a click on a picture) that opens `Overlay`: a modal `<dialog>` over the page, the blur on its `::backdrop` (faded with opacity, never animated), one big card centred with the neighbours scaled back by a scroll-driven `view()` animation, arrow keys / dots / Esc. The view is in the address (`?gallery=<title slug>&card=<card name slug>` through `useUrlState`: opening and closing push, moving between cards replaces), so a link reopens it; an unknown gallery or card is ignored. Entry and exit are `@starting-style` transitions plus a `data-state="closing"` that `CLOSE_MS` waits out; `prefers-reduced-motion` cuts them. Relative images only. Add a new block type there and here together.
- **Reading levels**: a guide with `::: simple` / `::: specifics` blocks gets a Simple / Specifics switch above its text (`level` in the address through `useUrlState`, default simple, `hasLevels()` in `docs.ts`); `MarkdownDoc.level` picks the block drawn and `pageHeadings(body, level)` keeps "On this page" in step.
- **The video** is a click-to-load facade: nothing reaches Google until a viewer presses play (`youtube-nocookie.com`).
  `start:` / `end:` (`m:ss`) play one part of a longer video, so several guides can share one: `parseGuide` turns them into seconds, `pages.json` carries them, `parseIndex` must copy them (a field it skips never reaches the page), and `embedUrl` adds `&start=`/`&end=`.
  The front page's hero plays the video of the guide "Start here" opens (`START_GUIDE` in `DocsPage.tsx`, read from the index, so its frontmatter `youtube:` is the only place to change it): beside the text once the landing column is ≥ 760 px (a container query), after the two buttons below that, and no video at all when that guide has none.
- **Usage analytics and session replay** run here on the hosted build (`startSiteAnalytics()` in `src/lib/analytics.ts`,
  started from `main.tsx`; service `reaper-mcp-site`): page views, errors, fetch timings, rage clicks, a replay with every
  input masked, and the `site.*` events in `tracking-plan.yaml` (`trackSite()`: copy, video, scroll depth, links followed, and every plain click through the one listener in `analytics.ts`: give a new control a name and keep it inside a `data-testid` container, add no tracker call; `data-capture="off"` opts out).
  Add an event there and in `SiteEvent` together. The query (`?bridge=`) is scrubbed from URL attributes, not from the replay, which records the page address and the link back to the bridge; the demo at `/demo` stays silent.
- Follow `.claude/rules/command-palette.md` for palette commands. Stories and play-function tests: `DocsPage.stories.tsx`,
  `DocsPage.test.stories.tsx`; `docs.test.ts` checks every real guide.
