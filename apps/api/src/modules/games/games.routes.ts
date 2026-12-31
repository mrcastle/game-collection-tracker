import { errorSchema } from '@gct/contracts/errors';
import { gameDetailSchema, gameSlugParamsSchema, gameSummarySchema } from '@gct/contracts/games';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

import type { ModuleOptions } from '../module-options.ts';

import { getGameDetail, listGames } from './games.queries.ts';

export const gamesRoutes: FastifyPluginAsyncZod<ModuleOptions> = async (app, { db, userId }) => {
  app.get('/games', { schema: { response: { 200: z.array(gameSummarySchema) } } }, async () =>
    listGames(db),
  );

  app.get(
    '/games/:game',
    {
      schema: {
        params: gameSlugParamsSchema,
        response: { 200: gameDetailSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      const game = await getGameDetail(db, request.params.game, userId);
      return game ?? reply.code(404).send({ message: 'Game not found' });
    },
  );
};
