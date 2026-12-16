import PortfolioLayout from '../../components/PortfolioLayout';
import ProjectsSection from '../../components/ProjectsSection';
import { getProjects } from '../../lib/projects';
import { pageMetadata } from '../../lib/site';

export const metadata = pageMetadata(
  'Project Archive | Arafat Zihad',
  'Browse the complete portfolio of projects by Arafat Zihad.',
  '/projects',
);

export default async function ProjectsPage() {
  return (
    <PortfolioLayout path="/projects">
      <div id="projects" className="section-container">
        <ProjectsSection projects={await getProjects()} showAll />
      </div>
    </PortfolioLayout>
  );
}
