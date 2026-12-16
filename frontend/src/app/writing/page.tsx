import PortfolioLayout from '../../components/PortfolioLayout';
import SectionHeader from '../../components/SectionHeader';
import { readingMinutes, writing } from '../../content/writing';
import { pageMetadata } from '../../lib/site';
import WritingArchive from './WritingArchive';
import './writing.css';

const description = 'Notes on building for the web, from architecture decisions to practical checks.';

export const metadata = pageMetadata('Writing | Arafat Zihad', description, '/writing');

export default function WritingPage() {
  const posts = writing.map(({ sections, ...post }) => ({ ...post, minutes: readingMinutes({ ...post, sections }) }));

  return (
    <PortfolioLayout path="/writing">
      <section className="section-container writing-shell" aria-labelledby="writing-heading">
        <SectionHeader title="writing" description={description} linkText="" link="" headingLevel={1} />
        <WritingArchive posts={posts} />
      </section>
    </PortfolioLayout>
  );
}
