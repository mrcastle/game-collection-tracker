import fastifySwagger from '@fastify/swagger';
import Fastify, { type FastifyInstance } from 'fastify';
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod';

import type { Database } from './db/client.ts';
import { LOCAL_USER_ID } from './db/seed-local-user.ts';
import { collectionRoutes } from './modules/collection/collection.routes.ts';
import { gamesRoutes } from './modules/games/games.routes.ts';
import { itemsRoutes } from './modules/items/items.routes.ts';
import { locationsRoutes } from './modules/locations/locations.routes.ts';

export interface AppOptions {
  db: Database;
  logger?: boolean;
}

/** Builds the API without starting it, so tests can call routes through `app.inject`. */
export async function buildApp({ db, logger = false }: AppOptions): Promise<FastifyInstance> {
  const app = Fastify({ logger }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  await app.register(fastifySwagger, {
    openapi: { info: { title: 'Game Collection Tracker API', version: '0.1.0' } },
    transform: jsonSchemaTransform,
  });

  const moduleOptions = { db, userId: LOCAL_USER_ID };
  await app.register(
    async (api) => {
      api.get('/health', { schema: { hide: true } }, (_request, reply) =>
        reply.send({ status: 'ok' }),
      );
      api.get('/openapi.json', { schema: { hide: true } }, (_request, reply) =>
        reply.send(app.swagger()),
      );
      await api.register(gamesRoutes, moduleOptions);
      await api.register(itemsRoutes, moduleOptions);
      await api.register(locationsRoutes, moduleOptions);
      await api.register(collectionRoutes, moduleOptions);
    },
    { prefix: '/api' },
  );

  return app;
}
