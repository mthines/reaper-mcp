import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '../lib/cx.js';
import { headingId } from '../lib/heading-id.js';
import styles from './Markdown.module.css';

/**
 * A small Markdown renderer for LoreKit records: headings, paragraphs, lists (two levels), tables,
 * fenced code, blockquotes, rules, and inline bold / italic / code / links.
 *
 * Safe by construction: it builds React elements and never sets HTML, so every character of the
 * source is rendered as text (React escapes it); raw HTML in a record shows up literally. Links keep
 * an href only for http(s) and mailto URLs and always open in a new tab without a referrer.
 */
export function Markdown({ source, className, doc }: { source: string; className?: string; doc?: MarkdownDoc }) {
  return <div className={className ? cx(styles.md, className) : styles.md}>{blocks(source.replace(/\r\n?/g, '\n'), doc)}</div>;
}

/**
 * Guide pages (docs): headings keep their level and get an id for anchors, `![alt](path)` renders an image when
 * the path is relative (resolved against `baseUrl`, never a URL or an escape), `> say:` / `> your-call:` blockquotes go
 * to `callout`, `::: details Title` … `:::` is a collapsed section, and `::: gallery Title` … `:::` hands its list
 * items (`- ![alt](media/x.webp) **Name**: text`, the image optional) to `gallery`. `::: simple` … `:::` and
 * `::: specifics` … `:::` are two reading levels of one guide: only the block matching `level` is drawn (both when
 * `level` is not set). They don't nest, and take no other `:::` block inside.
 */
export interface MarkdownDoc {
  baseUrl: string;
  callout: (kind: 'say' | 'your-call', text: string) => ReactNode;
  /** How a fenced code block is drawn (the guides add a header and a Copy button); `lang` is the fence's info word */
  code?: (text: string, lang: string) => ReactNode;
  /** How a `::: gallery` block is drawn; without it the items render as a plain list */
  gallery?: (title: string, items: GalleryItem[]) => ReactNode;
  /** Which `::: simple` / `::: specifics` blocks are drawn; unset draws both */
  level?: 'simple' | 'specifics';
}

/** One card of a `::: gallery` block: its bold name, an optional picture from the guide folder, and the rest of the line */
export interface GalleryItem {
  name: string;
  image?: { src: string; alt: string };
  text: ReactNode;
}

const GALLERY_ITEM = /^\s*[-*+]\s+(?:!\[([^\]]*)\]\(([^()\s]+)\)\s*)?\*\*(.+?)\*\*\s*[:.\u2014-]?\s*(.*)$/;

function galleryItems(body: string[], doc: MarkdownDoc): GalleryItem[] {
  const items: GalleryItem[] = [];
  let pending: { name: string; image?: GalleryItem['image']; text: string } | null = null;
  const flush = () => {
    if (pending) items.push({ name: pending.name, image: pending.image, text: inline(pending.text, doc) });
    pending = null;
  };
  for (const line of body) {
    const m = line.match(GALLERY_ITEM);
    if (m) {
      flush();
      const src = m[2] ? relativeMedia(m[2], doc.baseUrl) : undefined;
      pending = { name: m[3], image: src ? { src, alt: m[1] } : undefined, text: m[4] };
    } else if (pending && line.trim()) {
      pending.text += ` ${line.trim()}`;
    }
  }
  flush();
  return items;
}

/** A relative media path inside the guide folder, or undefined (a URL, an absolute path or a `..` step is refused). */
export function relativeMedia(path: string, baseUrl: string): string | undefined {
  const p = path.trim();
  if (!p || /^[a-z][a-z0-9+.-]*:/i.test(p) || p.startsWith('/') || p.startsWith('\\') || p.split('/').includes('..')) return undefined;
  return `${baseUrl.replace(/\/?$/, '/')}${p.replace(/^\.\//, '')}`;
}

const SAFE_URL = /^(https?:\/\/|mailto:)/i;

export function safeHref(url: string): string | undefined {
  const trimmed = url.trim();
  return SAFE_URL.test(trimmed) ? trimmed : undefined;
}

const LIST_ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const TABLE_SEPARATOR = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
const RULE = /^\s*([-*_])(\s*\1){2,}\s*$/;

function blocks(source: string, doc?: MarkdownDoc): ReactNode[] {
  const lines = source.split('\n');
  const out: ReactNode[] = [];
  let i = 0;
  const key = () => out.length;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }

    const fence = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(fence[1])) body.push(lines[i++]);
      i++; // closing fence (or end of input)
      const text = body.join('\n');
      if (doc?.code) {
        out.push(<div key={key()}>{doc.code(text, line.trim().replace(/^(`{3,}|~{3,})\s*/, '').split(/\s/)[0])}</div>);
        continue;
      }
      out.push(
        <pre key={key()}>
          <code>{text}</code>
        </pre>,
      );
      continue;
    }

    const levelBlock = doc ? line.match(/^:::\s*(simple|specifics)\s*$/i) : null;
    if (doc && levelBlock) {
      const body: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') body.push(lines[i++]);
      i++; // closing :::
      if (!doc.level || doc.level === levelBlock[1].toLowerCase()) out.push(<Fragment key={key()}>{blocks(body.join('\n'), doc)}</Fragment>);
      continue;
    }

    const details = doc ? line.match(/^:::\s*details\s+(.+?)\s*$/i) : null;
    if (details) {
      const body: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') body.push(lines[i++]);
      i++; // closing :::
      out.push(
        <details key={key()}>
          <summary>{inline(details[1], doc)}</summary>
          {blocks(body.join('\n'), doc)}
        </details>,
      );
      continue;
    }

    const gallery = doc ? line.match(/^:::\s*gallery\s+(.+?)\s*$/i) : null;
    if (doc && gallery) {
      const body: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') body.push(lines[i++]);
      i++; // closing :::
      const items = galleryItems(body, doc);
      if (doc.gallery) out.push(<Fragment key={key()}>{doc.gallery(gallery[1], items)}</Fragment>);
      else
        out.push(
          <ul key={key()}>
            {items.map((item) => (
              <li key={item.name}>
                <strong>{item.name}</strong> {item.text}
              </li>
            ))}
          </ul>,
        );
      continue;
    }

    const heading = line.match(/^\s*(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (heading) {
      // Records start at #; inside a drawer the biggest heading is a small one. A guide keeps the level it wrote.
      const level = doc ? heading[1].length : Math.min(heading[1].length + 2, 6);
      const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      out.push(
        <Tag key={key()} id={doc ? headingId(heading[2]) : undefined}>
          {doc ? (
            // A guide's headings link to themselves: press one for a URL straight to that section
            <a className={styles.anchor} href={`#${headingId(heading[2])}`}>
              {inline(heading[2], doc)}
            </a>
          ) : (
            inline(heading[2], doc)
          )}
        </Tag>,
      );
      i++;
      continue;
    }

    if (RULE.test(line)) {
      out.push(<hr key={key()} />);
      i++;
      continue;
    }

    if (line.trim().startsWith('|') && i + 1 < lines.length && TABLE_SEPARATOR.test(lines[i + 1])) {
      const head = cells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++]));
      out.push(
        <ScrollingTable key={key()}>
          <table>
            <thead>
              <tr>
                {head.map((c, j) => (
                  <th key={j}>{inline(c, doc)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, j) => (
                <tr key={j}>
                  {head.map((_, k) => (
                    <td key={k}>{inline(r[k] ?? '', doc)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollingTable>,
      );
      continue;
    }

    if (/^\s*>/.test(line)) {
      const quoted: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) quoted.push(lines[i++].replace(/^\s*>\s?/, ''));
      const callout = doc ? quoted[0].match(/^(say|your-call):\s*(.*)$/i) : null;
      if (doc && callout) {
        const text = [callout[2], ...quoted.slice(1)].join('\n').trim();
        out.push(<Fragment key={key()}>{doc.callout(callout[1].toLowerCase() as 'say' | 'your-call', text)}</Fragment>);
        continue;
      }
      out.push(<blockquote key={key()}>{blocks(quoted.join('\n'), doc)}</blockquote>);
      continue;
    }

    if (LIST_ITEM.test(line)) {
      const items: Array<{ indent: number; ordered: boolean; text: string }> = [];
      while (i < lines.length) {
        const m = lines[i].match(LIST_ITEM);
        if (m) {
          items.push({ indent: m[1].replace(/\t/g, '  ').length, ordered: /\d/.test(m[2]), text: m[3] });
          i++;
        } else if (lines[i].trim() && /^\s{2,}/.test(lines[i]) && items.length) {
          items[items.length - 1].text += ` ${lines[i].trim()}`; // continuation line
          i++;
        } else break;
      }
      out.push(list(items, key(), doc));
      continue;
    }

    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !LIST_ITEM.test(lines[i]) &&
      !/^\s*(#{1,6}\s|>|`{3,}|~{3,})/.test(lines[i]) &&
      !RULE.test(lines[i]) &&
      !(lines[i].trim().startsWith('|') && i + 1 < lines.length && TABLE_SEPARATOR.test(lines[i + 1]))
    ) {
      para.push(lines[i++]);
    }
    out.push(
      <p key={key()}>
        {para.map((l, j) => (
          <Fragment key={j}>
            {j > 0 && (/\s{2,}$/.test(para[j - 1]) ? <br /> : ' ')}
            {inline(l.trim(), doc)}
          </Fragment>
        ))}
      </p>,
    );
  }
  return out;
}

/** A table's box: a tab stop only while the table is wider than it, so the keyboard can scroll it sideways. */
function ScrollingTable({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setScrolls(el.scrollWidth > el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={styles.mdTable} {...(scrolls ? { role: 'group', 'aria-label': 'Table, scroll sideways', tabIndex: 0 } : {})}>
      {children}
    </div>
  );
}

/** Split a table row on unescaped pipes; `\|` stays a literal pipe in the cell. */
function cells(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, '')
    .replace(/(?<!\\)\|$/, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, '|'));
}

/** Two levels: items indented past the first item nest under the item before them. */
function list(items: Array<{ indent: number; ordered: boolean; text: string }>, key: number, doc?: MarkdownDoc): ReactNode {
  const base = items[0].indent;
  const top: Array<{ text: string; children: string[]; ordered: boolean }> = [];
  for (const item of items) {
    if (item.indent > base && top.length) top[top.length - 1].children.push(item.text);
    else top.push({ text: item.text, children: [], ordered: item.ordered });
  }
  const List = items[0].ordered ? 'ol' : 'ul';
  return (
    <List key={key}>
      {top.map((t, j) => (
        <li key={j}>
          {inline(t.text, doc)}
          {t.children.length > 0 && (
            <ul>
              {t.children.map((c, k) => (
                <li key={k}>{inline(c, doc)}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </List>
  );
}

// Earliest match wins; code spans first so their content is never formatted
type InlineRule = { re: RegExp; render: (m: RegExpMatchArray, k: number, doc?: MarkdownDoc) => ReactNode };

const IMAGE: InlineRule = {
  re: /!\[([^\]]*)\]\(([^()\s]+)\)/,
  render: (m, k, doc) => {
    const src = doc ? relativeMedia(m[2], doc.baseUrl) : undefined;
    return src ? <img key={k} src={src} alt={m[1]} loading="lazy" /> : <Fragment key={k}>{m[1]}</Fragment>;
  },
};

const INLINE: InlineRule[] = [
  { re: /`([^`]+)`/, render: (m, k) => <code key={k}>{m[1]}</code> },
  {
    re: /\[([^\]]+)\]\(([^()\s]+)\)/,
    render: (m, k, doc) => {
      // A guide links to its sibling pages with a relative path, kept in the same tab
      // (`install.md`, the form GitHub resolves, or `install`; either may end in #heading)
      const sibling = doc ? /^([a-z0-9][a-z0-9-]*)(?:\.md)?(#[\w-]+)?$/i.exec(m[2]) : null;
      if (sibling) return <a key={k} href={`/docs/${sibling[1]}${sibling[2] ?? ''}`}>{inline(m[1], doc)}</a>;
      const href = safeHref(m[2]);
      return href ? (
        <a key={k} href={href} target="_blank" rel="noopener noreferrer">
          {inline(m[1], doc)}
        </a>
      ) : (
        <Fragment key={k}>{inline(m[1], doc)}</Fragment>
      );
    },
  },
  { re: /\*\*(.+?)\*\*|__(.+?)__/, render: (m, k, doc) => <strong key={k}>{inline(m[1] ?? m[2], doc)}</strong> },
  { re: /(?<![*\w])\*(?!\s)(.+?)(?<!\s)\*(?!\*)|(?<![_\w])_(?!\s)(.+?)(?<!\s)_(?![_\w])/, render: (m, k, doc) => <em key={k}>{inline(m[1] ?? m[2], doc)}</em> },
];

export function inline(text: string, doc?: MarkdownDoc): ReactNode[] {
  const out: ReactNode[] = [];
  let rest = text;
  const rules = doc ? [IMAGE, ...INLINE] : INLINE;
  while (rest) {
    let best: { m: RegExpMatchArray; render: InlineRule['render'] } | null = null;
    for (const rule of rules) {
      const m = rest.match(rule.re);
      if (m && m.index !== undefined && (!best || m.index < (best.m.index ?? 0))) best = { m, render: rule.render };
    }
    if (!best || best.m.index === undefined) {
      out.push(rest);
      break;
    }
    if (best.m.index > 0) out.push(rest.slice(0, best.m.index));
    out.push(best.render(best.m, out.length, doc));
    rest = rest.slice(best.m.index + best.m[0].length);
  }
  return out;
}
