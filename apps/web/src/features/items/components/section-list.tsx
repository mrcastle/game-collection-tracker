import type { ItemSummary, Section } from '@gct/contracts/items';
import { useMemo, useState } from 'react';

import { ItemTable } from '@/components/item-table';
import { OwnedProgress } from '@/components/owned-progress';
import { QueryStatus } from '@/components/query-status';
import { GAME_SLUG } from '@/config/game';

import { useItems } from '../api/get-items';

const UNKNOWN_SECTION: Section = { slug: 'unknown', name: 'Unknown update', releasedOn: null };

interface SectionGroup {
  section: Section;
  items: ItemSummary[];
}

/** Groups items by section, newest release first, with unknown sections last. */
function groupBySection(items: ItemSummary[]): SectionGroup[] {
  const groups = new Map<string, SectionGroup>();
  for (const item of items) {
    const section = item.section ?? UNKNOWN_SECTION;
    const group = groups.get(section.slug) ?? { section, items: [] };
    group.items.push(item);
    groups.set(section.slug, group);
  }
  return [...groups.values()].sort((a, b) =>
    (b.section.releasedOn ?? '').localeCompare(a.section.releasedOn ?? ''),
  );
}

export function SectionList() {
  const { data: items = [], isPending, error } = useItems(GAME_SLUG);
  const [missingOnly, setMissingOnly] = useState(false);
  const [type, setType] = useState('');

  const types = useMemo(
    () => [...new Set(items.flatMap((item) => (item.type ? [item.type] : [])))].sort(),
    [items],
  );
  const groups = useMemo(
    () => groupBySection(type ? items.filter((item) => item.type === type) : items),
    [items, type],
  );

  return (
    <>
      <div className="toolbar">
        <label>
          <input
            type="checkbox"
            checked={missingOnly}
            onChange={(event) => setMissingOnly(event.target.checked)}
          />{' '}
          Missing only
        </label>
        <select
          aria-label="Item type"
          value={type}
          onChange={(event) => setType(event.target.value)}
        >
          <option value="">All types</option>
          {types.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </div>
      <QueryStatus isPending={isPending} error={error} />
      {groups.map((group, index) => (
        <SectionGroupView
          key={group.section.slug}
          group={group}
          missingOnly={missingOnly}
          defaultOpen={index === 0}
        />
      ))}
    </>
  );
}

interface SectionGroupViewProps {
  group: SectionGroup;
  missingOnly: boolean;
  defaultOpen: boolean;
}

function SectionGroupView({ group, missingOnly, defaultOpen }: SectionGroupViewProps) {
  const [open, setOpen] = useState(defaultOpen);
  const owned = group.items.filter((item) => item.owned).length;
  const shown = missingOnly ? group.items.filter((item) => !item.owned) : group.items;

  return (
    <details
      className="section-group"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <strong>{group.section.name}</strong>{' '}
        <span className="muted">{group.section.releasedOn}</span>{' '}
        <OwnedProgress owned={owned} total={group.items.length} />
      </summary>
      {/* Rows render only while open, so 1,700 items stay fast. */}
      {open &&
        (shown.length > 0 ? <ItemTable items={shown} /> : <p className="muted">All owned.</p>)}
    </details>
  );
}
