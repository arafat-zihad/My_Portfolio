import { writing, writingPath } from '../../content/writing';
import { getProjects } from '../../lib/projects';
import portfolio from '../../content/portfolio.json';
import { description, projectPath, site } from '../../lib/site';

export const dynamic = 'force-static';

export async function GET() {
  const projects = (await getProjects()).map((project) =>
    `- [${project.title}](${new URL(projectPath(project), site)}): ${project.description}`,
  ).join('\n');

  const articles = writing.map((post) =>
    `- [${post.title}](${new URL(writingPath(post), site)}): ${post.summary}`,
  ).join('\n');

  return new Response(`# ${portfolio.fullName}

> ${description}

## Portfolio

- [Home](${site.href}): Introduction, skills, featured projects, bio, and contact.
- [Writing](${new URL('/writing', site)}): Technical notes and project write-ups.
- [Project archive](${new URL('/projects', site)}): Complete list of projects.
- [Portfolio data](${new URL('/portfolio.json', site)}): JSON profile, skills, projects, and links.

## Projects

${projects}

## Writing

${articles}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
