import { collectionEntryParamsSchema, ownedStateSchema } from '@gct/contracts/collection';
import { errorSchema } from '@gct/contracts/errors';
import { gameSlugParamsSchema } from '@gct/contracts/games';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { findGameId } from '../games/games.queries.ts';
import type { ModuleOptions } from '../module-options.ts';

import { clearCollection, itemExists, markMissing, markOwned } from './collection.queries.ts';

const itemSchema = {
  params: collectionEntryParamsSchema,
  response: { 200: ownedStateSchema, 404: errorSchema },
};

export const collectionRoutes: FastifyPluginAsyncZod<ModuleOptions> = async (
  app,
  { db, userId },
) => {
  app.put('/collection/items/:itemId', { schema: itemSchema }, async (request, reply) => {
    const { itemId } = request.params;
    if (!(await itemExists(db, itemId))) {
      return reply.code(404).send({ message: 'Item not found' });
    }
    await markOwned(db, userId, itemId);
    return { itemId, owned: true };
  });

  app.delete('/collection/items/:itemId', { schema: itemSchema }, async (request) => {
    const { itemId } = request.params;
    await markMissing(db, userId, itemId);
    return { itemId, owned: false };
  });

  app.delete(
    '/games/:game/collection',
    { schema: { params: gameSlugParamsSchema, response: { 204: z.void(), 404: errorSchema } } },
    async (request, reply) => {
      const gameId = await findGameId(db, request.params.game);
      if (gameId === undefined) return reply.code(404).send({ message: 'Game not found' });
      await clearCollection(db, userId, gameId);
      return reply.code(204).send();
    },
  );
};
