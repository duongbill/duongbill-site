'use client';

import { useLanguage } from '@/context/LanguageContext';
import styles from './Footer.module.css';

const socials = [
  { label: 'GH', name: 'GitHub', href: 'https://github.com/duongbill' },
  { label: 'LI', name: 'LinkedIn', href: 'https://www.linkedin.com/in/duongbill/' },
  { label: 'TG', name: 'Telegram', href: 'https://t.me/duonggbill' },
  { label: 'FB', name: 'Facebook', href: 'https://www.facebook.com/duongbill/' },
  { label: 'IG', name: 'Instagram', href: 'https://www.instagram.com/duonggbill/' },
];

export default function Footer() {
  const { t } = useLanguage();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.ctaBlock}>
          <p className={styles.ctaLabel}>{t('footer.workTogether')}</p>
          <a href="mailto:duongbill.dev@gmail.com" className={styles.ctaEmail}>
            duongbill.dev@gmail.com
          </a>
        </div>

        <div className={styles.divider} />

        <div className={styles.bottom}>
          <div className={styles.info}>
            <span className={styles.logo}>
              Duong<span className={styles.accent}>Bill</span>
            </span>
            <span className={styles.copy}>© 2026 Nguyễn Hải Dương · duongbill.fun</span>
          </div>

          <div className={styles.socialsRow}>
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialChip}
                aria-label={s.name}
              >
                {s.label}
              </a>
            ))}
          </div>

          <button onClick={scrollToTop} className={styles.backTop} aria-label="Back to top">
            ↑ {t('footer.top')}
          </button>
        </div>
      </div>
    </footer>
  );
}
