'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import styles from './Navbar.module.css';

const UKFlag = () => (
  <svg viewBox="0 0 9 9" width="16" height="16" style={{ borderRadius: '50%', display: 'inline-block', verticalAlign: 'middle' }}>
    <path fill="#012169" d="M0,0h9v9H0z"/>
    <path d="M0,0L9,9M9,0L0,9" stroke="#fff" strokeWidth="1.2"/>
    <path d="M0,0L9,9M9,0L0,9" stroke="#C8102E" strokeWidth="0.8"/>
    <path d="M4.5,0v9M0,4.5h9" stroke="#fff" strokeWidth="1.6"/>
    <path d="M4.5,0v9M0,4.5h9" stroke="#C8102E" strokeWidth="1"/>
  </svg>
);

const VNFlag = () => (
  <svg viewBox="0 0 512 512" width="16" height="16" style={{ borderRadius: '50%', display: 'inline-block', verticalAlign: 'middle' }}>
    <rect width="512" height="512" fill="#da251d"/>
    <polygon fill="#ffff00" points="256,92 291,201 405,201 313,268 348,377 256,310 164,377 199,268 107,201 221,201"/>
  </svg>
);

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('#home');
  const pathname = usePathname();
  const { lang, changeLanguage, t } = useLanguage();

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Intersection Observer for scroll spy active link state
  useEffect(() => {
    if (pathname !== '/') return;

    const sections = ['home', 'about', 'projects', 'contact'];
    const observerOptions = {
      root: null,
      rootMargin: '-30% 0px -60% 0px',
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveHash(`#${entry.target.id}`);
        }
      });
    }, observerOptions);

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      sections.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.unobserve(el);
      });
    };
  }, [pathname]);

  // Close mobile nav on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is open, unlock when closed
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNavClick = (e, href) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileOpen(false);
    setActiveHash(href);
  };

  const toggleLanguage = () => {
    changeLanguage(lang === 'en' ? 'vi' : 'en');
  };

  return (
    <>
      {/* Floating Language Switcher for desktop */}
      <div className={`${styles.langSwitchFloating} ${isScrolled ? styles.scrolled : ''}`}>
        <div className={styles.langSwitchPill}>
          <button
            onClick={() => changeLanguage('en')}
            className={`${styles.langFlagBtn} ${lang === 'en' ? styles.langFlagActive : ''}`}
            aria-label="Switch to English"
          >
            <UKFlag />
          </button>
          <button
            onClick={() => changeLanguage('vi')}
            className={`${styles.langFlagBtn} ${lang === 'vi' ? styles.langFlagActive : ''}`}
            aria-label="Switch to Vietnamese"
          >
            <VNFlag />
          </button>
        </div>
      </div>

      <nav className={`${styles.nav} ${isScrolled ? styles.scrolled : ''}`}>

      <div className={styles.capsule}>
        {/* Left Links */}
        <div className={styles.leftLinks}>
          <a
            href="#about"
            className={`${styles.link} ${activeHash === '#about' ? styles.active : ''}`}
            onClick={(e) => handleNavClick(e, '#about')}
          >
            {t('nav.about')}
          </a>
          <a
            href="#projects"
            className={`${styles.link} ${activeHash === '#projects' ? styles.active : ''}`}
            onClick={(e) => handleNavClick(e, '#projects')}
          >
            {t('nav.projects')}
          </a>
        </div>

        {/* Center Logo */}
        <Link
          href="/"
          className={styles.logo}
          onClick={(e) => handleNavClick(e, '#home')}
        >
          <span className={styles.logoText}>Duong</span>
          <span className={styles.logoDot}>Bill</span>
        </Link>

        {/* Right Links */}
        <div className={styles.rightLinks}>
          <a
            href="#contact"
            className={`${styles.link} ${activeHash === '#contact' ? styles.active : ''}`}
            onClick={(e) => handleNavClick(e, '#contact')}
          >
            {t('nav.contact')}
          </a>
        </div>

        {/* Mobile: Language Switcher inline (visible only on mobile) */}
        <div className={`${styles.navLangInline}`}>
          <div className={styles.langSwitchPill}>
            <button
              onClick={() => changeLanguage('en')}
              className={`${styles.langFlagBtn} ${lang === 'en' ? styles.langFlagActive : ''}`}
              aria-label="Switch to English"
            >
              <UKFlag />
            </button>
            <button
              onClick={() => changeLanguage('vi')}
              className={`${styles.langFlagBtn} ${lang === 'vi' ? styles.langFlagActive : ''}`}
              aria-label="Switch to Vietnamese"
            >
              <VNFlag />
            </button>
          </div>
        </div>

        {/* Mobile Hamburger */}
        <button
          className={`${styles.hamburger} ${mobileOpen ? styles.hamburgerOpen : ''}`}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {/* Mobile Links Overlay */}
      <div className={`${styles.mobileOverlay} ${mobileOpen ? styles.mobileOverlayOpen : ''}`}>
        <a
          href="#home"
          className={`${styles.mobileLink} ${activeHash === '#home' ? styles.mobileActive : ''}`}
          onClick={(e) => handleNavClick(e, '#home')}
        >
          {t('nav.home')}
        </a>
        <a
          href="#about"
          className={`${styles.mobileLink} ${activeHash === '#about' ? styles.mobileActive : ''}`}
          onClick={(e) => handleNavClick(e, '#about')}
        >
          {t('nav.about')}
        </a>
        <a
          href="#projects"
          className={`${styles.mobileLink} ${activeHash === '#projects' ? styles.mobileActive : ''}`}
          onClick={(e) => handleNavClick(e, '#projects')}
        >
          {t('nav.projects')}
        </a>
        <a
          href="#contact"
          className={`${styles.mobileLink} ${activeHash === '#contact' ? styles.mobileActive : ''}`}
          onClick={(e) => handleNavClick(e, '#contact')}
        >
          {t('nav.contact')}
        </a>
        <div className={styles.mobileLangWrapper}>
          <span className={styles.mobileLangLabel}>{lang === 'en' ? 'Language:' : 'Ngôn ngữ:'}</span>
          <div className={styles.langSwitchPill}>
            <button
              onClick={() => { changeLanguage('en'); setMobileOpen(false); }}
              className={`${styles.langFlagBtn} ${lang === 'en' ? styles.langFlagActive : ''}`}
              aria-label="Switch to English"
            >
              <UKFlag />
            </button>
            <button
              onClick={() => { changeLanguage('vi'); setMobileOpen(false); }}
              className={`${styles.langFlagBtn} ${lang === 'vi' ? styles.langFlagActive : ''}`}
              aria-label="Switch to Vietnamese"
            >
              <VNFlag />
            </button>
          </div>
        </div>
      </div>
    </nav>
    </>
  );
}
