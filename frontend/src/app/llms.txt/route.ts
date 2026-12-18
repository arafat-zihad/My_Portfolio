import { getContent } from '../../lib/content';
import { writingPath } from '../../content/writing';
import { getProjects } from '../../lib/projects';
import { description, projectPath, site } from '../../lib/site';

export const dynamic = 'force-static';

export async function GET() {
  const { profile: portfolio, articles: posts, sections } = await getContent();
  const projects = (await getProjects()).map((project) =>
    `- [${project.title}](${new URL(projectPath(project), site)}): ${project.description}`,
  ).join('\n');

  const articles = posts.map((post) =>
    `- [${post.title}](${new URL(writingPath(post), site)}): ${post.summary}`,
  ).join('\n');

  return new Response(`# ${portfolio.fullName}

> ${description}

## Portfolio

- [Home](${site.href}): Introduction, skills, featured projects, bio, and contact.
${sections.writing.visible ? `- [Writing](${new URL('/writing', site)}): Technical notes and project write-ups.
` : ''}
- [Project archive](${new URL('/projects', site)}): Complete list of projects.
- [Portfolio data](${new URL('/portfolio.json', site)}): JSON profile, skills, projects, and links.

## Projects

${projects}

## Writing

${articles}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
