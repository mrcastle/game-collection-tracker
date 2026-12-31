import type { FastifyInstance } from 'fastify';

import { LOCAL_USER_ID } from '#db/seed-local-user.ts';

declare module 'fastify' {
  interface FastifyRequest {
    /** The user the request acts as. */
    userId: string;
  }
}

/**
 * Sets `request.userId` for every route in `app`. Until accounts exist, every
 * request acts as the local user; an auth plugin replaces this one later.
 */
export function addCurrentUser(app: FastifyInstance): void {
  app.decorateRequest('userId', '');
  app.addHook('onRequest', (request, _reply, done) => {
    request.userId = LOCAL_USER_ID;
    done();
  });
}
