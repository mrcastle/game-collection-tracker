import { z } from 'zod';

import { locationSummarySchema, locationTypeSchema } from './locations.ts';

export const sectionSchema = z.object({
  slug: z.string(),
  name: z.string(),
  releasedOn: z.string().nullable(),
});
export type Section = z.infer<typeof sectionSchema>;

export const itemSourceSchema = z.object({
  locationId: z.number().int(),
  location: z.string(),
  locationType: locationTypeSchema,
  /** Drop chance in percent, as published in the source data. */
  chance: z.number(),
});
export type ItemSource = z.infer<typeof itemSourceSchema>;

export const itemSummarySchema = z.object({
  id: z.number().int(),
  name: z.string(),
  type: z.string().nullable(),
  rarity: z.string().nullable(),
  section: sectionSchema.nullable(),
  bestSource: itemSourceSchema.nullable(),
  owned: z.boolean(),
});
export type ItemSummary = z.infer<typeof itemSummarySchema>;

export const itemDetailSchema = itemSummarySchema.extend({
  polarity: z.string().nullable(),
  maxRankStats: z.array(z.string()),
  wikiUrl: z.string().nullable(),
  sources: z.array(itemSourceSchema),
});
export type ItemDetail = z.infer<typeof itemDetailSchema>;

export const listItemsQuerySchema = z.object({
  type: z.string().min(1).optional(),
  missing: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
});

export const searchItemsQuerySchema = z.object({
  q: z.string().trim().min(1),
});

export const itemParamsSchema = z.object({
  game: z.string().min(1),
  itemId: z.coerce.number().int().positive(),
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
