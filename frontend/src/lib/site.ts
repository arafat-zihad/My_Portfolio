import type { Metadata } from 'next';
import portfolio from '../content/portfolio.json';

export const site = new URL(process.env.SITE_URL ?? 'https://arafat-zihad.vercel.app');
if (site.protocol !== 'https:' || site.href !== `${site.origin}/`) {
  throw new Error('SITE_URL must be an HTTPS origin without a path, query, or fragment.');
}

export const description = `Explore ${portfolio.fullName}’s full-stack web development portfolio, featured projects, technical skills, and contact information.`;
export const siteTitle = `${portfolio.fullName} | Full-Stack Web Developer`;
export const personId = new URL('/#person', site).href;
export type { Project } from '../content/site-content';
import type { Project } from '../content/site-content';

export const projectPath = (project: Pick<Project, 'slug'>) => `/projects/${project.slug}`;
export const skillNames = portfolio.skills.map((skill) => skill.split('/').at(-1)?.split('.')[0] ?? skill);

export function pageMetadata(title: string, description: string, path: string, image = '/web-app-manifest-512x512.png'): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path, types: { 'application/json': '/portfolio.json' } },
    openGraph: { title, description, url: path, type: 'website', images: [{ url: image, alt: title }] },
    twitter: { card: 'summary', title, description, images: [image] },
  };
}

export function schemaMarkup(data: Record<string, unknown>) {
  return JSON.stringify({ '@context': 'https://schema.org', ...data }).replaceAll('<', '\\u003c');
}
