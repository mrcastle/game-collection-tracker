import { z } from 'zod';

export const gameParamsSchema = z.object({
  game: z.string().min(1),
});

export const gameSummarySchema = z.object({
  slug: z.string(),
  name: z.string(),
});
export type GameSummary = z.infer<typeof gameSummarySchema>;

export const attributeKinds = ['text', 'list'] as const;

/** How the UI shows one item attribute of a category. */
export const attributeDefinitionSchema = z.object({
  key: z.string(),
  label: z.string(),
  kind: z.enum(attributeKinds),
  /** Shown as a column in item tables. */
  showInList: z.boolean(),
  /** Offered as a filter when browsing the category. */
  filterable: z.boolean(),
});
export type AttributeDefinition = z.infer<typeof attributeDefinitionSchema>;

export const categorySchema = z.object({
  slug: z.string(),
  name: z.string(),
  itemCount: z.number().int(),
  ownedCount: z.number().int(),
  attributes: z.array(attributeDefinitionSchema),
});
export type Category = z.infer<typeof categorySchema>;

export const locationTypeSchema = z.object({
  slug: z.string(),
  name: z.string(),
});
export type LocationType = z.infer<typeof locationTypeSchema>;

export const gameDetailSchema = gameSummarySchema.extend({
  /** Credits and notices the data sources require, shown with the game. */
  attribution: z.string(),
  itemCount: z.number().int(),
  ownedCount: z.number().int(),
  categories: z.array(categorySchema),
  locationTypes: z.array(locationTypeSchema),
});
export type GameDetail = z.infer<typeof gameDetailSchema>;
