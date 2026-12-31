import type { Database } from './client.ts';
import { users } from './schema/collection.ts';

/**
 * The only user until accounts exist. Every collection request acts as this user.
 * Remove this when Better Auth is added.
 */
export const LOCAL_USER_ID = 'local';

export async function seedLocalUser(db: Database): Promise<void> {
  await db
    .insert(users)
    .values({ id: LOCAL_USER_ID, displayName: 'Local user' })
    .onConflictDoNothing();
}
