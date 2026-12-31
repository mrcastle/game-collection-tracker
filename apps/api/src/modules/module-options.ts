import type { Database } from '../db/client.ts';

/** Dependencies every route module receives from `buildApp`. */
export interface ModuleOptions {
  db: Database;
  /** The user the request acts as. Fixed to the local user until accounts exist. */
  userId: string;
}
