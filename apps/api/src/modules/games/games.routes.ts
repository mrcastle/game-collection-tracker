import { errorSchema } from '@gct/contracts/errors';
import { gameDetailSchema, gameParamsSchema, gameSummarySchema } from '@gct/contracts/games';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

import type { GamesRepository } from './games.repository.ts';

interface GamesRoutesOptions {
  games: GamesRepository;
}

export const gamesRoutes: FastifyPluginAsyncZod<GamesRoutesOptions> = async (app, { games }) => {
  app.get('/games', { schema: { response: { 200: z.array(gameSummarySchema) } } }, async () =>
    games.list(),
  );
};

/** Routes inside the `/games/:game` scope, where `request.game` is set. */
export const gameRoutes: FastifyPluginAsyncZod<GamesRoutesOptions> = async (app, { games }) => {
  app.get(
    '/',
    { schema: { params: gameParamsSchema, response: { 200: gameDetailSchema, 404: errorSchema } } },
    async (request, reply) => {
      const game = await games.getDetail(request.game.id, request.userId);
      return game ?? reply.code(404).send({ message: 'Game not found' });
    },
  );
};
