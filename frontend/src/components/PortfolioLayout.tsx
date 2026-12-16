import type { ReactNode } from 'react';
import portfolio from '../content/portfolio.json';
import Navbar from './Navbar';
import Footer from './Footer';

export default function PortfolioLayout({ path, children, backendOrigin }: { path: string; children: ReactNode; backendOrigin?: string }) {
  return (
    <div className="app-container">
      <Navbar path={path} navtext={portfolio.navtext} email={portfolio.email} />
      <main data-backend-origin={backendOrigin}>{children}</main>
      <Footer />
    </div>
  );
}
