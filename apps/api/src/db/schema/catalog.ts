import { locationTypes } from '@gct/contracts/locations';
import {
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  unique,
} from 'drizzle-orm/pg-core';

import { categories, games, sections } from './games.ts';

/** Game-specific fields that do not need their own column. */
export interface ItemAttributes {
  type?: string;
  rarity?: string;
  polarity?: string;
  maxRankStats?: string[];
  wikiUrl?: string;
}

export const items = pgTable(
  'items',
  {
    id: serial().primaryKey(),
    gameId: integer()
      .notNull()
      .references(() => games.id, { onDelete: 'cascade' }),
    categoryId: integer()
      .notNull()
      .references(() => categories.id),
    sectionId: integer().references(() => sections.id),
    /** The item's id in the source data, used to update it on the next import. */
    externalId: text().notNull(),
    name: text().notNull(),
    attributes: jsonb().$type<ItemAttributes>().notNull().default({}),
  },
  (table) => [
    unique().on(table.gameId, table.externalId),
    index('items_name_trgm_idx').using('gin', table.name.op('gin_trgm_ops')),
  ],
);

export const locationType = pgEnum('location_type', locationTypes);

export const locations = pgTable(
  'locations',
  {
    id: serial().primaryKey(),
    gameId: integer()
      .notNull()
      .references(() => games.id, { onDelete: 'cascade' }),
    name: text().notNull(),
    type: locationType().notNull(),
  },
  (table) => [unique().on(table.gameId, table.name)],
);

export const itemSources = pgTable(
  'item_sources',
  {
    itemId: integer()
      .notNull()
      .references(() => items.id, { onDelete: 'cascade' }),
    locationId: integer()
      .notNull()
      .references(() => locations.id, { onDelete: 'cascade' }),
    /** Drop chance in percent. */
    chance: numeric({ precision: 7, scale: 4, mode: 'number' }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.itemId, table.locationId] }),
    index().on(table.locationId),
  ],
);
