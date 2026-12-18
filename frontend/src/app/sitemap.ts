import { getContent } from '../lib/content';
import { writingPath } from '../content/writing';
import { getProjects } from '../lib/projects';
import type { MetadataRoute } from 'next';
import { projectPath, site } from '../lib/site';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getContent();
  const archive = content.sections.writing.visible ? ['/writing'] : [];
  return ['/', '/projects', ...archive, '/about', '/contact', ...(await getProjects()).map(projectPath), ...content.articles.map(writingPath)].map((path) => ({
    url: new URL(path, site).href,
  }));
}
