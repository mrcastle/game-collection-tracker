import { gameParamsSchema } from '@gct/contracts/games';
import type { FastifyInstance } from 'fastify';

import type { GameRef, GamesRepository } from '#modules/games/games.repository.ts';

declare module 'fastify' {
  interface FastifyRequest {
    /** The game named by the `:game` route parameter. */
    game: GameRef;
  }
}

/**
 * Resolves the `:game` parameter for every route in `app` and sets
 * `request.game`, or answers 404 when no game has that slug. Register it in a
 * scope whose prefix contains `:game`.
 */
export function addGameContext(app: FastifyInstance, games: GamesRepository): void {
  app.decorateRequest<GameRef | null>('game', null);
  app.addHook('preHandler', async (request, reply) => {
    const { game: slug } = gameParamsSchema.parse(request.params);
    const game = await games.findBySlug(slug);
    if (!game) return reply.code(404).send({ message: 'Game not found' });
    request.game = game;
  });
}
