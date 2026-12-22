'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Lenis from 'lenis';
import { initDevRoomScene, CAMERA_PRESETS } from '@/components/DevRoom3D/buildDevRoomScene';
import { WINDOW_CENTER } from '@/components/DevRoom3D/buildIntroWorld';
import { ROOM_PROJECTS } from '@/components/DevRoom3D/roomProjects';
import { LIFE_PHOTOS, LIFE_THUMBS, PORTRAIT_THUMB, FAMILY_THUMB, thumbOf } from '@/components/DevRoom3D/lifePhotos';
import { getHanoiWeather, isNoelSeason } from '@/components/DevRoom3D/hanoiWeather';
import StoryLoader from './StoryLoader';
import PortfolioIcon from '@/components/Icons/PortfolioIcons';
import styles from './ScrollRoomDemo.module.css';

const WEATHER_ICON = {
  clear: 'moon',
  cloudy: 'cloud',
  fog: 'cloudFog',
  drizzle: 'cloudDrizzle',
  rain: 'cloudRain',
  storm: 'cloudLightning',
  snow: 'snowflake',
};

/** Eyebrow of the window stop follows what is actually happening outside. */
function windowEyebrow(w, noel) {
  if (!w) return 'Ngoài trời lạnh rồi';
  if (noel && w.kind !== 'snow') return 'Ngoài trời đang có “tuyết” Noel';
  return (
    {
      rain: 'Ngoài trời đang mưa',
      storm: 'Ngoài trời đang có giông',
      drizzle: 'Ngoài trời đang mưa phùn',
      fog: 'Ngoài trời sương mù dày',
      snow: 'Ngoài trời đang có tuyết',
      cloudy: 'Ngoài trời nhiều mây',
      clear: 'Đêm nay trời quang',
    }[w.kind] || 'Ngoài trời lạnh rồi'
  );
}

/**
 * Scroll story "Một đêm của Dương":
 * night sky with shooting stars → dive through clouds → sleeping city (live Hanoi weather) → lit window
 * → (seamless) into the room
 * → one short stop per piece of content → outro.
 * world 'intro' poses live in the opening-world coordinates, world 'room' poses in the room's.
 */
const W = WINDOW_CENTER;
const P = CAMERA_PRESETS;

const projectStage = (proj, pos, side) => ({
  id: `p-${proj.id}`,
  world: 'room',
  zone: 'projects',
  group: 'Dự án',
  pos,
  target: [0.35, 1.4, -1.94],
  // portrait phones: step over the office chair so its backrest doesn't fill the frame
  mPos: [0.35 + (pos[0] - 0.35) * 0.45, 1.64, -0.02],
  side,
  project: proj,
  eyebrow: `Màn hình · ${proj.badge.vi}`,
  title: proj.title.vi,
  body: proj.desc.vi,
  chips: proj.metrics.vi,
  tags: proj.tags,
  link: proj.link,
});

const STAGES = [
  // ---------- Opening world ----------
  {
    id: 'sky',
    world: 'intro',
    group: 'Mở đầu',
    pos: [0, 30, 70],
    target: [0, 62, -150],
    reveal: 0,
    side: 'hero',
    eyebrow: 'Portfolio · Nguyễn Hải Dương',
    title: 'Chào, mình là Dương',
    body: 'Full-Stack Dev, đang học để làm BA. Cuộn xuống, mình dẫn bạn về phòng.',
  },
  {
    id: 'stars',
    world: 'intro',
    group: 'Mở đầu',
    pos: [0, 31, 46],
    target: [0, 58, -150],
    reveal: 0,
    side: 'intro',
    eyebrow: 'Đôi dòng về mình',
    title: 'Mình là Nguyễn Hải Dương',
    lines: [
      'Sinh ngày 05/08/2004, đang ở Cầu Giấy, Hà Nội.',
      'Sinh viên năm cuối ĐH Điện Lực · GPA 3.68/4.0.',
      'Làm Business Analyst, có nền tảng Full-Stack.',
      'Và… vẫn đang độc thân.',
    ],
  },
  {
    id: 'dive',
    world: 'intro',
    group: 'Mở đầu',
    pos: [0, 23, 30],
    target: [0, 0, -2],
    reveal: 0,
    side: 'center',
    eyebrow: '',
    title: 'Và ở dưới kia…',
    body: '',
  },
  {
    id: 'town',
    world: 'intro',
    group: 'Mở đầu',
    pos: [0, 6.5, 15],
    target: [0, -0.6, 0],
    reveal: 0,
    side: 'bottom',
    eyebrow: '',
    title: 'Cả thành phố đã ngủ',
    body: 'chỉ còn một ô cửa vẫn sáng đèn.',
    weatherLine: true,
  },
  {
    id: 'window',
    world: 'intro',
    group: 'Mở đầu',
    pos: [0, 1.55, 4.3],
    target: [W.x, W.y, W.z],
    reveal: 0,
    side: 'left',
    eyebrow: 'Ngoài trời đang mưa',
    liveEyebrow: true,
    title: 'Vào trong cho ấm nhé',
    body: 'Cuộn tiếp để bước qua ô cửa.',
  },

  // ---------- Inside the room ----------
  {
    id: 'enter',
    world: 'room',
    group: 'Căn phòng',
    pos: [0.2, 1.55, 2.6],
    target: [-0.2, 1.3, -2.3],
    side: 'left',
    eyebrow: 'Business Analyst · Full-Stack Background',
    title: 'Chào mừng tới phòng mình',
    body: 'Mình là Dương — sinh viên năm cuối CNTT, làm cầu nối giữa bài toán nghiệp vụ và đội ngũ kỹ thuật.',
  },
  {
    id: 'overview',
    world: 'room',
    group: 'Căn phòng',
    ...P.overview,
    side: 'left',
    eyebrow: 'Bản đồ căn phòng',
    title: 'Mỗi góc phòng là một chương',
    body: 'Màn hình kể về dự án, kệ tường giữ kinh nghiệm, dây ảnh là con người mình, bể cá là nơi để liên hệ.',
  },
  projectStage(ROOM_PROJECTS[0], [-0.45, 1.5, 0.15], 'right'),
  projectStage(ROOM_PROJECTS[1], [0.35, 1.62, 0.4], 'left'),
  projectStage(ROOM_PROJECTS[2], [1.15, 1.55, 0.12], 'left'),
  projectStage(ROOM_PROJECTS[3], [0.75, 1.95, 0.45], 'left'),
  {
    id: 'mh',
    world: 'room',
    zone: 'experience',
    group: 'Kinh nghiệm',
    pos: [-0.5, 2.25, 1.95],
    target: [-2.45, 2.2, 0.55],
    side: 'right',
    eyebrow: 'Kệ tường · 10/2025 – 12/2026',
    title: 'MH Solution · Full-Stack & Nghiệp vụ',
    bullets: [
      'Làm việc Onsite tại trụ sở khách hàng để tiếp nhận, làm rõ yêu cầu nghiệp vụ với các phòng ban.',
      'Trình bày tính năng định kỳ, điều chỉnh giải pháp sát vận hành.',
      'Phát triển UI Angular / NG-ZORRO & Java RESTful API.',
    ],
  },
  {
    id: 'zensho',
    world: 'room',
    zone: 'experience',
    group: 'Kinh nghiệm',
    pos: [-0.35, 2.2, -0.15],
    target: [-2.55, 2.2, -0.68],
    side: 'right',
    eyebrow: 'Khung tranh · 07/2025 – 10/2025',
    title: 'Zensho HSC · Thực tập JavaScript',
    body: 'Phát triển hệ thống Workflow cho tập đoàn hơn 10.000 cửa hàng: phê duyệt đa cấp, thông báo tự động & kiểm thử Playwright E2E.',
    chips: ['10.000+ cửa hàng'],
  },
  {
    id: 'skills',
    world: 'room',
    zone: 'experience',
    group: 'Kinh nghiệm',
    pos: [-0.45, 2.15, -0.9],
    target: [-2.55, 2.2, -1.45],
    side: 'right',
    eyebrow: 'Khung tranh · Kỹ năng BA & nền tảng kỹ thuật',
    title: 'Hộp đồ nghề',
    tags: ['Khảo sát yêu cầu', 'Thiết kế Workflow', 'Figma', 'Jira', 'SQL', 'MongoDB', 'Git', 'TypeScript', 'Java', 'Docker', 'AI Agents', 'Playwright E2E'],
  },
  {
    id: 'awards',
    world: 'room',
    zone: 'experience',
    group: 'Kinh nghiệm',
    pos: [-0.3, 2.4, 0.95],
    target: [-2.4, 2.2, 0.75],
    side: 'right',
    eyebrow: 'Kệ tường · Cúp & robot',
    title: 'Những thứ mình tự hào',
    bullets: [
      'Huy chương Đồng Ba Lan (2021) & Giải Nhì Tỉnh Lào Cai (2020) — Robot cứu hộ Arduino.',
      'Học bổng Khuyến khích học tập 4 kỳ liên tiếp — ĐH Điện Lực.',
      'Giải Ba Thành phố (2019) — Game Hướng dẫn Sơ cứu.',
    ],
  },
  {
    id: 'about',
    world: 'room',
    zone: 'about',
    group: 'Về mình',
    ...P.about,
    side: 'left',
    eyebrow: 'Góc áo CR7 · Hồ sơ',
    title: 'Nguyễn Hải Dương',
    body: 'Sinh viên năm cuối CNTT ĐH Điện Lực (tốt nghiệp 03/2027), định hướng Business Analyst với nền tảng Full-Stack.',
    stats: [
      ['3.68/4.0', 'GPA · 4x HB'],
      ['4+', 'Dự án DN'],
    ],
  },
  {
    id: 'life',
    world: 'room',
    zone: 'life',
    group: 'Về mình',
    ...P.life,
    side: 'right',
    eyebrow: 'Dây ảnh · Ngoài công việc',
    title: 'Ngoài giờ, mình là thế này',
    body: 'Vài khoảnh khắc của mình — bấm vào ảnh để xem lớn.',
    photos: true,
  },
  {
    id: 'hobbies',
    world: 'room',
    zone: 'contact',
    group: 'Về mình',
    pos: [0.62, 1.34, -0.3],
    target: [1.74, 1.18, -1.58],
    side: 'left',
    eyebrow: 'Bể cá · Những thứ mình mê',
    title: 'Ngoài code ra thì…',
    hobbies: [
      ['trophy', 'Ronaldo · CR7', 'Fan cứng từ lâu'],
      ['mic', 'HIEUTHUHAI', 'Luôn có trong playlist'],
      ['heart', 'BLACKPINK', 'BLINK từ lâu rồi'],
      ['fish', 'Nuôi cá thuỷ sinh', 'Bể cá kia là của mình'],
      ['utensils', 'Nấu ăn', 'Tự nấu, tự thưởng thức'],
      ['racket', 'Cầu lông · Bóng đá', 'Vận động cuối tuần'],
      ['chess', 'Cờ vua', 'Nghĩ trước vài nước'],
      ['cpu', 'AI & IoT', 'Mày mò cho vui'],
    ],
    facts: ['Cao 175 cm', 'English B1', 'Hướng nội tích cực'],
  },
  {
    id: 'cv',
    world: 'room',
    zone: 'cv',
    group: 'Về mình',
    ...P.cv,
    side: 'right',
    eyebrow: 'Laptop · Hồ sơ ứng tuyển',
    title: 'CV gọn trong một trang',
    body: 'Nếu bạn đang vội, đây là bản tóm tắt đầy đủ nhất.',
    cv: true,
  },
  {
    id: 'chill',
    world: 'room',
    zone: 'music',
    group: 'Về mình',
    pos: [2.35, 1.45, 2.35],
    target: [0.7, 0.55, 0.85],
    side: 'left',
    eyebrow: 'Góc thư giãn',
    title: 'Bật một bản nhạc nhé?',
    body: 'Đĩa than trên bàn trà đang chờ — “Không Thể Say”.',
    music: true,
  },
  {
    id: 'contact',
    world: 'room',
    zone: 'contact',
    group: 'Liên hệ',
    ...P.contact,
    side: 'left',
    eyebrow: 'Bể cá · Liên hệ',
    title: 'Cùng trò chuyện nhé',
    body: 'Nếu bạn đang tìm một BA hiểu cả code lẫn khách hàng, mình luôn sẵn sàng.',
    email: 'duongbill.ba@gmail.com',
  },
  {
    id: 'outro',
    world: 'room',
    group: 'Liên hệ',
    pos: [7.4, 5.4, 7.8],
    target: [-0.4, 1.0, -0.2],
    side: 'center',
    eyebrow: 'Hết vòng tham quan',
    title: 'Cảm ơn bạn đã ghé',
    body: 'Muốn tự khám phá? Vào phòng để xoay, zoom và bấm vào từng đồ vật.',
    cta: true,
  },
];

const FIRST_ROOM = STAGES.findIndex((s) => s.world === 'room');
const ENTER = STAGES[FIRST_ROOM];
const GROUPS = [...new Set(STAGES.map((s) => s.group))].map((g) => ({
  name: g,
  start: STAGES.findIndex((s) => s.group === g),
}));

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const smooth = (t) => t * t * (3 - 2 * t);
/** Hold still near each stage, ease in between. */
const holdEase = (u) => smooth(clamp01((u - 0.16) / 0.68));

const screenPayload = (p) => ({
  id: p.id,
  title: p.title.vi,
  badge: p.badge.vi,
  metrics: p.metrics.vi,
  tags: p.tags,
  image: p.image,
  accent: p.accent,
  url: p.url,
});

export default function ScrollRoomDemo() {
  const hostRef = useRef(null);
  const apiRef = useRef(null);
  const lenisRef = useRef(null);
  const audioRef = useRef(null);
  // One stop = one "stable" viewport height. Phones change innerHeight while the URL bar
  // shows/hides; following that would shift every stop mid-scroll, so we only re-measure
  // on real layout changes (width / orientation).
  const stageHRef = useRef(0);
  const [stageH, setStageH] = useState(0);
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0.2);
  const [lookUsed, setLookUsed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [linesShown, setLinesShown] = useState(0);
  const [weather, setWeather] = useState(null);
  const [noel, setNoel] = useState(false);

  useEffect(() => {
    let alive = true;
    setNoel(isNoelSeason());
    getHanoiWeather().then((w) => alive && setWeather(w));
    return () => {
      alive = false;
    };
  }, []);

  const scrollToStage = useCallback((idx) => {
    const y = idx * (stageHRef.current || window.innerHeight || 800);
    if (lenisRef.current) lenisRef.current.scrollTo(y, { duration: 2.2 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  }, []);

  const toggleMusic = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio('/media/khongthesay.m4a');
      audioRef.current.loop = true;
      audioRef.current.volume = 0.45;
    }
    const a = audioRef.current;
    if (a.paused) {
      a.play()
        .then(() => {
          setPlaying(true);
          apiRef.current?.setMusicPlaying(true);
        })
        .catch(() => {});
    } else {
      a.pause();
      setPlaying(false);
      apiRef.current?.setMusicPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!hostRef.current) return;
    const api = initDevRoomScene(hostRef.current, {
      scrollMode: true,
      withIntro: true,
      lifePhotos: LIFE_THUMBS,
      portraitPhoto: PORTRAIT_THUMB,
      familyPhoto: FAMILY_THUMB,
      onReady: () => setReady(true),
      onProgress: (p) => setLoadProgress((v) => Math.max(v, p)),
      onLookAround: () => setLookUsed(true),
      onSelectZone: (zone) => {
        if (zone === 'music') {
          toggleMusic();
          return;
        }
        const idx = STAGES.findIndex((s) => s.zone === zone);
        if (idx >= 0) scrollToStage(idx);
      },
    });
    apiRef.current = api;

    let lastIdx = -1;
    let lastShown = -1;
    let monitorProject = null;
    const handoffPos = () => [W.x, W.y, W.z + api.introHandoffDistance()];
    let measuredW = 0;
    const measure = () => {
      const w = window.innerWidth;
      const h = window.innerHeight || document.documentElement.clientHeight || 800;
      const prev = stageHRef.current;
      // ignore URL-bar jitter (small height-only changes)
      if (prev && w === measuredW && Math.abs(h - prev) < 160) return;
      measuredW = w;
      stageHRef.current = h;
      setStageH(h);
    };
    measure();
    const vh = () => stageHRef.current || 800;

    const update = (scrollY, instant = false) => {
      const p = Math.min(STAGES.length - 1, Math.max(0, scrollY / vh() || 0));
      const i = Math.min(Math.floor(p), STAGES.length - 2);
      const a = STAGES[i];
      const b = STAGES[i + 1];
      const u = p - i;

      if (a.world === 'intro' && b.world === 'intro') {
        const t = holdEase(u);
        api.setIntroState({
          active: true,
          pos: lerp3(a.pos, b.pos, t),
          target: lerp3(a.target, b.target, t),
          rain: 1,
          reveal: lerp(a.reveal, b.reveal, t),
          instant,
        });
        api.setCameraGoal(ENTER.pos, ENTER.target, true);
      } else if (a.world === 'intro') {
        // Push through the window: the glass fills the screen, the rain clears, then the room takes over.
        const t = smooth(clamp01((u - 0.1) / 0.55));
        if (u < 0.68) {
          api.setIntroState({
            active: true,
            pos: lerp3(a.pos, handoffPos(), t),
            target: [W.x, W.y, W.z],
            rain: 1 - smooth(clamp01((t - 0.35) / 0.6)),
            instant,
          });
          api.setCameraGoal(ENTER.pos, ENTER.target, true);
        } else {
          api.setIntroState({ active: false, pos: handoffPos(), target: [W.x, W.y, W.z], rain: 0, instant });
          const t2 = smooth(clamp01((u - 0.68) / 0.32)) * 0.25; // tiny step into the room
          api.setCameraGoal(lerp3(ENTER.pos, [0.2, 1.5, 2.2], t2), ENTER.target, instant);
        }
      } else {
        api.setIntroState({ active: false, pos: handoffPos(), target: [W.x, W.y, W.z], rain: 0 });
        const t = holdEase(u);
        const portrait = window.innerWidth / window.innerHeight < 0.85;
        const pa = portrait && a.mPos ? a.mPos : a.pos;
        const pb = portrait && b.mPos ? b.mPos : b.pos;
        api.setCameraGoal(lerp3(pa, pb, t), lerp3(a.target, b.target, t), instant);
      }

      // Intro lines appear one by one while scrolling into their stop
      const L = STAGES.findIndex((st) => st.lines);
      const n = STAGES[L].lines.length;
      const shown = Math.ceil(clamp01((p - (L - 0.55)) / 0.5) * n);
      if (shown !== lastShown) {
        lastShown = shown;
        setLinesShown(shown);
      }

      const idx = Math.round(p);
      if (idx !== lastIdx) {
        lastIdx = idx;
        setActive(idx);
        const st = STAGES[idx];
        api.setHighlight(st.world === 'room' && st.zone && st.id !== 'overview' ? st.zone : null);
        const proj = st.project || null;
        if (proj !== monitorProject) {
          monitorProject = proj;
          api.setMonitorProject(proj ? screenPayload(proj) : null);
        }
      }
    };

    const params = new URLSearchParams(window.location.search);
    // Static preview of one stop without scrolling (for screenshots): /?preview=7
    const preview = params.get('preview');
    if (preview !== null) {
      update(Number(preview) * vh(), true);
      return () => api.dispose();
    }

    // Deep link to a stop: /?stage=7 (handy for sharing a chapter)
    const deep = Number(params.get('stage'));
    if (Number.isFinite(deep) && deep > 0) {
      window.scrollTo(0, Math.min(deep, STAGES.length - 1) * vh());
    }

    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const lenis = isTouch ? null : new Lenis({ lerp: 0.075, wheelMultiplier: 0.9 });
    lenisRef.current = lenis;
    let raf = 0;
    const loop = (time) => {
      lenis?.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onScroll = () => update(window.scrollY);
    if (lenis) lenis.on('scroll', ({ scroll }) => update(scroll));
    else window.addEventListener('scroll', onScroll, { passive: true });
    const onResize = () => {
      measure();
      update(window.scrollY);
    };
    window.addEventListener('resize', onResize);
    update(window.scrollY, true);

    return () => {
      cancelAnimationFrame(raf);
      lenis?.destroy();
      lenisRef.current = null;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      audioRef.current?.pause();
      audioRef.current = null;
      api.dispose();
      apiRef.current = null;
    };
  }, [scrollToStage, toggleMusic]);

  const activeGroup = STAGES[active]?.group;
  const inIntro = STAGES[active]?.world === 'intro';

  return (
    <div className={styles.page}>
      <div ref={hostRef} className={styles.canvasHost} />

      <StoryLoader progress={loadProgress} done={ready} />

      <header className={styles.topBar}>
        <Link href="/" className={styles.brand}>
          <span className={styles.brandName}>
            Duong<span className={styles.accent}>Bill</span>
          </span>
        </Link>
        <div className={styles.topActions}>
          {inIntro && (
            <button type="button" className={styles.ghostBtn} onClick={() => scrollToStage(FIRST_ROOM)}>
              Bỏ qua mở đầu ↓
            </button>
          )}
          <Link href="/cv" className={styles.ghostBtn}>
            Xem CV nhanh
          </Link>
        </div>
      </header>

      {/* Story cards: only the active stage is visible */}
      <div className={styles.cards}>
        {STAGES.map((s, i) => {
          const on = i === active;
          const tab = on ? 0 : -1;
          return (
            <article
              key={s.id}
              className={`${styles.card} ${styles[`side_${s.side}`]} ${on ? styles.cardVisible : ''}`}
              aria-hidden={!on}
              style={s.project ? { '--proj': s.project.accent } : undefined}
            >
              {s.eyebrow && (
                <span className={styles.eyebrow}>{s.liveEyebrow ? windowEyebrow(weather, noel) : s.eyebrow}</span>
              )}
              {i === 0 ? <h1 className={styles.title}>{s.title}</h1> : <h2 className={styles.title}>{s.title}</h2>}
              {s.body && <p className={styles.body}>{s.body}</p>}
              {s.weatherLine && weather?.live && (
                <p className={styles.weatherLine}>
                  <span aria-hidden="true">
                    <PortfolioIcon name={WEATHER_ICON[weather.kind] || 'cloud'} size={15} />
                  </span>
                  Hà Nội lúc này · {weather.temp}°C · {weather.label}
                  {noel && weather.kind !== 'snow' && <em> (tuyết là mình thêm cho Noel thôi)</em>}
                </p>
              )}
              {s.lines && (
                <ul className={styles.introLines}>
                  {s.lines.map((l, k) => (
                    <li key={l} className={k < linesShown ? styles.lineOn : ''}>
                      {l}
                    </li>
                  ))}
                </ul>
              )}
              {s.bullets && (
                <ul className={styles.bullets}>
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {s.chips && (
                <div className={styles.chips}>
                  {s.chips.map((c) => (
                    <span key={c} className={styles.chip}>
                      {c}
                    </span>
                  ))}
                </div>
              )}
              {s.tags && (
                <div className={styles.tags}>
                  {s.tags.map((t) => (
                    <span key={t} className={styles.tag}>
                      {t}
                    </span>
                  ))}
                </div>
              )}
              {s.stats && (
                <div className={styles.stats}>
                  {s.stats.map(([v, l]) => (
                    <div key={l} className={styles.stat}>
                      <strong>{v}</strong>
                      <span>{l}</span>
                    </div>
                  ))}
                </div>
              )}
              {s.hobbies && (
                <ul className={styles.hobbyGrid}>
                  {s.hobbies.map(([icon, name, sub]) => (
                    <li key={name} className={styles.hobby}>
                      <span className={styles.hobbyIcon} aria-hidden="true">
                        <PortfolioIcon name={icon} size={16} />
                      </span>
                      <span className={styles.hobbyText}>
                        <strong>{name}</strong>
                        <small>{sub}</small>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {s.facts && (
                <div className={styles.tags}>
                  {s.facts.map((t) => (
                    <span key={t} className={styles.tag}>
                      {t}
                    </span>
                  ))}
                </div>
              )}
              {s.photos && (
                <div className={styles.photoStrip}>
                  {LIFE_PHOTOS.slice(0, 6).map((src) => (
                    <a key={src} href={src} target="_blank" rel="noopener noreferrer" tabIndex={tab} className={styles.photo}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={thumbOf(src)} alt="" loading="lazy" decoding="async" />
                    </a>
                  ))}
                </div>
              )}
              {s.link && (
                <a href={s.link} target="_blank" rel="noopener noreferrer" tabIndex={tab} className={styles.ghostBtn}>
                  Mở trực tiếp ↗
                </a>
              )}
              {s.cv && (
                <a
                  href="/uploads/cv_nguyenhaiduong_BA_0985082004.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={tab}
                  className={styles.primaryBtn}
                >
                  Tải CV BA ↗
                </a>
              )}
              {s.music && (
                <button type="button" onClick={toggleMusic} tabIndex={tab} className={styles.primaryBtn}>
                  {playing ? '❚❚ Tạm dừng' : '▶ Bật nhạc'}
                </button>
              )}
              {s.email && (
                <a href={`mailto:${s.email}`} className={styles.primaryBtn} tabIndex={tab}>
                  {s.email}
                </a>
              )}
              {s.cta && (
                <div className={styles.ctaRow}>
                  <Link href="/room" className={styles.primaryBtn} tabIndex={tab}>
                    Vào phòng 3D →
                  </Link>
                  <Link href="/cv" className={styles.ghostBtn} tabIndex={tab}>
                    Xem CV 2D
                  </Link>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Scroll cue on the first screen */}
      <div className={`${styles.lookHint} ${ready && !lookUsed && STAGES[active]?.world === 'room' ? styles.lookHintVisible : ''}`} aria-hidden="true">
        <span className={styles.lookHintIcon}>↔</span>
        <span className={styles.lookHintDesk}>Kéo chuột để nhìn quanh phòng</span>
        <span className={styles.lookHintTouch}>Vuốt ngang để nhìn quanh</span>
      </div>

      <div className={`${styles.scrollCue} ${active === 0 && ready ? styles.scrollCueVisible : ''}`} aria-hidden="true">
        <span className={styles.mouse}>
          <i />
        </span>
        Cuộn để bắt đầu
      </div>

      {/* Chapter rail: one entry per chapter, a progress tick per stop */}
      <nav className={styles.rail} aria-label="Các chương">
        {GROUPS.map((g) => {
          const stops = STAGES.filter((s) => s.group === g.name).length;
          const isOn = g.name === activeGroup;
          return (
            <button
              key={g.name}
              type="button"
              onClick={() => scrollToStage(g.start)}
              className={`${styles.railItem} ${isOn ? styles.railItemActive : ''}`}
              aria-current={isOn ? 'step' : undefined}
            >
              <span className={styles.railLabel}>{g.name}</span>
              <span className={styles.railTicks}>
                {Array.from({ length: stops }).map((_, k) => (
                  <i key={k} className={g.start + k <= active ? styles.tickDone : ''} />
                ))}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Scroll length: one viewport per stop */}
      <div style={{ height: stageH ? STAGES.length * stageH : `${STAGES.length * 100}vh` }} aria-hidden="true" />
    </div>
  );
}
