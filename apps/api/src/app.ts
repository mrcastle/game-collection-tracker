import fastifySwagger from '@fastify/swagger';
import Fastify, { type FastifyInstance } from 'fastify';
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod';

import { collectionRoutes } from '#modules/collection/collection.routes.ts';
import { gameRoutes, gamesRoutes } from '#modules/games/games.routes.ts';
import { itemsRoutes } from '#modules/items/items.routes.ts';
import { locationsRoutes } from '#modules/locations/locations.routes.ts';
import type { Repositories } from '#modules/repositories.ts';
import { addCurrentUser } from '#plugins/current-user.ts';
import { addGameContext } from '#plugins/game-context.ts';

export interface AppOptions {
  repositories: Repositories;
  logger?: boolean;
}

/** Builds the API without starting it, so tests can call routes through `app.inject`. */
export async function buildApp({
  repositories,
  logger = false,
}: AppOptions): Promise<FastifyInstance> {
  const app = Fastify({ logger }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  await app.register(fastifySwagger, {
    openapi: { info: { title: 'Game Collection Tracker API', version: '0.1.0' } },
    transform: jsonSchemaTransform,
  });

  await app.register(
    async (api) => {
      addCurrentUser(api);
      api.get('/health', { schema: { hide: true } }, (_request, reply) =>
        reply.send({ status: 'ok' }),
      );
      api.get('/openapi.json', { schema: { hide: true } }, (_request, reply) =>
        reply.send(app.swagger()),
      );
      await api.register(gamesRoutes, repositories);

      await api.register(
        async (game) => {
          addGameContext(game, repositories.games);
          await game.register(gameRoutes, repositories);
          await game.register(itemsRoutes, repositories);
          await game.register(locationsRoutes, repositories);
          await game.register(collectionRoutes, repositories);
        },
        { prefix: '/games/:game' },
      );
    },
    { prefix: '/api' },
  );

  return app;
}
