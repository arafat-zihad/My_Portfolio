'use client';

import { useState } from 'react';
import { Activity, BarChart3, FileText, Radio } from 'lucide-react';
import type { SiteContent } from '../../content/site-content';

type Article = {
  slug: string;
  title: string;
  category: string;
  publishedAt: string;
  visits: number | null;
  syncedAt: string | null;
};

export type AnalyticsData = {
  articles: Article[];
  canSync: boolean;
  overview: { visits: number; events: number; fromDate: string; untilDate: string } | null;
};

const number = new Intl.NumberFormat('en');
const date = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });

export function formatDate(value: string | number | null) {
  const parsed = value === null ? null : new Date(value);
  return parsed && Number.isFinite(parsed.getTime()) ? date.format(parsed) : '—';
}

function ArticleRanking({ articles }: { articles: Article[] }) {
  const ranking = articles.filter((article) => article.visits !== null)
    .sort((a, b) => (b.visits ?? 0) - (a.visits ?? 0)).slice(0, 5);
  const peak = ranking[0]?.visits || 1;

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div><h2>Top articles</h2><p>Ranked by recorded visits</p></div>
        <span className="admin-icon-box"><BarChart3 size={17} /></span>
      </div>
      {ranking.length ? (
        <ol className="admin-ranking">
          {ranking.map((article) => (
            <li key={article.slug}>
              <span>{article.title}</span><strong>{number.format(article.visits ?? 0)}</strong>
              <progress aria-label={`Visits for ${article.title}`} max={peak} value={article.visits ?? 0} />
            </li>
          ))}
        </ol>
      ) : (
        <div className="admin-empty">
          <span className="admin-icon-box"><FileText size={19} /></span>
          <h3>No article rankings yet</h3>
          <p>Rankings appear after a successful visit sync.</p>
        </div>
      )}
    </section>
  );
}

export default function AnalyticsPanels({ data, content }: { data: AnalyticsData; content?: SiteContent }) {
  const [query, setQuery] = useState('');
  const [coverage, setCoverage] = useState('all');
  const [sort, setSort] = useState('visits');
  const published = content ? new Set(content.articles.filter((article) => article.visibility === 'public').map(({ slug }) => slug)) : null;
  const articles = published ? data.articles.filter((article) => published.has(article.slug)) : data.articles;
  const term = query.trim().toLowerCase();
  const visible = articles.filter((article) =>
    `${article.title} ${article.category}`.toLowerCase().includes(term) &&
    (coverage === 'all' || (coverage === 'synced') === (article.visits !== null)),
  ).sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title) :
    (b.visits ?? -1) - (a.visits ?? -1) || a.title.localeCompare(b.title));

  return (
    <div className="admin-stack">
      <div className="admin-overview-grid">
        <section className="admin-card">
          <div className="admin-card-head">
            <div><h2>Site traffic</h2><p>{data.overview ? `${formatDate(data.overview.fromDate)} – ${formatDate(data.overview.untilDate)}` : 'Last 30 days'}</p></div>
            <span className="admin-icon-box"><Activity size={17} /></span>
          </div>
          <dl className="admin-traffic">
            <div><dt>Site visits</dt><dd>{data.overview ? number.format(data.overview.visits) : '—'}</dd></div>
            <div><dt>Tracked events</dt><dd>{data.overview ? number.format(data.overview.events) : '—'}</dd></div>
          </dl>
          <p className="admin-inline-note"><Radio size={15} />{data.canSync ? 'GoatCounter configured' : 'GoatCounter setup pending'}</p>
        </section>
        <ArticleRanking articles={articles} />
      </div>
      <section className="admin-card">
        <div className="admin-card-head"><div><h2>Article performance</h2><p>Visit totals and latest sync per published article</p></div></div>
        <div className="admin-table-filters">
          <label className="admin-field">Search articles<input type="search" value={query} placeholder="Search by title or category" onChange={(event) => setQuery(event.target.value)} /></label>
          <label className="admin-field">Sync status<select aria-label="Sync status" value={coverage} onChange={(event) => setCoverage(event.target.value)}>
            <option value="all">All articles</option><option value="synced">Synced</option><option value="pending">Awaiting sync</option>
          </select></label>
          <label className="admin-field">Sort by<select aria-label="Sort by" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="visits">Most visits</option><option value="title">Title A–Z</option>
          </select></label>
        </div>
        {visible.length ? (
          <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Article visit totals">
            <table className="admin-table">
              <thead><tr><th scope="col">Article</th><th scope="col">Visits</th><th scope="col">Last synced</th></tr></thead>
              <tbody>
                {visible.map((article) => (
                  <tr key={article.slug}>
                    <th scope="row"><a href={`/writing/${article.slug}`}>{article.title}</a><small>{article.category}</small></th>
                    <td>{article.visits === null ? '—' : number.format(article.visits)}</td>
                    <td>{article.syncedAt ? formatDate(article.syncedAt) : 'Awaiting sync'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="admin-inline-note" role="status">No articles match these filters.</p>}
      </section>
    </div>
  );
}
