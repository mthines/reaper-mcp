// Deterministic merge of two versions of one plugin record (pure; no network, no files).
//
// A record is `# Title`, a header, then `## ` sections (each optionally split into `### `
// subsections) and, last, `## Contribution provenance`. mergeRecord() keeps everything the stored
// record has and adds what the incoming one brings:
//   - tags: the union, except the single-valued ones (category, vendor, preference, style): two
//     different values are a conflict;
//   - a section both have: bullet and table lists are unioned by normalised line (a table row with
//     the same first cell but other text is a conflict), prose is kept when one text contains the
//     other, and two different texts are a conflict;
//   - sections only the incoming record has are appended; provenance paragraphs are unioned.
// A conflict never changes the result: the stored text stays and the conflict is listed for a decision.

export const PROVENANCE = 'Contribution provenance';
const SINGLE_TAGS = ['category', 'vendor', 'preference', 'style'];
const norm = (text) => text.replace(/\s+/g, ' ').trim().toLowerCase();
// `big` holds `small`, ignoring the full stop that ends a sentence
const contains = (big, small) => norm(big).includes(norm(small).replace(/[.!?]+$/, ''));
const paragraphs = (text) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

/** Cut text at its lines starting with `<marker> ` into `{ head, sections: [{ heading, body }] }`. */
function split(text, marker) {
  const chunks = text.trim().split(new RegExp(`\\n(?=${marker} )`));
  const head = chunks[0].startsWith(`${marker} `) ? '' : chunks.shift();
  const sections = chunks.map((chunk) => {
    const at = chunk.indexOf('\n');
    return { heading: (at < 0 ? chunk : chunk.slice(0, at)).slice(marker.length + 1).trim(), body: at < 0 ? '' : chunk.slice(at + 1).trim() };
  });
  return { head: head.trim(), sections };
}
const join = (marker, head, sections) =>
  [head, ...sections.map((s) => `${marker} ${s.heading}${s.body ? `\n\n${s.body}` : ''}`)].filter(Boolean).join('\n\n');

const lines = (text) => text.split('\n').map((l) => l.trimEnd()).filter((l) => l.trim());
const isList = (text) => lines(text).length > 0 && lines(text).every((l) => /^\s*([-*+]\s|\d+[.)]\s|\|)/.test(l));
const isTable = (text) => lines(text).every((l) => l.trim().startsWith('|'));
const firstCell = (row) => norm(row.trim().replace(/^\|/, '').split('|')[0] ?? '');
const cells = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
const isSeparator = (row) => row.trim().startsWith('|') && cells(row).every((c) => /^:?-+:?$/.test(c));
/** A line's identity: a table row ignores the spacing around its pipes and the length of a separator's dashes. */
const lineKey = (line) =>
  line.trim().startsWith('|') ? `|${cells(line).map((c) => (/^:?-+:?$/.test(c) ? `${c.startsWith(':') ? ':' : ''}---${c.endsWith(':') ? ':' : ''}` : norm(c))).join('|')}|` : norm(line);

/** Merge two texts of one unit; the second returned value lists conflicts `{ field, existing, incoming }`. */
function mergeText(existing, incoming, field, conflicts) {
  const a = existing.trim();
  const b = incoming.trim();
  if (norm(a) === norm(b) || !b) return a;
  if (!a) return b;
  if (isList(a) && isList(b)) {
    const table = isTable(a) && isTable(b);
    const out = lines(a);
    const seen = new Set(out.map(lineKey));
    const rows = new Map(table ? out.map((row) => [firstCell(row), row]) : []);
    const [storedHeader, incomingHeader] = [out, lines(b)].map((ls) => (table && ls.length > 1 && isSeparator(ls[1]) ? ls[0] : undefined));
    for (const line of lines(b)) {
      if (seen.has(lineKey(line))) continue;
      // a separator is layout, not content; a second header would land inside the table
      if (table && storedHeader && isSeparator(line)) continue;
      if (table && storedHeader && line === incomingHeader && firstCell(line) !== firstCell(storedHeader)) {
        conflicts.push({ field: `${field}#header`, existing: storedHeader.trim(), incoming: line.trim() });
        continue;
      }
      const stored = table ? rows.get(firstCell(line)) : undefined;
      if (stored) conflicts.push({ field: `${field}#row:${firstCell(line)}`, existing: stored.trim(), incoming: line.trim() });
      else {
        out.push(line);
        seen.add(lineKey(line));
      }
    }
    return out.join('\n');
  }
  if (contains(a, b)) return a;
  if (contains(b, a)) return b;
  conflicts.push({ field, existing: a, incoming: b });
  return a;
}

function mergeSection(existing, incoming, field, conflicts) {
  const a = split(existing, '###');
  const b = split(incoming, '###');
  if (!a.sections.length && !b.sections.length) return mergeText(existing, incoming, field, conflicts);
  const head = mergeText(a.head, b.head, field, conflicts);
  const sections = a.sections.map((s) => ({ ...s }));
  for (const sub of b.sections) {
    const stored = sections.find((s) => norm(s.heading) === norm(sub.heading));
    if (stored) stored.body = mergeText(stored.body, sub.body, `${field}/${stored.heading}`, conflicts);
    else sections.push(sub);
  }
  return join('###', head, sections);
}

const tagPrefix = (tag) => tag.split('::')[0];

function mergeTags(existing, incoming, conflicts) {
  const tags = [...existing];
  for (const tag of incoming) {
    if (tags.includes(tag)) continue;
    const prefix = tagPrefix(tag);
    const stored = tag.includes('::') && SINGLE_TAGS.includes(prefix) ? tags.find((t) => tagPrefix(t) === prefix && t.includes('::')) : undefined;
    if (stored) conflicts.push({ field: `tag:${prefix}`, existing: stored, incoming: tag });
    else tags.push(tag);
  }
  return tags;
}

/**
 * Replace `from` by `to` inside the section a conflict's `field` names (`section:<heading>[/<subsection>][#row:…|#header]`),
 * so text repeated elsewhere in the record is left alone. Returns the new value, or `undefined` when the place
 * cannot be found or `from` is ambiguous inside it (a repeated table row or header is one decision, so every copy changes).
 */
export function replaceInField(value, field, from, to) {
  const path = norm(field.replace(/#(row|header).*$/s, '').replace(/^section:/, ''));
  const table = /#(row:|header$)/.test(field);
  const swap = (text) => {
    const count = text.split(from).length - 1;
    return count === 0 || (count > 1 && !table) ? undefined : text.split(from).join(to);
  };
  const doc = split(value, '##');
  const at = doc.sections.findIndex((s) => norm(s.heading) === path);
  const inSub = at < 0 ? doc.sections.findIndex((s) => path.startsWith(`${norm(s.heading)}/`)) : -1;
  if (at < 0 && inSub < 0) return undefined;
  const sec = doc.sections[at < 0 ? inSub : at];
  let body;
  if (at >= 0) body = swap(sec.body);
  else {
    const sub = path.slice(norm(sec.heading).length + 1);
    const inner = split(sec.body, '###');
    const k = inner.sections.findIndex((s) => norm(s.heading) === sub);
    const text = k < 0 ? undefined : swap(inner.sections[k].body);
    if (text !== undefined) {
      inner.sections[k] = { ...inner.sections[k], body: text };
      body = join('###', inner.head, inner.sections);
    }
  }
  if (body === undefined) return undefined;
  doc.sections[at < 0 ? inSub : at] = { ...sec, body };
  return join('##', doc.head, doc.sections);
}

/** Add paragraphs (not already there, by normalised text) to a record's provenance section. */
export function addProvenance(value, notes) {
  const { head, sections } = split(value, '##');
  const at = sections.findIndex((s) => s.heading === PROVENANCE);
  const stored = at < 0 ? [] : paragraphs(sections[at].body);
  const added = notes.filter((n) => n.trim() && !stored.some((p) => norm(p) === norm(n)));
  if (!added.length) return value.trim();
  const body = [...stored, ...added.map((n) => n.trim())].join('\n\n');
  if (at < 0) sections.push({ heading: PROVENANCE, body });
  else sections[at] = { heading: PROVENANCE, body };
  return join('##', head, sections);
}

/**
 * Merge `incoming` ({ value, tags }) into `existing` ({ value, tags }).
 * `status` is `identical` (nothing to write), `merged` (write `value` and `tags`) or `conflict`
 * (`value` and `tags` hold everything except the conflicting units, which keep the stored text).
 */
export function mergeRecord(existing, incoming) {
  const merged = combine(existing, incoming);
  // Compare with the stored record written the same way, so a whitespace-only difference is no change
  const stored = combine(existing, { value: '', tags: [] });
  const same = merged.value === stored.value && merged.tags.length === existing.tags.length;
  return { ...merged, status: merged.conflicts.length ? 'conflict' : same ? 'identical' : 'merged' };
}

function combine(existing, incoming) {
  const conflicts = [];
  const a = split(existing.value, '##');
  const b = split(incoming.value, '##');
  const head = mergeHead(a.head, b.head);
  // every stored section goes through mergeSection, so a record is always written in one canonical layout
  const sections = a.sections.filter((s) => s.heading !== PROVENANCE).map((s) => ({ ...s, body: mergeSection(s.body, '', '', []) }));
  for (const sec of b.sections) {
    if (sec.heading === PROVENANCE) continue;
    const stored = sections.find((s) => norm(s.heading) === norm(sec.heading));
    if (stored) stored.body = mergeSection(stored.body, sec.body, `section:${stored.heading}`, conflicts);
    else sections.push(sec);
  }
  const provenance = [...a.sections, ...b.sections].filter((s) => s.heading === PROVENANCE).flatMap((s) => paragraphs(s.body));
  const unique = provenance.filter((p, i) => provenance.findIndex((q) => norm(q) === norm(p)) === i);
  if (unique.length) sections.push({ heading: PROVENANCE, body: unique.join('\n\n') });
  const value = join('##', head, sections);
  const tags = mergeTags(existing.tags, incoming.tags, conflicts);
  return { value, tags, conflicts };
}

/** The title and metadata lines stay as stored; any other paragraph only the incoming header has is added. */
function mergeHead(existing, incoming) {
  const extra = paragraphs(incoming).filter((p) => !p.startsWith('#') && !p.startsWith('**') && !paragraphs(existing).some((q) => norm(q) === norm(p)));
  return [existing.trim(), ...extra].filter(Boolean).join('\n\n');
}
