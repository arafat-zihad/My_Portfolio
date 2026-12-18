import React from "react";
import { getContent } from '../lib/content';
import SectionHeader from "./SectionHeader";

const Contact = async ({ standalone = false }: { standalone?: boolean }) => {
  const { profile: { email, socialLinks }, copy, sections } = await getContent();

  return (
    <section aria-labelledby="contact-heading" className="contact-section">
      <div className="contact-container">
        <SectionHeader headingLevel={standalone ? 1 : 2}
          id="contact-heading" title={sections.contact.title}
          description={sections.contact.description}
          linkText={""}
          link={""}
        />

        <div className="contact-text-wrapper">
          <p className="contact-desc">
            {copy.contact}
          </p>
          <p>
            Email me at{" "}
            <a href={"mailto:" + email} className="contact-email-link">
              {email}
            </a>{" "}
            and let's connect!
          </p>
        </div>
        <div className="contact-socials-wrapper">
          <div className="contact-socials">
            <a href={socialLinks.github} target="_blank" rel="noreferrer">
              <img
                src="/icons/github.png"
                alt="GitHub icon"
                height={40}
                width={40}
                className="social-icon"
              />
            </a>
            <a href={socialLinks.linkedin} target="_blank" rel="noreferrer">
              <img
                src="/icons/linkedin.png"
                alt="Linkedin Icon with Arafat Zihad's Linkedin Link"
                height={40}
                width={40}
                className="social-icon"
              />
            </a>
            <a href={socialLinks.medium} target="_blank" rel="noreferrer">
              <img
                src="/icons/medium.png"
                alt="Medium Icon with Arafat Zihad's Medium Link"
                height={40}
                width={40}
                className="social-icon"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
