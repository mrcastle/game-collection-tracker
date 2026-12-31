import type { GameDetail } from '@gct/contracts/games';
import { useMemo, useState } from 'react';

import { useGame } from '@/api/get-game';
import { EmptyState } from '@/components/empty-state';
import { ItemTable } from '@/components/item-table';
import { OwnedProgress } from '@/components/owned-progress';
import { QueryStatus } from '@/components/query-status';
import { Toolbar } from '@/components/toolbar';
import { useGameSlug } from '@/hooks/use-game-slug';
import { useSearchParamId } from '@/hooks/use-search-param-id';
import { listColumns } from '@/utils/attributes';

import { useLocation } from '../api/get-location';
import { useLocations } from '../api/get-locations';

import styles from './location-browser.module.css';

export function LocationBrowser() {
  const gameSlug = useGameSlug();
  const { data: game } = useGame(gameSlug);
  const { data: locations = [], isPending, error } = useLocations(gameSlug);
  const [locationId, selectLocation] = useSearchParamId('location');
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return locations.filter(
      (location) =>
        (!type || location.type === type) && location.name.toLowerCase().includes(needle),
    );
  }, [locations, query, type]);

  return (
    <>
      <Toolbar>
        <input
          type="search"
          aria-label="Filter locations"
          placeholder="Filter locations"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select
          aria-label="Source type"
          value={type}
          onChange={(event) => setType(event.target.value)}
        >
          <option value="">All source types</option>
          {game?.locationTypes.map((option) => (
            <option key={option.slug} value={option.slug}>
              {option.name}
            </option>
          ))}
        </select>
        <span className={styles.muted}>{shown.length} locations</span>
      </Toolbar>
      <QueryStatus isPending={isPending} error={error} />
      <div className={styles.browser}>
        <ul className={styles.list}>
          {shown.map((location) => (
            <li key={location.id}>
              <button
                type="button"
                aria-current={location.id === locationId}
                onClick={() => selectLocation(location.id)}
              >
                <span>{location.name}</span>
                <span className={styles.muted}>
                  {location.ownedCount}/{location.itemCount}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {game && <LocationItems game={game} locationId={locationId} />}
      </div>
    </>
  );
}

function LocationItems({ game, locationId }: { game: GameDetail; locationId: number | null }) {
  const { data: location, isPending, error } = useLocation(game.slug, locationId);

  if (locationId === null) return <EmptyState>Pick a location to see what it drops.</EmptyState>;
  if (!location) return <QueryStatus isPending={isPending} error={error} />;

  const typeName = game.locationTypes.find((type) => type.slug === location.type)?.name;
  const categories = new Set(location.items.map((item) => item.category));

  return (
    <div>
      <h2 className={styles.title}>{location.name}</h2>
      <p className={styles.muted}>
        {typeName} · <OwnedProgress owned={location.ownedCount} total={location.itemCount} />
      </p>
      <ItemTable
        items={location.items}
        columns={listColumns(game, categories)}
        sourceColumn={{ header: 'Chance', render: (item) => `${item.chance}%` }}
      />
    </div>
  );
}
