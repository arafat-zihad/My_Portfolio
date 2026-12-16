import { cache } from 'react';
import portfolio from '../content/portfolio.json';
import { backendOrigin } from './backend';
import type { Project } from './site';

function isProject(value: unknown): value is Project {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Record<string, unknown>;
  return typeof p.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) &&
    typeof p.title === 'string' && typeof p.description === 'string' &&
    typeof p.category === 'string' && typeof p.type === 'string' &&
    typeof p.image === 'string' && /^\/images\/projects\/[\w.-]+$/.test(p.image) &&
    typeof p.imageWidth === 'number' && p.imageWidth > 0 &&
    typeof p.imageHeight === 'number' && p.imageHeight > 0 &&
    Array.isArray(p.techStack) && p.techStack.every((skill) => typeof skill === 'string') &&
    [p.githubLink, p.liveLink].every((link) =>
      link === undefined || (typeof link === 'string' && /^https?:\/\//.test(link)));
}

export const getProjects = cache(async (): Promise<Project[]> => {
  const origin = backendOrigin();
  if (!origin) return portfolio.projects;

  const response = await fetch(new URL('/api/projects', origin), {
    redirect: 'error',
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Projects API returned HTTP ${response.status}`);

  const payload: unknown = await response.json();
  if (typeof payload !== 'object' || payload === null || !('projects' in payload) ||
    !Array.isArray(payload.projects) || !payload.projects.every(isProject)) {
    throw new Error('Projects API returned an invalid catalog');
  }
  return payload.projects;
});
