import React from 'react';

export type LinkButtonProps = {
    bgcolor: 'white' | 'black' | 'transparent';
    textcolor: 'white' | 'black';
    text: string;
    link: string;
};

const LinkButton = ({ bgcolor, textcolor, text, link }: LinkButtonProps) => {
    return (
        <div className="link-button-wrapper">
            <a 
                className={`link-button ${bgcolor === 'white' ? 'link-button-light' : 'link-button-dark'} text-${textcolor}`}
                href={link}
                target="_blank"
                rel="noreferrer"
            >
                <div className="link-button-content">
                    <span className="link-button-text-wrapper">
                        <span className="link-button-text-default">
                            {text}
                        </span>
                        <span className="link-button-text-hover">
                            Link
                        </span>
                    </span>
                    <svg
                        className="link-button-icon"
                        viewBox="0 0 37 37" aria-hidden="true"
                    >
                        <path
                            fill={bgcolor === 'white' ? '#000' : '#fff'}
                            d="m9.234 29.627 15.9-15.9v11.54h3.084V8.462H11.414v3.083h11.54l-15.9 15.9z"
                        ></path>
                    </svg>
                </div>
            </a>
        </div>
    );
};

export default LinkButton;
