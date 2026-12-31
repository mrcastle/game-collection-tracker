import { Link } from 'react-router';

import { useGame } from '@/api/get-game';
import { EmptyState } from '@/components/empty-state';
import { OwnedToggle } from '@/components/owned-toggle';
import { QueryStatus } from '@/components/query-status';
import { useGameSlug } from '@/hooks/use-game-slug';
import { useSearchParamId } from '@/hooks/use-search-param-id';
import { formatAttribute } from '@/utils/attributes';

import { useItem } from '../api/get-item';

import styles from './item-detail.module.css';

/** The selected item's entry, laid out from its category's attribute definitions. */
export function ItemDetail() {
  const gameSlug = useGameSlug();
  const [itemId] = useSearchParamId('item');
  const { data: game } = useGame(gameSlug);
  const { data: item, isPending, error } = useItem(gameSlug, itemId);

  if (itemId === null) return <EmptyState>Select an item to see its entry.</EmptyState>;
  if (!item || !game) return <QueryStatus isPending={isPending} error={error} />;

  const attributes =
    game.categories.find((category) => category.slug === item.category)?.attributes ?? [];
  const textAttributes = attributes.filter(
    (attribute) => attribute.kind === 'text' && item.attributes[attribute.key] !== undefined,
  );
  const listAttributes = attributes.filter((attribute) => {
    const value = item.attributes[attribute.key];
    return attribute.kind === 'list' && Array.isArray(value) && value.length > 0;
  });

  return (
    <article className={styles.detail}>
      <h2>{item.name}</h2>
      <OwnedToggle itemId={item.id} owned={item.owned} />

      <dl className={styles.facts}>
        {textAttributes.map((attribute) => (
          <div key={attribute.key}>
            <dt>{attribute.label}</dt>
            <dd>{formatAttribute(item.attributes[attribute.key])}</dd>
          </div>
        ))}
        <div>
          <dt>Added in</dt>
          <dd>
            {item.section?.name ?? 'Unknown'}
            {item.section?.releasedOn && ` (${item.section.releasedOn})`}
          </dd>
        </div>
      </dl>

      {listAttributes.map((attribute) => (
        <section key={attribute.key}>
          <h3>{attribute.label}</h3>
          <ul>
            {[item.attributes[attribute.key]].flat().map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      ))}

      <section>
        <h3>Where to get it</h3>
        {item.sources.length === 0 ? (
          <p className={styles.muted}>No drop source in data.</p>
        ) : (
          <table>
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
                    <Link
                      to={`/games/${gameSlug}/locations?location=${source.locationId}&item=${item.id}`}
                    >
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

      {item.links.length > 0 && (
        <ul className={styles.links}>
          {item.links.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noreferrer">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
