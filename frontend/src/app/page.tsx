import { getContent } from '../lib/content';
import Portfolio from '../components/Portfolio';
import { personId, projectPath, schemaMarkup, site } from '../lib/site';

export default async function HomePage() {
  const { projects, profile: portfolio, skills } = await getContent();
  const profileSchema = schemaMarkup({
    '@type': 'ProfilePage',
    '@id': new URL('/#profile', site).href,
    url: site.href,
    name: `${portfolio.fullName} | Full-Stack Web Developer`,
    description: portfolio.about.main,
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
      knowsAbout: skills.map(({ name }) => name),
    },
  });

  return (
    <>
      <Portfolio projects={projects} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: profileSchema }} />
    </>
  );
}
