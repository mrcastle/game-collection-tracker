import type { AttributeDefinition, GameDetail } from '@gct/contracts/games';
import type { AttributeValue } from '@gct/contracts/items';

/**
 * The attributes to show as table columns for items from the given categories,
 * in definition order, each key once.
 */
export function listColumns(
  game: GameDetail,
  categorySlugs: Iterable<string>,
): AttributeDefinition[] {
  const wanted = new Set(categorySlugs);
  const columns = new Map<string, AttributeDefinition>();
  for (const category of game.categories) {
    if (!wanted.has(category.slug)) continue;
    for (const attribute of category.attributes) {
      if (attribute.showInList && !columns.has(attribute.key)) {
        columns.set(attribute.key, attribute);
      }
    }
  }
  return [...columns.values()];
}

export function formatAttribute(value: AttributeValue | undefined): string {
  if (value === undefined) return '';
  return typeof value === 'string' ? value : value.join(', ');
}
