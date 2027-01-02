import type { ReactNode } from 'react';
import { cx } from '../lib/cx.js';
import styles from '../styles/drawer.module.css';
import { IconButton } from './IconButton.js';
import { CloseIcon } from './icons.js';
import { ResizeHandle, useDrawerWidth } from './ResizeHandle.js';

type Props = {
  /** The panel's accessible name */
  label: string;
  title: ReactNode;
  /** Replaces the title's one-line look */
  titleClassName?: string;
  /** More buttons beside Close, each with the class `icon-btn` */
  actions?: ReactNode;
  closeLabel?: string;
  onClose: () => void;
  /** Its width until the viewer drags one; see `useDrawerWidth` */
  defaultPx?: number;
  /** False keeps the width its class gives it */
  resizable?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * A panel on the right side, over the whole screen on a phone. Put what scrolls in `Drawer.Body`, and anything that
 * stays put, such as tabs, above it. Escape is the caller's: a panel can have its own first use for it.
 */
export function DrawerRoot({ label, title, titleClassName = styles.drawerTitle, actions, closeLabel = 'Close', onClose, defaultPx, resizable = true, className, children }: Props) {
  const width = useDrawerWidth(defaultPx);
  return (
    <aside className={cx(styles.drawer, className)} aria-label={label} style={resizable ? width.style : undefined}>
      {resizable && <ResizeHandle fraction={width.fraction} onCommit={width.setFraction} defaultPx={defaultPx} />}
      <div className={styles.drawerHead}>
        <div className={titleClassName}>{title}</div>
        <div className={styles.drawerActions}>
          {actions}
          <IconButton className="icon-btn" label={closeLabel} shortcut="Esc" onClick={onClose}><CloseIcon /></IconButton>
        </div>
      </div>
      {children}
    </aside>
  );
}

/** The part of a drawer that scrolls */
export function DrawerBody({ children }: { children: ReactNode }) {
  return <div className={styles.drawerBody}>{children}</div>;
}
