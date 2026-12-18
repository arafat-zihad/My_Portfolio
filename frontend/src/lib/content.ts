import { cache } from 'react';
import { defaultContent, visibleContent, type SiteContent } from '../content/site-content';
import { backendOrigin } from './backend';

export const getContent = cache(async (): Promise<SiteContent> => {
  const origin = backendOrigin(process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:8787' : undefined);
  if (!origin) return visibleContent(defaultContent);
  const response = await fetch(new URL('/api/site', origin), { redirect: 'error', signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`Could not load portfolio content (HTTP ${response.status})`);
  const content: SiteContent = await response.json();
  return { ...defaultContent, ...content };
});
