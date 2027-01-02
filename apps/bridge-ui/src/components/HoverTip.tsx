import { useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../lib/cx.js';
import styles from './HoverTip.module.css';

/** The box a tip must stay inside: the nearest ancestor that clips sideways (the drawer), else the window */
function boundsOf(el: HTMLElement): { left: number; right: number } {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowX;
    if (o !== 'visible') {
      const r = p.getBoundingClientRect();
      return { left: r.left, right: r.right };
    }
  }
  // Not innerWidth: on a phone that grows with whatever sticks out, such as the tip itself
  return { left: 0, right: document.documentElement.clientWidth };
}

/** The box a tip is drawn in, above its host (any positioned element), or below one at the top of the screen; it slides sideways to stay inside the drawer */
export function Tip({ className, children, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--shift', '0px');
    const r = el.getBoundingClientRect();
    el.toggleAttribute('data-below', r.top < 0);
    const box = boundsOf(el);
    let shift = Math.min(0, box.right - 4 - r.right);
    if (r.left + shift < box.left + 4) shift = box.left + 4 - r.left;
    el.style.setProperty('--shift', `${shift}px`);
  }, []);
  return <span {...rest} ref={ref} role="tooltip" className={cx(styles.tip, className)}>{children}</span>;
}

/**
 * A cell whose value shows in a tip above it while the pointer is over it, at once (a native `title` waits
 * about a second and needs a steady hand on a small mark). Use it for marks that draw a value without printing
 * it: a fader, a pan dot, a bar, a needle with the previous call beside it. Several lines go one per row. For the
 * name of a button, use `IconButton`.
 */
export function HoverTip({ tip, className, children, ...rest }: { tip: string | string[]; children?: ReactNode } & HTMLAttributes<HTMLElement>) {
  const [on, setOn] = useState(false);
  const lines = typeof tip === 'string' ? [tip] : tip;
  return (
    <span {...rest} className={cx(className, styles.host)} onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)}>
      {children}
      {on && (
        <Tip className="mono">
          {lines.map((l, i) => (
            <span key={i} className={styles.line}>{l}</span>
          ))}
        </Tip>
      )}
    </span>
  );
}
