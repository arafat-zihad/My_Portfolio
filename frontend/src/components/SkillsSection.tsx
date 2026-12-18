import React from 'react';
import { getContent } from '../lib/content';
import SectionHeader from './SectionHeader';

function SkillIcon({ name, icon }: { name: string; icon: string }) {
  return (
    <div className="icons-row-wrapper">
      <div className="icons-row-group">
        {icon ? <img src={icon} alt={`Skill - ${name}`} className="icons-row-image" /> : <span className="badge">{name}</span>}
        <div className="icons-row-tooltip">
          <span className="icons-row-tooltip-hash">#</span>
          {name}
          <div className="icons-row-tooltip-arrow"></div>
        </div>
      </div>
    </div>
  );
}

const SkillsSection = async () => {
  const { skills, sections } = await getContent();

  const row1 = skills.slice(0, 7);
  const row2 = skills.slice(7);

  return (
    <section aria-labelledby="skills-heading" className="skills-section">
      <div className="skills-container">
        <SectionHeader
          id="skills-heading" title={sections.skills.title}
          description={sections.skills.description}
          linkText={""}
          link={""}
        />

        <div className="skills-rows">
          <div className="skills-row-between">
            {row1.map((skill) => (
              <SkillIcon {...skill} key={skill.name} />
            ))}
          </div>

          <div className="skills-row-around">
            {row2.map((skill) => (
              <SkillIcon {...skill} key={skill.name} />
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
