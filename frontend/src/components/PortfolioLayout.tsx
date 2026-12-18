import type { ReactNode } from 'react';
import { navigationPaths } from '../content/site-content';
import { getContent } from '../lib/content';
import Navbar from './Navbar';
import Footer from './Footer';

export default async function PortfolioLayout({ path, children, backendOrigin }: { path: string; children: ReactNode; backendOrigin?: string }) {
  const content = await getContent();
  const { profile, copy } = content;
  const links = navigationPaths.filter((href) => content.navigation[href].visible && (href !== '/writing' || content.sections.writing.visible))
    .map((href) => ({ href, label: content.navigation[href].label }));
  const analyticsSite = process.env.GOATCOUNTER_SITE;
  const trackPage = content.trackAnalytics && path !== '/dashboard' && path !== '/status' &&
    process.env.NODE_ENV === 'production' && process.env.VERCEL_ENV !== 'preview' &&
    analyticsSite && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(analyticsSite);

  return (
    <div className="app-container">
      {(content.showNavigation || path === "/dashboard") && <Navbar path={path} navtext={profile.navtext} email={profile.email} hire={copy.hire} links={links} logo={content.media.logo} />}
      <main data-backend-origin={backendOrigin}>{children}</main>
      {content.showFooter && <Footer text={copy.footer} />}
      {trackPage && (
        <script async src="https://gc.zgo.at/count.js" data-goatcounter={`https://${analyticsSite}.goatcounter.com/count`} />
      )}
    </div>
  );
}
