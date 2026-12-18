import { drizzle } from 'drizzle-orm/d1';
import { lte, sql } from 'drizzle-orm';
import { writingPath } from '../../frontend/src/content/writing';
import { publicSite } from './cms';
import { articleMetrics, siteAnalytics } from './db/schema';

export async function syncArticleVisits(db: D1Database, site: string, key: string) {
  const { articles: writing } = await publicSite(db);
  const syncedAt = new Date();
  const totals = new Map<string, number>();
  const paths = writing.map((post) => writingPath(post));
  const endpoint = new URL(`https://${site}.goatcounter.com/api/v0/stats/hits`);
  endpoint.searchParams.set('start', '2000-01-01T00:00:00Z');
  endpoint.searchParams.set('end', syncedAt.toISOString());
  endpoint.searchParams.set('path_by_name', 'true');
  endpoint.searchParams.set('limit', '100');

  const totalUrl = new URL('/api/v0/stats/total', endpoint);
  const untilDate = syncedAt.toISOString();
  const fromDate = new Date(syncedAt.getTime() - 30 * 86400000).toISOString();
  totalUrl.searchParams.set('start', fromDate);
  totalUrl.searchParams.set('end', untilDate);
  const totalsResponse = await fetch(totalUrl, {
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    redirect: 'error',
    signal: AbortSignal.timeout(5000),
  });
  if (!totalsResponse.ok) throw new Error(`GoatCounter returned HTTP ${totalsResponse.status}`);
  const { total, total_events: events } = await totalsResponse.json() as { total: number; total_events: number };
  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(events) || events < 0 || total < events) {
    throw new Error('GoatCounter returned invalid site totals');
  }

  // Bound query size and stay below GoatCounter's request rate limit.
  for (let start = 0; start < paths.length; start += 50) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const batch = paths.slice(start, start + 50);
    endpoint.searchParams.delete('include_paths');
    for (const path of batch) endpoint.searchParams.append('include_paths', path);

    const response = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`GoatCounter returned HTTP ${response.status}`);
    const result: { hits?: { path: string; count: number }[] | null; more?: boolean } = await response.json();
    if ((result.hits !== null && !Array.isArray(result.hits)) || result.more) throw new Error('GoatCounter returned an incomplete report');
    for (const hit of result.hits ?? []) {
      if (!batch.includes(hit.path)) continue;
      if (!Number.isSafeInteger(hit.count) || hit.count < 0) throw new Error('GoatCounter returned an invalid count');
      totals.set(hit.path, hit.count);
    }
  }

  // D1 permits 100 bound parameters per statement. Batch statements atomically.
  const client = drizzle(db);
  const overview = { visits: total - events, events, fromDate, untilDate, syncedAt };
  const siteUpdate = client.insert(siteAnalytics).values({ id: 1, ...overview }).onConflictDoUpdate({
    target: siteAnalytics.id, set: overview, setWhere: lte(siteAnalytics.syncedAt, syncedAt),
  });
  const statements = [];
  for (let start = 0; start < writing.length; start += 25) {
    const rows = writing.slice(start, start + 25).map((post) => ({
      articleSlug: post.slug,
      visits: totals.get(writingPath(post)) ?? 0,
      syncedAt,
    }));
    statements.push(client.insert(articleMetrics).values(rows).onConflictDoUpdate({
      target: articleMetrics.articleSlug,
      set: { visits: sql`excluded.visits`, syncedAt: sql`excluded.synced_at` },
      setWhere: lte(articleMetrics.syncedAt, syncedAt),
    }));
  }
  await client.batch([siteUpdate, ...statements]);
}

export function goatCounterSite(value?: string) {
  return value && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(value) ? value : undefined;
}
