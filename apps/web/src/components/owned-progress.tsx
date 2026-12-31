import styles from './owned-progress.module.css';

interface OwnedProgressProps {
  owned: number;
  total: number;
}

export function OwnedProgress({ owned, total }: OwnedProgressProps) {
  return (
    <span className={styles.progress}>
      <progress value={owned} max={Math.max(total, 1)} aria-hidden="true" />
      <span className={styles.label}>
        {owned} of {total} owned
      </span>
    </span>
  );
}
