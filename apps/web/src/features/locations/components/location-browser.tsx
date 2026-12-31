import { type LocationType, locationTypes } from '@gct/contracts/locations';
import { useMemo, useState } from 'react';

import { ItemTable } from '@/components/item-table';
import { OwnedProgress } from '@/components/owned-progress';
import { QueryStatus } from '@/components/query-status';
import { GAME_SLUG } from '@/config/game';
import { useSearchParamId } from '@/hooks/use-search-param-id';

import { useLocation } from '../api/get-location';
import { useLocations } from '../api/get-locations';

const TYPE_LABELS: Record<LocationType, string> = {
  enemy: 'Enemy',
  mission: 'Mission',
  syndicate: 'Syndicate or vendor',
  duviri: 'Duviri',
};

export function LocationBrowser() {
  const { data: locations = [], isPending, error } = useLocations(GAME_SLUG);
  const [locationId, selectLocation] = useSearchParamId('location');
  const [query, setQuery] = useState('');
  const [type, setType] = useState<LocationType | ''>('');

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return locations.filter(
      (location) =>
        (!type || location.type === type) && location.name.toLowerCase().includes(needle),
    );
  }, [locations, query, type]);

  return (
    <>
      <div className="toolbar">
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
          onChange={(event) => setType(event.target.value as LocationType | '')}
        >
          <option value="">All source types</option>
          {locationTypes.map((option) => (
            <option key={option} value={option}>
              {TYPE_LABELS[option]}
            </option>
          ))}
        </select>
        <span className="muted">{shown.length} locations</span>
      </div>
      <QueryStatus isPending={isPending} error={error} />
      <div className="location-browser">
        <ul className="location-list">
          {shown.map((location) => (
            <li key={location.id}>
              <button
                type="button"
                aria-current={location.id === locationId}
                onClick={() => selectLocation(location.id)}
              >
                <span>{location.name}</span>
                <span className="muted">
                  {location.ownedCount}/{location.itemCount}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <LocationItems locationId={locationId} />
      </div>
    </>
  );
}

function LocationItems({ locationId }: { locationId: number | null }) {
  const { data: location, isPending, error } = useLocation(GAME_SLUG, locationId);

  if (locationId === null) return <p className="empty">Pick a location to see what it drops.</p>;
  if (!location) return <QueryStatus isPending={isPending} error={error} />;

  return (
    <div>
      <h2 className="location-title">{location.name}</h2>
      <p className="muted">
        {TYPE_LABELS[location.type]} ·{' '}
        <OwnedProgress owned={location.ownedCount} total={location.itemCount} />
      </p>
      <ItemTable
        items={location.items}
        extraColumn={{ header: 'Chance', render: (item) => `${item.chance}%` }}
      />
    </div>
  );
}
