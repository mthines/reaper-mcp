// A blind judge: matches one output to one of the case's descriptions, without knowing the arm or any name.

/** Deterministic option order per vote, so position bias cancels out and a rerun asks the same questions */
function order(options, seed) {
  const out = [...options];
  let a = seed;
  for (let i = out.length - 1; i > 0; i--) {
    a = (a * 48271) % 2147483647;
    const j = a % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export async function judge({ model, question, material, options, seed }) {
  const shown = order(options, seed + 1);
  const prompt = [
    question,
    ...shown.map((o, i) => `\n## Option ${i + 1}\n${o.description}`),
    `\n## Option ${shown.length + 1}\nNone of the above clearly fits: a generic part.`,
    `\n## The part\n${material}`,
    `\nReply with only the number of the best matching option.`,
  ].join('\n');
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model, max_tokens: 2000, messages: [{ role: 'user', content: prompt }] }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(`judge: ${res.status} ${body.error?.message}`);
  const reply = body.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  const n = Number(reply.match(/\d+/)?.[0]);
  if (!(n >= 1 && n <= shown.length + 1)) throw new Error(`judge replied "${reply}"`);
  return n === shown.length + 1 ? 'neither' : shown[n - 1].id;
}
