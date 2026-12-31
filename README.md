# Game Collection Tracker

A web app to track the items you own in a game. It shows what you are missing and where to get it. Warframe mods are the first data set.

This is an unofficial fan tool. Read `NOTICE.md` for the data sources and licenses.

## Requirements

- Node.js 26 (see `.nvmrc`)
- Docker, for PostgreSQL

## Set up

1. Install the dependencies:

   ```sh
   npm install
   ```

2. Copy the API environment file:

   ```sh
   cp apps/api/.env.example apps/api/.env
   ```

   The web app works without an environment file. To send `/api` requests to a different address, copy `apps/web/.env.example` to `apps/web/.env` and change `API_PROXY_TARGET`.

3. Start PostgreSQL and apply the migrations:

   ```sh
   npm run db:up
   npm run db:migrate
   ```

4. Download the game data once, then import it:

   ```sh
   npm run data:fetch
   npm run data:import
   ```

   `data:fetch` saves the files in the `DATA_DIR` folder (`apps/api/data/` by default). It does not download a file again if it is already saved. `data:import` reads only the saved files.

5. Start the API and the web app in two terminals:

   ```sh
   npm run dev:api
   npm run dev:web
   ```

6. Open http://localhost:5173. The API runs on http://127.0.0.1:3000. The OpenAPI document is at http://127.0.0.1:3000/api/openapi.json.

## Scripts

| Script                | What it does                                                 |
| --------------------- | ------------------------------------------------------------ |
| `npm run db:up`       | Starts PostgreSQL in Docker.                                 |
| `npm run db:down`     | Stops PostgreSQL. The data stays in the Docker volume.       |
| `npm run db:generate` | Makes a migration from changes in `apps/api/src/db/schema/`. |
| `npm run db:migrate`  | Applies the migrations to the development database.          |
| `npm run data:fetch`  | Downloads game data files that are not saved yet.            |
| `npm run data:import` | Imports the saved game data. You can run it again safely.    |
| `npm run dev:api`     | Starts the API and restarts it when a file changes.          |
| `npm run dev:web`     | Starts the web app with hot reload.                          |
| `npm run lint`        | Runs ESLint and checks the formatting with Prettier.         |
| `npm run format`      | Formats all files with Prettier.                             |
| `npm run typecheck`   | Runs the TypeScript compiler on every package.               |
| `npm test`            | Runs the tests. They do not need a database.                 |
| `npm run build`       | Builds the web app.                                          |

## Project layout

```
apps/api/            Fastify API
  src/app.ts         Builds the app from repositories and registers the routes
  src/server.ts      Connects to the database and starts the server
  src/config/        Environment variables, checked at startup
  src/db/            Drizzle connection, schema and migration runner
  src/plugins/       Request context: the current user and the game in the URL
  src/modules/       One folder per API module: repository, routes and tests
  src/integrations/  The catalog writer, and one folder per game that maps its data
  src/scripts/       Command-line entry points (migrate, fetch data, import data)
  drizzle/           Generated migrations
apps/web/            React app (bulletproof-react layout)
  src/app/           Router, providers and route components
  src/features/      One folder per feature
  src/api/           Requests that more than one feature uses
  src/components/    Shared components, each with its CSS module
  src/hooks/         Shared hooks
  src/utils/         Shared functions
  src/styles/        Design tokens, reset and base element styles
packages/contracts/  Zod schemas for the API, used by the API and the web app
compose.yaml         Local PostgreSQL
```

## Rules

ESLint enforces these rules:

- Files and folders use kebab-case names.
- A web feature does not import from another feature. Compose features in `src/app`.
- Web imports go in one direction: shared code, then features, then `src/app`.
- There are no barrel (`index.ts`) files. Import each file directly.
- There are no import cycles.

Other rules:

- Each API request and response has a schema in `packages/contracts`. Change the schema first.
- The app has no game-specific code outside `apps/api/src/integrations/<game>/`. Games, categories, item attributes, location types and credits come from the database. The web app gets the game from the URL.
- Routes get data only through the repositories in `src/modules`. The route tests use fake repositories.
- Each component keeps its styles in a CSS module next to it. `src/styles/global.css` holds only tokens, the reset and base element styles.
- The API runs TypeScript directly with Node.js. Import from another folder with the `#` path (for example `#db/client.ts`) and from the same folder with `./`. Always write the `.ts` extension. Use only TypeScript syntax that can be erased (no enums or namespaces).
- A schema change needs a migration. Run `npm run db:generate` and commit the new files in `apps/api/drizzle/`.
- Game data is not committed. Change `WFCD_ITEMS_VERSION` in `apps/api/src/integrations/warframe/snapshot.ts` to use a new data release.

## Add a game

1. Check the license and terms of the data source. Record them in `NOTICE.md`.
2. Add a folder in `apps/api/src/integrations/`. Map the source data to a `CatalogImport` (see `import-catalog.ts`): the game, its categories and attribute definitions, location types, sections, locations and items.
3. Add fetch and import scripts in `apps/api/src/scripts/`.
4. Add tests for the map step with a small fixture file.
