import { drizzle } from 'drizzle-orm/d1';
import { eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { z } from 'zod';
import { defaultContent, visibleContent, type SiteContent } from '../../frontend/src/content/site-content';
import { ownerOnly, type Bindings } from './auth';
import { contentSchema } from './cms-schema';
import { siteDocuments } from './db/schema';

export async function readSite(db: D1Database) {
  const [row] = await drizzle(db).select().from(siteDocuments).where(eq(siteDocuments.id, 1));
  return row
    ? { content: { ...defaultContent, ...JSON.parse(row.content) } as SiteContent, revision: row.revision, updatedAt: row.updatedAt }
    : { content: defaultContent, revision: 0, updatedAt: null };
}

const requestSchema = z.object({ revision: z.int().nonnegative(), content: contentSchema });
const cms = new Hono<{ Bindings: Bindings }>();
cms.use('*', ownerOnly);

function deploymentHook(value?: string) {
  if (!value) return undefined;
  const url = URL.parse(value);
  if (url?.origin !== 'https://api.vercel.com' || !url.pathname.startsWith('/v1/integrations/deploy/')) return undefined;
  return url;
}

cms.get('/', async (c) => c.json({ ...await readSite(c.env.DB), canPublish: Boolean(deploymentHook(c.env.VERCEL_DEPLOY_HOOK)) }));

cms.post('/publish', async (c) => {
  const url = deploymentHook(c.env.VERCEL_DEPLOY_HOOK);
  if (!url) return c.json({ error: 'Configure VERCEL_DEPLOY_HOOK to publish from the admin panel.' }, 503);
  try {
    const response = await fetch(url, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000) });
    if (!response.ok) return c.json({ error: 'Vercel did not accept the deployment request.' }, 502);
    return c.json({ status: 'queued' });
  } catch {
    return c.json({ error: 'Could not reach Vercel. Check the deployment list before retrying.' }, 502);
  }
});
cms.put('/', bodyLimit({ maxSize: 500_000, onError: (c) => c.json({ error: 'Site content exceeds the 500 KB limit.' }, 413) }), async (c) => {
  const parsed = requestSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    const problem = parsed.error.issues[0];
    return c.json({ error: `${problem.path.join('.') || 'Content'} · ${problem.message}` }, 400);
  }
  const { revision, content } = parsed.data;
  const updatedAt = Date.now();
  const db = drizzle(c.env.DB);
  const fields = { content: JSON.stringify(content), revision: revision + 1, updatedAt };
  const [saved] = revision === 0
    ? await db.insert(siteDocuments).values({ id: 1, ...fields }).onConflictDoNothing().returning()
    : await db.update(siteDocuments).set(fields).where(eq(siteDocuments.revision, revision)).returning();
  if (!saved) return c.json({ error: 'This content changed in another session. Reload before saving.' }, 409);
  return c.json({ content, revision: saved.revision, updatedAt, canPublish: Boolean(deploymentHook(c.env.VERCEL_DEPLOY_HOOK)) });
});

export async function publicSite(db: D1Database) {
  return visibleContent((await readSite(db)).content);
}

export default cms;
