interface OwnedProgressProps {
  owned: number;
  total: number;
}

export function OwnedProgress({ owned, total }: OwnedProgressProps) {
  return (
    <span className="owned-progress">
      <progress value={owned} max={Math.max(total, 1)} aria-hidden="true" />
      <span className="muted">
        {owned} of {total} owned
      </span>
    </span>
  );
}
