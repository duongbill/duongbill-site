'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { LIFE_PHOTOS, thumbOf } from '@/components/DevRoom3D/lifePhotos';
import PortfolioIcon from '@/components/Icons/PortfolioIcons';
import styles from './AboutSection.module.css';

// "Outside work" (merged from the old dating profile): [iconName, vi, en]
const HOBBIES = [
  ['trophy', 'Fan Cristiano Ronaldo', 'Cristiano Ronaldo fan'],
  ['mic', 'Nghe HIEUTHUHAI', 'HIEUTHUHAI on repeat'],
  ['heart', 'BLACKPINK', 'BLACKPINK'],
  ['fish', 'Nuôi cá thuỷ sinh', 'Planted aquariums'],
  ['utensils', 'Nấu ăn', 'Cooking'],
  ['racket', 'Cầu lông · Pickleball', 'Badminton · Pickleball'],
  ['football', 'Đá bóng', 'Football'],
  ['chess', 'Cờ vua · Cờ tướng', 'Chess · Xiangqi'],
];

export default function AboutSection() {
  const [copied, setCopied] = useState(false);
  const [showSoftSkills, setShowSoftSkills] = useState(false);
  const { t, lang } = useLanguage();
  const isVi = lang === 'vi';

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('duongbill.ba@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const technicalSkillGroups = [
    {
      title: t('about.baGroup'),
      items: [
        t('about.skills.reqAnalysis'),
        t('about.skills.workflowDesign'),
        t('about.skills.processOpt'),
        t('about.skills.uatTesting'),
      ],
    },
    {
      title: t('about.devopsGroup'),
      items: ['Figma', 'Jira', 'SQL (PostgreSQL / MariaDB / MongoDB)', 'Git / GitHub / GitLab'],
    },
    {
      title: t('about.langGroup'),
      items: ['JavaScript', 'TypeScript', 'Java (Core)', 'Docker'],
    },
    {
      title: t('about.frontendGroup'),
      items: ['React.js', 'Next.js', 'Angular', 'Ant Design / NG-ZORRO', 'Three.js'],
    },
    {
      title: t('about.aiTestingGroup'),
      items: [t('about.skills.aiAgents'), t('about.skills.unitTesting'), t('about.skills.playwright')],
    },
    {
      title: t('about.otherGroup'),
      items: [t('about.skills.embeddedIoT')],
    },
  ];

  const softSkillGroups = [
    {
      title: t('about.softSkillsGroup'),
      items: [
        t('about.skills.typingSpeed'),
        t('about.skills.teamWork'),
        t('about.skills.workPressure'),
      ],
    },
  ];

  const miiProjects = Array.isArray(t('about.miiProjects')) ? t('about.miiProjects') : [];
  const zenshoProjects = Array.isArray(t('about.zenshoProjects')) ? t('about.zenshoProjects') : [];
  const achievements = Array.isArray(t('about.achievements')) ? t('about.achievements') : [];
  const domains = Array.isArray(t('about.domains')) ? t('about.domains') : [];

  return (
    <section id="about" className={styles.about}>
      <div className="container">
        <header className={styles.chapterHeader}>
          <span className={styles.chapterLabel}>01 · {isVi ? 'Hồ sơ' : 'Profile'}</span>
          <h2 className={styles.chapterTitle}>
            {isVi ? 'Đôi điều ' : 'A little '}
            <span className="text-gradient">{isVi ? 'về mình' : 'about me'}</span>
          </h2>
        </header>
        <div className={styles.bentoGrid}>
          {/* Card 1: Executive Bio with Portrait & Proof Strip */}
          <div className={`${styles.bentoCard} ${styles.cardBio}`}>
            <div className={styles.bioSplitGrid}>
              {/* Left: Studio Portrait */}
              <div className={styles.bioPortraitBox}>
                <div className={styles.bioPortraitGlow} />
                <img
                  src="/media/profile/anhbia.png"
                  alt="Nguyễn Hải Dương"
                  className={styles.bioPortraitImg}
                  width={260}
                  height={320}
                />
                <div className={styles.bioPortraitFade} />
                <div className={styles.bioPortraitTag}>
                  <span className={styles.statusPulseDot} />
                  <span>{t('about.techRole')} · EPU &apos;27</span>
                </div>
              </div>

              {/* Right: Editorial Bio & Actions */}
              <div className={styles.bioLeftCol}>
                <div className={styles.bioHeadingGroup}>
                  <h2 className={styles.bioMainTitle}>{t('about.fullName')}</h2>
                  <p className={styles.bioTagline}>{t('about.tagline')}</p>
                </div>

                <p className={styles.bioIntroParagraph}>{t('about.bioIntro')}</p>

                <div className={styles.cvActionsGroup}>
                  <a
                    href="/uploads/cv_nguyenhaiduong_BA_0985082004.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.cvBtnPrimary}
                  >
                    <span>{t('about.cvVN')}</span>
                    <span className={styles.fileTag}>PDF</span>
                  </a>
                  <a
                    href="https://github.com/duongbill"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.cvBtnSecondary}
                  >
                    GitHub ↗
                  </a>
                  <a
                    href="https://www.linkedin.com/in/duongbill/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.cvBtnSecondary}
                  >
                    LinkedIn ↗
                  </a>
                </div>
              </div>
            </div>

          </div>

          {/* Card 1.5: Core Engineering Domains */}
          <div className={`${styles.bentoCard} ${styles.cardDomains}`}>
            <div className={styles.timelineBentoHeader}>
              <h3 className={styles.cardTitle}>{t('about.domainsTitle')}</h3>
              <span className={styles.cardSub}>{t('about.domainsSub')}</span>
            </div>
            <div className={styles.domainsGrid}>
              {domains.map((domain) => (
                <div key={domain.index} className={styles.domainCard}>
                  <div className={styles.domainTopRow}>
                    <span className={styles.domainBadge}>{domain.badge}</span>
                    <span className={styles.domainIndex}>/{domain.index}</span>
                  </div>
                  <h4 className={styles.domainTitle}>{domain.title}</h4>
                  <p className={styles.domainDesc}>{domain.desc}</p>
                  <div className={styles.domainStack}>{domain.stack}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Profile Summary & Quick Contact */}
          <div className={`${styles.bentoCard} ${styles.cardSpecs}`}>
            <div>
              <h3 className={styles.cardTitle}>{t('about.specsTitle')}</h3>
              <div className={styles.specsList}>
                <div className={styles.specItem}>
                  <span className={styles.specLabel}>{t('about.specName')}</span>
                  <span className={styles.specValue}>{t('about.fullName')}</span>
                </div>
                <div className={styles.specItem}>
                  <span className={styles.specLabel}>{t('about.specBirthday')}</span>
                  <span className={styles.specValue}>{t('about.specs.birthday')}</span>
                </div>
                <div className={styles.specItem}>
                  <span className={styles.specLabel}>{t('about.specEducation')}</span>
                  <span className={styles.specValue}>{t('about.specs.education')}</span>
                </div>
                <div className={styles.specItem}>
                  <span className={styles.specLabel}>{t('about.specLanguage')}</span>
                  <span className={styles.specValue}>{t('about.specs.language')}</span>
                </div>
                <div className={styles.specItem}>
                  <span className={styles.specLabel}>{t('about.specRole')}</span>
                  <span className={styles.specValue}>{t('about.specs.role')}</span>
                </div>
                <div className={styles.specItem}>
                  <span className={styles.specLabel}>{t('about.specLocation')}</span>
                  <span className={styles.specValue}>{t('about.specs.location')}</span>
                </div>
                <div className={styles.specItem}>
                  <span className={styles.specLabel}>{t('about.specPhone')}</span>
                  <a href="tel:+84985082004" className={styles.specLink}>
                    {t('about.specs.phone')}
                  </a>
                </div>
                <div className={styles.specItem}>
                  <span className={styles.specLabel}>{t('about.specWebsite')}</span>
                  <a
                    href="https://duongbill.fun"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.specLink}
                  >
                    {t('about.specs.website')}
                  </a>
                </div>
              </div>
            </div>

            <div className={styles.quickConnect}>
              <div className={styles.connectLabel}>{t('about.connectLabel')}</div>
              <div className={styles.copyContainer}>
                <span className={styles.emailText}>duongbill.ba@gmail.com</span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`${styles.copyBtn} ${copied ? styles.copied : ''}`}
                  aria-label="Copy email address"
                >
                  {copied ? t('about.copied') : t('about.copy')}
                </button>
              </div>
            </div>
          </div>

          {/* Card 3: Technical Skills & Stack */}
          <div className={`${styles.bentoCard} ${styles.cardSkills}`}>
            <div className={styles.cardHeaderRow}>
              <h3 className={styles.cardTitle}>{t('about.techStackTitle')}</h3>
              <button
                type="button"
                onClick={() => setShowSoftSkills((prev) => !prev)}
                className={styles.toggleSkillsBtn}
              >
                {showSoftSkills ? t('about.showLess') : t('about.showMoreSoft')}
              </button>
            </div>

            <div className={styles.skillGroupsList}>
              {technicalSkillGroups.map((group) => (
                <div key={group.title} className={styles.skillGroupRow}>
                  <span className={styles.skillGroupLabel}>{group.title}</span>
                  <div className={styles.skillPills}>
                    {group.items.map((item) => (
                      <span key={item} className={styles.skillPill}>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}

              {showSoftSkills &&
                softSkillGroups.map((group) => (
                  <div key={group.title} className={styles.skillGroupRow}>
                    <span className={styles.skillGroupLabel}>{group.title}</span>
                    <div className={styles.skillPills}>
                      {group.items.map((item) => (
                        <span key={item} className={`${styles.skillPill} ${styles.skillPillSoft}`}>
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Card 4: Work Experience + Education & Achievements */}
          <div className={`${styles.bentoCard} ${styles.cardTimeline}`}>
            <div className={styles.timelineBentoHeader}>
              <h3 className={styles.cardTitle}>{t('about.journeyTitle')}</h3>
              <span className={styles.cardSub}>{t('about.journeySub')}</span>
            </div>

            <div className={styles.timelineSplitGrid}>
              {/* Column 1: Work Experience */}
              <div className={styles.timelineColumn}>
                <h4 className={styles.timelineColHeading}>
                  <PortfolioIcon name="briefcase" size={16} className={styles.timelineColIcon} />
                  {t('about.workExperience')}
                </h4>

                <div className={styles.experienceList}>
                  {/* MII Solution */}
                  <div className={styles.companyBlock}>
                    <div className={styles.companyHeader}>
                      <div>
                        <h5 className={styles.companyName}>{t('about.companies.mii')}</h5>
                        <div className={styles.companyRole}>{t('about.roles.miiRole')}</div>
                      </div>
                      <span className={styles.periodBadge}>{t('about.periods.miiPeriod')}</span>
                    </div>

                    <div className={styles.projectSubList}>
                      {miiProjects.map((proj) => (
                        <div key={proj.name} className={styles.projectSubCard}>
                          <div className={styles.projectSubHeader}>
                            <span className={styles.projectSubName}>{proj.name}</span>
                            <span className={styles.teamBadge}>{proj.team}</span>
                          </div>
                          <div className={styles.projectSubTech}>{proj.tech}</div>
                          <ul className={styles.bulletList}>
                            {proj.bullets.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Zensho HSC */}
                  <div className={styles.companyBlock}>
                    <div className={styles.companyHeader}>
                      <div>
                        <h5 className={styles.companyName}>{t('about.companies.zensho')}</h5>
                        <div className={styles.companyRole}>{t('about.roles.zenshoRole')}</div>
                      </div>
                      <span className={styles.periodBadge}>{t('about.periods.zenshoPeriod')}</span>
                    </div>

                    <div className={styles.projectSubList}>
                      {zenshoProjects.map((proj) => (
                        <div key={proj.name} className={styles.projectSubCard}>
                          <div className={styles.projectSubHeader}>
                            <span className={styles.projectSubName}>{proj.name}</span>
                            <span className={styles.teamBadge}>{proj.team}</span>
                          </div>
                          <div className={styles.projectSubTech}>{proj.tech}</div>
                          <ul className={styles.bulletList}>
                            {proj.bullets.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 2: Education & Achievements */}
              <div className={styles.timelineColumn}>
                <h4 className={styles.timelineColHeading}>
                  <PortfolioIcon name="graduationCap" size={16} className={styles.timelineColIcon} />
                  {t('about.education')}
                </h4>

                <div className={styles.eduCard}>
                  <div className={styles.companyHeader}>
                    <div>
                      <h5 className={styles.companyName}>{t('about.schools.epu')}</h5>
                      <div className={styles.companyRole}>{t('about.roles.epuRole')}</div>
                    </div>
                    <span className={styles.periodBadge}>{t('about.periods.epuPeriod')}</span>
                  </div>
                </div>

                <h4 className={`${styles.timelineColHeading} ${styles.achievementsHeading}`}>
                  <PortfolioIcon name="trophy" size={16} className={styles.timelineColIcon} />
                  {t('about.achievementsHeading')}
                </h4>

                <div className={styles.achievementsList}>
                  {achievements.map((ach) => (
                    <div key={ach.title} className={styles.achievementCard}>
                      <span className={styles.achievementBadge}>{ach.badge}</span>
                      <h5 className={styles.achievementTitle}>{ach.title}</h5>
                      <p className={styles.achievementDesc}>{ach.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Card 5: Outside work (photos + hobbies) */}
          <div className={`${styles.bentoCard} ${styles.cardLife}`}>
            <div className={styles.cardHeaderRow}>
              <div className={styles.timelineBentoHeader}>
                <h3 className={styles.cardTitle}>{t('about.lifeTitle')}</h3>
                <span className={styles.cardSub}>{t('about.lifeSub')}</span>
              </div>
              <Link href="/gallery" className={styles.toggleSkillsBtn}>
                {t('about.lifeMore')} →
              </Link>
            </div>
            <div className={styles.lifeGrid}>
              <div className={styles.lifePhotos}>
                {LIFE_PHOTOS.slice(0, 6).map((src) => (
                  <a key={src} href={src} target="_blank" rel="noopener noreferrer" className={styles.lifePhoto}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={thumbOf(src)} alt="" loading="lazy" decoding="async" />
                  </a>
                ))}
              </div>
              <ul className={styles.hobbyList}>
                {HOBBIES.map(([icon, vi, en]) => (
                  <li key={vi} className={styles.hobbyItem}>
                    <span className={styles.hobbyIcon} aria-hidden="true">
                      <PortfolioIcon name={icon} size={16} />
                    </span>
                    {isVi ? vi : en}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
