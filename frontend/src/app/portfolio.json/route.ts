import { getProjects } from '../../lib/projects';
import { getContent } from '../../lib/content';
import { projectPath, site } from '../../lib/site';

export const dynamic = 'force-static';

export async function GET() {
  const { profile: portfolio, skills } = await getContent();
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
    skills: skills.map(({ name }) => name),
    email: portfolio.email,
    resumeUrl: portfolio.resumeLink,
    socialLinks: portfolio.socialLinks,
    projects,
  });
}
