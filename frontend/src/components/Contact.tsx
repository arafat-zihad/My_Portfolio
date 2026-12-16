import React from "react";
import portfolio from "../content/portfolio.json";
import SectionHeader from "./SectionHeader";

const Contact = ({ standalone = false }: { standalone?: boolean }) => {
  const { email, socialLinks } = portfolio;

  return (
    <section aria-labelledby="contact-heading" className="contact-section">
      <div className="contact-container">
        <SectionHeader headingLevel={standalone ? 1 : 2}
          title={"contact"}
          description={""}
          linkText={""}
          link={""}
        />

        <div className="contact-text-wrapper">
          <p className="contact-desc">
            I'm currently open to work and get involved in new projects, so get
            in touch if you'd like to Hire me or work together.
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
