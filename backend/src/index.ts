import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { articleMetrics, siteAnalytics } from './db/schema';

import { goatCounterSite, syncArticleVisits } from './goatcounter';

import auth, { checkAdminOrigin, ownerOnly, type Bindings } from './auth';
import cms, { publicSite, readSite } from './cms';

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', async (c, next) => {
  await next();
  c.header('Cache-Control', 'no-store');
  c.header('X-Content-Type-Options', 'nosniff');
});

function frontendOrigin(origin: string, c: { env: Bindings }) {
  const allowed = c.env.FRONTEND_ORIGINS.split(',').map((value) => value.trim());
  return allowed.includes(origin) ? origin : '';
}

const frontendCors = cors({
  origin: frontendOrigin,
  allowMethods: ['GET', 'HEAD'],
  allowHeaders: ['Authorization'],
});

app.use('/health', frontendCors);

app.get('/health', (c) => c.json({ status: 'ok' }));

app.get('/api/site', async (c) => c.json(await publicSite(c.env.DB)));

app.get('/api/projects', async (c) => c.json({ projects: (await publicSite(c.env.DB)).projects }));

app.get('/api/projects/:slug', async (c) => {
  const project = (await publicSite(c.env.DB)).projects.find(({ slug }) => slug === c.req.param('slug'));
  return project ? c.json({ project }) : c.notFound();
});

app.use('/api/writing/:slug/visits', frontendCors);

app.get('/api/writing/:slug/visits', async (c) => {
  const slug = c.req.param('slug');
  if (!(await publicSite(c.env.DB)).articles.some((article) => article.slug === slug && article.showVisits)) return c.notFound();

  const [metrics] = await drizzle(c.env.DB)
    .select({ visits: articleMetrics.visits, syncedAt: articleMetrics.syncedAt })
    .from(articleMetrics)
    .where(eq(articleMetrics.articleSlug, slug))
    .limit(1);

  return c.json({
    slug,
    visits: metrics?.visits ?? null,
    syncedAt: metrics?.syncedAt.toISOString() ?? null,
  });
});

app.use('/api/admin/*', checkAdminOrigin);
app.route('/api/admin/auth', auth);
app.route('/api/admin/content', cms);

app.get('/api/admin/analytics', ownerOnly, async (c) => {
  const rows = await drizzle(c.env.DB).select().from(articleMetrics);
  const metrics = new Map(rows.map((row) => [row.articleSlug, row]));

  return c.json({
    overview: (await drizzle(c.env.DB).select().from(siteAnalytics).where(eq(siteAnalytics.id, 1)))[0] ?? null,
    canSync: Boolean(goatCounterSite(c.env.GOATCOUNTER_SITE) && c.env.GOATCOUNTER_API_KEY),
    articles: (await readSite(c.env.DB)).content.articles.map(({ slug, title, category, publishedAt }) => {
      const row = metrics.get(slug);
      return {
        slug,
        title,
        category,
        publishedAt,
        visits: row?.visits ?? null,
        syncedAt: row?.syncedAt.toISOString() ?? null,
      };
    }),
  });
});

app.post('/api/admin/analytics/sync', ownerOnly, async (c) => {
  const site = goatCounterSite(c.env.GOATCOUNTER_SITE);
  const key = c.env.GOATCOUNTER_API_KEY;
  if (!site || !key) return c.json({ error: { message: 'GoatCounter is not configured.' } }, 503);
  try {
    await syncArticleVisits(c.env.DB, site, key);
    return c.json({ status: 'ok' });
  } catch (error) {
    console.error('Article sync failed', error);
    return c.json({ error: { message: 'Could not sync GoatCounter. Saved totals are still available.' } }, 502);
  }
});

app.notFound((c) => c.json({ error: { code: 'NOT_FOUND', message: 'Route not found' } }, 404));

app.onError((error, c) => {
  console.error(error);
  return c.json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } }, 500);
});

export default app;
