# Guides

These are the pages on the hosted site (the index is its front page, `/`; a guide is `/docs/<slug>`), and the source of `/llms.txt`. GitHub renders them as they are.

Each guide is one `.md` file with frontmatter:

```yaml
---
title: Install and connect
nav: Install
summary: One sentence, used in the nav tooltip, on the index page and in llms.txt.
section: start
order: 3
youtube: dQw4w9WgXcQ
poster: media/x.webp
duration: 3 min
start: 2:59
end: 4:08
image: media/x.png
keywords: tools features capabilities
---
```

A value runs to the end of its line, so never put a `# comment` after one. What each field is:

- `nav` (optional): a shorter name for the sidebar when the title is long.
- `section`: `start`, `apps`, `safe`, `mix`, `create`, `yours` or `know`.
- `order`: the position inside the section, unique.
- `youtube` (optional): the 11-character video id, not a URL. Without it the page says "Video coming soon".
- `poster` (optional): the still shown before the video plays.
- `duration` (optional): for example `3 min`.
- `start` and `end` (optional): play one part of a longer video, as `m:ss` (`2:59`). Several guides can share one video this way, each starting at its own part; the caption says where it starts. Both need `youtube`, and `end` comes after `start`.
- `image` (optional): a picture for the guide's card when it has no video.
- `keywords` (optional): words a reader might search for that the title and summary don't use (`tools features capabilities`). The palette's search reads them; they're never shown.

Writing them:

- A casual, plain voice for musicians new to AI. The assistant does the legwork, and the choices stay with the musician.
- Recipes (`section: mix`, `create` or `yours`) end their steps with a `> your-call:` line and give a prompt to copy as `> say: …`.
- Link to another guide as `[text](other-guide.md)`. Put images in `media/` and use `![alt](media/file.webp)`.
- A collapsed block is `::: details Title` … `:::`. Put each video's transcript in one.
- A carousel of cards is `::: gallery Title` … `:::` around a list: one `- ![alt](media/file.webp) **Name**: what it does` per card, the picture optional (a card without one shows its name). GitHub shows it as a plain list. On the site each carousel has a full screen button.
- Two reading levels: wrap the plain version in `::: simple` … `:::` and the detail in `::: specifics` … `:::` (no other `:::` block inside them). The site shows a Simple / Specifics switch (`?level=specifics`), simple first; GitHub shows both. Put what both readers need outside the blocks.
- Add the guide's facts to the code or docs they came from first. If a page and the code disagree, the code wins.

`apps/bridge-ui/src/features/docs/docs.test.ts` checks every guide (frontmatter, links, images, the recipe template). `pnpm dev:bridge` serves them at `http://localhost:8098/docs`.
