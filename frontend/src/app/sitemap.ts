import { writing, writingPath } from '../content/writing';
import { getProjects } from '../lib/projects';
import type { MetadataRoute } from 'next';
import { projectPath, site } from '../lib/site';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return ['/', '/projects', '/writing', '/about', '/contact', ...(await getProjects()).map(projectPath), ...writing.map(writingPath)].map((path) => ({
    url: new URL(path, site).href,
  }));
}
