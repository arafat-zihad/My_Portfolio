import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { Hono } from 'hono';
import { timingSafeEqual } from 'hono/utils/buffer';
import { cors } from 'hono/cors';
import portfolio from '../../frontend/src/content/portfolio.json';
import { writing } from '../../frontend/src/content/writing';
import { articleMetrics } from './db/schema';

type Bindings = Env & { DASHBOARD_TOKEN?: string };
const app = new Hono<{ Bindings: Bindings }>();

app.use('*', async (c, next) => {
  await next();
  c.header('Cache-Control', 'no-store');
  c.header('X-Content-Type-Options', 'nosniff');
});

const frontendCors = cors({
  origin: (origin, c) => {
    const allowed = c.env.FRONTEND_ORIGINS.split(',').map((value: string) => value.trim());
    return allowed.includes(origin) ? origin : '';
  },
  allowMethods: ['GET', 'HEAD'],
  allowHeaders: ['Authorization'],
});

app.use('/health', frontendCors);

app.get('/health', (c) => c.json({ status: 'ok' }));

app.get('/api/projects', (c) => c.json({ projects: portfolio.projects }));

app.get('/api/projects/:slug', (c) => {
  const project = portfolio.projects.find(({ slug }) => slug === c.req.param('slug'));
  return project ? c.json({ project }) : c.notFound();
});

app.get('/api/writing/:slug/visits', async (c) => {
  const slug = c.req.param('slug');
  if (!writing.some((article) => article.slug === slug)) return c.notFound();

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

app.use('/api/admin/analytics', frontendCors);

app.get('/api/admin/analytics', async (c, next) => {
  const token = c.env.DASHBOARD_TOKEN;
  if (!token || token.length < 32) {
    return c.json({ error: { code: 'DASHBOARD_UNAVAILABLE', message: 'Dashboard access is not configured' } }, 503);
  }
  const supplied = c.req.header('Authorization')?.match(/^Bearer ([A-Za-z0-9._~+/-]+=*)$/i)?.[1];
  if (!supplied || !(await timingSafeEqual(supplied, token))) {
    c.header('WWW-Authenticate', 'Bearer');
    return c.json({ error: { code: 'UNAUTHORIZED', message: 'Dashboard token is invalid or missing' } }, 401);
  }
  await next();
}, async (c) => {
  const rows = await drizzle(c.env.DB).select().from(articleMetrics);
  const metrics = new Map(rows.map((row) => [row.articleSlug, row]));

  return c.json({
    articles: writing.map(({ slug, title, category, publishedAt }) => {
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

app.notFound((c) => c.json({ error: { code: 'NOT_FOUND', message: 'Route not found' } }, 404));

app.onError((error, c) => {
  console.error(error);
  return c.json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } }, 500);
});

export default app;
