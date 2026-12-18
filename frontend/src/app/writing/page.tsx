import { notFound } from 'next/navigation';
import { getContent } from '../../lib/content';
import PortfolioLayout from '../../components/PortfolioLayout';
import SectionHeader from '../../components/SectionHeader';
import { readingMinutes } from '../../content/writing';
import { pageMetadata } from '../../lib/site';
import WritingArchive from './WritingArchive';
import './writing.css';

export async function generateMetadata() {
  const { sections, profile } = await getContent();
  return pageMetadata(`${sections.writing.title} | ${profile.fullName}`, sections.writing.description, '/writing');
}

export default async function WritingPage() {
  const { articles: writing, sections } = await getContent();
  const header = sections.writing;
  if (!header.visible) notFound();
  const posts = writing.map(({ sections, ...post }) => ({ ...post, minutes: readingMinutes({ ...post, sections }) }));

  return (
    <PortfolioLayout path="/writing">
      <section className="section-container writing-shell" aria-labelledby="writing-heading">
        <SectionHeader id="writing-heading" title={header.title} description={header.description} linkText="" link="" headingLevel={1} />
        <WritingArchive posts={posts} />
      </section>
    </PortfolioLayout>
  );
}
