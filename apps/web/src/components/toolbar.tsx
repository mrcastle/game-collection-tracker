import type { ReactNode } from 'react';

import styles from './toolbar.module.css';

/** A row of filters and controls above a list. */
export function Toolbar({ children }: { children: ReactNode }) {
  return <div className={styles.toolbar}>{children}</div>;
}
