import PortfolioLayout from '../../components/PortfolioLayout';
import AboutMe from '../../components/AboutMe';
import { pageMetadata } from '../../lib/site';

export const metadata = pageMetadata('About | Arafat Zihad', 'Read about Arafat Zihad’s background and approach to software development.', '/about');

export default function AboutPage() {
  return (
    <PortfolioLayout path="/about">
      <div className="section-container"><AboutMe standalone /></div>
    </PortfolioLayout>
  );
}
