import type { AttributeDefinition } from '@gct/contracts/games';
import type { ItemSummary } from '@gct/contracts/items';
import type { ReactNode } from 'react';

import { useSearchParamId } from '@/hooks/use-search-param-id';
import { formatAttribute } from '@/utils/attributes';

import styles from './item-table.module.css';
import { OwnedToggle } from './owned-toggle';

interface ItemTableProps<Item extends ItemSummary> {
  items: Item[];
  /** Attribute columns, from the game's category definitions. */
  columns: AttributeDefinition[];
  /** Replaces the best-source column, for example with the drop chance at one location. */
  sourceColumn?: { header: string; render: (item: Item) => ReactNode };
}

export function ItemTable<Item extends ItemSummary>({
  items,
  columns,
  sourceColumn,
}: ItemTableProps<Item>) {
  const [, selectItem] = useSearchParamId('item');

  return (
    <div className={styles.scroll}>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
            <th>{sourceColumn ? sourceColumn.header : 'Best source'}</th>
            <th>
              <span className="visually-hidden">Owned</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <button type="button" className={styles.name} onClick={() => selectItem(item.id)}>
                  {item.name}
                </button>
              </td>
              {columns.map((column) => (
                <td key={column.key}>{formatAttribute(item.attributes[column.key])}</td>
              ))}
              <td>
                {sourceColumn ? (
                  sourceColumn.render(item)
                ) : item.bestSource ? (
                  <>
                    {item.bestSource.location}{' '}
                    <span className={styles.muted}>{item.bestSource.chance}%</span>
                  </>
                ) : (
                  <span className={styles.muted}>No drop source in data</span>
                )}
              </td>
              <td>
                <OwnedToggle itemId={item.id} owned={item.owned} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
