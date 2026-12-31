import { z } from 'zod';

export const locationTypes = ['enemy', 'mission', 'syndicate', 'duviri'] as const;
export const locationTypeSchema = z.enum(locationTypes);
export type LocationType = z.infer<typeof locationTypeSchema>;

export const locationSummarySchema = z.object({
  id: z.number().int(),
  name: z.string(),
  type: locationTypeSchema,
  itemCount: z.number().int(),
  ownedCount: z.number().int(),
});
export type LocationSummary = z.infer<typeof locationSummarySchema>;

export const listLocationsQuerySchema = z.object({
  type: locationTypeSchema.optional(),
  q: z.string().trim().min(1).optional(),
});
export type ListLocationsQuery = z.infer<typeof listLocationsQuerySchema>;

export const locationParamsSchema = z.object({
  game: z.string().min(1),
  locationId: z.coerce.number().int().positive(),
});
