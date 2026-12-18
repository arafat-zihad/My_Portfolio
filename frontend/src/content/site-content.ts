import portfolio from './portfolio.json';
import { writing, type WritingPost } from './writing';

export const sectionKeys = ['home', 'skills', 'projects', 'about-me', 'contact', 'writing'] as const;
export const homeSectionKeys = ['home', 'skills', 'projects', 'about-me', 'contact'] as const;
export type SectionKey = typeof sectionKeys[number];
export const navigationPaths = ['/', '/writing', '/projects', '/about', '/contact'] as const;
export type Project = Omit<(typeof portfolio.projects)[number], 'githubLink' | 'liveLink'> & { githubLink?: string; liveLink?: string };
export type ManagedPost = WritingPost & { visibility: 'public' | 'draft'; showVisits: boolean };
export type SiteContent = {
  profile: Omit<typeof portfolio, 'projects' | 'skills'>;
  media: { logo: string; hero: string; portrait: string };
  homeOrder: (typeof homeSectionKeys[number])[];
  appearance: { font: 'original' | 'system' | 'serif' | 'mono'; fontSize: number; headingScale: number };
  copy: { greeting: string; contact: string; footer: string; hire: string; resume: string; source: string };
  sections: Record<SectionKey, { title: string; description: string; visible: boolean }>;
  navigation: Record<typeof navigationPaths[number], { label: string; visible: boolean }>;
  showFooter: boolean;
  showNavigation: boolean;
  trackAnalytics: boolean;
  skills: { name: string; icon: string }[];
  projects: Project[];
  articles: ManagedPost[];
};

const { projects, skills, ...profile } = portfolio;
export const defaultContent: SiteContent = {
  profile,
  media: { logo: '/logo/logo.png', hero: '/background/bg.webp', portrait: '/images/arafat-zihad-headshot.webp' },
  homeOrder: [...homeSectionKeys],
  appearance: { font: 'original', fontSize: 16, headingScale: 100 },
  copy: {
    greeting: 'Hello 👋 My Name is',
    contact: "I'm currently open to work and get involved in new projects, so get in touch if you'd like to Hire me or work together.",
    footer: 'Beautifully Crafted with ❤️ By Arafat Zihad',
    hire: 'HIRE ME',
    resume: 'Resume',
    source: 'Github',
  },
  sections: {
    home: { title: '', description: '', visible: true },
    skills: { title: 'skills', description: 'Exploring Technologiessss', visible: true },
    projects: { title: 'projects', description: 'View my latest projects', visible: true },
    'about-me': { title: 'about-me', description: '', visible: true },
    contact: { title: 'contact', description: '', visible: true },
    writing: { title: 'writing', description: 'Notes on building for the web, from architecture decisions to practical checks.', visible: true },
  },
  navigation: {
    '/': { label: 'home', visible: true },
    '/writing': { label: 'writing', visible: true },
    '/projects': { label: 'projects', visible: true },
    '/about': { label: 'about-me', visible: true },
    '/contact': { label: 'contact', visible: true },
  },
  showFooter: true,
  showNavigation: true,
  trackAnalytics: true,
  skills: skills.map((icon) => ({ icon, name: icon.split('/').at(-1)?.split('.')[0] ?? icon })),
  projects,
  articles: writing.map((post) => ({ ...post, visibility: 'public', showVisits: true })),
};

export function visibleContent(content: SiteContent): SiteContent {
  return { ...content, articles: content.articles.filter((post) => post.visibility === 'public') };
}
