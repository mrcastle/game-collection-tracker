import { useDeferredValue } from 'react';
import { useSearchParams } from 'react-router';

import { ItemTable } from '@/components/item-table';
import { QueryStatus } from '@/components/query-status';
import { GAME_SLUG } from '@/config/game';

import { useSearchItems } from '../api/search-items';

export function SearchPanel() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const deferredQuery = useDeferredValue(query);
  const { data: results, isFetching, error } = useSearchItems(GAME_SLUG, deferredQuery);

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
      <div className="toolbar">
        <input
          type="search"
          className="search-input"
          aria-label="Search items"
          placeholder="Search items, for example Condition Overload"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoFocus
        />
      </div>
      {!query.trim() ? (
        <p className="empty">Type a name to find an item. Small typos still match.</p>
      ) : (
        <>
          <QueryStatus isPending={isFetching && !results} error={error} />
          {results &&
            (results.length > 0 ? (
              <>
                <p className="muted">
                  {results.length} result{results.length === 1 ? '' : 's'}
                </p>
                <ItemTable items={results} />
              </>
            ) : (
              <p className="empty">No items match.</p>
            ))}
        </>
      )}
    </>
  );
}
