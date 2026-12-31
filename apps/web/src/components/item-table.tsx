import type { ItemSummary } from '@gct/contracts/items';
import type { ReactNode } from 'react';

import { OwnedToggle } from '@/components/owned-toggle';
import { useSearchParamId } from '@/hooks/use-search-param-id';

interface ItemTableProps<Item extends ItemSummary> {
  items: Item[];
  /** Optional extra column, for example the drop chance at one location. */
  extraColumn?: { header: string; render: (item: Item) => ReactNode };
}

export function ItemTable<Item extends ItemSummary>({ items, extraColumn }: ItemTableProps<Item>) {
  const [, selectItem] = useSearchParamId('item');

  return (
    <div className="table-scroll">
      <table className="item-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Rarity</th>
            <th>{extraColumn ? extraColumn.header : 'Best source'}</th>
            <th>
              <span className="visually-hidden">Owned</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <button type="button" className="link" onClick={() => selectItem(item.id)}>
                  {item.name}
                </button>
              </td>
              <td>{item.type && <span className="tag">{item.type}</span>}</td>
              <td>{item.rarity}</td>
              <td>
                {extraColumn ? (
                  extraColumn.render(item)
                ) : item.bestSource ? (
                  <>
                    {item.bestSource.location}{' '}
                    <span className="muted">{item.bestSource.chance}%</span>
                  </>
                ) : (
                  <span className="muted">No drop source in data</span>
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
