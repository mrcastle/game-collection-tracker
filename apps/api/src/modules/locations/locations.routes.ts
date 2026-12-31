import { errorSchema } from '@gct/contracts/errors';
import { gameSlugParamsSchema } from '@gct/contracts/games';
import { locationDetailSchema } from '@gct/contracts/items';
import {
  listLocationsQuerySchema,
  locationParamsSchema,
  locationSummarySchema,
} from '@gct/contracts/locations';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { findGameId } from '../games/games.queries.ts';
import { listItemsAtLocation } from '../items/items.queries.ts';
import type { ModuleOptions } from '../module-options.ts';

import { getLocationSummary, listLocations } from './locations.queries.ts';

const gameNotFound = { message: 'Game not found' };

export const locationsRoutes: FastifyPluginAsyncZod<ModuleOptions> = async (
  app,
  { db, userId },
) => {
  app.get(
    '/games/:game/locations',
    {
      schema: {
        params: gameSlugParamsSchema,
        querystring: listLocationsQuerySchema,
        response: { 200: z.array(locationSummarySchema), 404: errorSchema },
      },
    },
    async (request, reply) => {
      const gameId = await findGameId(db, request.params.game);
      if (gameId === undefined) return reply.code(404).send(gameNotFound);
      return listLocations(db, gameId, userId, request.query);
    },
  );

  app.get(
    '/games/:game/locations/:locationId',
    {
      schema: {
        params: locationParamsSchema,
        response: { 200: locationDetailSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      const gameId = await findGameId(db, request.params.game);
      if (gameId === undefined) return reply.code(404).send(gameNotFound);
      const location = await getLocationSummary(db, gameId, userId, request.params.locationId);
      if (!location) return reply.code(404).send({ message: 'Location not found' });
      return { ...location, items: await listItemsAtLocation(db, location.id, userId) };
    },
  );
};
