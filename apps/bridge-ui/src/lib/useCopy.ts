import { useState } from 'react';

/** The clipboard API needs a secure context; a phone that opens the page by the computer's address has none */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true; // no keyboard pops up on a phone
    field.style.cssText = 'position:fixed;top:0;opacity:0';
    const focused = document.activeElement;
    document.body.append(field);
    field.select();
    const copied = document.execCommand?.('copy') ?? false;
    field.remove();
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
    return copied;
  }
}

export function useCopy(): [string | null, (text: string, what: string) => void] {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (text: string, what: string) => {
    if (!(await copyText(text))) return;
    setCopied(what);
    setTimeout(() => setCopied((c) => (c === what ? null : c)), 2200);
  };
  return [copied, copy];
}
