# Portfolio backend

A Hono API on Cloudflare Workers. The Next.js application in `frontend/` remains a separate static deployment.

## Run locally

Use Node.js 22.12 or later. From `backend/`:

```sh
npm ci
npm run typecheck
npm run db:migrate:local
npm run dev
```

`GET http://localhost:8787/health` returns HTTP 200 and `{"status":"ok"}`. Unknown paths return HTTP 404 with a JSON error. The typecheck command generates the Cloudflare binding and runtime declarations from `wrangler.jsonc`.

## Database

Drizzle defines the schema in `src/db/schema.ts`. Drizzle Kit generates versioned SQL in `migrations/`, and Wrangler applies it to D1.

`article_metrics` holds one row per article slug with the most recently synced visit count and its UTC sync time. The table starts empty. GoatCounter can later supply the totals without duplicating visitor events in D1.

`GET /api/writing/:slug/visits` returns the stored aggregate for a published article. A known article with no synced row returns `visits: null` and `syncedAt: null`. Unknown article slugs return 404.

After changing the schema, generate and apply a local migration from `backend/`:

```sh
npm run db:generate -- --name=describe_the_change
npm run db:migrate:local
```

Review and commit the generated SQL and metadata together. Wrangler records which migrations have already run. Local migration and Worker development commands use local D1 storage.

## Cloudflare deployment

`npm run build` bundles the Worker locally into `dist/`. For the first deployment, sign in and create the remote database once:

```sh
npx wrangler login
npx wrangler d1 create arafat-portfolio-db
```

Put the returned `database_id` in the existing `DB` entry in `wrangler.jsonc`. If Wrangler offers to add another binding, decline and update the existing entry. Apply the checked-in migrations before deploying:

```sh
npm run db:migrate:remote
npm run deploy
```

Wrangler prints the Worker URL. Check `/health` and `/api/writing/static-portfolio-with-a-worker-api/visits` after deployment.

## Frontend connection

The frontend’s `/status` page calls `GET /health`. Local development allows frontend requests from `http://localhost:3000` and `http://127.0.0.1:3000`. The deployed Worker allows the origin listed in `vars.FRONTEND_ORIGINS` in `wrangler.jsonc`. Add an exact origin to the comma-separated list if using another frontend domain or a specific preview deployment.

## Project catalog

`GET /api/projects` returns the public project list. `GET /api/projects/:slug` returns one project or a JSON 404. Both use the same repository data as the frontend’s standalone build. When the frontend is configured with `BACKEND_URL`, it reads the catalog during static generation.

## Owner dashboard

The read-only `GET /api/admin/analytics` endpoint requires a bearer token. For local development, generate a token with `openssl rand -hex 32` and set it as `DASHBOARD_TOKEN` in the ignored `backend/.dev.vars` file. For production, set it in Cloudflare with `npx wrangler secret put DASHBOARD_TOKEN`. Keep the token out of the frontend configuration and enter it on the frontend’s `/dashboard` page.

The dashboard reads the latest article totals in D1. It shows which articles have yet to sync and refreshes the stored totals on demand. GoatCounter collection and synchronization are separate from refreshing the dashboard.
