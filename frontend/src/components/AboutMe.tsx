import React from 'react';
import portfolio from "../content/portfolio.json";
import SectionHeader from './SectionHeader';

const AboutMe = ({ standalone = false }: { standalone?: boolean }) => {
    const { about } = portfolio;

    return (
        <section aria-labelledby="about-me-heading" className="about-section">
            <div className="about-container">
                <SectionHeader headingLevel={standalone ? 1 : 2} title="about-me" description="" linkText={standalone ? "" : "read-more"} link="/about" />

                <div className="about-content">
                    <div className="about-image-wrapper">
                        <img
                            src="/images/arafat-zihad-headshot.webp"
                            className="about-image"
                            width={1080}
                            height={1080}
                            loading="lazy"
                            decoding="async"
                            alt="Arafat Zihad - Full-Stack Web Developer Headshot"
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
