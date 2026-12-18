import { getContent } from '../lib/content';
import PortfolioLayout from './PortfolioLayout';
import Hero from './Hero';
import SkillsSection from './SkillsSection';
import ProjectsSection from './ProjectsSection';
import AboutMe from './AboutMe';
import Contact from './Contact';
import type { Project } from '../lib/site';

export default async function Portfolio({ projects }: { projects: Project[] }) {
  const { sections, homeOrder } = await getContent();
  const content = {
    home: <Hero />,
    skills: <SkillsSection />,
    projects: <ProjectsSection projects={projects} />,
    'about-me': <AboutMe />,
    contact: <Contact />,
  };

  return (
    <PortfolioLayout path="/">
      {homeOrder.filter((key) => sections[key].visible).map((key) => (
        <div key={key} id={key} className="section-container">{content[key]}</div>
      ))}
    </PortfolioLayout>
  );
}
