import React from 'react';
import { getContent } from '../lib/content';
import Typewriter from './Typewriter';
import DynamicButton from './DynamicButton';
import HeroBackground from './HeroBackground';

const Hero = async () => {
    const { profile: { fullName, titleArray, resumeLink, socialLinks }, copy, sections, media } = await getContent();

    return (
        <section aria-label="Introduction" className="hero-section">
            <div className="hero-bg">
                <HeroBackground image={media.hero} />
            </div>

            <div className="hero-content">
                <div className="hero-title-container">
                    <h1 className="hero-name">
                        {sections.home.title || fullName}
                    </h1>
                    <p className="hero-greeting">
                        {copy.greeting}
                    </p>
                </div>

                <Typewriter titleArray={titleArray} />
                {sections.home.description && <p>{sections.home.description}</p>}

                <div className="hero-buttons">
                    <DynamicButton bgcolor="white" textcolor="black" text={copy.resume} link={resumeLink} />
                    <DynamicButton bgcolor="black" textcolor="white" text={copy.source} link={socialLinks.github} />
                </div>
            </div>
        </section>
    );
};

export default Hero;
