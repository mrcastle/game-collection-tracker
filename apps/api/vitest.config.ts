import { fileURLToPath } from 'node:url';

import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const repoRoot = fileURLToPath(new URL('../..', import.meta.url));

export default defineConfig({
  test: {
    name: 'api',
    environment: 'node',
    // Test files share one database, so they run one at a time.
    fileParallelism: false,
    env: loadEnv('test', repoRoot, ''),
    globalSetup: ['./src/testing/global-setup.ts'],
  },
});
