import { useDeferredValue } from 'react';
import { useSearchParams } from 'react-router';

import { useGame } from '@/api/get-game';
import { EmptyState } from '@/components/empty-state';
import { ItemTable } from '@/components/item-table';
import { QueryStatus } from '@/components/query-status';
import { Toolbar } from '@/components/toolbar';
import { useGameSlug } from '@/hooks/use-game-slug';
import { listColumns } from '@/utils/attributes';

import { useSearchItems } from '../api/search-items';

import styles from './search-panel.module.css';

export function SearchPanel() {
  const gameSlug = useGameSlug();
  const { data: game } = useGame(gameSlug);
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const deferredQuery = useDeferredValue(query);
  const { data: results, isFetching, error } = useSearchItems(gameSlug, deferredQuery);

  const setQuery = (value: string) =>
    setParams(
      (current) => {
        const updated = new URLSearchParams(current);
        if (value) updated.set('q', value);
        else updated.delete('q');
        return updated;
      },
      { replace: true },
    );

  return (
    <>
      <Toolbar>
        <input
          type="search"
          className={styles.input}
          aria-label="Search items"
          placeholder={game ? `Search ${game.name} items` : 'Search items'}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoFocus
        />
      </Toolbar>
      {!query.trim() ? (
        <EmptyState>Type a name to find an item. Small typos still match.</EmptyState>
      ) : (
        <>
          <QueryStatus isPending={isFetching && !results} error={error} />
          {results &&
            game &&
            (results.length > 0 ? (
              <>
                <p className={styles.muted}>
                  {results.length} result{results.length === 1 ? '' : 's'}
                </p>
                <ItemTable
                  items={results}
                  columns={listColumns(
                    game,
                    results.map((item) => item.category),
                  )}
                />
              </>
            ) : (
              <EmptyState>No items match.</EmptyState>
            ))}
        </>
      )}
    </>
  );
}
