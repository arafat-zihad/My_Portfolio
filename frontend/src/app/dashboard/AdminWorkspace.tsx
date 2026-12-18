'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Activity, ArrowDownRight, ArrowUpRight, BarChart3, BookOpen, BriefcaseBusiness, ChevronRight,
  CircleDashed, FileText, Layers3, LayoutDashboard, LogOut, Menu, Paintbrush, Plus,
  RefreshCw, Rocket, Save, UserRound, X,
} from 'lucide-react';
import { AdminBrand } from './AdminBrand';
import AnalyticsPanels, { formatDate, type AnalyticsData } from './AnalyticsPanels';
import ContentEditor, { newArticle } from './ContentEditor';
import { useSiteEditor, type Snapshot } from './useSiteEditor';

const pages = {
  overview: { title: 'Overview', group: 'Workspace', description: 'Manage your content and keep track of site activity.', icon: LayoutDashboard },
  projects: { title: 'Projects', group: 'Content', description: 'Manage the work featured on your portfolio.', icon: BriefcaseBusiness },
  writing: { title: 'Writing', group: 'Content', description: 'Edit, publish, and organize your articles.', icon: BookOpen },
  skills: { title: 'Skills', group: 'Content', description: 'Manage the technologies shown on your homepage.', icon: Layers3 },
  sections: { title: 'Sections & navigation', group: 'Website', description: 'Control homepage order, section visibility, and header links.', icon: LayoutDashboard },
  appearance: { title: 'Appearance', group: 'Website', description: 'Manage typography and the images that identify your portfolio.', icon: Paintbrush },
  profile: { title: 'Profile & text', group: 'Website', description: 'Edit your profile, contact details, and shared site copy.', icon: UserRound },
  analytics: { title: 'Analytics', group: 'Workspace', description: 'Review site traffic and article performance.', icon: BarChart3 },
};

export type AdminPage = keyof typeof pages;
const groups: { label: string; items: AdminPage[] }[] = [
  { label: 'Workspace', items: ['overview', 'analytics'] },
  { label: 'Content', items: ['projects', 'writing', 'skills'] },
  { label: 'Website', items: ['sections', 'appearance', 'profile'] },
];
const formatCount = new Intl.NumberFormat('en');

function Overview({ snapshot, data, navigate }: {
  snapshot: Snapshot | null; data: AnalyticsData; navigate: (page: AdminPage, entry?: number | 'new') => void;
}) {
  const content = snapshot?.content;
  const metrics = [
    { label: 'Published articles', value: content?.articles.filter((post) => post.visibility === 'public').length, detail: 'Public visibility', icon: FileText },
    { label: 'Drafts', value: content?.articles.filter((post) => post.visibility === 'draft').length, detail: 'Private writing', icon: CircleDashed },
    { label: 'Projects', value: content?.projects.length, detail: 'Portfolio entries', icon: BriefcaseBusiness },
    { label: 'Site visits', value: data.overview?.visits, detail: data.overview ? 'Last 30 days' : 'Awaiting analytics sync', icon: Activity },
  ];

  return (
    <div className="admin-stack">
      <dl className="admin-metrics">
        {metrics.map(({ label, value, detail, icon: Icon }) => (
          <div className="admin-card admin-metric" key={label}>
            <dt>{label}<span className="admin-icon-box"><Icon size={17} /></span></dt>
            <dd>{value === undefined ? '—' : formatCount.format(value)}<small>{detail}</small></dd>
          </div>
        ))}
      </dl>
      <div className="admin-overview-grid">
        <section className="admin-card">
          <div className="admin-card-head">
            <div><h2>Recent articles</h2><p>Open an article to edit it</p></div>
            <button className="admin-button admin-quiet" type="button" onClick={() => navigate('writing')}>All articles <ArrowUpRight size={15} /></button>
          </div>
          {content?.articles.length ? (
            <ul className="admin-record-list">
              {content.articles.map((post, index) => ({ post, index }))
                .sort((a, b) => b.post.publishedAt.localeCompare(a.post.publishedAt)).slice(0, 4)
                .map(({ post, index }) => (
                  <li key={post.slug}>
                    <button type="button" onClick={() => navigate('writing', index)}>
                      <span className="admin-icon-box"><FileText size={16} /></span>
                      <span className="admin-record-copy"><strong>{post.title || 'Untitled article'}</strong>
                        <small>{post.category || 'Uncategorized'} · {formatDate(post.publishedAt)}</small></span>
                      <span className={`admin-status${post.visibility === 'public' ? ' admin-status-accent' : ''}`}>{post.visibility === 'public' ? 'Public' : 'Draft'}</span>
                      <ChevronRight size={15} className="admin-record-arrow" />
                    </button>
                  </li>
                ))}
            </ul>
          ) : <div className="admin-empty"><p>{snapshot ? 'You have no articles yet.' : 'Loading your saved articles…'}</p></div>}
        </section>
        <section className="admin-card admin-status-card">
          <div className="admin-card-head">
            <div><h2>Site status</h2><p>Publishing and analytics</p></div>
            <span className="admin-icon-box"><Rocket size={17} /></span>
          </div>
          <dl className="admin-status-list">
            <div><dt>Saved revision</dt><dd>{snapshot ? snapshot.revision || 'Repository defaults' : '—'}</dd></div>
            <div><dt>Last saved</dt><dd>{formatDate(snapshot?.updatedAt ?? null)}</dd></div>
            <div><dt>Deploy hook</dt><dd>{snapshot ? snapshot.canPublish ? 'Connected' : 'Setup pending' : '—'}</dd></div>
            <div><dt>GoatCounter</dt><dd>{data.canSync ? 'Connected' : 'Setup pending'}</dd></div>
          </dl>
          <button className="admin-button admin-quiet" type="button" onClick={() => navigate('analytics')}>View analytics <ArrowDownRight size={15} /></button>
        </section>
      </div>
    </div>
  );
}

export default function AdminWorkspace({ data, busy, notice, error, onAction }: {
  data: AnalyticsData;
  busy: string | null;
  notice: string;
  error: string;
  onAction: (action: 'logout' | 'refresh' | 'sync') => void;
}) {
  const editor = useSiteEditor();
  const [page, setPage] = useState<AdminPage>('overview');
  const [entry, setEntry] = useState<number | undefined>();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    closeButton.current?.focus();
    const wide = window.matchMedia('(min-width: 881px)');
    const closeOnResize = () => { if (wide.matches) setMenuOpen(false); };
    wide.addEventListener('change', closeOnResize);
    return () => wide.removeEventListener('change', closeOnResize);
  }, [menuOpen]);
  const current = pages[page];
  const content = editor.snapshot?.content;

  function closeNavigation() {
    setMenuOpen(false);
    requestAnimationFrame(() => menuButton.current?.focus());
  }

  function navigate(next: AdminPage, nextEntry?: number | 'new') {
    setPage(next);
    if (nextEntry === 'new' && editor.snapshot) {
      const articles = editor.snapshot.content.articles;
      setEntry(articles.length);
      editor.update('articles', [...articles, newArticle()]);
    } else {
      setEntry(typeof nextEntry === 'number' ? nextEntry : undefined);
    }
    if (menuOpen) closeNavigation();
    window.scrollTo(0, 0);
  }

  function signOut() {
    if (!editor.dirty || window.confirm('Sign out and discard your unsaved edits?')) onAction('logout');
  }

  return (
    <div className="admin-shell">
      <button type="button" className="admin-mobile-scrim" aria-label="Close admin navigation"
        hidden={!menuOpen} onClick={closeNavigation} />
      <aside className="admin-sidebar" id="admin-navigation" data-open={menuOpen}
        onKeyDown={(event) => { if (menuOpen && event.key === 'Escape') closeNavigation(); }}>
        <div className="admin-sidebar-brand"><AdminBrand />
          <button type="button" className="admin-button admin-icon-button admin-close-menu" ref={closeButton} aria-label="Close menu" onClick={closeNavigation}><X size={19} /></button>
        </div>
        <nav aria-label="Admin navigation">
          {groups.map(({ label, items }) => (
            <div className="admin-nav-group" key={label}>
              <p>{label}</p>
              <ul>{items.map((key) => {
                const { title, icon: Icon } = pages[key];
                return <li key={key}><button type="button" aria-current={page === key ? 'page' : undefined}
                  onClick={() => navigate(key)}><Icon size={17} /><span>{title}</span></button></li>;
              })}</ul>
            </div>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <a href="/" target="_blank" rel="noreferrer"><ArrowUpRight size={17} /> View portfolio</a>
          <button type="button" disabled={Boolean(busy) || Boolean(editor.busy)} onClick={signOut}><LogOut size={17} /> Sign out</button>
        </div>
      </aside>

      <div className="admin-body" inert={menuOpen}>
        <header className="admin-topbar">
          <div className="admin-topbar-location">
            <button type="button" className="admin-button admin-icon-button admin-menu-toggle" ref={menuButton} aria-label="Open admin navigation"
              aria-expanded={menuOpen} aria-controls="admin-navigation" onClick={() => setMenuOpen(true)}><Menu size={19} /></button>
            <span>{current.group}</span><ChevronRight size={14} /><strong>{current.title}</strong>
          </div>
          <div className="admin-topbar-actions">
            {editor.dirty && <span className="admin-unsaved" role="status">Unsaved changes</span>}
            {editor.snapshot?.canPublish && (
              <button type="button" className="admin-button" disabled={editor.dirty || Boolean(editor.busy)}
                onClick={() => void editor.submit('publish')}><Rocket size={15} /> {editor.busy === 'publish' ? 'Publishing…' : 'Publish site'}</button>
            )}
            <button type="button" className="admin-button admin-primary" disabled={!editor.dirty || Boolean(editor.busy)}
              onClick={() => void editor.submit('save')}><Save size={15} /> {editor.busy === 'save' ? 'Saving…' : 'Save changes'}</button>
          </div>
        </header>

        <section className="admin-content" aria-labelledby="admin-page-title">
          <div className="admin-page-heading">
            <div><h1 id="admin-page-title">{current.title}</h1><p>{current.description}</p></div>
            <div className="admin-heading-actions">
              {page === 'overview' && content && <button className="admin-button admin-primary" type="button"
                onClick={() => navigate('writing', 'new')}><Plus size={16} /> New article</button>}
              {page === 'analytics' && <>
                <button type="button" className="admin-button" disabled={Boolean(busy)} onClick={() => onAction('refresh')}>
                  <RefreshCw size={15} /> {busy === 'refresh' ? 'Refreshing…' : 'Refresh'}
                </button>
                {data.canSync && <button type="button" className="admin-button admin-primary" disabled={Boolean(busy)}
                  onClick={() => onAction('sync')}>{busy === 'sync' ? 'Syncing…' : 'Sync visits'}</button>}
              </>}
            </div>
          </div>
          {(editor.error || error) && <div className="admin-feedback admin-feedback-error" role="alert">
            {editor.error || error}
            {!editor.snapshot && editor.error && <button type="button" className="admin-button" onClick={editor.retry}>Retry</button>}
          </div>}
          {(editor.notice || notice) && <p className="admin-feedback" role="status">{editor.notice || notice}</p>}

          {page === 'overview' ? <Overview snapshot={editor.snapshot} data={data} navigate={navigate} />
            : page === 'analytics' ? <AnalyticsPanels data={data} content={content} />
            : content ? <ContentEditor key={page} page={page} entry={entry} content={content} update={editor.update}
              disabled={Boolean(editor.busy)} />
            : <p className="admin-card admin-muted">{editor.error ? 'Site content is unavailable.' : 'Loading site content…'}</p>}
        </section>
      </div>
    </div>
  );
}
