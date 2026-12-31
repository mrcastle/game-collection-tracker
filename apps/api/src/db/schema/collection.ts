import { integer, pgTable, primaryKey, text, timestamp } from 'drizzle-orm/pg-core';

import { items } from './catalog.ts';

export const users = pgTable('users', {
  id: text().primaryKey(),
  displayName: text().notNull(),
});

/** One row per item a user owns. A missing row means the item is not owned. */
export const collectionEntries = pgTable(
  'collection_entries',
  {
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    itemId: integer()
      .notNull()
      .references(() => items.id, { onDelete: 'cascade' }),
    ownedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.itemId] })],
);
