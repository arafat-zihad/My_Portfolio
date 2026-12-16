import PortfolioLayout from './PortfolioLayout';
import Hero from './Hero';
import SkillsSection from './SkillsSection';
import ProjectsSection from './ProjectsSection';
import AboutMe from './AboutMe';
import Contact from './Contact';
import type { Project } from '../lib/site';

export default function Portfolio({ projects }: { projects: Project[] }) {
  return (
    <PortfolioLayout path="/">
      <div id="home" className="section-container"><Hero /></div>
      <div id="skills" className="section-container"><SkillsSection /></div>
      <div id="projects" className="section-container"><ProjectsSection projects={projects} /></div>
      <div id="about-me" className="section-container"><AboutMe /></div>
      <div id="contact" className="section-container"><Contact /></div>
    </PortfolioLayout>
  );
}
