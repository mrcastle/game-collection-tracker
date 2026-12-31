import type { ReactNode } from 'react';

import styles from './empty-state.module.css';

interface EmptyStateProps {
  children: ReactNode;
  tone?: 'neutral' | 'error';
}

/** A centered message for empty, loading and error states. */
export function EmptyState({ children, tone = 'neutral' }: EmptyStateProps) {
  return (
    <p className={tone === 'error' ? `${styles.empty} ${styles.error}` : styles.empty}>
      {children}
    </p>
  );
}
