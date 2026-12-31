import type { ItemSummary } from '@gct/contracts/items';
import type { FastifyInstance } from 'fastify';
import { vi } from 'vitest';

import { buildApp } from '#app.ts';
import type { GameRef } from '#modules/games/games.repository.ts';
import type { Repositories } from '#modules/repositories.ts';

export const TEST_GAME: GameRef = { id: 7, slug: 'test-game' };

/**
 * Repositories that hold no data: the test game exists and every other lookup
 * finds nothing. Tests set the results they need with `vi.mocked(...)`.
 */
export function createFakeRepositories(): Repositories {
  return {
    games: {
      list: vi.fn(() => Promise.resolve([])),
      findBySlug: vi.fn((slug: string) =>
        Promise.resolve(slug === TEST_GAME.slug ? TEST_GAME : undefined),
      ),
      getDetail: vi.fn(() => Promise.resolve(undefined)),
    },
    items: {
      list: vi.fn(() => Promise.resolve([])),
      search: vi.fn(() => Promise.resolve([])),
      get: vi.fn(() => Promise.resolve(undefined)),
      listAtLocation: vi.fn(() => Promise.resolve([])),
    },
    locations: {
      list: vi.fn(() => Promise.resolve([])),
      get: vi.fn(() => Promise.resolve(undefined)),
    },
    collection: {
      itemExists: vi.fn(() => Promise.resolve(false)),
      markOwned: vi.fn(() => Promise.resolve()),
      markMissing: vi.fn(() => Promise.resolve()),
      clear: vi.fn(() => Promise.resolve()),
    },
  };
}

export interface TestApp {
  app: FastifyInstance;
  repositories: Repositories;
}

/** Builds the API on fake repositories, so route tests need no database. */
export async function createTestApp(): Promise<TestApp> {
  const repositories = createFakeRepositories();
  return { app: await buildApp({ repositories }), repositories };
}

export function itemSummary(overrides: Partial<ItemSummary> = {}): ItemSummary {
  return {
    id: 1,
    name: 'Test Item',
    category: 'things',
    section: { slug: 'season-1', name: 'Season 1', releasedOn: '2024-01-01' },
    attributes: { colour: 'Blue' },
    bestSource: { locationId: 3, location: 'Test Cave', chance: 12.5 },
    owned: false,
    ...overrides,
  };
}
