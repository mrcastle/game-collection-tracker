import type { Database } from '#db/client.ts';

import {
  type CollectionRepository,
  createCollectionRepository,
} from './collection/collection.repository.ts';
import { createGamesRepository, type GamesRepository } from './games/games.repository.ts';
import { createItemsRepository, type ItemsRepository } from './items/items.repository.ts';
import {
  createLocationsRepository,
  type LocationsRepository,
} from './locations/locations.repository.ts';

/** All data access the routes use. Tests pass fakes instead of a database. */
export interface Repositories {
  games: GamesRepository;
  items: ItemsRepository;
  locations: LocationsRepository;
  collection: CollectionRepository;
}

export function createRepositories(db: Database): Repositories {
  return {
    games: createGamesRepository(db),
    items: createItemsRepository(db),
    locations: createLocationsRepository(db),
    collection: createCollectionRepository(db),
  };
}
