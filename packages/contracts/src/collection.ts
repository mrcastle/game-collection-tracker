import { z } from 'zod';

export const ownedStateSchema = z.object({
  itemId: z.number().int(),
  owned: z.boolean(),
});
