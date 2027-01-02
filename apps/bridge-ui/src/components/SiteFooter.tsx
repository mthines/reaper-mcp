import { DISCORD_URL, REPO_URL } from '../lib/links.js';
import styles from './SiteFooter.module.css';

/** Where to read on and where to ask, at the end of a page; `docsHref` for a page that is not in the docs itself */
export function SiteFooter({ docsHref }: { docsHref?: string }) {
  return (
    <footer className={styles.footer} data-testid="site-footer">
      <span>Stuck, or something here is wrong?</span>
      {docsHref && <a href={docsHref} target="_blank" rel="noreferrer">Docs</a>}
      <a href={DISCORD_URL} target="_blank" rel="noreferrer">Ask on Discord</a>
      <a href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer">Report an issue</a>
      <a href={REPO_URL} target="_blank" rel="noreferrer">GitHub</a>
    </footer>
  );
}
