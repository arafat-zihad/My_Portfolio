import PortfolioLayout from '../../components/PortfolioLayout';
import Contact from '../../components/Contact';
import { pageMetadata } from '../../lib/site';

export const metadata = pageMetadata('Contact | Arafat Zihad', 'Get in touch with Arafat Zihad about software development work and collaboration.', '/contact');

export default function ContactPage() {
  return (
    <PortfolioLayout path="/contact">
      <div className="section-container"><Contact standalone /></div>
    </PortfolioLayout>
  );
}
