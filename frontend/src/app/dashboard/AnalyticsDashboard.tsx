'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';

type Article = {
  slug: string;
  title: string;
  category: string;
  publishedAt: string;
  visits: number | null;
  syncedAt: string | null;
};

const number = new Intl.NumberFormat('en');
const dateTime = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });

function displayTime(value: string | null) {
  return value ? `${dateTime.format(new Date(value))} UTC` : 'Awaiting sync';
}

export default function AnalyticsDashboard({ origin }: { origin: string }) {
  const token = useRef('');
  const request = useRef<AbortController | null>(null);
  const [articles, setArticles] = useState<Article[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [coverage, setCoverage] = useState('all');
  const [sort, setSort] = useState('visits');

  useEffect(() => () => request.current?.abort(), []);

  function lock() {
    request.current?.abort();
    token.current = '';
    setArticles(null);
    setLoading(false);
    setError('');
    setQuery('');
    setCoverage('all');
    setSort('visits');
  }

  async function load(accessToken: string) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError('');

    try {
      const response = await fetch(new URL('/api/admin/analytics', origin), {
        headers: { Authorization: `Bearer ${accessToken}` },
        credentials: 'omit',
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
      });
      if (controller.signal.aborted) return;
      if (response.status === 401 || response.status === 403) {
        lock();
        setError('Access denied. Check your dashboard token.');
        return;
      }
      if (response.status === 503) throw new Error('Dashboard access is unavailable. Check the Worker configuration.');
      if (!response.ok) throw new Error('Could not load analytics. Try again.');
      const data: { articles: Article[] } = await response.json();
      if (controller.signal.aborted) return;
      token.current = accessToken;
      setArticles(data.articles);
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err instanceof TypeError ? 'Could not connect to the analytics API.' :
          err instanceof Error && err.name !== 'TimeoutError' ? err.message : 'The analytics request timed out. Try again.');
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const accessToken = String(new FormData(form).get('token') ?? '').trim();
    if (!accessToken) return;
    form.reset();
    void load(accessToken);
  }

  if (articles === null) {
    return (
      <form className="dashboard-panel dashboard-login" method="post" autoComplete="off" onSubmit={unlock}>
        <h2>Owner access</h2>
        <label htmlFor="dashboard-token">Dashboard token</label>
        <input id="dashboard-token" type="password" name="token" required autoComplete="off" />
        <button type="submit" className="dashboard-primary" disabled={loading}>{loading ? 'Connecting…' : 'Unlock dashboard'}</button>
        {error && <p className="dashboard-error" role="alert">{error}</p>}
      </form>
    );
  }

  const synced = articles.filter((article) => article.visits !== null);
  const total = synced.reduce((sum, article) => sum + (article.visits ?? 0), 0);
  const latest = synced.reduce<string | null>((last, article) =>
    article.syncedAt && (!last || article.syncedAt > last) ? article.syncedAt : last, null);
  const peak = synced.reduce((max, article) => Math.max(max, article.visits ?? 0), 0);
  const search = query.trim().toLowerCase();
  const visible = articles.filter((article) =>
    `${article.title} ${article.category}`.toLowerCase().includes(search) &&
    (coverage === 'all' || (coverage === 'synced') === (article.visits !== null)),
  ).sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title) :
    (b.visits ?? -1) - (a.visits ?? -1) || a.title.localeCompare(b.title));

  return (
    <>
      <div className="dashboard-actions">
        <button type="button" disabled={loading} onClick={() => void load(token.current)}>{loading ? 'Refreshing…' : 'Refresh data'}</button>
        <button type="button" onClick={lock}>Lock dashboard</button>
      </div>
      {error && <p className="dashboard-error" role="alert">{error}</p>}
      <dl className="dashboard-summary">
        <div className="dashboard-panel"><dt>Recorded visits</dt><dd>{synced.length ? number.format(total) : '—'}</dd></div>
        <div className="dashboard-panel"><dt>Published articles</dt><dd>{number.format(articles.length)}</dd></div>
        <div className="dashboard-panel"><dt>Articles synced</dt><dd>{synced.length} / {articles.length}</dd></div>
        <div className="dashboard-panel"><dt>Latest sync</dt><dd className="dashboard-timestamp">{displayTime(latest)}</dd></div>
      </dl>
      <section className="dashboard-panel dashboard-articles" aria-labelledby="dashboard-articles">
        <h2 id="dashboard-articles">Article performance</h2>
        {!synced.length && <p className="dashboard-note">Visit totals will appear after the first analytics sync.</p>}
        <div className="dashboard-controls">
          <label>Search articles<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <label>Sync status<select value={coverage} onChange={(event) => setCoverage(event.target.value)}>
            <option value="all">All articles</option><option value="synced">Synced</option><option value="pending">Awaiting sync</option>
          </select></label>
          <label>Sort by<select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="visits">Most visits</option><option value="title">Title A–Z</option>
          </select></label>
        </div>
        {visible.length ? (
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead><tr><th scope="col">Article</th><th scope="col">Visits</th><th scope="col">Last synced</th></tr></thead>
              <tbody>
                {visible.map((article) => (
                  <tr key={article.slug}>
                    <th scope="row">
                      <a href={`/writing/${article.slug}`}>{article.title}</a>
                      <span>{article.category} · <time dateTime={article.publishedAt}>{article.publishedAt}</time></span>
                    </th>
                    <td>{article.visits === null ? '—' : (
                      <div className="dashboard-visits">
                        <span>{number.format(article.visits)}</span>
                        {peak > 0 && <progress aria-hidden="true" max={peak} value={article.visits} />}
                      </div>
                    )}</td>
                    <td>{displayTime(article.syncedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p role="status" className="dashboard-note">No articles match these filters.</p>}
      </section>
    </>
  );
}
