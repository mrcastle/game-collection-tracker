import type { AttributeDefinition } from '@gct/contracts/games';
import type { ItemSummary, Section } from '@gct/contracts/items';
import { useMemo, useState } from 'react';

import { ItemTable } from '@/components/item-table';
import { OwnedProgress } from '@/components/owned-progress';

import styles from './section-list.module.css';

const UNSORTED: Section = { slug: '', name: 'Unsorted', releasedOn: null };

interface SectionGroup {
  section: Section;
  items: ItemSummary[];
}

/** Groups items by section, newest release first, with undated sections last. */
function groupBySection(items: ItemSummary[]): SectionGroup[] {
  const groups = new Map<string, SectionGroup>();
  for (const item of items) {
    const section = item.section ?? UNSORTED;
    const group = groups.get(section.slug) ?? { section, items: [] };
    group.items.push(item);
    groups.set(section.slug, group);
  }
  return [...groups.values()].sort((a, b) =>
    (b.section.releasedOn ?? '').localeCompare(a.section.releasedOn ?? ''),
  );
}

interface SectionListProps {
  items: ItemSummary[];
  columns: AttributeDefinition[];
  /** Hides owned rows. Section counts still include them. */
  missingOnly: boolean;
}

export function SectionList({ items, columns, missingOnly }: SectionListProps) {
  const groups = useMemo(() => groupBySection(items), [items]);
  return groups.map((group, index) => (
    <SectionGroupView
      key={group.section.slug}
      group={group}
      columns={columns}
      missingOnly={missingOnly}
      defaultOpen={index === 0}
    />
  ));
}

interface SectionGroupViewProps {
  group: SectionGroup;
  columns: AttributeDefinition[];
  missingOnly: boolean;
  defaultOpen: boolean;
}

function SectionGroupView({ group, columns, missingOnly, defaultOpen }: SectionGroupViewProps) {
  const [open, setOpen] = useState(defaultOpen);
  const owned = group.items.filter((item) => item.owned).length;
  const shown = missingOnly ? group.items.filter((item) => !item.owned) : group.items;

  return (
    <details
      className={styles.group}
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <strong>{group.section.name}</strong>{' '}
        <span className={styles.muted}>{group.section.releasedOn}</span>{' '}
        <OwnedProgress owned={owned} total={group.items.length} />
      </summary>
      {/* Rows render only while open, so long lists stay fast. */}
      {open &&
        (shown.length > 0 ? (
          <ItemTable items={shown} columns={columns} />
        ) : (
          <p className={styles.muted}>All owned.</p>
        ))}
    </details>
  );
}
