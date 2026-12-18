import React from 'react';

const Footer = ({ text }: { text: string }) => {
  return (
    <footer className='footer-container'>
      <span className='footer-divider'></span>
      <div className='footer-content'>
        <span className='footer-text' >{text}</span>
      </div>
    </footer>
  )
}

export default Footer;
