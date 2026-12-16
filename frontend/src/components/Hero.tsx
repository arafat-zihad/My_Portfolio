import React from 'react';
import portfolio from "../content/portfolio.json";
import Typewriter from './Typewriter';
import DynamicButton from './DynamicButton';
import HeroBackground from './HeroBackground';

const Hero = () => {
    const { fullName, titleArray, resumeLink, socialLinks } = portfolio;

    return (
        <section aria-label="Introduction" className="hero-section">
            <div className="hero-bg">
                <HeroBackground />
            </div>

            <div className="hero-content">
                <div className="hero-title-container">
                    <h1 className="hero-name">
                        {fullName}
                    </h1>
                    <p className="hero-greeting">
                        Hello 👋 My Name is
                    </p>
                </div>

                <Typewriter titleArray={titleArray} />

                <div className="hero-buttons">
                    <DynamicButton bgcolor="white" textcolor="black" text="Resume" link={resumeLink} />
                    <DynamicButton bgcolor="black" textcolor="white" text="Github" link={socialLinks.github} />
                </div>
            </div>
        </section>
    );
};

export default Hero;
