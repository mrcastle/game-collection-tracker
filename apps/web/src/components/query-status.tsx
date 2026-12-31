import { EmptyState } from './empty-state';

interface QueryStatusProps {
  isPending: boolean;
  error: Error | null;
}

/** Shows loading and error states. Renders nothing once data is ready. */
export function QueryStatus({ isPending, error }: QueryStatusProps) {
  if (error) return <EmptyState tone="error">Could not load data: {error.message}</EmptyState>;
  if (isPending) return <EmptyState>Loading…</EmptyState>;
  return null;
}
