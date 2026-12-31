import { errorSchema } from '@gct/contracts/errors';
import { gameParamsSchema } from '@gct/contracts/games';
import {
  itemDetailSchema,
  itemParamsSchema,
  itemSummarySchema,
  listItemsQuerySchema,
  searchItemsQuerySchema,
} from '@gct/contracts/items';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

import type { ItemsRepository } from './items.repository.ts';

interface ItemsRoutesOptions {
  items: ItemsRepository;
}

/** Routes inside the `/games/:game` scope, where `request.game` is set. */
export const itemsRoutes: FastifyPluginAsyncZod<ItemsRoutesOptions> = async (app, { items }) => {
  app.get(
    '/items',
    {
      schema: {
        params: gameParamsSchema,
        querystring: listItemsQuerySchema,
        response: { 200: z.array(itemSummarySchema) },
      },
    },
    async (request) => items.list(request.game.id, request.userId, request.query),
  );

  app.get(
    '/search',
    {
      schema: {
        params: gameParamsSchema,
        querystring: searchItemsQuerySchema,
        response: { 200: z.array(itemSummarySchema) },
      },
    },
    async (request) => items.search(request.game.id, request.userId, request.query.q),
  );

  app.get(
    '/items/:itemId',
    { schema: { params: itemParamsSchema, response: { 200: itemDetailSchema, 404: errorSchema } } },
    async (request, reply) => {
      const item = await items.get(request.game.id, request.userId, request.params.itemId);
      return item ?? reply.code(404).send({ message: 'Item not found' });
    },
  );
};
