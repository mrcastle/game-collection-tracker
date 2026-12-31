import { users } from '#db/schema/collection.ts';

import type { Database } from './client.ts';

/**
 * The only user until accounts exist. The current-user plugin assigns it to every request.
 * Remove this when Better Auth is added.
 */
export const LOCAL_USER_ID = 'local';

export async function seedLocalUser(db: Database): Promise<void> {
  await db
    .insert(users)
    .values({ id: LOCAL_USER_ID, displayName: 'Local user' })
    .onConflictDoNothing();
}
