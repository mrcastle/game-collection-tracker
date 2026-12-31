interface QueryStatusProps {
  isPending: boolean;
  error: Error | null;
}

/** Shows loading and error states. Renders nothing once data is ready. */
export function QueryStatus({ isPending, error }: QueryStatusProps) {
  if (error) return <p className="empty error">Could not load data: {error.message}</p>;
  if (isPending) return <p className="empty">Loading…</p>;
  return null;
}
