import { ownedStateSchema } from '@gct/contracts/collection';
import { errorSchema } from '@gct/contracts/errors';
import { gameParamsSchema } from '@gct/contracts/games';
import { itemParamsSchema } from '@gct/contracts/items';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

import type { CollectionRepository } from './collection.repository.ts';

interface CollectionRoutesOptions {
  collection: CollectionRepository;
}

const itemSchema = {
  params: itemParamsSchema,
  response: { 200: ownedStateSchema, 404: errorSchema },
};

/** Routes inside the `/games/:game` scope, where `request.game` is set. */
export const collectionRoutes: FastifyPluginAsyncZod<CollectionRoutesOptions> = async (
  app,
  { collection },
) => {
  app.put('/collection/items/:itemId', { schema: itemSchema }, async (request, reply) => {
    const { itemId } = request.params;
    if (!(await collection.itemExists(request.game.id, itemId))) {
      return reply.code(404).send({ message: 'Item not found' });
    }
    await collection.markOwned(request.userId, itemId);
    return { itemId, owned: true };
  });

  app.delete('/collection/items/:itemId', { schema: itemSchema }, async (request) => {
    const { itemId } = request.params;
    await collection.markMissing(request.userId, itemId);
    return { itemId, owned: false };
  });

  app.delete(
    '/collection',
    { schema: { params: gameParamsSchema, response: { 204: z.void() } } },
    async (request, reply) => {
      await collection.clear(request.userId, request.game.id);
      return reply.code(204).send();
    },
  );
};
