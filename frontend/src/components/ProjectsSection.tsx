import { getContent } from '../lib/content';
import { projectPath, type Project } from '../lib/site';
import ProjectCard from './ProjectCard';
import ProjectList from './ProjectList';
import SectionHeader from './SectionHeader';

export default async function ProjectsSection({ projects, showAll = false }: { projects: Project[]; showAll?: boolean }) {
  const { sections } = await getContent();
  const cards = projects.map((project, index) => (
    <ProjectCard project={project} id={index} key={project.slug} titleHref={showAll ? projectPath(project) : undefined} />
  ));

  return (
    <section aria-labelledby="projects-heading" className="projects-section">
      <div className="projects-container">
        <SectionHeader id="projects-heading" title={sections.projects.title} description={sections.projects.description} linkText={showAll ? '' : 'view all'} link="/projects" headingLevel={showAll ? 1 : 2} />
        {showAll ? <div className="project-cards-container">{cards}</div> : <ProjectList>{cards}</ProjectList>}
      </div>
    </section>
  );
}
