'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import PortfolioIcon from '@/components/Icons/PortfolioIcons';
import { initDevRoomScene } from './buildDevRoomScene';
import styles from './DevRoom3D.module.css';
import { LIFE_PHOTOS, LIFE_THUMBS, PORTRAIT_PHOTO, PORTRAIT_THUMB, FAMILY_THUMB, thumbOf } from './lifePhotos';
import { ROOM_PROJECTS } from './roomProjects';
import { collectClientInfo } from '@/utils/visitorInfo';

export { LIFE_PHOTOS, PORTRAIT_PHOTO, ROOM_PROJECTS };



export default function DevRoom3D() {
  const containerRef = useRef(null);
  const sceneApiRef = useRef(null);
  const audioRef = useRef(null);
  const { lang, changeLanguage } = useLanguage();
  const isVi = lang !== 'en';
  const curLang = isVi ? 'vi' : 'en';

  const [activeZone, setActiveZone] = useState(null);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [hoveredZone, setHoveredZone] = useState(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [volume, setVolume] = useState(0.45);
  const [mood, setMood] = useState('cozy');
  const [sceneReady, setSceneReady] = useState(false);
  const [showHint, setShowHint] = useState(true);
  // Hotspot buttons are positioned straight in the DOM each frame (no React re-render at 60fps).
  const hotspotRefs = useRef({});
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Contact mini-form state
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState(null);

  const projectToScreenPayload = (p) =>
    p
      ? {
          id: p.id,
          title: p.title[curLang],
          badge: p.badge[curLang],
          metrics: p.metrics[curLang],
          tags: p.tags,
          image: p.image,
          accent: p.accent,
          url: p.url,
        }
      : null;

  const toggleMusic = () => {
    if (!audioRef.current) {
      const audio = new Audio('/media/khongthesay.m4a');
      audio.loop = true;
      audio.volume = volume;
      audio.addEventListener('ended', () => {
        setIsMusicPlaying(false);
        sceneApiRef.current?.setMusicPlaying(false);
      });
      audioRef.current = audio;
    }
    const audio = audioRef.current;
    if (audio.paused) {
      audio.volume = volume;
      audio
        .play()
        .then(() => {
          setIsMusicPlaying(true);
          sceneApiRef.current?.setMusicPlaying(true);
        })
        .catch(() => {});
    } else {
      audio.pause();
      setIsMusicPlaying(false);
      sceneApiRef.current?.setMusicPlaying(false);
    }
  };

  const handleVolumeChange = (e) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (audioRef.current) {
      audioRef.current.volume = v;
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    const api = initDevRoomScene(containerRef.current, {
      onSelectZone: (zone, projectId) => {
        if (zone === 'music') {
          toggleMusic();
          return;
        }
        setActiveZone(zone);
        if (zone === 'projects') {
          const targetProj = ROOM_PROJECTS.find((p) => p.id === projectId) || ROOM_PROJECTS[0];
          setSelectedProjectId(targetProj.id);
          api.setMonitorProject({
            id: targetProj.id,
            title: targetProj.title.vi,
            badge: targetProj.badge.vi,
            metrics: targetProj.metrics.vi,
            tags: targetProj.tags,
            image: targetProj.image,
            accent: targetProj.accent,
            url: targetProj.url,
          });
        }
      },
      onHoverZone: (zone) => setHoveredZone(zone),
      onHotspotsUpdate: (positions) => {
        for (const [id, pos] of Object.entries(positions)) {
          const el = hotspotRefs.current[id];
          if (!el) continue;
          el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
          el.style.visibility = pos.visible ? 'visible' : 'hidden';
        }
      },
      onReady: () => setSceneReady(true),
      lifePhotos: LIFE_THUMBS,
      portraitPhoto: PORTRAIT_THUMB,
      familyPhoto: FAMILY_THUMB,
    });
    sceneApiRef.current = api;
    return () => {
      api.dispose();
      sceneApiRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && activeZone) {
        handleResetView();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeZone]);

  // Keep the room in the free part of the screen: right of the hero card in overview,
  // left of the detail panel when a zone is open. Phones stack UI vertically, so no shift.
  useEffect(() => {
    const updateFraming = () => {
      const w = window.innerWidth;
      let px = 0;
      if (w > 820) px = activeZone ? -Math.min(410, w - 36) / 2 : Math.min(330, w - 36) / 2 - 40;
      sceneApiRef.current?.setFraming(px);
    };
    updateFraming();
    window.addEventListener('resize', updateFraming);
    return () => window.removeEventListener('resize', updateFraming);
  }, [activeZone]);

  // Auto-hide the onboarding hint after a few seconds.
  useEffect(() => {
    if (!sceneReady) return;
    const t = setTimeout(() => setShowHint(false), 7000);
    return () => clearTimeout(t);
  }, [sceneReady]);

  const highlightZone = (zone) => {
    setHoveredZone(zone);
    sceneApiRef.current?.setHighlight(zone);
  };

  const handleSelectZone = (zone) => {
    setShowHint(false);
    if (zone === 'music') {
      toggleMusic();
      return;
    }
    setActiveZone(zone);
    sceneApiRef.current?.flyTo(zone);
    if (zone === 'projects') {
      const targetProj = ROOM_PROJECTS.find((p) => p.id === selectedProjectId) || ROOM_PROJECTS[0];
      setSelectedProjectId(targetProj.id);
      sceneApiRef.current?.setMonitorProject(projectToScreenPayload(targetProj));
    }
  };

  const handleSelectMonitorProject = (proj) => {
    setSelectedProjectId(proj ? proj.id : null);
    sceneApiRef.current?.setMonitorProject(projectToScreenPayload(proj));
  };

  const handleResetView = () => {
    setActiveZone(null);
    setSelectedProjectId(null);
    sceneApiRef.current?.setMonitorProject(null);
    sceneApiRef.current?.flyTo('overview');
  };

  const toggleMood = () => {
    const next = mood === 'cozy' ? 'neon' : 'cozy';
    setMood(next);
    sceneApiRef.current?.setLightingMood(next);
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText('duongbill.ba@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const honeypotRef = useRef(null);
  const formStartedAt = useRef(0);
  useEffect(() => {
    formStartedAt.current = Date.now();
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!form.message.trim()) return;
    setSending(true);
    setSendStatus(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          website: honeypotRef.current?.value || '',
          filledMs: Date.now() - formStartedAt.current,
          clientInfo: collectClientInfo(),
        }),
      });
      if (!res.ok) throw new Error('Failed');
      setSendStatus('ok');
      setForm({ name: '', email: '', message: '' });
    } catch {
      setSendStatus('err');
    } finally {
      setSending(false);
    }
  };

  const hotspotMeta = [
    { id: 'experience', label: isVi ? 'Kệ tường · Kinh nghiệm & Kỹ năng' : 'Wall Shelf · Experience & Stack', icon: 'briefcase' },
    { id: 'projects', label: isVi ? 'Màn hình · Dự án' : 'Monitor · Projects', icon: 'monitor' },
    { id: 'about', label: isVi ? 'Góc áo CR7 · Hồ sơ' : 'CR7 corner · About', icon: 'award' },
    { id: 'cv', label: isVi ? 'Laptop · Tải CV' : 'Laptop · Resume', icon: 'fileText' },
    { id: 'contact', label: isVi ? 'Bể cá · Liên hệ' : 'Aquarium · Contact', icon: 'mail' },
    { id: 'life', label: isVi ? 'Dây ảnh · Về mình' : 'Photo string · About me', icon: 'camera' },
    {
      id: 'music',
      label: isMusicPlaying
        ? isVi
          ? 'Đang phát · Không Thể Say'
          : 'Playing · Khong The Say'
        : isVi
          ? 'Đĩa nhạc · Mở nhạc'
          : 'Vinyl · Play Music',
      icon: isMusicPlaying ? 'volume' : 'disc',
    },
  ];

  return (
    <div className={`${styles.wrapper} ${mood === 'neon' ? styles.moodNeon : ''}`}>
      {/* Fullscreen Three.js Canvas */}
      <div ref={containerRef} className={styles.canvasHost} />

      {/* Loading veil — fades out after the first frame is drawn */}
      <div className={`${styles.loader} ${sceneReady ? styles.loaderHidden : ''}`} aria-hidden={sceneReady}>
        <div className={styles.loaderRing} />
        <span>{isVi ? 'Đang dọn phòng...' : 'Tidying up the room...'}</span>
      </div>

      {/* 3D-Projected Interactive Hotspots: compact icon, label expands on hover */}
      <div className={`${styles.hotspotsLayer} ${activeZone ? styles.hotspotsDimmed : ''}`} aria-hidden={!!activeZone}>
        {hotspotMeta.map((h) => {
          const isHovered = hoveredZone === h.id;
          const isActive = activeZone === h.id;
          return (
            <button
              key={h.id}
              ref={(el) => {
                hotspotRefs.current[h.id] = el;
              }}
              type="button"
              tabIndex={activeZone ? -1 : 0}
              onClick={() => handleSelectZone(h.id)}
              onMouseEnter={() => highlightZone(h.id)}
              onMouseLeave={() => highlightZone(null)}
              onFocus={() => highlightZone(h.id)}
              onBlur={() => highlightZone(null)}
              aria-label={h.label}
              className={`${styles.hotspot} ${isHovered || isActive ? styles.hotspotActive : ''} ${
                h.id === 'music' && isMusicPlaying ? styles.hotspotPlaying : ''
              }`}
              style={{ visibility: 'hidden' }}
            >
              <span className={styles.hotspotIcon}>
                <PortfolioIcon name={h.icon} size={14} />
              </span>
              <span className={styles.hotspotLabel}>{h.label}</span>
            </button>
          );
        })}
      </div>

      {/* Top HUD */}
      <header className={styles.topHud}>
        <Link href="/" className={styles.brandLogo}>
          <span className={styles.brandText}>
            Duong<span className={styles.brandAccent}>Bill</span>
          </span>
          <span className={styles.badge3d}>3D</span>
        </Link>

        <div className={styles.hudActions}>
          <div className={styles.toolbar}>
            <div className={`${styles.musicControl} ${isMusicPlaying ? styles.musicControlActive : ''}`}>
              <button
                type="button"
                onClick={toggleMusic}
                className={styles.toolBtn}
                aria-label={isMusicPlaying ? (isVi ? 'Tắt nhạc' : 'Pause music') : isVi ? 'Bật nhạc' : 'Play music'}
                title={isMusicPlaying ? 'Không Thể Say' : isVi ? 'Bật nhạc' : 'Play music'}
              >
                <span className={isMusicPlaying ? styles.eqBars : styles.hiddenEq} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                {!isMusicPlaying && <PortfolioIcon name="disc" size={15} />}
                <span className={styles.toolLabel}>
                  {isMusicPlaying ? 'Không Thể Say' : isVi ? 'Nhạc' : 'Music'}
                </span>
              </button>
              {isMusicPlaying && (
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={handleVolumeChange}
                  className={styles.volumeSlider}
                  style={{ '--vol': `${Math.round(volume * 100)}%` }}
                  aria-label={isVi ? 'Âm lượng' : 'Volume'}
                  title={`${Math.round(volume * 100)}%`}
                />
              )}
            </div>

            <span className={styles.toolDivider} />

            <button
              type="button"
              onClick={toggleMood}
              className={styles.toolBtn}
              aria-label={isVi ? 'Đổi ánh sáng' : 'Switch lighting'}
              title={mood === 'cozy' ? (isVi ? 'Chuyển sang đèn Neon' : 'Switch to Neon') : isVi ? 'Chuyển sang đèn Ấm' : 'Switch to Cozy'}
            >
              <PortfolioIcon name={mood === 'cozy' ? 'moon' : 'sun'} size={15} />
              <span className={styles.toolLabel}>
                {mood === 'cozy' ? (isVi ? 'Neon' : 'Neon') : isVi ? 'Ấm' : 'Cozy'}
              </span>
            </button>

            <span className={styles.toolDivider} />

            <button
              type="button"
              onClick={() => changeLanguage(isVi ? 'en' : 'vi')}
              className={`${styles.toolBtn} ${styles.langBtn}`}
              aria-label={isVi ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
            >
              {isVi ? 'EN' : 'VI'}
            </button>
          </div>

          <Link href="/cv" className={styles.cvModeBtn}>
            <span>{isVi ? 'CV 2D' : 'Classic CV'}</span>
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>

      {/* Floating Hero Identity Card (visible in Overview so recruiter sees key info immediately!) */}
      {!activeZone && (
        <section className={styles.heroCard} aria-label="Profile Overview">
          <div className={styles.heroStatus}>
            <span className={styles.heroLiveDot} />
            <span>{isVi ? 'Định hướng Business Analyst · Hà Nội' : 'Business Analyst · Technical BA · Hanoi'}</span>
          </div>
          <div>
            <h1 className={styles.heroName}>{isVi ? 'Nguyễn Hải Dương' : 'Nguyen Hai Duong'}</h1>
            <p className={styles.heroRole}>Business Analyst · Full-Stack Background</p>
          </div>
          <p className={styles.heroBio}>
            {isVi
              ? 'Sinh viên năm cuối CNTT ĐH Điện Lực (tốt nghiệp 03/2027) với kinh nghiệm Full-Stack thực chiến & làm việc trực tiếp khách hàng Onsite — cầu nối giữa nghiệp vụ và đội ngũ phát triển.'
              : 'Final-year IT student (EPU, grad 03/2027) with hands-on Full-Stack & Onsite client experience — bridging business requirements and engineering teams.'}
          </p>

          <div className={styles.heroKpis}>
            <div className={styles.heroKpi}>
              <strong>3.68/4.0</strong>
              <span>GPA · 4x HB</span>
            </div>
            <div className={styles.heroKpi}>
              <strong>{isVi ? '4+ Dự án' : '4+ Apps'}</strong>
              <span>{isVi ? 'Doanh nghiệp' : 'Enterprise'}</span>
            </div>
            <div className={styles.heroKpi}>
              <strong>2.480+</strong>
              <span>Users / 24h</span>
            </div>
          </div>

          <div className={styles.heroStack}>
            {['BA / SA', 'Workflow', 'Figma', 'SQL', 'Jira', 'Full-Stack'].map((s) => (
              <span key={s} className={styles.heroPill}>
                {s}
              </span>
            ))}
          </div>

          <div className={styles.heroActions}>
            <button type="button" onClick={() => handleSelectZone('projects')} className={styles.primaryAction}>
              {isVi ? 'Xem dự án' : 'View projects'}
              <span aria-hidden="true">→</span>
            </button>
            <a
              href="/uploads/cv_nguyenhaiduong_BA_0985082004.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondaryAction}
            >
              {isVi ? 'Tải CV BA' : 'BA Resume'}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
      )}

      {/* Onboarding hint, fades after a few seconds or on first interaction */}
      <div className={`${styles.hint} ${showHint && sceneReady && !activeZone ? styles.hintVisible : ''}`} aria-hidden="true">
        {isVi
          ? 'Kéo để xoay · Cuộn để zoom · Bấm vào đồ vật phát sáng để khám phá'
          : 'Drag to orbit · Scroll to zoom · Click glowing objects to explore'}
      </div>

      {/* Bottom Quick-Jump Navigation Dock */}
      <nav className={styles.bottomDock} aria-label="3D Room Navigation">
        <button
          type="button"
          onClick={handleResetView}
          className={`${styles.dockBtn} ${!activeZone ? styles.dockBtnActive : ''}`}
        >
          <PortfolioIcon name="home" size={15} />
          <span className={styles.dockLabel}>{isVi ? 'Tổng quan' : 'Overview'}</span>
        </button>
        <span className={styles.dockDivider} />
        {hotspotMeta
          .filter((item) => item.id !== 'music')
          .map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectZone(item.id)}
              onMouseEnter={() => highlightZone(item.id)}
              onMouseLeave={() => highlightZone(null)}
              className={`${styles.dockBtn} ${activeZone === item.id ? styles.dockBtnActive : ''}`}
            >
              <PortfolioIcon name={item.icon} size={15} />
              <span className={styles.dockLabel}>{item.label.split(' · ')[1] || item.label}</span>
            </button>
          ))}
      </nav>

      {/* Slide-Over Detail Panel */}
      {activeZone && (
        <aside className={styles.panel} role="dialog" aria-modal="false">
          <div className={styles.panelHeader}>
            <div>
              <span className={styles.panelEyebrow}>
                {activeZone === 'experience' && (isVi ? 'KỆ TƯỜNG · KINH NGHIỆM & CÔNG NGHỆ' : 'WALL SHELF · EXPERIENCE & STACK')}
                {activeZone === 'projects' && (isVi ? 'MÀN HÌNH CHÍNH · DỰ ÁN' : 'MAIN MONITOR · PROJECTS')}
                {activeZone === 'about' && (isVi ? 'GÓC ÁO CR7 · HỒ SƠ & THÀNH TÍCH' : 'CR7 CORNER · PROFILE & AWARDS')}
                {activeZone === 'cv' && (isVi ? 'LAPTOP · HỒ SƠ ỨNG TUYỂN' : 'LAPTOP · RESUME & SPECS')}
                {activeZone === 'contact' && (isVi ? 'BỂ THỦY SINH · KẾT NỐI TRỰC TIẾP' : 'AQUARIUM CORNER · CONTACT')}
                {activeZone === 'life' && (isVi ? 'DÂY ẢNH · NGOÀI CÔNG VIỆC' : 'PHOTO STRING · OFF THE CLOCK')}
              </span>
              <h2 className={styles.panelTitle}>
                {activeZone === 'experience' && (isVi ? 'Kinh nghiệm & Kỹ năng' : 'Work Experience & Stack')}
                {activeZone === 'projects' && (isVi ? 'Dự án Nổi bật' : 'Featured Projects')}
                {activeZone === 'about' && (isVi ? 'Nguyễn Hải Dương' : 'Nguyen Hai Duong')}
                {activeZone === 'cv' && (isVi ? 'Tải CV & Thông tin nhanh' : 'Download CV & Quick Info')}
                {activeZone === 'contact' && (isVi ? 'Liên hệ hợp tác' : 'Let’s Connect')}
                {activeZone === 'life' && (isVi ? 'Về mình' : 'About me')}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleResetView}
              className={styles.closeBtn}
              aria-label="Back to room overview"
            >
              <PortfolioIcon name="close" size={15} />
            </button>
          </div>

          <div className={styles.panelBody}>
            {activeZone === 'life' && (
              <div className={styles.stack}>
                <p className={styles.itemDesc} style={{ marginBottom: 0 }}>
                  {isVi
                    ? 'Vài khoảnh khắc của mình ngoài giờ làm việc.'
                    : 'A few moments of me outside of work.'}
                </p>
                <div className={styles.photoGrid}>
                  {LIFE_PHOTOS.map((src) => (
                    <a key={src} href={src} target="_blank" rel="noopener noreferrer" className={styles.photoCell}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={thumbOf(src)} alt="" loading="lazy" decoding="async" />
                    </a>
                  ))}
                </div>
                <Link href="/gallery" className={styles.fullLinkBtn}>
                  {isVi ? 'Xem toàn bộ thư viện ảnh ↗' : 'Open the full gallery ↗'}
                </Link>
              </div>
            )}
            {activeZone === 'experience' && (
              <div className={styles.stack}>
                <div className={styles.itemCard}>
                  <div className={styles.itemTop}>
                    <span className={styles.itemBadge}>10/2025 – 12/2026</span>
                    <span className={styles.metricTag}>{isVi ? 'Full-Stack & Nghiệp vụ' : 'Full-Stack & Workflow'}</span>
                  </div>
                  <h3 className={styles.itemTitle}>MH Solution · Full-Stack & Business Logic</h3>
                  <ul className={styles.awardsList}>
                    <li>
                      <strong>{isVi ? 'Kế hoạch Năm VHT (6 TV · Onsite):' : 'VHT Annual Plan (6 members · Onsite):'}</strong>{' '}
                      {isVi
                        ? 'Làm việc trực tiếp tại trụ sở khách hàng (Onsite) để tiếp nhận, làm rõ yêu cầu nghiệp vụ với các phòng ban; phát triển UI Angular/NG-ZORRO & Java RESTful API.'
                        : 'Worked Onsite at client HQ to elicit & clarify business requirements with departments; built Angular/NG-ZORRO UI & Java RESTful APIs.'}
                    </li>
                    <li>
                      <strong>{isVi ? 'Sàn Giao dịch BĐS T&Q (3 TV · Demo):' : 'T&Q Real Estate (3 members · Demos):'}</strong>{' '}
                      {isVi
                        ? 'Trình bày tính năng định kỳ, điều chỉnh giải pháp sát vận hành; thiết lập phân quyền (User/Broker/Admin), KYC, ví trả phí & Audit Log.'
                        : 'Led periodic feature demos & aligned solutions with operations; built RBAC (User/Broker/Admin), KYC, paid wallet & Audit Log.'}
                    </li>
                    <li>
                      <strong>{isVi ? 'Tham mưu Thẩm định VP Trung ương (5 TV):' : 'Central Office Advisory (5 members):'}</strong>{' '}
                      {isVi
                        ? 'Phát triển quy trình thẩm định & phê duyệt đa cấp (hàng chờ duyệt, phân công cơ quan, xử lý hồ sơ bị từ chối) trên Angular & Spring Boot.'
                        : 'Built multi-level appraisal & approval workflows (queues, agency assignment, rejection handling) on Angular & Spring Boot.'}
                    </li>
                  </ul>
                </div>

                <div className={styles.itemCard}>
                  <div className={styles.itemTop}>
                    <span className={styles.itemBadge}>07/2025 – 10/2025</span>
                    <span className={styles.metricTag}>10.000+ {isVi ? 'cửa hàng' : 'stores'}</span>
                  </div>
                  <h3 className={styles.itemTitle}>Zensho HSC · {isVi ? 'Thực tập sinh JavaScript' : 'JavaScript Developer Intern'}</h3>
                  <p className={styles.itemDesc}>
                    {isVi
                      ? 'Phát triển hệ thống Workflow cho tập đoàn quy mô hơn 10.000 cửa hàng, thiết lập luồng phê duyệt đa cấp, thông báo tự động & kiểm thử Playwright E2E.'
                      : 'Built enterprise workflow logic for a 10,000+ store corporation with multi-level approvals, automated notifications & Playwright E2E testing.'}
                  </p>
                </div>

                <div className={styles.itemCard}>
                  <span className={styles.itemBadge}>{isVi ? 'KỸ NĂNG BA & NỀN TẢNG KỸ THUẬT' : 'BA SKILLS & TECH FOUNDATION'}</span>
                  <div className={styles.tagsRow} style={{ marginTop: 10 }}>
                    {[
                      isVi ? 'Khảo sát yêu cầu' : 'Requirement Analysis',
                      isVi ? 'Thiết kế Workflow' : 'Workflow Design',
                      'Figma',
                      'Jira',
                      'SQL (PostgreSQL / MariaDB)',
                      'MongoDB',
                      'Git / GitHub',
                      'JavaScript / TypeScript',
                      'Java',
                      'Docker',
                      'AI Agents',
                      'Playwright E2E',
                    ].map((tech) => (
                      <span key={tech} className={styles.techTag}>
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeZone === 'projects' && (
              <div className={styles.stack}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>
                    {isVi ? 'Bấm chọn dự án để hiển thị lên màn hình 3D:' : 'Select a project to show on the 3D monitor:'}
                  </span>
                  {selectedProjectId && (
                    <button
                      type="button"
                      onClick={() => handleSelectMonitorProject(null)}
                      className={styles.secondaryAction}
                      style={{ padding: '4px 10px', fontSize: '0.7rem', gap: 5 }}
                    >
                      <PortfolioIcon name="cat" size={13} />
                      <span>{isVi ? 'Ảnh mèo' : 'Cat Screen'}</span>
                    </button>
                  )}
                </div>

                {ROOM_PROJECTS.map((p) => {
                  const isSelected = selectedProjectId === p.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => handleSelectMonitorProject(p)}
                      className={styles.itemCard}
                      style={{
                        cursor: 'pointer',
                        borderColor: isSelected ? 'var(--accent)' : undefined,
                        boxShadow: isSelected ? '0 0 0 1px var(--accent-soft), 0 10px 30px -12px var(--accent-soft)' : undefined,
                      }}
                    >
                      <div className={styles.itemTop}>
                        <span className={styles.itemBadge}>
                          {isSelected ? (isVi ? '● ĐANG CHIẾU TRÊN MÀN HÌNH' : '● ON 3D MONITOR') : p.badge[curLang]}
                        </span>
                        <div className={styles.itemMetrics}>
                          {p.metrics[curLang].map((m) => (
                            <span key={m} className={styles.metricTag}>
                              {m}
                            </span>
                          ))}
                        </div>
                      </div>
                      <h3 className={styles.itemTitle}>{p.title[curLang]}</h3>
                      <p className={styles.itemDesc}>{p.desc[curLang]}</p>
                      <div className={styles.tagsRow}>
                        {p.tags.map((tag) => (
                          <span key={tag} className={styles.techTag}>
                            {tag}
                          </span>
                        ))}
                      </div>
                      {(p.link || p.github) && (
                        <div className={styles.itemActions} onClick={(e) => e.stopPropagation()}>
                          {p.link && (
                            <a href={p.link} target="_blank" rel="noopener noreferrer" className={styles.primaryAction}>
                              {isVi ? 'Mở trực tiếp ↗' : 'Live Demo ↗'}
                            </a>
                          )}
                          {p.github && (
                            <a href={p.github} target="_blank" rel="noopener noreferrer" className={styles.secondaryAction}>
                              GitHub ↗
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                <Link href="/cv#projects" className={styles.fullLinkBtn}>
                  {isVi ? 'Xem toàn bộ 8 dự án & Sơ đồ kiến trúc →' : 'View All 8 Projects & Architecture →'}
                </Link>
              </div>
            )}

            {activeZone === 'about' && (
              <div className={styles.stack}>
                <div className={styles.statsGrid}>
                  <div className={styles.statBox}>
                    <strong>3.68 / 4.0</strong>
                    <span>{isVi ? 'GPA ĐH Điện Lực' : 'EPU GPA'}</span>
                  </div>
                  <div className={styles.statBox}>
                    <strong>03/2027</strong>
                    <span>{isVi ? 'Dự kiến tốt nghiệp' : 'Expected Grad'}</span>
                  </div>
                  <div className={styles.statBox}>
                    <strong>4 {isVi ? 'Kỳ' : 'Terms'}</strong>
                    <span>{isVi ? 'Học bổng liên tiếp' : 'Scholarships'}</span>
                  </div>
                  <div className={styles.statBox}>
                    <strong>115 WPM</strong>
                    <span>{isVi ? 'AI Agents · B1' : 'AI Agents · B1'}</span>
                  </div>
                </div>

                <div className={styles.itemCard}>
                  <span className={styles.itemBadge}>{isVi ? 'MỤC TIÊU NGHỀ NGHIỆP' : 'CAREER OBJECTIVE'}</span>
                  <h3 className={styles.itemTitle}>Business Analyst (Technical BA)</h3>
                  <p className={styles.itemDesc}>
                    {isVi
                      ? 'Tận dụng nền tảng kỹ thuật Full-Stack & kinh nghiệm làm việc trực tiếp khách hàng (Onsite) làm cầu nối hiệu quả giữa khách hàng và đội ngũ phát triển, đồng thời phát triển chuyên sâu kỹ năng phân tích yêu cầu và thiết kế Workflow.'
                      : 'Leveraging hands-on Full-Stack & Onsite client experience to bridge stakeholders and developers while specializing in requirement elicitation, documentation & workflow design.'}
                  </p>
                </div>

                <div className={styles.itemCard}>
                  <span className={styles.itemBadge}>{isVi ? 'GIẢI THƯỞNG (TRÊN KỆ)' : 'AWARDS ON SHELF'}</span>
                  <ul className={styles.awardsList}>
                    <li style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <PortfolioIcon name="award" size={14} style={{ marginTop: 3, color: 'var(--accent)' }} />
                      <span>
                        {isVi
                          ? 'Huy chương Đồng Ba Lan (2021) & Giải Nhì Tỉnh Lào Cai (2020) — Robot cứu hộ Arduino'
                          : 'Bronze Medal Poland (2021) & 2nd Prize Lao Cai (2020) — Arduino Rescue Robot'}
                      </span>
                    </li>
                    <li style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <PortfolioIcon name="award" size={14} style={{ marginTop: 3, color: 'var(--accent)' }} />
                      <span>
                        {isVi
                          ? 'Học bổng Khuyến khích học tập 4 kỳ liên tiếp — ĐH Điện Lực'
                          : 'Academic Excellence Scholarship for 4 consecutive semesters — EPU'}
                      </span>
                    </li>
                    <li style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <PortfolioIcon name="award" size={14} style={{ marginTop: 3, color: 'var(--accent)' }} />
                      <span>
                        {isVi
                          ? 'Giải Ba Thành phố (2019) — Game Hướng dẫn Sơ cứu'
                          : '3rd Prize City Science Award (2019) — First-Aid Guide Game'}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {activeZone === 'cv' && (
              <div className={styles.stack}>
                <div className={styles.itemCard}>
                  <div className={styles.specRow}>
                    <span>{isVi ? 'Họ & Tên' : 'Full Name'}</span>
                    <strong>Nguyễn Hải Dương</strong>
                  </div>
                  <div className={styles.specRow}>
                    <span>{isVi ? 'Định hướng' : 'Target Role'}</span>
                    <strong>Business Analyst (BA)</strong>
                  </div>
                  <div className={styles.specRow}>
                    <span>{isVi ? 'Địa điểm' : 'Location'}</span>
                    <strong>{isVi ? 'Cầu Giấy, Hà Nội' : 'Cau Giay, Hanoi'}</strong>
                  </div>
                  <div className={styles.specRow}>
                    <span>Email</span>
                    <strong>duongbill.ba@gmail.com</strong>
                  </div>
                  <div className={styles.specRow}>
                    <span>{isVi ? 'Điện thoại' : 'Phone'}</span>
                    <strong>+84 985 082 004</strong>
                  </div>
                </div>

                <a
                  href="/uploads/cv_nguyenhaiduong_BA_0985082004.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.primaryActionFull}
                  style={{ gap: 7 }}
                >
                  <PortfolioIcon name="fileText" size={15} />
                  <span>{isVi ? 'Tải xuống CV Business Analyst (PDF) ↗' : 'Download BA Resume (PDF) ↗'}</span>
                </a>

                <button type="button" onClick={handleCopyEmail} className={styles.fullLinkBtn}>
                  {copiedEmail
                    ? isVi
                      ? '✓ Đã sao chép duongbill.ba@gmail.com'
                      : '✓ Copied duongbill.ba@gmail.com'
                    : isVi
                      ? 'Sao chép Email liên hệ'
                      : 'Copy Contact Email'}
                </button>
              </div>
            )}

            {activeZone === 'contact' && (
              <div className={styles.stack}>
                <div className={styles.socialRow}>
                  <a href="mailto:duongbill.ba@gmail.com" className={styles.secondaryAction}>
                    Email
                  </a>
                  <a
                    href="https://github.com/duongbill"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.secondaryAction}
                  >
                    GitHub ↗
                  </a>
                  <a
                    href="https://www.linkedin.com/in/duongbill/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.secondaryAction}
                  >
                    LinkedIn ↗
                  </a>
                </div>

                <form onSubmit={handleContactSubmit} className={styles.contactForm} style={{ position: 'relative' }}>
                  {/* honeypot: hidden from people, bots fill it */}
                  <input
                    ref={honeypotRef}
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    defaultValue=""
                    style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
                  />
                  <input
                    type="text"
                    placeholder={isVi ? 'Tên của bạn / Công ty' : 'Your Name / Company'}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className={styles.input}
                  />
                  <input
                    type="text"
                    placeholder={isVi ? 'Email hoặc SĐT / Telegram' : 'Email or Phone / Telegram'}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className={styles.input}
                  />
                  <textarea
                    rows={4}
                    required
                    placeholder={isVi ? 'Nội dung trao đổi...' : 'Tell me about the role or project...'}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className={styles.textarea}
                  />
                  <button type="submit" disabled={sending} className={styles.primaryActionFull}>
                    {sending
                      ? isVi
                        ? 'Đang gửi...'
                        : 'Sending...'
                      : isVi
                        ? 'Gửi tin nhắn →'
                        : 'Send Message →'}
                  </button>
                  {sendStatus === 'ok' && (
                    <p className={styles.statusOk}>
                      {isVi ? '✓ Đã gửi tin nhắn thành công!' : '✓ Message sent successfully!'}
                    </p>
                  )}
                  {sendStatus === 'err' && (
                    <p className={styles.statusErr}>
                      {isVi
                        ? 'Không gửi được, vui lòng email tới duongbill.ba@gmail.com.'
                        : 'Failed to send. Please email duongbill.ba@gmail.com.'}
                    </p>
                  )}
                </form>
              </div>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
