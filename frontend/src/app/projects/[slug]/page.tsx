import { getProjects } from '../../../lib/projects';
import PortfolioLayout from '../../../components/PortfolioLayout';
import { notFound } from 'next/navigation';
import ProjectCard from '../../../components/ProjectCard';
import { getContent } from '../../../lib/content';
import { pageMetadata, personId, projectPath, schemaMarkup, site } from '../../../lib/site';

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getProjects()).map(({ slug }) => ({ slug }));
}

type ProjectPageProps = { params: Promise<{ slug: string }> };

async function findProject(params: ProjectPageProps['params']) {
  const { slug } = await params;
  return (await getProjects()).find((project) => project.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: ProjectPageProps) {
  const project = await findProject(params);
  return pageMetadata(`${project.title} | ${(await getContent()).profile.fullName}`, project.description, projectPath(project), project.image);
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = await findProject(params);
  const projectSchema = schemaMarkup({
    '@type': 'CreativeWork',
    url: new URL(projectPath(project), site).href,
    name: project.title,
    description: project.description,
    image: new URL(project.image, site).href,
    author: { '@type': 'Person', '@id': personId, name: (await getContent()).profile.fullName, url: site.href },
    keywords: project.techStack,
  });

  return (
    <PortfolioLayout path={projectPath(project)}>
      <div className="section-container projects-section">
        <div className="projects-container">
          <a href="/projects" className="projects-view-all">Back to projects</a>
          <div className="project-cards-container">
            <ProjectCard project={project} id={0} headingLevel={1} />
          </div>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: projectSchema }} />
      </div>
    </PortfolioLayout>
  );
}
