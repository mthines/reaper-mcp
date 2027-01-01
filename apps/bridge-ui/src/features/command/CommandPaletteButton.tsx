import { useCommandPalette } from './CommandProvider.js';
import { formatShortcut } from './shortcut.js';
import styles from './CommandPalette.module.css';

/** The palette's trigger, ⌘K in the header or `floating` on a narrow screen, where the header's is hidden; nothing without a provider */
export function CommandPaletteButton({ floating = false }: { floating?: boolean }) {
  const palette = useCommandPalette();
  if (!palette) return null;
  return (
    <button className={floating ? styles.floating : styles.trigger} onClick={() => palette.setOpen(true)} title="Command palette" aria-label="Command palette">
      {floating ? <span aria-hidden>⌘</span> : <kbd className={styles.kbd}>{formatShortcut(['mod+k'])}</kbd>}
    </button>
  );
}
