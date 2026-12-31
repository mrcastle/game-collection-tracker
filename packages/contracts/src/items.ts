import { z } from 'zod';

import { gameParamsSchema } from './games.ts';

export const sectionSchema = z.object({
  slug: z.string(),
  name: z.string(),
  releasedOn: z.string().nullable(),
});
export type Section = z.infer<typeof sectionSchema>;

export const attributeValueSchema = z.union([z.string(), z.array(z.string())]);
export type AttributeValue = z.infer<typeof attributeValueSchema>;

export const itemSourceSchema = z.object({
  locationId: z.number().int(),
  location: z.string(),
  /** Drop chance in percent, as published in the source data. */
  chance: z.number(),
});
export type ItemSource = z.infer<typeof itemSourceSchema>;

export const itemLinkSchema = z.object({
  label: z.string(),
  url: z.url(),
});

export const itemSummarySchema = z.object({
  id: z.number().int(),
  name: z.string(),
  category: z.string(),
  section: sectionSchema.nullable(),
  /** Values by attribute key. The game's category definitions say how to show them. */
  attributes: z.record(z.string(), attributeValueSchema),
  bestSource: itemSourceSchema.nullable(),
  owned: z.boolean(),
});
export type ItemSummary = z.infer<typeof itemSummarySchema>;

export const itemDetailSchema = itemSummarySchema.extend({
  sources: z.array(itemSourceSchema),
  links: z.array(itemLinkSchema),
});
export type ItemDetail = z.infer<typeof itemDetailSchema>;

export const listItemsQuerySchema = z.object({
  category: z.string().min(1).optional(),
});
export type ListItemsQuery = z.infer<typeof listItemsQuerySchema>;

export const searchItemsQuerySchema = z.object({
  q: z.string().trim().min(1),
});

export const itemParamsSchema = gameParamsSchema.extend({
  itemId: z.coerce.number().int().positive(),
});
