import type { CSSProperties, ReactNode } from 'react';
import { getContent } from '../lib/content';
import { pageMetadata, site } from '../lib/site';
import './globals.css';

export async function generateMetadata() {
  const { profile } = await getContent();
  return {
    metadataBase: site,
    ...pageMetadata(`${profile.fullName} | Full-Stack Web Developer`, `Explore ${profile.fullName}’s full-stack web development portfolio, featured projects, technical skills, and contact information.`, '/'),
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { appearance } = await getContent();
  const fonts = { original: undefined, system: 'system-ui, sans-serif', serif: 'Georgia, serif', mono: 'monospace' };
  const style = {
    fontSize: appearance.fontSize === 16 ? undefined : `${appearance.fontSize / 16 * 100}%`,
    '--portfolio-body': fonts[appearance.font],
    '--portfolio-mono': fonts[appearance.font],
    '--heading-scale': appearance.headingScale / 100,
  } as CSSProperties;
  return (
    <html lang="en" style={style}>
      <body>{children}</body>
    </html>
  );
}
