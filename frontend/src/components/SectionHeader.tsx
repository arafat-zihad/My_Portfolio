import React from 'react';

const SectionHeader = (props: { title: string; description: string; linkText: string; link: string; headingLevel?: 1 | 2; id?: string }) => {
    const { title, description, linkText, link } = props;

    const Heading = props.headingLevel === 1 ? 'h1' : 'h2';

    return (
        <div className="section-header-wrapper">
            <div className="section-header-top">
                <div className="section-header-title-container">
                    <Heading className="section-header-title" id={props.id ?? `${title}-heading`}>
                        <span className="section-header-hash">#</span>{title}
                    </Heading>
                    <div className="section-header-line"></div>
                </div>
                {
                    linkText ? (
                        <a
                            href={link ? link : '#'}
                            className="section-header-link"
                        >
                            <span className="section-header-link-content">
                                <span className="section-header-link-text">{linkText}</span>
                                <svg className="section-header-link-icon" viewBox="0 0 37 37" aria-hidden="true">
                                    <path
                                        fill="currentColor"
                                        d="m9.234 29.627 15.9-15.9v11.54h3.084V8.462H11.414v3.083h11.54l-15.9 15.9z"
                                    />
                                </svg>
                            </span>
                        </a>
                    ) : null
                }
            </div>

            {/* Description */}
            <div className="section-header-desc-container">
                <p className="section-header-desc">
                    {description}
                </p>
            </div>
        </div>
    )
}

export default SectionHeader;
