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

Open the frontend’s `/dashboard` page and enter the portfolio contact email and owner password. Set `OWNER_EMAIL` if you prefer a different sign-in email. For local development, set `OWNER_PASSWORD` in the ignored `backend/.dev.vars` file. Use a password of at least 16 characters. In production, set it with `npx wrangler secret put OWNER_PASSWORD`, apply the D1 migrations, and deploy the Worker. Rebuild the frontend with `BACKEND_URL` set to the HTTPS Worker origin so Vercel can route dashboard API requests.

The dashboard keeps an authenticated session for seven days. Signing out revokes the current session. Changing the owner password invalidates existing sessions.

The dashboard reads the latest article totals in D1. It shows which articles have yet to sync and refreshes the stored totals on demand. Refreshing the dashboard reads D1 directly.

### Connect GoatCounter

Set `GOATCOUNTER_SITE` to your GoatCounter subdomain code and store a stats-read API key as `GOATCOUNTER_API_KEY` with Wrangler secrets. For local development, put both in `.dev.vars`. In the dashboard, **Sync visits** fetches the latest article counts and updates D1. **Refresh data** rereads D1. The sync is owner-only and keeps saved totals if the provider request fails.

Set the same `GOATCOUNTER_SITE` code in the frontend build environment to enable its tracking script. Set `BACKEND_URL` to the Worker origin for the public article counts. The frontend only needs the site code and publicly readable Worker URL.

## Portfolio admin

The owner-only Site editor lives at `/dashboard`. It saves a versioned site document to D1. Two open tabs cannot silently overwrite each other because a save must match the current revision. Public project and content endpoints exclude article drafts. Use the site editor to set an article to Public or Private draft and to show or hide its visit count.

Local development reads saved content from the Worker on reload. A deployed static frontend reads D1 during its next build. Set `BACKEND_URL` to the Worker origin on Vercel, apply the latest D1 migrations, and deploy both apps. To enable **Publish site** in the editor, create a Vercel Deploy Hook for the production branch and store it as the Worker secret `VERCEL_DEPLOY_HOOK`. Saving and publishing are separate actions. Publishing queues a build, and Vercel shows when it completes.

The Analytics tab shows site visits and events over the last 30 days plus individual article totals from the latest successful GoatCounter sync.
