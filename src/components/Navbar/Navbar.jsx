'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import PortfolioIcon from '@/components/Icons/PortfolioIcons';
import styles from './Navbar.module.css';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('#home');
  const pathname = usePathname();
  const { lang, changeLanguage, t } = useLanguage();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (pathname !== '/cv') return;
    const sections = ['home', 'about', 'projects', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveHash(`#${entry.target.id}`);
          }
        });
      },
      { root: null, rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    );

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  // Section anchors live on the CV page (/cv). Elsewhere (gallery, about…) they navigate to /cv#section.
  const onCv = pathname === '/cv';
  const sectionHref = (hash) => (onCv ? hash : `/cv${hash}`);
  const handleNavClick = (e, href) => {
    if (!href.startsWith('#')) return;
    const el = document.querySelector(href);
    if (!onCv || !el) {
      setMobileOpen(false);
      return; // let the link navigate to /cv#section
    }
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth' });
    setMobileOpen(false);
    setActiveHash(href);
  };

  return (
    <nav className={`${styles.nav} ${isScrolled ? styles.scrolled : ''}`}>
      <div className={styles.capsule}>
        <Link
          href="/cv"
          className={styles.logo}
          onClick={(e) => handleNavClick(e, '#home')}
        >
          <span className={styles.logoText}>Duong</span>
          <span className={styles.logoDot}>Bill</span>
        </Link>

        <div className={styles.centerLinks}>
          <a
            href={sectionHref('#about')}
            className={`${styles.link} ${activeHash === '#about' ? styles.active : ''}`}
            onClick={(e) => handleNavClick(e, '#about')}
          >
            {t('nav.about')}
          </a>
          <a
            href={sectionHref('#projects')}
            className={`${styles.link} ${activeHash === '#projects' ? styles.active : ''}`}
            onClick={(e) => handleNavClick(e, '#projects')}
          >
            {t('nav.projects')}
          </a>
          <a
            href={sectionHref('#contact')}
            className={`${styles.link} ${activeHash === '#contact' ? styles.active : ''}`}
            onClick={(e) => handleNavClick(e, '#contact')}
          >
            {t('nav.contact')}
          </a>
          <Link href="/room" className={`${styles.link} ${styles.roomLink}`}>
            <PortfolioIcon name="cube" size={13} />
            <span>{lang === 'vi' ? 'Phòng 3D' : '3D Room'}</span>
          </Link>
        </div>

        <div className={styles.rightLinks}>
          <div className={styles.langSegment}>
            <button
              type="button"
              onClick={() => changeLanguage('vi')}
              className={`${styles.langBtn} ${lang === 'vi' ? styles.langActive : ''}`}
              aria-label="Tiếng Việt"
            >
              VI
            </button>
            <span className={styles.langSlash}>/</span>
            <button
              type="button"
              onClick={() => changeLanguage('en')}
              className={`${styles.langBtn} ${lang === 'en' ? styles.langActive : ''}`}
              aria-label="English"
            >
              EN
            </button>
          </div>
        </div>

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

      <div className={`${styles.mobileOverlay} ${mobileOpen ? styles.mobileOverlayOpen : ''}`}>
        <a
          href={sectionHref('#home')}
          className={`${styles.mobileLink} ${activeHash === '#home' ? styles.mobileActive : ''}`}
          onClick={(e) => handleNavClick(e, '#home')}
        >
          {t('nav.home')}
        </a>
        <a
          href={sectionHref('#about')}
          className={`${styles.mobileLink} ${activeHash === '#about' ? styles.mobileActive : ''}`}
          onClick={(e) => handleNavClick(e, '#about')}
        >
          {t('nav.about')}
        </a>
        <a
          href={sectionHref('#projects')}
          className={`${styles.mobileLink} ${activeHash === '#projects' ? styles.mobileActive : ''}`}
          onClick={(e) => handleNavClick(e, '#projects')}
        >
          {t('nav.projects')}
        </a>
        <a
          href={sectionHref('#contact')}
          className={`${styles.mobileLink} ${activeHash === '#contact' ? styles.mobileActive : ''}`}
          onClick={(e) => handleNavClick(e, '#contact')}
        >
          {t('nav.contact')}
        </a>
        <Link
          href="/room"
          className={styles.mobileLink}
          style={{ color: '#6ee7b7', display: 'inline-flex', alignItems: 'center', gap: 8 }}
          onClick={() => setMobileOpen(false)}
        >
          <PortfolioIcon name="cube" size={18} />
          <span>{lang === 'vi' ? 'Khám phá Phòng 3D' : 'Explore 3D Room'}</span>
        </Link>

        <div className={styles.mobileLangWrapper}>
          <span className={styles.mobileLangLabel}>
            {lang === 'vi' ? 'Ngôn ngữ:' : 'Language:'}
          </span>
          <div className={styles.langSegment}>
            <button
              type="button"
              onClick={() => {
                changeLanguage('vi');
                setMobileOpen(false);
              }}
              className={`${styles.langBtn} ${lang === 'vi' ? styles.langActive : ''}`}
            >
              VI
            </button>
            <span className={styles.langSlash}>/</span>
            <button
              type="button"
              onClick={() => {
                changeLanguage('en');
                setMobileOpen(false);
              }}
              className={`${styles.langBtn} ${lang === 'en' ? styles.langActive : ''}`}
            >
              EN
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
