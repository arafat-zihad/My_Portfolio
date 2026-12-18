'use client';

import { useState } from 'react';
import { ArrowLeft, BriefcaseBusiness, ChevronRight, FileText, Search } from 'lucide-react';
import type { ManagedPost, Project, SiteContent } from '../../content/site-content';
import type { AdminPage } from './AdminWorkspace';
import { formatDate } from './AnalyticsPanels';
import { AddButton, Field, FormCard, Lines, NumberField, RemoveButton, Toggle } from './EditorFields';
import { Appearance, ProfileSettings, SectionSettings, SkillsEditor } from './SiteSettings';
import type { UpdateContent } from './useSiteEditor';

type Props = { content: SiteContent; update: UpdateContent; entry?: number };
const newProject: Project = {
  title: '', slug: '', description: '', category: '', type: '', techStack: [], image: '', imageWidth: 1200, imageHeight: 675,
};

export function newArticle(): ManagedPost {
  return {
    title: '', slug: '', summary: '', category: '', publishedAt: new Date().toLocaleDateString('sv-SE'),
    sections: [], visibility: 'draft', showVisits: true,
  };
}

function SearchField({ label, value, change }: { label: string; value: string; change: (value: string) => void }) {
  return <label className="admin-search"><Search size={16} />
    <input type="search" aria-label={label} placeholder={label} value={value} onChange={(event) => change(event.target.value)} />
  </label>;
}

function ProjectsEditor({ content, update, entry }: Props) {
  const [selected, setSelected] = useState<number | undefined>(entry);
  const [query, setQuery] = useState('');
  const { projects } = content;
  const project = selected === undefined ? undefined : projects[selected];
  const edit = (value: Project) => update('projects', projects.map((item, index) => index === selected ? value : item));

  if (project) {
    return <div className="admin-stack">
      <div className="admin-editor-guide">
        <button type="button" className="admin-button admin-quiet" onClick={() => setSelected(undefined)}><ArrowLeft size={15} /> All projects</button>
        <span>{project.title || 'New project'}</span>
      </div>
      <div className="admin-editor-grid">
        <FormCard title="Project details">
          <Field label="Title" value={project.title} change={(title) => edit({ ...project, title })} />
          <Field label="Description" value={project.description} multiline change={(description) => edit({ ...project, description })} />
          <div className="admin-form-grid">
            <Field label="Category" value={project.category} change={(category) => edit({ ...project, category })} />
            <Field label="Project type" value={project.type} change={(type) => edit({ ...project, type })} />
          </div>
          <Lines label="Technologies (one per line)" values={project.techStack} change={(techStack) => edit({ ...project, techStack })} />
        </FormCard>
        <div className="admin-stack">
          <FormCard title="Cover image">
            <Field label="Image path or HTTPS URL" value={project.image} change={(image) => edit({ ...project, image })} />
            <div className="admin-form-grid">
              <NumberField label="Width (px)" value={project.imageWidth} min={1} change={(imageWidth) => edit({ ...project, imageWidth })} />
              <NumberField label="Height (px)" value={project.imageHeight} min={1} change={(imageHeight) => edit({ ...project, imageHeight })} />
            </div>
          </FormCard>
          <FormCard title="Links">
            <Field label="URL slug" value={project.slug} placeholder="my-project" change={(slug) => edit({ ...project, slug })} />
            <Field label="Source URL (optional)" value={project.githubLink ?? ''} change={(value) => edit({ ...project, githubLink: value || undefined })} />
            <Field label="Demo URL (optional)" value={project.liveLink ?? ''} change={(value) => edit({ ...project, liveLink: value || undefined })} />
          </FormCard>
        </div>
      </div>
      <div className="admin-editor-footer"><RemoveButton label="Remove project" onClick={() => {
        update('projects', projects.filter((_, index) => index !== selected));
        setSelected(undefined);
      }} /></div>
    </div>;
  }

  const search = query.trim().toLowerCase();
  const results = projects.map((item, index) => ({ item, index })).filter(({ item }) =>
    `${item.title} ${item.category} ${item.techStack.join(' ')}`.toLowerCase().includes(search));

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div><h2>Project library</h2><p>{projects.length} {projects.length === 1 ? 'project' : 'projects'}</p></div>
        <AddButton label="Add project" onClick={() => {
          setSelected(projects.length);
          update('projects', [...projects, { ...newProject }]);
        }} />
      </div>
      <div className="admin-collection-filters"><SearchField label="Search projects" value={query} change={setQuery} /></div>
      {results.length ? <ul className="admin-record-list">
        {results.map(({ item, index }) => <li key={index}>
          <button type="button" onClick={() => setSelected(index)}>
            <span className="admin-record-image">{item.image.startsWith('/images/projects/')
              ? <img src={item.image} width={64} height={40} alt="" />
              : <BriefcaseBusiness size={18} />}</span>
            <span className="admin-record-copy"><strong>{item.title || 'Untitled project'}</strong>
              <small>{item.category || 'Uncategorized'}{item.type && item.type !== item.category ? ` · ${item.type}` : ''}</small></span>
            <ChevronRight size={16} className="admin-record-arrow" />
          </button>
        </li>)}
      </ul> : <div className="admin-empty"><p>{projects.length ? 'No projects match your search.' : 'Add a project to start your portfolio library.'}</p></div>}
    </section>
  );
}

function WritingEditor({ content, update, entry }: Props) {
  const [selected, setSelected] = useState<number | undefined>(entry);
  const [query, setQuery] = useState('');
  const [visibility, setVisibility] = useState('all');
  const { articles } = content;
  const article = selected === undefined ? undefined : articles[selected];
  const edit = (value: ManagedPost) => update('articles', articles.map((item, index) => index === selected ? value : item));

  if (article) {
    return <div className="admin-stack">
      <div className="admin-editor-guide">
        <button type="button" className="admin-button admin-quiet" onClick={() => setSelected(undefined)}><ArrowLeft size={15} /> All articles</button>
        <span>{article.title || 'New article'}</span>
      </div>
      <div className="admin-editor-grid">
        <div className="admin-stack">
          <FormCard title="Article details">
            <Field label="Title" value={article.title} change={(title) => edit({ ...article, title })} />
            <Field label="Summary" multiline value={article.summary} change={(summary) => edit({ ...article, summary })} />
          </FormCard>
          <FormCard title="Article body">
            {article.sections.map((section, index) => (
              <div className="admin-article-section admin-form-stack" key={section.id}>
                <Field label="Section heading" value={section.title} change={(title) =>
                  edit({ ...article, sections: article.sections.map((value, i) => i === index ? { ...section, title } : value) })} />
                <Lines label="Paragraphs (one per line)" rows={6} values={section.paragraphs} change={(paragraphs) =>
                  edit({ ...article, sections: article.sections.map((value, i) => i === index ? { ...section, paragraphs } : value) })} />
                <div><RemoveButton label="Remove section" onClick={() =>
                  edit({ ...article, sections: article.sections.filter((_, i) => i !== index) })} /></div>
              </div>
            ))}
            <div><AddButton label="Add article section" onClick={() => edit({
              ...article,
              sections: [...article.sections, { id: `section-${crypto.randomUUID().slice(0, 8)}`, title: '', paragraphs: [] }],
            })} /></div>
          </FormCard>
        </div>
        <FormCard title="Publishing">
          <label className="admin-field">Visibility<select aria-label="Visibility" value={article.visibility}
            onChange={(event) => edit({ ...article, visibility: event.target.value === 'public' ? 'public' : 'draft' })}>
            <option value="draft">Private draft</option><option value="public">Public on next deployment</option>
          </select></label>
          <Field label="Publication date" type="date" value={article.publishedAt} change={(publishedAt) => edit({ ...article, publishedAt })} />
          <Field label="Category" value={article.category} change={(category) => edit({ ...article, category })} />
          <Field label="URL slug" value={article.slug} placeholder="my-article" change={(slug) => edit({ ...article, slug })} />
          <Toggle label="Show visit count" value={article.showVisits} change={(showVisits) => edit({ ...article, showVisits })} />
        </FormCard>
      </div>
      <div className="admin-editor-footer"><RemoveButton label="Remove article" onClick={() => {
        update('articles', articles.filter((_, index) => index !== selected));
        setSelected(undefined);
      }} /></div>
    </div>;
  }

  const search = query.trim().toLowerCase();
  const results = articles.map((item, index) => ({ item, index })).filter(({ item }) =>
    (visibility === 'all' || item.visibility === visibility) && `${item.title} ${item.category}`.toLowerCase().includes(search));

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div><h2>Article library</h2><p>{articles.length} {articles.length === 1 ? 'article' : 'articles'}</p></div>
        <AddButton label="New article" onClick={() => {
          setSelected(articles.length);
          update('articles', [...articles, newArticle()]);
        }} />
      </div>
      <div className="admin-collection-filters">
        <SearchField label="Search articles" value={query} change={setQuery} />
        <select aria-label="Filter article visibility" value={visibility} onChange={(event) => setVisibility(event.target.value)}>
          <option value="all">All statuses</option><option value="public">Public</option><option value="draft">Drafts</option>
        </select>
      </div>
      {results.length ? <ul className="admin-record-list">
        {results.map(({ item, index }) => <li key={index}>
          <button type="button" onClick={() => setSelected(index)}>
            <span className="admin-icon-box"><FileText size={17} /></span>
            <span className="admin-record-copy"><strong>{item.title || 'Untitled article'}</strong>
              <small>{item.category || 'Uncategorized'} · {formatDate(item.publishedAt || null)}</small></span>
            <span className={`admin-status${item.visibility === 'public' ? ' admin-status-accent' : ''}`}>{item.visibility === 'public' ? 'Public' : 'Draft'}</span>
            <ChevronRight size={16} className="admin-record-arrow" />
          </button>
        </li>)}
      </ul> : <div className="admin-empty"><p>{articles.length ? 'No articles match these filters.' : 'Create your first article.'}</p></div>}
    </section>
  );
}

export default function ContentEditor({ page, disabled, ...props }: Props & {
  page: Exclude<AdminPage, 'overview' | 'analytics'>; disabled: boolean;
}) {
  const editors = { appearance: Appearance, profile: ProfileSettings, sections: SectionSettings,
    skills: SkillsEditor, projects: ProjectsEditor, writing: WritingEditor };
  const Editor = editors[page];
  return <fieldset className="admin-editor" disabled={disabled} aria-label={`Edit ${page}`}>
    <Editor {...props} />
  </fieldset>;
}
