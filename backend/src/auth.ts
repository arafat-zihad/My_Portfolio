import { and, eq, gt, lte } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { Hono, type MiddlewareHandler } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { getCookie, setCookie } from 'hono/cookie';
import { timingSafeEqual } from 'hono/utils/buffer';
import portfolio from '../../frontend/src/content/portfolio.json';
import { ownerSessions } from './db/schema';

export type Bindings = Env & {
  OWNER_EMAIL?: string;
  OWNER_PASSWORD?: string;
  GOATCOUNTER_SITE?: string;
  GOATCOUNTER_API_KEY?: string;
  VERCEL_DEPLOY_HOOK?: string;
};

const cookieName = 'portfolio_owner_session';
const sessionSeconds = 7 * 24 * 60 * 60;
const auth = new Hono<{ Bindings: Bindings }>();
const encoder = new TextEncoder();

async function sessionHash(token: string, password: string) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const digest = await crypto.subtle.sign('HMAC', key, encoder.encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function cookieOptions(origin: string, maxAge: number) {
  return { path: '/api/admin', httpOnly: true, secure: origin.startsWith('https:'), sameSite: 'Strict' as const, maxAge };
}

export const checkAdminOrigin: MiddlewareHandler<{ Bindings: Bindings }> = async (c, next) => {
  if (c.req.method !== 'GET' && c.req.method !== 'HEAD') {
    const origin = c.req.header('Origin');
    const allowed = c.env.FRONTEND_ORIGINS.split(',').map((value) => value.trim());
    if (!origin || !allowed.includes(origin)) return c.json({ error: 'Origin denied.' }, 403);
  }
  await next();
};

export const ownerOnly: MiddlewareHandler<{ Bindings: Bindings }> = async (c, next) => {
  const password = c.env.OWNER_PASSWORD;
  if (!password || password.length < 16) return c.json({ error: 'Owner sign-in is not configured.' }, 503);

  const token = getCookie(c, cookieName);
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    const idHash = await sessionHash(token, password);
    const [session] = await drizzle(c.env.DB).select({ idHash: ownerSessions.idHash }).from(ownerSessions)
      .where(and(eq(ownerSessions.idHash, idHash), gt(ownerSessions.expiresAt, Date.now()))).limit(1);
    if (session) return next();
  }
  return c.json({ error: 'Please sign in.' }, 401);
};

auth.post('/login', bodyLimit({ maxSize: 2048 }), async (c) => {
  const password = c.env.OWNER_PASSWORD;
  if (!password || password.length < 16) return c.json({ error: 'Owner sign-in is not configured.' }, 503);
  const { success } = await c.env.OWNER_LOGIN_LIMIT.limit({ key: c.req.header('CF-Connecting-IP') ?? 'local' });
  if (!success) return c.json({ error: 'Too many attempts. Try again in a minute.' }, 429);
  if (!c.req.header('Content-Type')?.startsWith('application/json')) return c.json({ error: 'Expected JSON.' }, 415);

  const credentials: unknown = await c.req.json().catch(() => null);
  if (typeof credentials !== 'object' || credentials === null ||
    !('email' in credentials) || typeof credentials.email !== 'string' ||
    !('password' in credentials) || typeof credentials.password !== 'string') {
    return c.json({ error: 'Enter your email and password.' }, 400);
  }

  const email = (c.env.OWNER_EMAIL ?? portfolio.email).trim().toLowerCase();
  const matches = await timingSafeEqual(credentials.password, password);
  if (!matches || credentials.email.trim().toLowerCase() !== email) {
    return c.json({ error: 'Email or password is incorrect.' }, 401);
  }

  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, '0')).join('');
  const idHash = await sessionHash(token, password);
  const now = Date.now();
  const db = drizzle(c.env.DB);
  const previous = getCookie(c, cookieName);
  if (previous && /^[a-f0-9]{64}$/.test(previous)) {
    await db.delete(ownerSessions).where(eq(ownerSessions.idHash, await sessionHash(previous, password)));
  }
  await db.batch([
    db.delete(ownerSessions).where(lte(ownerSessions.expiresAt, now)),
    db.insert(ownerSessions).values({ idHash, expiresAt: now + sessionSeconds * 1000 }),
  ]);
  setCookie(c, cookieName, token, cookieOptions(c.req.header('Origin') ?? '', sessionSeconds));
  return c.json({ status: 'ok' });
});

auth.post('/logout', async (c) => {
  const token = getCookie(c, cookieName);
  const password = c.env.OWNER_PASSWORD;
  if (password && token && /^[a-f0-9]{64}$/.test(token)) {
    await drizzle(c.env.DB).delete(ownerSessions).where(eq(ownerSessions.idHash, await sessionHash(token, password)));
  }
  setCookie(c, cookieName, '', cookieOptions(c.req.header('Origin') ?? '', 0));
  return c.json({ status: 'ok' });
});

export default auth;
