import { useEffect, useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type Ref } from 'react';
import { Tip } from './HoverTip.js';
import styles from './IconButton.module.css';

/** How long a finger holds, or a mouse rests, before the name shows */
const HOLD_MS = 500;
/** How long the name stays once the finger that covered the button is gone */
const LINGER_MS = 1500;

type Props = {
  /** What the button does: its accessible name, and the tip */
  label: string;
  /** Shown and read out in place of the name while set, for a press whose result is not on screen: "Copied" */
  done?: string | false;
  /** A key that does the same, added to the tip where there is a mouse */
  shortcut?: string;
  /** Replaces the default look, a 44 px square */
  className?: string;
  ref?: Ref<HTMLButtonElement>;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'title'>;

/**
 * A button drawn as an icon. Its name shows in a tip on a long press, under a resting mouse and on Tab, also while it
 * is disabled. A long press only asks for the name, so it does not press the button.
 */
export function IconButton({ label, done, shortcut, className = styles.button, type = 'button', children, ...rest }: Props) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const down = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = (on: boolean) => {
    window.clearTimeout(timer.current);
    setOpen(on);
  };
  const after = (ms: number, then: () => void) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(then, ms);
  };
  const name = () => {
    held.current = true;
    show(true);
  };
  const release = (ev: PointerEvent) => {
    down.current = false;
    if (ev.pointerType === 'mouse') return;
    if (held.current) after(LINGER_MS, () => setOpen(false));
    else show(false);
  };

  return (
    <span
      className={styles.host}
      onPointerEnter={(ev) => ev.pointerType === 'mouse' && after(HOLD_MS, () => setOpen(true))}
      onPointerLeave={(ev) => ev.pointerType === 'mouse' && show(false)}
      onPointerDown={(ev) => {
        held.current = false;
        down.current = true;
        show(false);
        if (ev.pointerType === 'mouse') return;
        after(HOLD_MS, name);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      // Android's own long press, which can come before ours and then sends no click: a menu, or selected text
      onContextMenu={(ev) => {
        if ((ev.nativeEvent as globalThis.PointerEvent).pointerType !== 'touch') return;
        ev.preventDefault();
        if (held.current) return;
        name();
        // Windows sends it once the finger is up, so no release follows to hide the name
        if (!down.current) after(LINGER_MS, () => setOpen(false));
      }}
      onClickCapture={(ev) => {
        // A keyboard or a screen reader clicks without a pointer (detail 0), so an earlier hold is not its own
        if (!held.current || ev.detail === 0) return;
        held.current = false;
        ev.preventDefault();
        ev.stopPropagation();
      }}
      onKeyDown={() => show(false)}
      onKeyUp={(ev) => ev.key === 'Tab' && show(true)}
      onBlur={() => show(false)}
    >
      <button {...rest} type={type} className={className} aria-label={label}>{children}</button>
      <span aria-live="polite">
        {done ? <Tip key="done" className={styles.tip}>{done}</Tip> : open && <Tip key="name" className={styles.tip} aria-hidden>{label}{shortcut && <span className={styles.shortcut}> ({shortcut})</span>}</Tip>}
      </span>
    </span>
  );
}
