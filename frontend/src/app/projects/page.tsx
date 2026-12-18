import { getContent } from '../../lib/content';
import PortfolioLayout from '../../components/PortfolioLayout';
import ProjectsSection from '../../components/ProjectsSection';
import { getProjects } from '../../lib/projects';
import { pageMetadata } from '../../lib/site';

export async function generateMetadata() {
  const { profile, sections } = await getContent();
  const header = sections['projects'];
  return pageMetadata(`${header.title || 'Projects'} | ${profile.fullName}`, header.description || 'Browse the portfolio’s projects.', '/projects');
}

export default async function ProjectsPage() {
  return (
    <PortfolioLayout path="/projects">
      <div id="projects" className="section-container">
        <ProjectsSection projects={await getProjects()} showAll />
      </div>
    </PortfolioLayout>
  );
}
