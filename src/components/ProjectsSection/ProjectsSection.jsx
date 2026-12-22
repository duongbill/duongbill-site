'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import styles from './ProjectsSection.module.css';

const CASE_STUDIES = {
  tq: {
    vi: {
      problem:
        'Bài toán kỹ thuật tôi trực tiếp giải quyết: tổ chức codebase dùng chung cho cả Webapp người dùng và trang quản trị CMS, xử lý biểu mẫu đa bước cần giữ trạng thái khi tải lại trang, tối ưu truy vấn tìm kiếm/lọc động nhiều tiêu chí và chống spam tương tác ở Backend.',
      diagram: `Frontend Monorepo (pnpm + Turborepo — 530+ commits)
├── Webapp (Next.js)     — Form đa bước có lưu nháp, lọc nâng cao, luồng giao dịch
├── Admin CMS (React)    — Các màn hình kiểm duyệt, cấu hình & thống kê
└── Shared Packages      — API routes tập trung, Auth/OTP & UI tái sử dụng
         │  RESTful API
         ▼
Java Spring Boot Backend (110+ commits)
├── Dynamic Query Layer  — jOOQ + JPA (lọc động, sắp xếp & phân trang)
├── Anti-Spam Tracking   — Rate Limiting + Deduplication cho sự kiện tương tác
├── Generic Spec Builder — Tái sử dụng điều kiện truy vấn JPA
└── Auth & Core APIs     — Xác thực OTP, giao dịch ví & Global Exception Handler`,
      highlights: [
        'Thiết kế & vận hành kiến trúc Monorepo (pnpm Workspaces, Turborepo) theo hướng Modular Monolith để chia sẻ types, API client và UI giữa Webapp và CMS.',
        'Xây dựng cơ chế lưu nháp & khôi phục trạng thái cho biểu mẫu đa bước, bộ lọc tìm kiếm phức tạp và các giao diện quản trị.',
        'Tối ưu truy vấn tìm kiếm động và phân trang phía Backend bằng jOOQ kết hợp JPA; xây dựng Generic JPA Specification để tái sử dụng bộ lọc.',
        'Triển khai cơ chế rate limiting và chống trùng lặp (deduplication) cho luồng tracking tương tác, cùng xác thực OTP và xử lý ngoại lệ tập trung.',
      ],
    },
    en: {
      problem:
        'Key engineering challenges I owned: structuring a shared codebase for both client Webapp and Admin CMS, preserving state across complex multi-step forms, optimizing dynamic multi-criteria search queries, and preventing spam on interaction tracking endpoints.',
      diagram: `Frontend Monorepo (pnpm + Turborepo — 530+ commits)
├── Webapp (Next.js)     — Multi-step forms w/ draft recovery, advanced filters
├── Admin CMS (React)    — Review workflows, configuration & analytics views
└── Shared Packages      — Centralized API layer, Auth/OTP & reusable UI
         │  RESTful API
         ▼
Java Spring Boot Backend (110+ commits)
├── Dynamic Query Layer  — jOOQ + JPA (dynamic filtering, sorting & pagination)
├── Anti-Spam Tracking   — Rate Limiting + Deduplication for user events
├── Generic Spec Builder — Reusable JPA Specification query layer
└── Auth & Core APIs     — OTP auth flows, wallet APIs & global error handling`,
      highlights: [
        'Bootstrapped and maintained a pnpm + Turborepo Monorepo (Modular Monolith) sharing types, API definitions, and UI primitives between Webapp and Admin CMS.',
        'Built multi-step form workflows with draft persistence/recovery, complex filtering UI, and role-based admin screens.',
        'Engineered high-performance dynamic search and pagination on the backend using jOOQ + JPA alongside a reusable Generic JPA Specification builder.',
        'Implemented rate limiting and deduplication for tracking APIs, OTP authentication flows, and centralized exception handling.',
      ],
    },
  },
  vht: {
    vi: {
      problem:
        'Bài toán kỹ thuật tôi trực tiếp giải quyết: xây dựng giao diện quy trình phê duyệt nhiều cấp trên nền tảng Angular lớn, kiểm soát quyền truy cập dữ liệu động theo phạm vi người dùng và ghi nhận nhật ký truy cập toàn hệ thống.',
      diagram: `Nx / Angular Frontend (350+ commits)
├── Workflow UI Modules  — Hàng chờ phê duyệt, đối soát ý kiến & biểu mẫu phức tạp
├── Access Control UI    — Ma trận phân quyền người dùng & vai trò
└── Audit & Logs UI      — Bảng nhật ký hệ thống có bộ lọc nâng cao
         │  RESTful API
         ▼
Java Spring Boot + Flowable BPMN Backend (115+ commits)
├── BPMN Integration     — Đồng bộ trạng thái quy trình với Flowable engine
├── Dynamic RBAC Scoping — Kiểm soát phạm vi truy cập dữ liệu động theo quyền
├── Strategy Pattern     — Tách biệt xử lý cho các nhánh nghiệp vụ khác nhau
└── Request Audit Filter — Ghi nhận nhật ký truy cập & thao tác toàn hệ thống`,
      highlights: [
        'Phát triển hệ thống giao diện quy trình phê duyệt đa cấp, bảng dữ liệu lớn, ma trận phân quyền và màn hình tra cứu nhật ký hệ thống trên Nx/Angular.',
        'Tích hợp đồng bộ luồng quy trình với Flowable BPMN trên Backend Java Spring Boot.',
        'Triển khai cơ chế phân quyền dữ liệu động theo phạm vi (Dynamic RBAC Data Scoping) đảm bảo tách biệt quyền truy cập dữ liệu giữa các vai trò.',
        'Áp dụng Strategy Pattern để giữ code dễ mở rộng cho nhiều nhánh nghiệp vụ và xây dựng bộ lọc Audit Log theo dõi request toàn hệ thống.',
      ],
    },
    en: {
      problem:
        'Key engineering challenges I owned: building complex multi-level approval interfaces on a large Nx/Angular codebase, enforcing dynamic role-based data boundaries on the backend, and implementing system-wide request audit logging.',
      diagram: `Nx / Angular Frontend (350+ commits)
├── Workflow UI Modules  — Approval queues, review panels & complex forms
├── Access Control UI    — User & role permission matrix management
└── Audit & Logs UI      — Filterable system access & audit log tables
         │  RESTful API
         ▼
Java Spring Boot + Flowable BPMN Backend (115+ commits)
├── BPMN Integration     — Workflow state synchronization with Flowable engine
├── Dynamic RBAC Scoping — Role-aware data scoping & access validation
├── Strategy Pattern     — Modular handlers for multi-branch business flows
└── Request Audit Filter — Request-level access & audit logging`,
      highlights: [
        'Built multi-level approval workflow interfaces, large data tables, permission matrices, and system log dashboards on Nx/Angular.',
        'Integrated workflow state synchronization with Flowable BPMN on the Java Spring Boot backend.',
        'Implemented Dynamic RBAC Data Scoping to enforce strict data access boundaries per user role.',
        'Applied Strategy Pattern for extensible multi-branch business logic and built a request-level Audit Log filter.',
      ],
    },
  },
  vptw: {
    vi: {
      problem:
        'Bài toán kỹ thuật tôi trực tiếp giải quyết: chuẩn hóa component tái sử dụng cho hệ thống nhiều biểu mẫu đa tầng, tách rõ tầng gọi API với giao diện và tối ưu tốc độ lọc/tìm kiếm phía Client.',
      diagram: `Angular + NG-ZORRO / Ant Design UI
 ├── Reusable Form & Data Table Components
 ├── Client-side Search & Filter Optimization
 └── Angular Service + API Mapping Layer
       │  RESTful API
       ▼
Java Backend Services (End-to-End Feature Delivery)`,
      highlights: [
        'Phát triển hệ thống component tái sử dụng, bảng dữ liệu và biểu mẫu đa tầng bằng Angular & NG-ZORRO / Ant Design.',
        'Thiết kế tầng Mapping API và quản lý trạng thái tập trung qua Angular Service; tối ưu bộ lọc và tìm kiếm tăng tốc phản hồi Client.',
        'Triển khai các API RESTful phía Backend (Java) để hoàn thiện trọn vẹn vòng đời tính năng dưới quy trình GitLab CI/CD.',
      ],
    },
    en: {
      problem:
        'Key engineering challenges I owned: building reusable components for multi-tier forms, decoupling API data mapping from UI state, and improving client-side filtering and search responsiveness.',
      diagram: `Angular + NG-ZORRO / Ant Design UI
 ├── Reusable Form & Data Table Components
 ├── Client-side Search & Filter Optimization
 └── Angular Service + API Mapping Layer
       │  RESTful API
       ▼
Java Backend Services (End-to-End Feature Delivery)`,
      highlights: [
        'Developed reusable components, data tables, and multi-tier forms using Angular & NG-ZORRO / Ant Design.',
        'Designed an API Mapping layer and state management via Angular Services; optimized client-side filters and search speed.',
        'Delivered supporting Java RESTful APIs under GitLab CI/CD workflows.',
      ],
    },
  },
  zensho: {
    vi: {
      problem:
        'Bài toán kỹ thuật tôi trực tiếp giải quyết: phát triển logic luồng phê duyệt rẽ nhánh nhiều cấp và tự động hóa kiểm thử hồi quy E2E để giảm thời gian kiểm thử thủ công.',
      diagram: `Workflow Logic Layer (JavaScript)
 ├── Multi-level Conditional Approval Routing
 └── Automated Notification Triggers
       │
       ▼
Playwright E2E Automation Pipeline
 └── AI Prompt Engineering → Auto-Generated Test Scenarios`,
      highlights: [
        'Tham gia phát triển logic luồng phê duyệt đa cấp và tích hợp thông báo tự động.',
        'Xây dựng quy trình kiểm thử tự động E2E bằng Playwright cho các luồng quan trọng.',
        'Ứng dụng AI Prompt Engineering để tự động hóa việc sinh kịch bản test, nâng cao tốc độ và độ phủ kiểm thử.',
      ],
    },
    en: {
      problem:
        'Key engineering challenges I owned: implementing multi-level conditional approval routing and automating E2E regression testing to reduce manual QA overhead.',
      diagram: `Workflow Logic Layer (JavaScript)
 ├── Multi-level Conditional Approval Routing
 └── Automated Notification Triggers
       │
       ▼
Playwright E2E Automation Pipeline
 └── AI Prompt Engineering → Auto-Generated Test Scenarios`,
      highlights: [
        'Contributed to multi-level approval routing logic and automated notification integrations.',
        'Built automated E2E testing workflows with Playwright for critical user flows.',
        'Applied AI Prompt Engineering to automate test scenario generation and accelerate QA coverage.',
      ],
    },
  },
  laocaiverse: {
    vi: {
      metrics: [
        { value: '2.480+ / 24h', label: 'Người dùng sau 1 ngày đầu (822 Google · 1.659 Khách)' },
        { value: '251 CCU', label: 'Đỉnh online cùng lúc (89 Google · 162 Khách)' },
      ],
      problem:
        'Bài toán kỹ thuật & vận hành thực tế: xây dựng không gian trường học 3D trực tuyến cho cộng đồng học sinh & cựu học sinh THPT Số 1 Lào Cai (hướng tới mở rộng nhiều trường), đón lượng truy cập bùng nổ 2.480+ người dùng chỉ trong 24 giờ đầu ra mắt và đỉnh 251 người online cùng lúc mà vẫn giữ chi phí hạ tầng tối ưu, trải nghiệm mượt trên cả điện thoại lẫn máy tính.',
      diagram: `Zero-Build 3D Web App & PWA (Three.js + Vanilla JS)
├── 3D Campus Engine     — view3d, avatar, pets, day/night, emotes, photobooth
├── Multi-School Packs   — Lazy-load bản đồ riêng từng trường (School.registerPack)
└── Multiplayer Games    — Cờ tỷ phú, Sâm, Tiến lên, Ma sói, trò chơi lớp học
         │                                    │
         │ WebSocket (vị trí & phòng)         │ SDK / HTTPS
         ▼                                    ▼
Node.js Realtime Relay (VPS)          Firebase Cloud Platform
├── Tách phòng theo mã trường         ├── Auth (Google + Khách ẩn danh)
├── Đồng bộ tọa độ độ trễ thấp        ├── Realtime DB (Multi-school Rules)
└── Giảm tải băng thông RTDB          ├── Cloud Functions (SePay Webhook)
                                      └── Analytics Pipeline (Report & Peak CCU)`,
      highlights: [
        'Tăng trưởng bùng nổ từ báo cáo hệ thống: đạt 2.481 người dùng chỉ trong 24 giờ đầu ra mắt (822 Google + 1.659 khách).',
        'Chịu tải lưu lượng tức thời: đạt đỉnh 251 người online đồng thời (89 Google + 162 khách) ngay đêm đầu mở cửa.',
        'Thiết kế kiến trúc Hybrid Realtime: kết hợp Firebase (Hosting, Auth, RTDB, Cloud Functions SePay) với máy chủ Node.js WebSocket riêng trên VPS để đồng bộ vị trí 3D độ trễ thấp và tối ưu chi phí băng thông.',
        'Xây dựng kiến trúc đa trường (Multi-school) với script tự sinh database rules theo tiền tố trường (`build-rules.py`) và bộ công cụ phân tích báo cáo (`build-report.js`, `peak.js`) ước lượng Peak CCU & chuẩn hóa dữ liệu lớp/khóa.',
      ],
    },
    en: {
      metrics: [
        { value: '2,480+ / 24h', label: 'Users in First 24h (822 Google · 1,659 Guest)' },
        { value: '251 CCU', label: 'Peak Concurrent Online Users (89 Google · 162 Guest)' },
      ],
      problem:
        'Real-world engineering & scaling challenge: building an interactive 3D virtual school metaverse for Lao Cai High School No. 1 students & alumni (with multi-school extensibility), sustaining a viral surge of 2,480+ users in the first 24 hours and 251 peak concurrent users while keeping infrastructure costs low and performance smooth across mobile & desktop.',
      diagram: `Zero-Build 3D Web App & PWA (Three.js + Vanilla JS)
├── 3D Campus Engine     — view3d, avatar, pets, day/night, emotes, photobooth
├── Multi-School Packs   — Lazy-loaded per-school map packs (School.registerPack)
└── Multiplayer Games    — Monopoly, Sam, Tien Len, Werewolf, classroom games
         │                                    │
         │ WebSocket (positions & rooms)      │ SDK / HTTPS
         ▼                                    ▼
Node.js Realtime Relay (VPS)          Firebase Cloud Platform
├── School-scoped room sharding       ├── Auth (Google + Anonymous Guest)
├── Low-latency position sync         ├── Realtime DB (Auto-generated Rules)
└── Offloads RTDB bandwidth cost      ├── Cloud Functions (SePay Webhook)
                                      └── Analytics Pipeline (Report & Peak CCU)`,
      highlights: [
        'Viral launch traction from system reports: 2,481 users within the first 24 hours (822 Google + 1,659 guests).',
        'Sustained launch-night traffic spike: 251 peak concurrent online users (89 Google + 162 guests) right on launch night.',
        'Engineered a Hybrid Realtime architecture pairing Firebase (Hosting, Auth, RTDB, SePay Cloud Functions) with a dedicated Node.js WebSocket VPS relay for low-latency 3D movement sync and bandwidth cost control.',
        'Built multi-school data scoping with automated RTDB rule generation (`build-rules.py`) and an internal reporting pipeline (`build-report.js`, `peak.js`) for class normalization and Peak CCU estimation.',
      ],
    },
  },
};

const projects = [
  {
    id: 'tq',
    index: '01',
    type: 'enterprise',
    categoryCode: 'ENTERPRISE',
    categoryKey: 'projects.tqCategory',
    descKey: 'projects.tqDesc',
    title: { vi: 'Nền tảng Giao dịch BĐS T&Q', en: 'T&Q Online Real Estate Platform' },
    team: { vi: '3 thành viên · 640+ commits', en: '3 members · 640+ commits' },
    role: { vi: 'Lập trình viên Full-Stack (Frontend & Java Backend)', en: 'Full-Stack Developer (Frontend & Java Backend)' },
    architecture: 'pnpm/Turborepo Monorepo · Spring Boot + jOOQ',
    tags: ['Next.js', 'React', 'Turborepo', 'Spring Boot', 'jOOQ', 'Rate Limiting'],
    image: '/media/projects/t&q.jpg',
    imageAlt: 'Nền tảng Giao dịch BĐS T&Q preview',
    link: null,
    github: null,
  },
  {
    id: 'vht',
    index: '02',
    type: 'enterprise',
    categoryCode: 'ENTERPRISE',
    categoryKey: 'projects.viitCategory',
    descKey: 'projects.viitDesc',
    title: { vi: 'Hệ thống Quản lý Kế hoạch Năm VHT', en: 'VHT Annual Plan Management' },
    team: { vi: '6 thành viên · 470+ commits', en: '6 members · 470+ commits' },
    role: { vi: 'Lập trình viên Full-Stack (Angular & Spring Boot)', en: 'Full-Stack Developer (Angular & Spring Boot)' },
    architecture: 'Nx/Angular · Flowable BPMN · Dynamic RBAC',
    tags: ['Angular', 'Nx', 'Spring Boot', 'Flowable BPMN', 'RBAC', 'Audit Log'],
    image: null,
    link: null,
    github: null,
  },
  {
    id: 'vptw',
    index: '03',
    type: 'enterprise',
    categoryCode: 'ENTERPRISE',
    categoryKey: 'projects.vptwCategory',
    descKey: 'projects.vptwDesc',
    title: { vi: 'Hệ thống Tham mưu Thẩm định', en: 'Enterprise Advisory & Appraisal System' },
    team: { vi: '5 thành viên', en: '5 members' },
    role: { vi: 'Lập trình viên Full-Stack', en: 'Full-Stack Developer' },
    architecture: 'Angular Service API Mapping · Java RESTful API',
    tags: ['Angular', 'NG-ZORRO', 'Java', 'RESTful API', 'GitLab CI/CD'],
    image: null,
    link: null,
    github: null,
  },
  {
    id: 'zensho',
    index: '04',
    type: 'enterprise',
    categoryCode: 'ENTERPRISE',
    categoryKey: 'projects.zenshoCategory',
    descKey: 'projects.zenshoDesc',
    title: { vi: 'Hệ thống Workflow Zensho Holding', en: 'Zensho Holding Workflow System' },
    team: { vi: '9 thành viên', en: '9 members' },
    role: { vi: 'Thực tập sinh JavaScript', en: 'JavaScript Developer Intern' },
    architecture: 'Workflow đa cấp · Playwright E2E + AI Prompt',
    tags: ['JavaScript', 'Workflow Engine', 'Playwright', 'AI Prompt Engineering'],
    image: null,
    link: null,
    github: null,
  },
  {
    id: 'laocaiverse',
    index: '05',
    type: 'product',
    categoryCode: 'WEB',
    categoryKey: 'projects.laocaiverseCategory',
    descKey: 'projects.laocaiverseDesc',
    title: {
      vi: 'Lào Cai Verse (LC1 Verse) — Trường học 3D',
      en: 'Lao Cai Verse (LC1 Verse) — 3D Virtual Campus',
    },
    team: {
      vi: '2.480+ users / 24h · 251 CCU',
      en: '2,480+ users / 24h · 251 Peak CCU',
    },
    role: {
      vi: 'Creator & Full-Stack / 3D Realtime Engineer',
      en: 'Creator & Full-Stack / 3D Realtime Engineer',
    },
    architecture: 'Three.js 3D PWA · Firebase · Node.js WebSocket VPS',
    metrics: {
      vi: ['2.480+ Users / 24h', '251 Peak CCU'],
      en: ['2,480+ Users / 24h', '251 Peak CCU'],
    },
    tags: ['Three.js', 'WebSocket', 'Firebase', 'Node.js', 'Cloud Functions', 'PWA'],
    image: '/media/projects/laocaiverse.jpg',
    imageAlt: 'Lào Cai Verse 3D Virtual Campus preview',
    link: 'https://thptlaocai.web.app',
    github: null,
  },
  {
    id: 'haidang',
    index: '06',
    type: 'personal',
    categoryCode: 'WEB',
    categoryKey: 'projects.haidangCategory',
    descKey: 'projects.haidangDesc',
    title: { vi: 'Đèn Hải Đăng LC', en: 'Đèn Hải Đăng LC' },
    tags: ['React', 'Node.js', 'MongoDB', 'Tailwind CSS', 'PWA'],
    image: '/media/projects/denhaidang.jpg',
    imageAlt: 'Đèn Hải Đăng LC preview',
    link: 'https://denhaidang.com',
    github: null,
  },
  {
    id: 'smovie',
    index: '07',
    type: 'personal',
    categoryCode: 'WEB',
    categoryKey: 'projects.smovieCategory',
    descKey: 'projects.smovieDesc',
    title: { vi: 'Smovie — Nền tảng Xem phim', en: 'Smovie Streaming Platform' },
    tags: ['React.js', 'Django', 'Nginx', 'PostgreSQL'],
    image: '/media/projects/smovie.jpg',
    imageAlt: 'Smovie preview',
    link: 'https://smovie.fun/',
    github: 'https://github.com/eja-edo/movie_web',
  },
  {
    id: 'summary',
    index: '08',
    type: 'personal',
    categoryCode: 'MOBILE_AI',
    categoryKey: 'projects.summaryCategory',
    descKey: 'projects.summaryDesc',
    title: { vi: 'Công cụ Tóm tắt Văn bản AI', en: 'AI Text Summarization' },
    tags: ['Python', 'NLP', 'Transformers', 'Git LFS'],
    image: '/media/projects/textsummary.jpg',
    imageAlt: 'AI Text Summarization preview',
    link: null,
    github: 'https://github.com/duongbill/text_summary',
  },
];

export default function ProjectsSection() {
  const [filter, setFilter] = useState('ALL');
  const [selectedProject, setSelectedProject] = useState(null);
  const { lang, t } = useLanguage();

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject]);

  const filteredProjects = projects.filter(
    (p) => filter === 'ALL' || p.categoryCode === filter
  );

  const curLang = lang === 'en' ? 'en' : 'vi';

  const activeCaseStudy =
    selectedProject && CASE_STUDIES[selectedProject.id]
      ? CASE_STUDIES[selectedProject.id][curLang]
      : null;

  return (
    <section id="projects" className={`section ${styles.projects}`}>
      <div className="container">
        <div className={styles.header}>
          <span className={styles.sectionLabel}>02 · {t('projects.showcase')}</span>
          <h2 className={styles.heading}>
            {t('projects.selected')}{' '}
            <span className="text-gradient">{t('projects.projects')}</span>
          </h2>
          <p className={styles.subtitle}>{t('projects.subtitle')}</p>
        </div>

        <div className={styles.filterTabs}>
          {[
            { code: 'ALL', label: t('projects.all') },
            { code: 'ENTERPRISE', label: t('projects.enterprise') },
            { code: 'WEB', label: t('projects.web') },
            { code: 'MOBILE_AI', label: t('projects.mobile') },
          ].map((tab) => (
            <button
              key={tab.code}
              type="button"
              className={`${styles.filterTab} ${filter === tab.code ? styles.activeTab : ''}`}
              onClick={() => setFilter(tab.code)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className={styles.grid}>
          {filteredProjects.map((project) => (
            <article key={project.id} className={styles.card}>
              {project.image ? (
                <div className={styles.imageWrapper}>
                  <Image
                    src={project.image}
                    alt={project.imageAlt || project.title[curLang]}
                    fill
                    loading="lazy"
                    sizes="(max-width: 900px) 100vw, 50vw"
                    className={styles.projectImage}
                  />
                  <span
                    className={
                      project.type === 'product' || project.type === 'enterprise'
                        ? styles.liveProductBadge
                        : styles.personalBadge
                    }
                  >
                    {project.type === 'product'
                      ? t('projects.liveProductBadge')
                      : project.type === 'enterprise'
                        ? t('projects.enterpriseBadge')
                        : t('projects.personalBadge')}
                  </span>
                </div>
              ) : (
                <div className={styles.enterpriseBanner}>
                  <div className={styles.bannerTop}>
                    <span className={styles.enterpriseBadge}>
                      {project.type === 'enterprise'
                        ? t('projects.enterpriseBadge')
                        : t('projects.personalBadge')}
                    </span>
                    <span className={styles.teamMeta}>
                      {project.type === 'enterprise'
                        ? `${t('projects.teamLabel')}: ${project.team[curLang]}`
                        : project.team[curLang]}
                    </span>
                  </div>
                  <div className={styles.bannerBody}>
                    <span className={styles.bannerIndex} aria-hidden="true">
                      {project.index}
                    </span>
                    <div>
                      <div className={styles.archText}>{project.architecture}</div>
                      <div className={styles.roleText}>{project.role[curLang]}</div>
                    </div>
                  </div>
                </div>
              )}

              <div className={styles.cardContent}>
                <div className={styles.projectHeaderRow}>
                  <span className={styles.projectCategory}>{t(project.categoryKey)}</span>
                  <span className={styles.projectIndex}>#{project.index}</span>
                </div>

                <h3 className={styles.cardTitle}>{project.title[curLang]}</h3>
                <p className={styles.cardDesc}>{t(project.descKey)}</p>

                {project.metrics && (
                  <div className={styles.metricPills}>
                    {project.metrics[curLang].map((m) => (
                      <span key={m} className={styles.metricPill}>
                        {m}
                      </span>
                    ))}
                  </div>
                )}

                <div className={styles.tags}>
                  {project.tags.map((tag) => (
                    <span key={tag} className={styles.tag}>
                      {tag}
                    </span>
                  ))}
                </div>

                <div className={styles.cardLinks}>
                  {CASE_STUDIES[project.id] && (
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className={styles.linkBtnPrimary}
                    >
                      {curLang === 'en' ? 'View Architecture & Case Study →' : 'Xem Kiến trúc & Chi tiết →'}
                    </button>
                  )}
                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={
                        CASE_STUDIES[project.id]
                          ? styles.linkBtnSecondary
                          : styles.linkBtnPrimary
                      }
                    >
                      {t('projects.liveDemo')} ↗
                    </a>
                  )}
                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.linkBtnSecondary}
                    >
                      {t('projects.source')} ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Case Study / Architecture Modal */}
      {selectedProject && activeCaseStudy && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
        >
          <div className={styles.modalPanel} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div>
                <div className={styles.modalMetaRow}>
                  <span className={styles.enterpriseBadge}>
                    {selectedProject.type === 'product'
                      ? t('projects.liveProductBadge')
                      : t('projects.enterpriseBadge')}
                  </span>
                  <span className={styles.teamMeta}>
                    {t(selectedProject.categoryKey)} ·{' '}
                    {selectedProject.type === 'enterprise'
                      ? `${t('projects.teamLabel')}: ${selectedProject.team[curLang]}`
                      : selectedProject.team[curLang]}
                  </span>
                </div>
                <h3 id="case-study-title" className={styles.modalTitle}>
                  {selectedProject.title[curLang]}
                </h3>
                <div className={styles.roleText}>{selectedProject.role[curLang]}</div>
              </div>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setSelectedProject(null)}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <div className={styles.modalBody}>
              {activeCaseStudy.metrics && (
                <div className={styles.modalMetricsGrid}>
                  {activeCaseStudy.metrics.map((metric, idx) => (
                    <div key={idx} className={styles.modalMetricCard}>
                      <div className={styles.modalMetricValue}>{metric.value}</div>
                      <div className={styles.modalMetricLabel}>{metric.label}</div>
                    </div>
                  ))}
                </div>
              )}

              <div className={styles.modalSection}>
                <h4 className={styles.modalSectionTitle}>
                  {lang === 'en' ? '01. Problem & Context' : '01. Bài toán & Bối cảnh'}
                </h4>
                <p className={styles.modalText}>{activeCaseStudy.problem}</p>
              </div>

              <div className={styles.modalSection}>
                <h4 className={styles.modalSectionTitle}>
                  {lang === 'en' ? '02. System Architecture' : '02. Sơ đồ Kiến trúc'}
                </h4>
                <pre className={styles.archDiagram}>{activeCaseStudy.diagram}</pre>
              </div>

              <div className={styles.modalSection}>
                <h4 className={styles.modalSectionTitle}>
                  {lang === 'en' ? '03. Engineering Contributions' : '03. Đóng góp Kỹ thuật Chính'}
                </h4>
                <ul className={styles.modalList}>
                  {activeCaseStudy.highlights.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.modalSection}>
                <h4 className={styles.modalSectionTitle}>
                  {curLang === 'en' ? 'Tech Stack' : 'Công nghệ sử dụng'}
                </h4>
                <div className={styles.tags}>
                  {selectedProject.tags.map((tag) => (
                    <span key={tag} className={styles.tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
