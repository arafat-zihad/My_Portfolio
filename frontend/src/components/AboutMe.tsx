import React from 'react';
import { getContent } from '../lib/content';
import SectionHeader from './SectionHeader';

const AboutMe = async ({ standalone = false }: { standalone?: boolean }) => {
    const { profile: { about, fullName }, sections, media } = await getContent();
    const header = sections['about-me'];

    return (
        <section aria-labelledby="about-me-heading" className="about-section">
            <div className="about-container">
                <SectionHeader headingLevel={standalone ? 1 : 2} id="about-me-heading" title={header.title} description={header.description} linkText={standalone ? "" : "read-more"} link="/about" />

                <div className="about-content">
                    <div className="about-image-wrapper">
                        <img
                            src={media.portrait}
                            className="about-image"
                            width={1080}
                            height={1080}
                            loading="lazy"
                            decoding="async"
                            alt={`${fullName} - Headshot`}
                        />
                    </div>
                    <div className="about-text-wrapper">
                        <div className="about-text-stack">

                            {/* Intro Card */}
                            <div className="about-card">
                                <p className="about-intro-text">
                                    <span className="about-accent-text">Hello! </span>
                                    {about.main}
                                </p>
                            </div>

                            {/* Skills and Journey */}
                            <div className="about-grid">
                                <div className="about-card">
                                    <h3 className="about-card-title">
                                        #skills
                                    </h3>
                                    <ul className="about-list">
                                        {about.skills.map((skill, index) => (
                                            <li className="about-list-item" key={index}>
                                                <span className="about-list-icon">▸</span>
                                                {skill}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="about-card">
                                    <h3 className="about-card-title">
                                        #journey
                                    </h3>
                                    <p className="about-paragraph">
                                        {about.journey}
                                    </p>
                                </div>
                            </div>

                            {/* Projects and Passion */}
                            <div className="about-card">
                                <h3 className="about-card-title">
                                    #passion
                                </h3>
                                <p className="about-paragraph">
                                    {about.passion}
                                </p>
                            </div>

                            {/* Call to Action */}
                            <div className="about-card about-action-card">
                                <p className="about-paragraph">
                                    {about.connect}
                                </p>
                                <a
                                    href="/contact"
                                    className="about-action-button"
                                    aria-label="Go to contact"
                                >
                                    ↓
                                </a>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutMe;
