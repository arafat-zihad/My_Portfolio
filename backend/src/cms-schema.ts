import { z } from 'zod';
import { homeSectionKeys, navigationPaths, sectionKeys } from '../../frontend/src/content/site-content';

const label = z.string().trim().min(1).max(100);
const optionalLabel = z.string().trim().max(100);
const text = z.string().max(6000);
const path = z.string().regex(/^\/(?!\/)[\w./-]+$/).refine((value) => !value.split('/').includes('..'));
const link = z.url({ protocol: /^https?$/ });
const image = z.union([path, z.url({ protocol: /^https$/ })]);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);
const uniqueSlugs = (items: { slug: string }[]) => new Set(items.map((item) => item.slug)).size === items.length;

export const contentSchema = z.object({
  profile: z.object({
    fullName: label, navtext: label, email: z.email(), resumeLink: link,
    titleArray: z.array(label).min(1).max(12),
    about: z.object({ main: text, skills: z.array(label).max(25), journey: text, passion: text, connect: text }),
    socialLinks: z.object({ github: link, linkedin: link, medium: link, instagram: link }),
  }),
  media: z.object({ logo: image, hero: image, portrait: image }),
  homeOrder: z.array(z.enum(homeSectionKeys)).length(homeSectionKeys.length).refine((order) => new Set(order).size === homeSectionKeys.length),
  appearance: z.object({
    font: z.enum(['original', 'system', 'serif', 'mono']),
    fontSize: z.int().min(12).max(24),
    headingScale: z.int().min(75).max(150),
  }),
  copy: z.object({ greeting: optionalLabel, contact: text, footer: optionalLabel, hire: optionalLabel, resume: optionalLabel, source: optionalLabel }),
  sections: z.record(z.enum(sectionKeys), z.object({ title: optionalLabel, description: text, visible: z.boolean() })),
  navigation: z.record(z.enum(navigationPaths), z.object({ label, visible: z.boolean() })),
  showFooter: z.boolean(),
  showNavigation: z.boolean(),
  trackAnalytics: z.boolean(),
  skills: z.array(z.object({ name: label, icon: z.union([image, z.literal('')]) })).max(80),
  projects: z.array(z.object({
    slug, title: label, description: text, type: label, category: label,
    techStack: z.array(label).max(30), image, imageWidth: z.int().positive(), imageHeight: z.int().positive(),
    githubLink: link.optional(), liveLink: link.optional(),
  })).max(100).refine(uniqueSlugs, 'Project slugs must be unique.'),
  articles: z.array(z.object({
    slug, title: label, summary: text, category: label, publishedAt: z.iso.date(),
    visibility: z.enum(['public', 'draft']), showVisits: z.boolean(),
    sections: z.array(z.object({ id: slug, title: label, paragraphs: z.array(text).min(1).max(30) })).max(30)
      .refine((sections) => new Set(sections.map(({ id }) => id)).size === sections.length, 'Section IDs must be unique.'),
  }).refine((article) => article.visibility === 'draft' || article.sections.length > 0, 'A public article needs at least one section.'))
    .max(200).refine(uniqueSlugs, 'Article slugs must be unique.'),
});
