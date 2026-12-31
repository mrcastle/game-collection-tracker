import { errorSchema } from '@gct/contracts/errors';
import { gameParamsSchema } from '@gct/contracts/games';
import {
  locationDetailSchema,
  locationParamsSchema,
  locationSummarySchema,
} from '@gct/contracts/locations';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

import type { ItemsRepository } from '#modules/items/items.repository.ts';

import type { LocationsRepository } from './locations.repository.ts';

interface LocationsRoutesOptions {
  locations: LocationsRepository;
  items: ItemsRepository;
}

/** Routes inside the `/games/:game` scope, where `request.game` is set. */
export const locationsRoutes: FastifyPluginAsyncZod<LocationsRoutesOptions> = async (
  app,
  { locations, items },
) => {
  app.get(
    '/locations',
    { schema: { params: gameParamsSchema, response: { 200: z.array(locationSummarySchema) } } },
    async (request) => locations.list(request.game.id, request.userId),
  );

  app.get(
    '/locations/:locationId',
    {
      schema: {
        params: locationParamsSchema,
        response: { 200: locationDetailSchema, 404: errorSchema },
      },
    },
    async (request, reply) => {
      const { game, userId } = request;
      const location = await locations.get(game.id, userId, request.params.locationId);
      if (!location) return reply.code(404).send({ message: 'Location not found' });
      return { ...location, items: await items.listAtLocation(location.id, userId) };
    },
  );
};
