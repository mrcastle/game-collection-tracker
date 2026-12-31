import type { AttributeDefinition } from '@gct/contracts/games';
import type { ItemSummary } from '@gct/contracts/items';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';

import { useGame } from '@/api/get-game';
import { QueryStatus } from '@/components/query-status';
import { Toolbar } from '@/components/toolbar';
import { useGameSlug } from '@/hooks/use-game-slug';
import { formatAttribute, listColumns } from '@/utils/attributes';

import { useItems } from '../api/get-items';

import { SectionList } from './section-list';

/** Distinct values of one attribute across the items, for a filter's options. */
function filterOptions(items: ItemSummary[], key: string): string[] {
  const values = new Set<string>();
  for (const item of items) {
    const value = formatAttribute(item.attributes[key]);
    if (value) values.add(value);
  }
  return [...values].sort();
}

/** Browses one category of the game, with the filters its attribute definitions allow. */
export function ItemBrowser() {
  const gameSlug = useGameSlug();
  const { data: game, isPending: gamePending, error: gameError } = useGame(gameSlug);
  const [params, setParams] = useSearchParams();
  const category =
    game?.categories.find((candidate) => candidate.slug === params.get('category')) ??
    game?.categories[0];
  const { data: items = [], isPending, error } = useItems(gameSlug, category?.slug);

  const [missingOnly, setMissingOnly] = useState(false);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const filterable = useMemo<AttributeDefinition[]>(
    () => category?.attributes.filter((attribute) => attribute.filterable) ?? [],
    [category],
  );
  const filtered = useMemo(
    () =>
      items.filter((item) =>
        Object.entries(filters).every(
          ([key, value]) => !value || formatAttribute(item.attributes[key]) === value,
        ),
      ),
    [items, filters],
  );

  if (!game || !category) return <QueryStatus isPending={gamePending} error={gameError} />;

  const selectCategory = (slug: string) => {
    setFilters({});
    setParams((current) => {
      const updated = new URLSearchParams(current);
      updated.set('category', slug);
      return updated;
    });
  };

  return (
    <>
      <Toolbar>
        {game.categories.length > 1 && (
          <select
            aria-label="Category"
            value={category.slug}
            onChange={(event) => selectCategory(event.target.value)}
          >
            {game.categories.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.name}
              </option>
            ))}
          </select>
        )}
        <label>
          <input
            type="checkbox"
            checked={missingOnly}
            onChange={(event) => setMissingOnly(event.target.checked)}
          />{' '}
          Missing only
        </label>
        {filterable.map((attribute) => (
          <select
            key={attribute.key}
            aria-label={attribute.label}
            value={filters[attribute.key] ?? ''}
            onChange={(event) =>
              setFilters((current) => ({ ...current, [attribute.key]: event.target.value }))
            }
          >
            <option value="">All: {attribute.label}</option>
            {filterOptions(items, attribute.key).map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        ))}
      </Toolbar>
      <QueryStatus isPending={isPending} error={error} />
      <SectionList
        items={filtered}
        columns={listColumns(game, [category.slug])}
        missingOnly={missingOnly}
      />
    </>
  );
}
