import { z } from 'zod';

export const collectionEntryParamsSchema = z.object({
  itemId: z.coerce.number().int().positive(),
});

export const ownedStateSchema = z.object({
  itemId: z.number().int(),
  owned: z.boolean(),
});
