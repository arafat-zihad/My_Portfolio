import type { Project } from '../lib/site';

import LinkButton from "./LinkButton";

const ProjectCard = ({ project, id, headingLevel = 3, titleHref }: { project: Project; id: number; headingLevel?: 1 | 3; titleHref?: string }) => {
  const Heading = headingLevel === 1 ? "h1" : "h3";

  return (
    <article id={`project-${project.slug}`} className="project-card">
      <div
        className={`project-card-container ${id % 2 === 0 ? "even-row" : "odd-row"}`}
      >
        <div className="project-card-image-wrapper">
          <img
            src={project.image}
            className="project-card-image"
            width={project.imageWidth}
            height={project.imageHeight}
            loading="lazy"
            decoding="async"
            alt={`${project.title} by Arafat Zihad - ${project.category} Project`}
          />
        </div>
        <div className="project-card-content">
          <div>
            <div className="project-card-badge-wrapper">
              <p className="project-card-type">{project.type}</p>
            </div>
            <div className="project-card-title-wrapper">
              <Heading className="project-card-title">{titleHref ? <a href={titleHref}>{project.title}</a> : project.title}</Heading>
              <div className="project-card-title-line"></div>
            </div>
          </div>

          <div className="project-card-badges">
            {project.techStack.map((skill, index) => (
              <div key={index} className="badge">
                <span className="badge-hash">#</span>{skill}
              </div>
            ))}
          </div>

          <div className="project-card-description-wrapper">
            <p className="project-card-description">{project.description}</p>
          </div>

          <div className="project-card-actions">
            <div className="project-card-buttons">
              {project.githubLink && (
                <LinkButton
                  bgcolor={"white"}
                  textcolor={"black"}
                  text={"Github"}
                  link={project.githubLink}
                />
              )}
              {project.liveLink && (
                <LinkButton
                  bgcolor={"transparent"}
                  textcolor={"white"}
                  text={"Live"}
                  link={project.liveLink}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
