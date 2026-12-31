import { Link } from 'react-router';

import { OwnedToggle } from '@/components/owned-toggle';
import { QueryStatus } from '@/components/query-status';
import { GAME_SLUG } from '@/config/game';
import { useSearchParamId } from '@/hooks/use-search-param-id';

import { useItem } from '../api/get-item';

export function ItemDetail() {
  const [itemId] = useSearchParamId('item');
  const { data: item, isPending, error } = useItem(GAME_SLUG, itemId);

  if (itemId === null) return <p className="empty">Select an item to see its entry.</p>;
  if (!item) return <QueryStatus isPending={isPending} error={error} />;

  return (
    <article className="item-detail">
      <h2>{item.name}</h2>
      <p className="muted">{[item.type, item.rarity, item.polarity].filter(Boolean).join(' · ')}</p>
      <OwnedToggle itemId={item.id} owned={item.owned} />

      {item.maxRankStats.length > 0 && (
        <section>
          <h3>Max rank</h3>
          <ul>
            {item.maxRankStats.map((stat) => (
              <li key={stat}>{stat}</li>
            ))}
          </ul>
        </section>
      )}

      <p>
        <strong>Added in</strong> {item.section?.name ?? 'Unknown update'}
        {item.section?.releasedOn && ` (${item.section.releasedOn})`}
      </p>

      <section>
        <h3>Where to get it</h3>
        {item.sources.length === 0 ? (
          <p className="muted">No drop source in data.</p>
        ) : (
          <table className="item-table">
            <thead>
              <tr>
                <th>Source</th>
                <th>Chance</th>
              </tr>
            </thead>
            <tbody>
              {item.sources.map((source) => (
                <tr key={source.locationId}>
                  <td>
                    <Link to={`/locations?location=${source.locationId}&item=${item.id}`}>
                      {source.location}
                    </Link>
                  </td>
                  <td>{source.chance}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {item.wikiUrl && (
        <p>
          <a href={item.wikiUrl} target="_blank" rel="noreferrer">
            Open on the WARFRAME Wiki
          </a>
        </p>
      )}
    </article>
  );
}
