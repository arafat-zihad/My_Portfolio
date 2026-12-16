import type { ReactNode } from 'react';
import { description, pageMetadata, site, siteTitle } from '../lib/site';
import './globals.css';

export const metadata = {
  metadataBase: site,
  ...pageMetadata(siteTitle, description, '/'),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
