import { z } from 'zod';

export const gameSlugParamsSchema = z.object({
  game: z.string().min(1),
});

export const gameSummarySchema = z.object({
  slug: z.string(),
  name: z.string(),
});

export const gameDetailSchema = gameSummarySchema.extend({
  itemCount: z.number().int(),
  ownedCount: z.number().int(),
});
export type GameDetail = z.infer<typeof gameDetailSchema>;
