"use client";

import React, { useState, useEffect } from 'react';

const links = [
  { label: 'home', href: '/' },
  { label: 'writing', href: '/writing' },
  { label: 'projects', href: '/projects' },
  { label: 'about-me', href: '/about' },
  { label: 'contact', href: '/contact' },
];

const Navbar = ({ path, navtext, email }: { path: string; navtext: string; email: string }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <nav className="navbar-wrapper" aria-label="Main navigation">
      <div id="nav" className={`navbar-container ${isScrolled ? 'shadow-glow' : ''}`}>
        <a href="/" className="navbar-logo-link">
          <img src="/logo/logo.png" height={25} width={25} alt="Arafat Zihad - Logo" loading="eager" />
          <span className="navbar-logo-text">
            {navtext}
          </span>
        </a>

        {/* Hamburger Button for Mobile */}
        <label className="hamburger-btn">
          <input
            type="checkbox"
            checked={isMobileMenuOpen}
            onChange={toggleMobileMenu}
            aria-label="Toggle navigation"
            aria-expanded={isMobileMenuOpen}
            aria-controls="navbar-default"
          />
          <svg viewBox="0 0 32 32">
            <path
              className="line line-top-bottom"
              d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22"
            />
            <path className="line" d="M7 16 27 16" />
          </svg>
        </label>

        {/* Navbar Links */}
        <div className={`navbar-menu ${isMobileMenuOpen ? 'menu-open' : 'menu-closed'}`} id="navbar-default">
          <ul className="navbar-list">
            {links.map(({ label, href }) => {
              const active = path === href || (href !== '/' && path.startsWith(href + '/'));
              return (
                <li key={href}>
                  <a href={href} aria-current={active ? 'page' : undefined} className={`navbar-link${active ? ' active' : ''}`}>
                    <span className="navbar-hash">#</span>
                    {label}
                  </a>
                </li>
              );
            })}
            <li className="navbar-hire-item">
              <a href={'mailto:' + email} className="navbar-hire-btn">
                HIRE ME
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
