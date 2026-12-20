'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import PortfolioIcon from '@/components/Icons/PortfolioIcons';
import { initDevRoomScene } from './buildDevRoomScene';
import styles from './DevRoom3D.module.css';

const ROOM_PROJECTS = [
  {
    id: 'laocaiverse',
    accent: '#34d399',
    image: '/media/projects/laocaiverse.jpg',
    url: 'thptlaocai.web.app',
    badge: { vi: 'SẢN PHẨM THỰC TẾ', en: 'LIVE PRODUCT' },
    title: { vi: 'Lào Cai Verse (LC1 Verse) — Trường học 3D', en: 'Lao Cai Verse (LC1 Verse) — 3D Virtual Campus' },
    metrics: { vi: ['2.480+ Users / 24h', '251 Peak CCU'], en: ['2,480+ Users / 24h', '251 Peak CCU'] },
    desc: {
      vi: 'Không gian trường học 3D trực tuyến cho học sinh & cựu học sinh THPT Số 1 Lào Cai (Three.js PWA + Firebase + Node.js WebSocket VPS).',
      en: 'Interactive 3D school metaverse for Lao Cai High School No. 1 (Three.js PWA + Firebase + Node.js WebSocket VPS).',
    },
    tags: ['Three.js', 'WebSocket', 'Firebase', 'Node.js', 'PWA'],
    link: 'https://thptlaocai.web.app',
  },
  {
    id: 'tq',
    accent: '#60a5fa',
    image: '/media/projects/t&q.jpg',
    url: 'mhsolution · T&Q Platform',
    badge: { vi: 'DOANH NGHIỆP', en: 'PRODUCTION' },
    title: { vi: 'Nền tảng Giao dịch BĐS T&Q', en: 'T&Q Online Real Estate Platform' },
    metrics: { vi: ['640+ Commits', '3 Thành viên'], en: ['640+ Commits', '3 Members'] },
    desc: {
      vi: 'Monorepo pnpm/Turborepo (Next.js + React CMS) & Java Spring Boot Backend với jOOQ tìm kiếm động, form đa bước lưu nháp và rate limiting.',
      en: 'pnpm/Turborepo Monorepo (Next.js + React CMS) & Java Spring Boot backend with jOOQ dynamic search, draft-recovery forms & rate limiting.',
    },
    tags: ['Next.js', 'Turborepo', 'Spring Boot', 'jOOQ'],
  },
  {
    id: 'vht',
    accent: '#818cf8',
    image: null,
    url: 'mhsolution · VHT BPMN',
    badge: { vi: 'DOANH NGHIỆP', en: 'PRODUCTION' },
    title: { vi: 'Hệ thống Kế hoạch Năm VHT', en: 'VHT Annual Plan Management' },
    metrics: { vi: ['470+ Commits', '6 Thành viên'], en: ['470+ Commits', '6 Members'] },
    desc: {
      vi: 'Nx/Angular kết hợp Java Spring Boot + Flowable BPMN, phân quyền dữ liệu động (Dynamic RBAC) và Audit Log toàn hệ thống.',
      en: 'Nx/Angular + Java Spring Boot + Flowable BPMN with Dynamic RBAC Data Scoping and system-wide Audit Logging.',
    },
    tags: ['Angular', 'Nx', 'Spring Boot', 'Flowable BPMN'],
  },
  {
    id: 'vptw',
    accent: '#fbbf24',
    image: null,
    url: 'mhsolution · VP Trung ương',
    badge: { vi: 'DOANH NGHIỆP', en: 'PRODUCTION' },
    title: { vi: 'Hệ thống Tham mưu Thẩm định VP Trung ương', en: 'Central Office Advisory & Appraisal' },
    metrics: { vi: ['Phê duyệt đa cấp', '5 Thành viên'], en: ['Multi-level Approval', '5 Members'] },
    desc: {
      vi: 'Phát triển quy trình thẩm định & phê duyệt đa cấp (hàng chờ phê duyệt, phân công cơ quan thẩm định, xử lý hồ sơ bị từ chối) trên Angular & Spring Boot.',
      en: 'Multi-level appraisal & approval workflows (approval queues, agency assignment, rejection handling) on Angular & Spring Boot.',
    },
    tags: ['Workflow', 'Angular', 'Spring Boot', 'MariaDB'],
  },
];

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
  const [hotspots, setHotspots] = useState({});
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
      onHotspotsUpdate: (positions) => setHotspots(positions),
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

  const handleSelectZone = (zone) => {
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

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!form.message.trim()) return;
    setSending(true);
    setSendStatus(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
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
    { id: 'about', label: isVi ? 'Góc #Duong · Hồ sơ' : '#Duong · About', icon: 'award' },
    { id: 'cv', label: isVi ? 'Laptop · Tải CV' : 'Laptop · Resume', icon: 'fileText' },
    { id: 'contact', label: isVi ? 'Bể cá · Liên hệ' : 'Aquarium · Contact', icon: 'mail' },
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
    <div className={styles.wrapper}>
      {/* Fullscreen Three.js Canvas */}
      <div ref={containerRef} className={styles.canvasHost} />

      {/* 3D-Projected Interactive Hotspots */}
      <div className={styles.hotspotsLayer} aria-hidden={!!activeZone}>
        {hotspotMeta.map((h) => {
          const pos = hotspots[h.id];
          if (!pos || !pos.visible) return null;
          const isHovered = hoveredZone === h.id;
          const isActive = activeZone === h.id;
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => handleSelectZone(h.id)}
              className={`${styles.hotspot} ${isHovered || isActive ? styles.hotspotActive : ''}`}
              style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -100%)` }}
            >
              <span className={styles.hotspotPulse} />
              <span className={styles.hotspotDot} />
              <span className={styles.hotspotLabel} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <PortfolioIcon name={h.icon} size={13} />
                <span>{h.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Top HUD */}
      <header className={styles.topHud}>
        <div className={styles.brandGroup}>
          <Link href="/" className={styles.brandLogo}>
            <span>Duong</span>
            <span className={styles.brandAccent}>Bill</span>
            <span className={styles.badge3d}>3D ROOM</span>
          </Link>
          <span className={styles.hintDesktop}>
            {isVi
              ? 'Kéo để xoay · Cuộn để zoom · Bấm vào đồ vật để khám phá'
              : 'Drag to orbit · Scroll to zoom · Click objects to explore'}
          </span>
        </div>

        <div className={styles.hudActions}>
          <div
            className={`${styles.musicControl} ${isMusicPlaying ? styles.musicControlActive : ''}`}
          >
            <button
              type="button"
              onClick={toggleMusic}
              className={styles.musicToggleBtn}
            >
              <PortfolioIcon name={isMusicPlaying ? 'volume' : 'disc'} size={14} />
              <span>{isMusicPlaying ? 'Không Thể Say' : isVi ? 'Bật nhạc' : 'Play Music'}</span>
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
                aria-label={isVi ? 'Âm lượng' : 'Volume'}
                title={`${Math.round(volume * 100)}%`}
              />
            )}
          </div>

          <button
            type="button"
            onClick={toggleMood}
            className={styles.hudBtn}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <PortfolioIcon name={mood === 'cozy' ? 'moon' : 'sun'} size={14} />
            <span>{mood === 'cozy' ? (isVi ? 'Đèn Neon' : 'Neon') : isVi ? 'Đèn Ấm' : 'Cozy'}</span>
          </button>

          <button
            type="button"
            onClick={() => changeLanguage(isVi ? 'en' : 'vi')}
            className={styles.hudBtn}
          >
            {isVi ? 'EN' : 'VI'}
          </button>

          <Link href="/" className={styles.cvModeBtn}>
            {isVi ? 'Chế độ CV 2D ↗' : 'Classic CV 2D ↗'}
          </Link>
        </div>
      </header>

      {/* Floating Hero Identity Card (visible in Overview so recruiter sees key info immediately!) */}
      {!activeZone && (
        <section className={styles.heroCard} aria-label="Profile Overview">
          <div className={styles.heroStatus}>
            <span className={styles.heroLiveDot} />
            <span>
              {isVi ? 'ĐỊNH HƯỚNG BUSINESS ANALYST · HÀ NỘI' : 'BUSINESS ANALYST · TECHNICAL BA · HANOI'}
            </span>
          </div>
          <h1 className={styles.heroName}>
            {isVi ? 'Nguyễn Hải Dương' : 'Nguyen Hai Duong'}
          </h1>
          <p className={styles.heroRole}>
            Business Analyst · Full-Stack Background
          </p>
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
            <button
              type="button"
              onClick={() => handleSelectZone('projects')}
              className={styles.primaryAction}
            >
              {isVi ? 'Xem Dự án →' : 'View Projects →'}
            </button>
            <a
              href="/uploads/cv_nguyenhaiduong_BA_0985082004.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondaryAction}
            >
              {isVi ? 'Tải CV BA ↗' : 'BA Resume ↗'}
            </a>
          </div>
        </section>
      )}

      {/* Bottom Quick-Jump Navigation Dock */}
      <nav className={styles.bottomDock} aria-label="3D Room Navigation">
        <button
          type="button"
          onClick={handleResetView}
          className={`${styles.dockBtn} ${!activeZone ? styles.dockBtnActive : ''}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <PortfolioIcon name="home" size={14} />
          <span>{isVi ? 'Tổng quan' : 'Overview'}</span>
        </button>
        {hotspotMeta
          .filter((item) => item.id !== 'music')
          .map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectZone(item.id)}
              className={`${styles.dockBtn} ${activeZone === item.id ? styles.dockBtnActive : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <PortfolioIcon name={item.icon} size={14} />
              <span>{item.label.split(' · ')[1] || item.label}</span>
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
                {activeZone === 'about' && (isVi ? 'GÓC #DUONG · HỒ SƠ & THÀNH TÍCH' : '#DUONG CORNER · PROFILE & AWARDS')}
                {activeZone === 'cv' && (isVi ? 'LAPTOP · HỒ SƠ ỨNG TUYỂN' : 'LAPTOP · RESUME & SPECS')}
                {activeZone === 'contact' && (isVi ? 'BỂ THỦY SINH · KẾT NỐI TRỰC TIẾP' : 'AQUARIUM CORNER · CONTACT')}
              </span>
              <h2 className={styles.panelTitle}>
                {activeZone === 'experience' && (isVi ? 'Kinh nghiệm & Kỹ năng' : 'Work Experience & Stack')}
                {activeZone === 'projects' && (isVi ? 'Dự án Nổi bật' : 'Featured Projects')}
                {activeZone === 'about' && (isVi ? 'Nguyễn Hải Dương' : 'Nguyen Hai Duong')}
                {activeZone === 'cv' && (isVi ? 'Tải CV & Thông tin nhanh' : 'Download CV & Quick Info')}
                {activeZone === 'contact' && (isVi ? 'Liên hệ hợp tác' : 'Let’s Connect')}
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
                  <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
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
                        borderColor: isSelected ? '#38bdf8' : undefined,
                        boxShadow: isSelected ? '0 0 0 1px rgba(56, 189, 248, 0.45)' : undefined,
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

                <Link href="/#projects" className={styles.fullLinkBtn}>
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
                      <PortfolioIcon name="award" size={14} style={{ marginTop: 3, color: '#fde68a' }} />
                      <span>
                        {isVi
                          ? 'Huy chương Đồng Ba Lan (2021) & Giải Nhì Tỉnh Lào Cai (2020) — Robot cứu hộ Arduino'
                          : 'Bronze Medal Poland (2021) & 2nd Prize Lao Cai (2020) — Arduino Rescue Robot'}
                      </span>
                    </li>
                    <li style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <PortfolioIcon name="award" size={14} style={{ marginTop: 3, color: '#fde68a' }} />
                      <span>
                        {isVi
                          ? 'Học bổng Khuyến khích học tập 4 kỳ liên tiếp — ĐH Điện Lực'
                          : 'Academic Excellence Scholarship for 4 consecutive semesters — EPU'}
                      </span>
                    </li>
                    <li style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <PortfolioIcon name="award" size={14} style={{ marginTop: 3, color: '#fde68a' }} />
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

                <form onSubmit={handleContactSubmit} className={styles.contactForm}>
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
