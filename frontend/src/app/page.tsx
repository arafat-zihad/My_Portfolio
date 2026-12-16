import { getProjects } from '../lib/projects';
import Portfolio from '../components/Portfolio';
import portfolio from '../content/portfolio.json';
import { description, personId, projectPath, schemaMarkup, site, siteTitle, skillNames } from '../lib/site';

export default async function HomePage() {
  const projects = await getProjects();
  const profileSchema = schemaMarkup({
    '@type': 'ProfilePage',
    '@id': new URL('/#profile', site).href,
    url: site.href,
    name: siteTitle,
    description,
    hasPart: projects.map((project) => ({
      '@type': 'WebPage',
      name: project.title,
      url: new URL(projectPath(project), site).href,
    })),
    mainEntity: {
      '@type': 'Person',
      '@id': personId,
      name: portfolio.fullName,
      url: site.href,
      description: portfolio.about.main,
      sameAs: Object.values(portfolio.socialLinks),
      knowsAbout: skillNames,
    },
  });

  return (
    <>
      <Portfolio projects={projects} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: profileSchema }} />
    </>
  );
}
