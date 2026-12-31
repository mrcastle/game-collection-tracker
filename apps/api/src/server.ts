import { buildApp } from '#app.ts';
import { loadEnv } from '#config/env.ts';
import { connectDatabase } from '#db/client.ts';
import { createRepositories } from '#modules/repositories.ts';

const env = loadEnv();
const { db, close } = connectDatabase(env.DATABASE_URL);
const app = await buildApp({ repositories: createRepositories(db), logger: true });

app.addHook('onClose', close);
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => void app.close());
}

await app.listen({ host: env.API_HOST, port: env.API_PORT });
