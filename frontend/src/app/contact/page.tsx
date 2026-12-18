import { getContent } from '../../lib/content';
import PortfolioLayout from '../../components/PortfolioLayout';
import Contact from '../../components/Contact';
import { pageMetadata } from '../../lib/site';

export async function generateMetadata() {
  const { profile, sections } = await getContent();
  const header = sections['contact'];
  return pageMetadata(`${header.title || 'Contact'} | ${profile.fullName}`, header.description || 'Get in touch about software development work and collaboration.', '/contact');
}

export default function ContactPage() {
  return (
    <PortfolioLayout path="/contact">
      <div className="section-container"><Contact standalone /></div>
    </PortfolioLayout>
  );
}
