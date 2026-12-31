import { errorSchema } from '@gct/contracts/errors';
import { gameSlugParamsSchema } from '@gct/contracts/games';
import {
  itemDetailSchema,
  itemParamsSchema,
  itemSummarySchema,
  listItemsQuerySchema,
  searchItemsQuerySchema,
} from '@gct/contracts/items';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { findGameId } from '../games/games.queries.ts';
import type { ModuleOptions } from '../module-options.ts';

import { getItemDetail, listItems, searchItems } from './items.queries.ts';

const gameNotFound = { message: 'Game not found' };

export const itemsRoutes: FastifyPluginAsyncZod<ModuleOptions> = async (app, { db, userId }) => {
  app.get(
    '/games/:game/items',
    {
      schema: {
        params: gameSlugParamsSchema,
        querystring: listItemsQuerySchema,
        response: { 200: z.array(itemSummarySchema), 404: errorSchema },
      },
    },
    async (request, reply) => {
      const gameId = await findGameId(db, request.params.game);
      if (gameId === undefined) return reply.code(404).send(gameNotFound);
      return listItems(db, gameId, userId, request.query);
    },
  );

  app.get(
    '/games/:game/search',
    {
      schema: {
        params: gameSlugParamsSchema,
        querystring: searchItemsQuerySchema,
        response: { 200: z.array(itemSummarySchema), 404: errorSchema },
      },
    },
    async (request, reply) => {
      const gameId = await findGameId(db, request.params.game);
      if (gameId === undefined) return reply.code(404).send(gameNotFound);
      return searchItems(db, gameId, userId, request.query.q);
    },
  );

  app.get(
    '/games/:game/items/:itemId',
    {
      schema: {
        params: itemParamsSchema,
        response: { 200: itemDetailSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      const gameId = await findGameId(db, request.params.game);
      if (gameId === undefined) return reply.code(404).send(gameNotFound);
      const item = await getItemDetail(db, gameId, userId, request.params.itemId);
      return item ?? reply.code(404).send({ message: 'Item not found' });
    },
  );
};
