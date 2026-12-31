import { date, integer, pgTable, serial, text, unique } from 'drizzle-orm/pg-core';

export const games = pgTable('games', {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
});

export const categories = pgTable(
  'categories',
  {
    id: serial().primaryKey(),
    gameId: integer()
      .notNull()
      .references(() => games.id, { onDelete: 'cascade' }),
    slug: text().notNull(),
    name: text().notNull(),
  },
  (table) => [unique().on(table.gameId, table.slug)],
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
