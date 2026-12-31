import { Link } from 'react-router';

import { EmptyState } from '@/components/empty-state';

export function NotFoundRoute() {
  return (
    <EmptyState>
      This page does not exist. <Link to="/">Go to the game list</Link>.
    </EmptyState>
  );
}
