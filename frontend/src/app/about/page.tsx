import { getContent } from '../../lib/content';
import PortfolioLayout from '../../components/PortfolioLayout';
import AboutMe from '../../components/AboutMe';
import { pageMetadata } from '../../lib/site';

export async function generateMetadata() {
  const { profile, sections } = await getContent();
  const header = sections['about-me'];
  return pageMetadata(`${header.title || 'About'} | ${profile.fullName}`, header.description || 'Read about the author’s background and approach to software development.', '/about');
}

export default function AboutPage() {
  return (
    <PortfolioLayout path="/about">
      <div className="section-container"><AboutMe standalone /></div>
    </PortfolioLayout>
  );
}
