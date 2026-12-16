'use client';

import { useState } from 'react';
import { writingPath, type WritingPost } from '../../content/writing';

type ArticleSummary = Omit<WritingPost, 'sections'> & { minutes: number };
const all = 'All posts';

export default function WritingArchive({ posts }: { posts: ArticleSummary[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(all);
  const [sort, setSort] = useState('newest');
  const categories = [all, ...new Set(posts.map((post) => post.category))];
  const search = query.trim().toLowerCase();
  const visible = posts
    .filter((post) => (category === all || post.category === category) &&
      `${post.title} ${post.summary} ${post.category}`.toLowerCase().includes(search))
    .sort((a, b) => sort === 'title'
      ? a.title.localeCompare(b.title)
      : b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title));

  return (
    <>
      <div className="writing-controls">
        <label>
          Search posts
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title or topic" />
        </label>
        <label>
          Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="title">Title A–Z</option>
          </select>
        </label>
      </div>
      <div className="writing-filters" role="group" aria-label="Filter by topic">
        {categories.map((topic) => (
          <button type="button" key={topic} aria-pressed={category === topic} onClick={() => setCategory(topic)}>
            {topic}
          </button>
        ))}
      </div>
      {visible.length === 0 ? <p role="status" className="writing-empty">No posts match your search.</p> : (
        <ul className="writing-list">
          {visible.map((post) => (
            <li key={post.slug}>
              <a className="writing-entry" href={writingPath(post)}>
                <span className="writing-entry-meta">
                  <span className="writing-topic">{post.category}</span>
                  <time dateTime={post.publishedAt}>{post.publishedAt}</time>
                </span>
                <div>
                  <h2>{post.title}</h2>
                  <p>{post.summary}</p>
                </div>
                <span className="writing-entry-read">{post.minutes} min read <span aria-hidden="true">↗</span></span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
