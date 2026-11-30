'use client';

import { useLanguage } from '@/context/LanguageContext';
import styles from './HeroSection.module.css';

export default function HeroSection() {
  const { lang, t } = useLanguage();
  const isVi = lang === 'vi';

  return (
    <section id="home" className={styles.hero}>
      <div className={styles.heroContent}>
        {/* Left Column: Editorial Typography */}
        <div className={`${styles.textContent} fade-up`}>
          <div className={styles.eyebrow}>
            <span className={styles.liveDot} />
            <span>
              {isVi
                ? 'LẬP TRÌNH VIÊN FULL-STACK · SẴN SÀNG LÀM VIỆC TOÀN THỜI GIAN'
                : 'FULL-STACK DEVELOPER · OPEN FOR FULL-TIME'}
            </span>
          </div>

          <h1 className={styles.heroTitle}>{t('hero.titlePart1')}</h1>

          <p className={styles.heroSubtitle}>
            {isVi
              ? 'Xây dựng hệ thống web doanh nghiệp thực tế, tối ưu kiến trúc và hiệu suất với AI Agents.'
              : 'Engineering production web systems with clean architecture & AI-assisted workflows.'}
          </p>

          <p className={styles.heroDesc}>{t('hero.desc')}</p>

          <div className={styles.stackLine}>
            <span>Angular</span>
            <span className={styles.sep}>/</span>
            <span>Next.js</span>
            <span className={styles.sep}>/</span>
            <span>React</span>
            <span className={styles.sep}>/</span>
            <span>Java Spring Boot</span>
            <span className={styles.sep}>/</span>
            <span>Node.js</span>
            <span className={styles.sep}>/</span>
            <span>Playwright</span>
          </div>

          <div className={styles.heroActions}>
            <a href="#projects" className={styles.btnPrimary}>
              <span>{t('hero.workBtn')}</span>
              <span aria-hidden="true">→</span>
            </a>

            <a
              href="/cv-nguyenhaiduong0985082004.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnSecondary}
            >
              <span>{t('hero.cvBtn')}</span>
              <span className={styles.pdfHint}>PDF</span>
            </a>

            <a href="#contact" className={styles.btnLink}>
              {t('hero.contactBtn')}
            </a>
          </div>
        </div>

        {/* Right Column: Clean Editorial Portrait Card */}
        <div className={styles.portraitCol}>
          <div className={styles.portraitCard}>
            <div className={styles.portraitStage}>
              <div className={styles.studioGlow} />
              <img
                src="/media/profile/anhbia.png"
                alt="Nguyễn Hải Dương"
                className={styles.avatarImage}
                width={320}
                height={380}
              />
              <div className={styles.bottomFade} />
            </div>

            <div className={styles.portraitCaption}>
              <div className={styles.captionRow}>
                <span className={styles.captionKey}>{isVi ? 'HIỆN TẠI' : 'CURRENT'}</span>
                <span className={styles.captionVal}>MH Solution · Full-Stack</span>
              </div>
              <div className={styles.captionRow}>
                <span className={styles.captionKey}>{isVi ? 'HỌC VẤN' : 'ACADEMIC'}</span>
                <span className={styles.captionVal}>
                  {isVi ? 'ĐH Điện Lực · GPA 3.67 / 4.0' : 'EPU · GPA 3.67 / 4.0'}
                </span>
              </div>
              <div className={styles.captionRow}>
                <span className={styles.captionKey}>{isVi ? 'ĐỊA ĐIỂM' : 'BASE'}</span>
                <span className={styles.captionVal}>{t('hero.locationValue')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
