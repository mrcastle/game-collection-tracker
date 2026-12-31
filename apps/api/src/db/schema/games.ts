import { attributeKinds } from '@gct/contracts/games';
import {
  boolean,
  date,
  integer,
  pgEnum,
  pgTable,
  serial,
  smallint,
  text,
  unique,
} from 'drizzle-orm/pg-core';

export const games = pgTable('games', {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  attribution: text().notNull().default(''),
});

/** A kind of collectible in a game, for example mods or weapons. */
export const categories = pgTable(
  'categories',
  {
    id: serial().primaryKey(),
    gameId: integer()
      .notNull()
      .references(() => games.id, { onDelete: 'cascade' }),
    slug: text().notNull(),
    name: text().notNull(),
    position: smallint().notNull().default(0),
  },
  (table) => [unique().on(table.gameId, table.slug)],
);

export const attributeKind = pgEnum('attribute_kind', attributeKinds);

/** Describes one key of `items.attributes` for a category, so the UI needs no game knowledge. */
export const categoryAttributes = pgTable(
  'category_attributes',
  {
    id: serial().primaryKey(),
    categoryId: integer()
      .notNull()
      .references(() => categories.id, { onDelete: 'cascade' }),
    key: text().notNull(),
    label: text().notNull(),
    kind: attributeKind().notNull(),
    position: smallint().notNull().default(0),
    showInList: boolean().notNull().default(false),
    filterable: boolean().notNull().default(false),
  },
  (table) => [unique().on(table.categoryId, table.key)],
);

/** A group of items inside a game, for example the update that added them. */
export const sections = pgTable(
  'sections',
  {
    id: serial().primaryKey(),
    gameId: integer()
      .notNull()
      .references(() => games.id, { onDelete: 'cascade' }),
    slug: text().notNull(),
    name: text().notNull(),
    releasedOn: date(),
  },
  (table) => [unique().on(table.gameId, table.slug)],
);

/** A kind of place items come from in a game, for example an enemy or a mission. */
export const locationTypes = pgTable(
  'location_types',
  {
    id: serial().primaryKey(),
    gameId: integer()
      .notNull()
      .references(() => games.id, { onDelete: 'cascade' }),
    slug: text().notNull(),
    name: text().notNull(),
    position: smallint().notNull().default(0),
  },
  (table) => [unique().on(table.gameId, table.slug)],
);
