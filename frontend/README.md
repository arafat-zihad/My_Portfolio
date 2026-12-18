# Portfolio frontend

Next.js App Router and Tailwind CSS 4. The build publishes static pages. Interactive behavior such as the mobile menu, typewriter, and Load More button hydrates in the browser.

## Development

Use Node.js 22.12 or later. Run these commands from this directory.

```sh
npm ci
npm run dev
npm run typecheck
npm run build
```

The original spacing, breakpoints, and effects live in `src/app/globals.css`, with shared declarations applied through Tailwind. Tailwind Preflight is disabled to preserve the existing reset and appearance.

## Publish a project

Add an entry to [src/content/portfolio.json](src/content/portfolio.json) with a unique, stable, URL-safe slug. Put its image in `public/images/projects/` and include its width, height, description, technologies, and available links in the entry. The order of entries controls the homepage and archive. The homepage shows five projects initially. The archive lists every project.

Each entry generates a page at `/projects/<slug>` with its own canonical URL, social metadata, and structured data. The build also updates `/sitemap.xml`, `/llms.txt`, and `/portfolio.json` from that same content.

## Deploy

Set the Vercel project's Root Directory to `frontend`. The [Vercel config](vercel.ts) runs `npm run build` and publishes `out/`. The build adds a Content Security Policy with hashes for the generated inline scripts, and Vercel supplies the response headers and immutable caching for fingerprinted assets.

The production origin defaults to `https://arafat-zihad.vercel.app`. Set `SITE_URL` at build time if the production domain changes. On another static host, serve each exported HTML file at its extensionless URL and return a 404 for unknown routes.

## Backend connection

Open `http://localhost:3000/status` after starting the [Worker](../backend/README.md). The local development default is `http://localhost:8787`. The status page makes one browser request to the health endpoint when opened.

For deployment, set `BACKEND_URL` to the Worker origin in Vercel before building the frontend. The browser receives this public origin as part of the static export, so rebuild when it changes. The Worker must allow the deployed frontend origin in `FRONTEND_ORIGINS`. The export allows the Worker connection in the status page’s Content Security Policy.

## Portfolio navigation and project data

The navigation opens standalone pages at `/writing`, `/projects`, `/about`, and `/contact`. Existing homepage fragment links still resolve for bookmarks.

When `BACKEND_URL` is set, Next.js reads the project catalog from the Worker during the build and uses it for the archive, detail pages, and crawler files. A missing or invalid API response fails a configured build. Without the variable, the frontend can build independently from the repository’s portfolio data. For a local API-backed run, start the Worker and run `BACKEND_URL=http://127.0.0.1:8787 npm run dev` from `frontend/`. To publish project changes, deploy the Worker first, then rebuild the static frontend.

## Writing

Add published posts to `src/content/writing.ts`. Each post has a stable slug, a publication date, a category, and sections with unique IDs. Posts are exported at `/writing/<slug>` and included in the sitemap and `llms.txt`.

## Owner dashboard

Visit `/dashboard` and sign in with your owner email and password. Dashboard requests use the frontend origin and are forwarded to the Worker configured by `BACKEND_URL`. The session lasts seven days or until you sign out. See the [backend README](../backend/README.md) for setting the Worker secret.

## Edit the portfolio

Use the Site editor in `/dashboard` to change typography, navigation, homepage sections, profile text, skills, projects, and article visibility. Images can reference an existing file under `public/` or an HTTPS image URL. The default layout and colors come from the portfolio stylesheet. Local edits show after reload. Production changes show after the next static deployment.
