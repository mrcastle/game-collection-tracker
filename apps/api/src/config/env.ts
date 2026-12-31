import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.url(),
  API_HOST: z.string().default('127.0.0.1'),
  API_PORT: z.coerce.number().int().positive().default(3000),
  /** Folder for downloaded game data. A relative path resolves from the API package. */
  DATA_DIR: z.string().default('data'),
});

export type Env = z.infer<typeof envSchema>;

/** Reads and checks the environment once, so a bad value stops the process at startup. */
export function loadEnv(): Env {
  return envSchema.parse(process.env);
}
