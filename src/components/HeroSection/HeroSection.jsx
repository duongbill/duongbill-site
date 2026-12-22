'use client';

import dynamic from 'next/dynamic';
import { useLanguage } from '@/context/LanguageContext';
import styles from './HeroSection.module.css';

const HeroRoomPreview = dynamic(
  () => import('@/components/DevRoom3D/HeroRoomPreview'),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          width: '100%',
          height: '500px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#64748b',
          fontFamily: 'monospace',
          fontSize: '0.8rem',
        }}
      >
        Loading 3D Room...
      </div>
    ),
  }
);

export default function HeroSection() {
  const { lang, t } = useLanguage();
  const isVi = lang === 'vi';

  return (
    <section id="home" className={styles.hero}>
      <div className={styles.heroContent}>
        {/* Left Column: Crisp Editorial Identity */}
        <div className={`${styles.textContent} fade-up`}>
          <div className={styles.eyebrow}>
            <span className={styles.liveDot} />
            <span>
              {isVi ? 'SẴN SÀNG FULL-TIME · CẦU GIẤY, HÀ NỘI' : 'OPEN FOR FULL-TIME · HANOI, VIETNAM'}
            </span>
          </div>

          <h1 className={styles.heroTitle}>{t('hero.titlePart1')}</h1>

          <p className={styles.heroRole}>
            {isVi ? 'Full-Stack Developer · Định hướng Business Analyst' : 'Full-Stack Developer · Moving into Business Analysis'}
          </p>

          <p className={styles.heroDesc}>
            {isVi
              ? 'Sinh viên năm cuối CNTT ĐH Điện Lực (tốt nghiệp 03/2027). Hơn 1 năm làm Full-Stack Developer cho các hệ thống doanh nghiệp, từng onsite làm việc trực tiếp với khách hàng — và đang học thêm để theo hướng Business Analyst.'
              : 'Final-year IT student at EPU (graduating 03/2027). 1+ year as a Full-Stack Developer on enterprise systems, including onsite work with clients — now learning to move into Business Analysis.'}
          </p>

          <div className={styles.proofStrip}>
            <div className={styles.proofItem}>
              <strong>3.68 / 4.0</strong>
              <span>{isVi ? 'GPA · 4x Học bổng' : 'GPA · 4x Scholarship'}</span>
            </div>
            <div className={styles.proofDivider} />
            <div className={styles.proofItem}>
              <strong>{isVi ? '4 dự án DN' : '4 enterprise projects'}</strong>
              <span>VHT · T&amp;Q · Zensho</span>
            </div>
            <div className={styles.proofDivider} />
            <div className={styles.proofItem}>
              <strong>2.480+</strong>
              <span>{isVi ? 'Người dùng LC1 Verse / 24h' : 'LC1 Verse users / 24h'}</span>
            </div>
          </div>

          <div className={styles.heroActions}>
            <a
              href="/uploads/cv_nguyenhaiduong_BA_0985082004.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnPrimary}
            >
              <span>{t('hero.cvBtn')}</span>
              <span className={styles.pdfHintDark}>PDF ↗</span>
            </a>

            <a href="#projects" className={styles.btnSecondary}>
              <span>{t('hero.workBtn')}</span>
            </a>

            <a href="#contact" className={styles.btnLink}>
              {t('hero.contactBtn')} →
            </a>
          </div>
        </div>

        {/* Right Column: Frameless Live Interactive 3D Dev Room */}
        <div className={styles.roomCol}>
          <HeroRoomPreview isVi={isVi} />
        </div>
      </div>
    </section>
  );
}
