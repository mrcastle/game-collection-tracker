import { z } from 'zod';

import { gameParamsSchema } from './games.ts';
import { itemSummarySchema } from './items.ts';

export const locationSummarySchema = z.object({
  id: z.number().int(),
  name: z.string(),
  /** Slug of one of the game's location types. */
  type: z.string(),
  itemCount: z.number().int(),
  ownedCount: z.number().int(),
});
export type LocationSummary = z.infer<typeof locationSummarySchema>;

export const locationParamsSchema = gameParamsSchema.extend({
  locationId: z.coerce.number().int().positive(),
});

export const locationItemSchema = itemSummarySchema.extend({
  /** Drop chance at this location, in percent. */
  chance: z.number(),
});
export type LocationItem = z.infer<typeof locationItemSchema>;

export const locationDetailSchema = locationSummarySchema.extend({
  items: z.array(locationItemSchema),
});
export type LocationDetail = z.infer<typeof locationDetailSchema>;
