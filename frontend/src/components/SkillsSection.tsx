import React from 'react';
import portfolio from "../content/portfolio.json";
import SectionHeader from './SectionHeader';

function SkillIcon({ skill }: { skill: string }) {
  const name = skill.split('/').at(-1)?.split('.')[0] ?? skill;

  return (
    <div className="icons-row-wrapper">
      <div className="icons-row-group">
        <img src={skill} alt={`Skill - ${name}`} className="icons-row-image" />
        <div className="icons-row-tooltip">
          <span className="icons-row-tooltip-hash">#</span>
          {name}
          <div className="icons-row-tooltip-arrow"></div>
        </div>
      </div>
    </div>
  );
}

const SkillsSection = () => {
  const { skills } = portfolio;

  const row1 = skills.slice(0, 7);
  const row2 = skills.slice(7);

  return (
    <section aria-labelledby="skills-heading" className="skills-section">
      <div className="skills-container">
        <SectionHeader
          title={"skills"}
          description={"Exploring Technologiessss"}
          linkText={""}
          link={""}
        />

        <div className="skills-rows">
          <div className="skills-row-between">
            {row1.map((skill) => (
              <SkillIcon skill={skill} key={skill} />
            ))}
          </div>

          <div className="skills-row-around">
            {row2.map((skill) => (
              <SkillIcon skill={skill} key={skill} />
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
