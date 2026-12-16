import { getProjects } from '../../lib/projects';
import portfolio from '../../content/portfolio.json';
import { projectPath, site, skillNames } from '../../lib/site';

export const dynamic = 'force-static';

export async function GET() {
  const projects = (await getProjects()).map(({ image, imageWidth, imageHeight, ...project }) => ({
    ...project,
    url: new URL(projectPath(project), site).href,
    image: { url: new URL(image, site).href, width: imageWidth, height: imageHeight },
  }));

  return Response.json({
    name: portfolio.fullName,
    url: site.href,
    roles: portfolio.titleArray,
    about: portfolio.about,
    skills: skillNames,
    email: portfolio.email,
    resumeUrl: portfolio.resumeLink,
    socialLinks: portfolio.socialLinks,
    projects,
  });
}
