import { notFound } from 'next/navigation';
import PortfolioLayout from '../../../components/PortfolioLayout';
import { readingMinutes, writing, writingPath } from '../../../content/writing';
import { pageMetadata, personId, schemaMarkup, site } from '../../../lib/site';
import '../writing.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return writing.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

async function getPost(params: Props['params']) {
  const { slug } = await params;
  return writing.find((post) => post.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const post = await getPost(params);
  return pageMetadata(`${post.title} | Writing`, post.summary, writingPath(post));
}

export default async function ArticlePage({ params }: Props) {
  const post = await getPost(params);
  const path = writingPath(post);
  const schema = schemaMarkup({
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.summary,
    url: new URL(path, site).href,
    datePublished: post.publishedAt,
    author: { '@type': 'Person', '@id': personId, name: 'Arafat Zihad', url: site.href },
  });

  return (
    <PortfolioLayout path={path}>
      <article className="section-container writing-shell">
        <a href="/writing" className="writing-back">← All writing</a>
        <header className="writing-article-header">
          <div className="writing-entry-meta">
            <span className="writing-topic">{post.category}</span>
            <time dateTime={post.publishedAt}>{post.publishedAt}</time>
            <span>{readingMinutes(post)} min read</span>
          </div>
          <h1>{post.title}</h1>
          <p>{post.summary}</p>
        </header>
        <div className="writing-article-grid">
          <nav className="writing-toc" aria-label="On this page">
            <h2>On this page</h2>
            <ul>
              {post.sections.map((section) => (
                <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>
              ))}
            </ul>
          </nav>
          <div className="writing-prose">
            {post.sections.map((section) => (
              <section key={section.id} id={section.id}>
                <h2>{section.title}</h2>
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </section>
            ))}
          </div>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
      </article>
    </PortfolioLayout>
  );
}
