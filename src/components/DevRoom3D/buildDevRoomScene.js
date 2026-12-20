import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * Full Cozy Developer Bedroom Diorama (5.6m x 5.6m)
 * Centered around the user's real desk setup + full bedroom furnishings.
 */
export const CAMERA_PRESETS = {
  overview: {
    pos: [5.4, 4.35, 5.75],
    target: [-0.55, 1.08, -0.1],
  },
  projects: {
    pos: [0.35, 1.62, 0.45],
    target: [0.35, 1.42, -1.78],
  },
  cv: {
    pos: [-0.25, 1.65, 0.55],
    target: [-0.72, 1.15, -1.35],
  },
  about: {
    pos: [0.55, 2.2, 0.75],
    target: [0.22, 2.02, -2.25],
  },
  experience: {
    pos: [0.15, 2.35, 0.55],
    target: [-2.45, 2.2, 0.35],
  },
  contact: {
    pos: [0.52, 1.52, -0.78],
    target: [1.72, 1.2, -1.56],
  },
};

export const HOTSPOT_ANCHORS = {
  projects: new THREE.Vector3(0.38, 1.88, -1.78),
  cv: new THREE.Vector3(-0.82, 1.52, -1.35),
  about: new THREE.Vector3(0.22, 2.62, -2.18),
  experience: new THREE.Vector3(-2.38, 2.68, 0.45),
  contact: new THREE.Vector3(1.74, 1.66, -1.56),
  music: new THREE.Vector3(1.26, 0.88, 0.66),
};

/* ---------- High-Craft Procedural Canvas Textures ---------- */

function createPlasterTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  // Uniform warm greige plaster (seamless when tiled — zero horizontal seam!)
  ctx.fillStyle = '#bab3a7';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1 + Math.random() * 2.2;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,250,240,0.032)' : 'rgba(40,35,28,0.032)';
    ctx.fillRect(x, y, r, r);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4e3624';
  ctx.fillRect(0, 0, 1024, 1024);

  const planks = 12;
  const ph = 1024 / planks;
  const tones = ['#6a4930', '#5e402a', '#745136', '#583b26', '#67462e'];
  for (let i = 0; i < planks; i++) {
    ctx.fillStyle = tones[i % tones.length];
    ctx.fillRect(0, i * ph + 1, 1024, ph - 2);
    // Plank vertical joint
    const jointX = ((i * 317) % 720) + 140;
    ctx.fillStyle = 'rgba(25,14,8,0.42)';
    ctx.fillRect(jointX, i * ph, 2, ph);
    ctx.fillRect(0, i * ph, 1024, 2);

    // Soft wood grain lines
    ctx.strokeStyle = 'rgba(255,220,180,0.06)';
    ctx.lineWidth = 1.5;
    for (let g = 0; g < 6; g++) {
      const gy = i * ph + 10 + g * 12;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(320, gy + 4, 680, gy - 4, 1024, gy);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDeskWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9c714c';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 95; i++) {
    const y = (i / 95) * 512;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(65,38,18,0.12)' : 'rgba(255,220,175,0.09)';
    ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + (i % 4) - 2, 340, y - (i % 4) + 2, 512, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWovenRugTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#252d3d';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven diamond motif
  ctx.strokeStyle = 'rgba(226, 214, 195, 0.18)';
  ctx.lineWidth = 3;
  for (let y = 32; y < 512; y += 64) {
    for (let x = 32; x < 512; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y - 22);
      ctx.lineTo(x + 22, y);
      ctx.lineTo(x, y + 22);
      ctx.lineTo(x - 22, y);
      ctx.closePath();
      ctx.stroke();
    }
  }
  // Border trim
  ctx.strokeStyle = 'rgba(245, 208, 138, 0.35)';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 476, 476);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPatchworkMatTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 1024, 512);

  const cols = 8;
  const rows = 4;
  const tw = 1024 / cols;
  const th = 512 / rows;
  const palette = ['#2a232b', '#1f3a34', '#4a2525', '#3d3321', '#222b3d', '#3a2433', '#23382c', '#3d281f'];

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = col * tw;
      const y = r * th;
      ctx.fillStyle = palette[(r * 3 + col) % palette.length];
      ctx.beginPath();
      ctx.roundRect(x + 5, y + 5, tw - 10, th - 10, 14);
      ctx.fill();

      const cx = x + tw / 2;
      const cy = y + th / 2;
      const kind = (r + col) % 3;

      if (kind === 0) {
        const petalCols = ['#f472b6', '#fbbf24', '#f87171', '#60a5fa', '#e2e8f0'];
        ctx.fillStyle = petalCols[(r * 5 + col) % petalCols.length];
        for (let a = 0; a < 6; a++) {
          const ang = (a / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * 20, cy + Math.sin(ang) * 20, 14, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(cx, cy, 13, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 1) {
        const catCol = (r + col) % 2 === 0 ? '#111827' : '#fef3c7';
        ctx.fillStyle = catCol;
        ctx.beginPath();
        ctx.arc(cx, cy + 8, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx - 22, cy - 8);
        ctx.lineTo(cx - 14, cy - 30);
        ctx.lineTo(cx - 2, cy - 14);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx + 22, cy - 8);
        ctx.lineTo(cx + 14, cy - 30);
        ctx.lineTo(cx + 2, cy - 14);
        ctx.fill();
        ctx.fillStyle = catCol === '#111827' ? '#fde047' : '#111827';
        ctx.beginPath();
        ctx.arc(cx - 9, cy + 5, 4, 0, Math.PI * 2);
        ctx.arc(cx + 9, cy + 5, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(cx, cy, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMainMonitorCatTexture() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 380;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 640, 380);
  bg.addColorStop(0, '#2a211c');
  bg.addColorStop(0.55, '#3b2c23');
  bg.addColorStop(1, '#1d1613');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 380);

  const cx = 370;
  const cy = 225;
  const glow = ctx.createRadialGradient(cx, cy - 20, 30, cx, cy, 220);
  glow.addColorStop(0, 'rgba(253, 186, 116, 0.35)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 640, 380);

  // Ears
  ctx.fillStyle = '#d98a54';
  ctx.beginPath();
  ctx.moveTo(cx - 105, cy - 75);
  ctx.lineTo(cx - 135, cy - 175);
  ctx.lineTo(cx - 30, cy - 115);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 105, cy - 75);
  ctx.lineTo(cx + 135, cy - 175);
  ctx.lineTo(cx + 30, cy - 115);
  ctx.fill();

  ctx.fillStyle = '#f5b895';
  ctx.beginPath();
  ctx.moveTo(cx - 95, cy - 82);
  ctx.lineTo(cx - 116, cy - 150);
  ctx.lineTo(cx - 46, cy - 108);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 95, cy - 82);
  ctx.lineTo(cx + 116, cy - 150);
  ctx.lineTo(cx + 46, cy - 108);
  ctx.fill();

  const headGrad = ctx.createRadialGradient(cx, cy - 10, 20, cx, cy + 10, 150);
  headGrad.addColorStop(0, '#fde2c4');
  headGrad.addColorStop(0.55, '#e8a26d');
  headGrad.addColorStop(1, '#c67542');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, 138, 128, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(130, 65, 25, 0.45)';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  [-28, 0, 28].forEach((dx) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy - 105);
    ctx.lineTo(cx + dx * 0.65, cy - 68);
    ctx.stroke();
  });

  [-48, 48].forEach((dx) => {
    ctx.fillStyle = '#291a10';
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy - 10, 24, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a37b45';
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy - 10, 20, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f0a07';
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy - 10, 12, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + dx - 6, cy - 17, 5.5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#f28b82';
  ctx.beginPath();
  ctx.moveTo(cx - 14, cy + 28);
  ctx.lineTo(cx + 14, cy + 28);
  ctx.lineTo(cx, cy + 44);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,245,235,0.75)';
  ctx.lineWidth = 2.2;
  [-1, 1].forEach((dir) => {
    [-8, 6, 20].forEach((dy) => {
      ctx.beginPath();
      ctx.moveTo(cx + dir * 48, cy + 42 + dy * 0.4);
      ctx.lineTo(cx + dir * 155, cy + 36 + dy * 1.4);
      ctx.stroke();
    });
  });

  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('DUONGBILL · PROJECTS', 22, 34);

  ctx.fillStyle = 'rgba(15, 20, 32, 0.84)';
  ctx.fillRect(0, 352, 640, 28);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = ['#38bdf8', '#34d399', '#fbbf24', '#f472b6', '#a78bfa', '#e2e8f0'][i];
    ctx.beginPath();
    ctx.roundRect(245 + i * 26, 359, 14, 14, 3);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLaptopTexture() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 400;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const draw = (avatarImg) => {
    // Dark PDF Viewer chrome
    ctx.fillStyle = '#1e2430';
    ctx.fillRect(0, 0, 640, 400);

    // Top PDF toolbar
    ctx.fillStyle = '#11151f';
    ctx.fillRect(0, 0, 640, 32);
    ['#ef4444', '#f59e0b', '#10b981'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(16 + i * 14, 16, 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('cv_nguyenhaiduong_BA_0985082004.pdf', 68, 20);
    ctx.fillStyle = '#34d399';
    ctx.fillText('1 / 1  ·  100%', 532, 20);

    // Crisp White A4 Resume Paper centered in viewer!
    const px = 96;
    const py = 44;
    const pw = 448;
    const ph = 344;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 16;
    ctx.fillRect(px, py, pw, ph);
    ctx.shadowBlur = 0;

    // Header: Avatar + Name + BA Title + Contact
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(px + 20, py + 16, 52, 62);
    if (avatarImg) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(px + 20, py + 16, 52, 62);
      ctx.clip();
      ctx.drawImage(avatarImg, px + 18, py + 16, 56, 66);
      ctx.restore();
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('NGUYỄN HẢI DƯƠNG', px + 84, py + 38);
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('BUSINESS ANALYST', px + 84, py + 56);

    ctx.fillStyle = '#475569';
    ctx.font = '9px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('+84 985082004', px + pw - 20, py + 32);
    ctx.fillText('duongbill.ba@gmail.com', px + pw - 20, py + 45);
    ctx.fillText('duongbill.fun · Hà Nội', px + pw - 20, py + 58);
    ctx.textAlign = 'left';

    // Divider
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 20, py + 86, pw - 40, 1);

    // Section 1: Mục tiêu
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('◈ Mục tiêu', px + 20, py + 104);
    ctx.fillStyle = '#475569';
    ctx.font = '8.5px sans-serif';
    ctx.fillText('Sinh viên năm cuối CNTT với nền tảng Full-Stack thực chiến, tư duy logic hệ thống', px + 20, py + 118);
    ctx.fillText('làm cầu nối hiệu quả giữa khách hàng và đội ngũ phát triển.', px + 20, py + 130);

    // Section 2: Kinh nghiệm làm việc
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('◈ Kinh nghiệm làm việc', px + 20, py + 152);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText('• MH Solution (10/2025 – 12/2026) — Lập trình viên Full-Stack', px + 20, py + 167);
    ctx.fillStyle = '#475569';
    ctx.font = '8.2px sans-serif';
    ctx.fillText('  – VHT (6 TV): Làm việc Onsite tại trụ sở khách hàng làm rõ yêu cầu nghiệp vụ.', px + 20, py + 180);
    ctx.fillText('  – T&Q (3 TV): Demo tính năng định kỳ, phân quyền KYC, ví trả phí & Audit Log.', px + 20, py + 192);
    ctx.fillText('  – VP Trung ương (5 TV): Quy trình thẩm định & phê duyệt đa cấp.', px + 20, py + 204);

    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText('• Zensho HSC (07/2025 – 10/2025) — Workflow 10.000+ cửa hàng', px + 20, py + 220);
    ctx.fillStyle = '#475569';
    ctx.font = '8.2px sans-serif';
    ctx.fillText('  – Luồng phê duyệt đa cấp, thông báo tự động & Playwright E2E Testing.', px + 20, py + 232);

    // Bottom 2-column grid: Học vấn & Kỹ năng
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(px + 20, py + 244, pw - 40, 1);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 9.5px sans-serif';
    ctx.fillText('◈ Học vấn & Thành tích', px + 20, py + 260);
    ctx.fillStyle = '#334155';
    ctx.font = '8.2px sans-serif';
    ctx.fillText('ĐH Điện Lực · GPA: 3.68 / 4.0', px + 20, py + 275);
    ctx.fillText('4 kỳ Học bổng liên tiếp', px + 20, py + 288);
    ctx.fillText('HCĐ Ba Lan (2021) · Giải Nhì Tỉnh', px + 20, py + 301);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 9.5px sans-serif';
    ctx.fillText('◈ Kỹ năng BA & Công cụ', px + 235, py + 260);
    ctx.fillStyle = '#334155';
    ctx.font = '8.2px sans-serif';
    ctx.fillText('BA/SA: Khảo sát, Workflow, Kiểm thử', px + 235, py + 275);
    ctx.fillText('Figma · Jira · SQL · Git/GitHub', px + 235, py + 288);
    ctx.fillText('JS/TS · Java · Docker · AI Agents', px + 235, py + 301);

    // Subtle highlight badge at bottom of viewer
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(px + 135, py + 314, 178, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CLICK LAPTOP TO DOWNLOAD', px + pw / 2, py + 327);
    ctx.textAlign = 'left';

    tex.needsUpdate = true;
  };

  draw(null);
  const avatar = new Image();
  avatar.crossOrigin = 'anonymous';
  avatar.onload = () => draw(avatar);
  avatar.src = '/media/profile/anhbia.png';

  return tex;
}

function createDuongJerseyTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, 256, 320);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let x = 0; x < 256; x += 24) ctx.fillRect(x, 0, 12, 320);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(76, 0, 104, 16);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('#DUONG', 128, 102);
  ctx.font = 'bold 148px sans-serif';
  ctx.fillText('7', 128, 252);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWallArtTexture(variant) {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 420;
  const ctx = c.getContext('2d');

  // Gallery cream mat border
  ctx.fillStyle = '#f4efe6';
  ctx.fillRect(0, 0, 320, 420);

  // Inner editorial art print
  ctx.fillStyle = '#121622';
  ctx.fillRect(22, 22, 276, 376);

  if (variant === 'ba') {
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('CAREER FOCUS · 2026', 40, 62);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('BUSINESS', 40, 104);
    ctx.fillText('ANALYST', 40, 138);

    // Minimalist BPMN / Workflow diagram nodes
    const steps = [
      { y: 174, label: '01 · Elicit Requirements', col: '#38bdf8' },
      { y: 228, label: '02 · Workflow & BPMN', col: '#a78bfa' },
      { y: 282, label: '03 · Figma & SQL Data', col: '#34d399' },
      { y: 336, label: '04 · UAT & Delivery', col: '#fbbf24' },
    ];
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 190);
    ctx.lineTo(64, 348);
    ctx.stroke();

    steps.forEach((s) => {
      ctx.fillStyle = '#1c2333';
      ctx.strokeStyle = s.col + '88';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(42, s.y, 236, 36, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = s.col;
      ctx.beginPath();
      ctx.arc(58, s.y + 18, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(s.label, 72, s.y + 22);
    });
  } else {
    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('EXPERIENCE TIMELINE', 40, 62);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('JOURNEY', 40, 98);

    const items = [
      { y: 138, org: 'MH Solution', sub: 'Onsite VHT · T&Q · VP TW', tag: '10/25–12/26', col: '#38bdf8' },
      { y: 222, org: 'Zensho HSC', sub: '10,000+ Stores Workflow', tag: '07/25–10/25', col: '#fbbf24' },
      { y: 306, org: 'EPU · IT Eng.', sub: 'GPA 3.68/4.0 · 4x HB', tag: 'Grad 03/27', col: '#34d399' },
    ];
    items.forEach((it) => {
      ctx.fillStyle = '#1c2333';
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(40, it.y, 240, 68, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = it.col;
      ctx.font = 'bold 11px monospace';
      ctx.fillText(it.tag, 54, it.y + 20);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(it.org, 54, it.y + 40);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px sans-serif';
      ctx.fillText(it.sub, 54, it.y + 57);
    });
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClockCanvas() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  function update() {
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 256, 128);
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${hh}:${mm}`, 128, 56);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('24°C  ·  HANOI', 128, 104);
    tex.needsUpdate = true;
  }
  update();
  return { tex, update };
}

function createVinylTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0b0c10';
  ctx.fillRect(0, 0, 256, 256);

  // Glossy concentric vinyl grooves
  for (let r = 46; r < 124; r += 4) {
    ctx.strokeStyle = r % 8 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Crimson-gold center label
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(128, 128, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Label text + spindle hole
  ctx.fillStyle = '#fef9c3';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KHONG THE', 128, 114);
  ctx.fillText('SAY', 128, 148);
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(128, 128, 6, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createChessTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const s = 32;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#f1f5f9' : '#1e293b';
      ctx.fillRect(x * s, y * s, s, s);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRubikFaceTexture(color) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, 0, 128, 128);
  const cols = ['#ef4444', '#22c55e', '#3b82f6', '#eab308', '#f97316', '#f8fafc'];
  for (let r = 0; r < 3; r++) {
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = (r + k) % 2 === 0 ? color : cols[(r * 3 + k) % cols.length];
      ctx.beginPath();
      ctx.roundRect(6 + k * 40, 6 + r * 40, 34, 34, 5);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProjectMonitorTexture(project) {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 380;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const drawOverlay = (img) => {
    // Backdrop
    const bg = ctx.createLinearGradient(0, 0, 640, 380);
    bg.addColorStop(0, '#091020');
    bg.addColorStop(1, '#111827');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 640, 380);

    // Top browser bar
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 640, 32);
    ['#ef4444', '#f59e0b', '#10b981'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(18 + i * 16, 16, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(project.url || `duongbill.fun/projects/${project.id}`, 72, 20);

    if (img) {
      // Draw real project screenshot cleanly in upper-middle area
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(22, 46, 596, 206, 12);
      ctx.clip();
      ctx.drawImage(img, 22, 46, 596, 206);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(22, 46, 596, 206, 12);
      ctx.stroke();
    } else {
      // Sleek stylized architecture preview card
      const accent = project.accent || '#38bdf8';
      ctx.fillStyle = '#0b1426';
      ctx.strokeStyle = accent + '66';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(22, 46, 596, 206, 12);
      ctx.fill();
      ctx.stroke();

      // Badge
      ctx.fillStyle = accent + '26';
      ctx.beginPath();
      ctx.roundRect(42, 66, 150, 26, 6);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.font = 'bold 13px monospace';
      ctx.fillText(project.badge || 'PROJECT', 54, 84);

      // Decorative architecture nodes
      const nodes = project.tags.slice(0, 4);
      nodes.forEach((n, idx) => {
        const nx = 42 + idx * 142;
        ctx.fillStyle = '#162238';
        ctx.strokeStyle = accent + '55';
        ctx.beginPath();
        ctx.roundRect(nx, 114, 128, 56, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(n.slice(0, 12), nx + 14, 148);
      });

      // Metric pills
      (project.metrics || []).forEach((m, idx) => {
        ctx.fillStyle = '#6ee7b7';
        ctx.font = 'bold 16px monospace';
        ctx.fillText(`✦ ${m}`, 42 + idx * 240, 218);
      });
    }

    // Bottom title & stack strip
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(project.title, 24, 294);

    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 14px monospace';
    ctx.fillText((project.metrics || []).join('   ·   '), 24, 324);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(project.tags.join('  /  '), 24, 352);

    tex.needsUpdate = true;
  };

  drawOverlay(null);
  if (project.image) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => drawOverlay(img);
    img.src = project.image;
  }
  return tex;
}

function createCombinedProjectsBoardTexture(images = {}) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 480;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const cards = [
    { id: 'laocaiverse', title: 'LÀO CAI VERSE 3D', metric: '2.480+ Users / 24h · 251 CCU', accent: '#34d399' },
    { id: 'tq', title: 'T&Q REAL ESTATE', metric: '640+ Commits · Next.js + jOOQ', accent: '#60a5fa' },
    { id: 'vht', title: 'VHT ANNUAL PLAN', metric: '470+ Commits · Angular + BPMN', accent: '#818cf8' },
    { id: 'vptw', title: 'THAM MƯU THẨM ĐỊNH', metric: 'VP Trung ương · Phê duyệt', accent: '#fbbf24' },
  ];

  const loaded = {};

  const draw = () => {
    ctx.fillStyle = '#0a0f1d';
    ctx.fillRect(0, 0, 768, 480);

    // Header
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('FEATURED PROJECTS · DUONGBILL', 26, 36);
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('CLICK TO EXPLORE', 618, 36);

    cards.forEach((card, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 24 + col * 366;
      const y = 56 + row * 204;
      const w = 352;
      const h = 188;

      ctx.fillStyle = '#11192c';
      ctx.strokeStyle = card.accent + '66';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 14);
      ctx.fill();
      ctx.stroke();

      const img = loaded[card.id];
      if (img) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x + 12, y + 12, w - 24, 104, 10);
        ctx.clip();
        ctx.drawImage(img, x + 12, y + 12, w - 24, 104);
        ctx.restore();
      } else {
        const g = ctx.createLinearGradient(x + 12, y + 12, x + w - 12, y + 116);
        g.addColorStop(0, card.accent + '44');
        g.addColorStop(1, '#0f172a');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(x + 12, y + 12, w - 24, 104, 10);
        ctx.fill();

        ctx.fillStyle = card.accent;
        ctx.beginPath();
        ctx.arc(x + 54, y + 64, 24, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(card.title, x + 16, y + 144);

      ctx.fillStyle = card.accent;
      ctx.font = 'bold 13px monospace';
      ctx.fillText(card.metric, x + 16, y + 168);
    });

    tex.needsUpdate = true;
  };

  draw();
  Object.entries(images).forEach(([id, src]) => {
    if (!src) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loaded[id] = img;
      draw();
    };
    img.src = src;
  });
  return tex;
}

function tagInteractive(obj, zoneId, projectId = null) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.userData.zone = zoneId;
      if (projectId) child.userData.projectId = projectId;
    }
  });
}

/* ---------- Main Three.js Full Cozy Bedroom Builder ---------- */

export function initDevRoomScene(container, callbacks = {}) {
  const { onSelectZone, onHoverZone, onHotspotsUpdate, embedded = false } = callbacks;

  const scene = new THREE.Scene();
  if (!embedded) {
    scene.background = new THREE.Color('#0c101b');
    scene.fog = new THREE.FogExp2('#0c101b', 0.022);
  }

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;
  const isPortrait = width / height < 0.85;

  const baseFov = embedded ? 35 : 36;
  const camera = new THREE.PerspectiveCamera(isPortrait ? 48 : baseFov, width / height, 0.05, 60);
  if (embedded) {
    camera.position.set(isPortrait ? 8.2 : 7.1, isPortrait ? 6.1 : 5.35, isPortrait ? 8.4 : 7.3);
  } else if (isPortrait) {
    camera.position.set(7.6, 5.8, 8.0);
  } else {
    camera.position.set(...CAMERA_PRESETS.overview.pos);
  }

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: embedded,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.appendChild(renderer.domElement);

  // Soft Studio IBL Environment Map for realistic PBR reflections!
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.22;

  const controls = new OrbitControls(camera, renderer.domElement);
  if (embedded) {
    controls.target.set(0.05, 0.92, -0.15);
    controls.enableZoom = false;
  } else if (isPortrait) {
    controls.target.set(0.05, 1.05, -0.15);
  } else {
    controls.target.set(...CAMERA_PRESETS.overview.target);
  }
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.0;
  controls.maxDistance = 12.5;
  controls.minPolarAngle = Math.PI / 8;
  controls.maxPolarAngle = Math.PI / 2.15;
  controls.minAzimuthAngle = -Math.PI / 10;
  controls.maxAzimuthAngle = Math.PI / 1.75;

  /* ---------- Cinematic Moody Evening Lighting (Rich Contrast, No Washed-Out Walls!) ---------- */
  const hemiLight = new THREE.HemisphereLight('#7a93bd', '#2d1e14', 0.34);
  scene.add(hemiLight);

  // Soft Moonlight Directional Key
  const keyLight = new THREE.DirectionalLight('#ffe4c4', 0.58);
  keyLight.position.set(5.5, 8.5, 5.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 22;
  const sd = 5.2;
  keyLight.shadow.camera.left = -sd;
  keyLight.shadow.camera.right = sd;
  keyLight.shadow.camera.top = sd;
  keyLight.shadow.camera.bottom = -sd;
  keyLight.shadow.bias = -0.0004;
  scene.add(keyLight);

  // 1. Aquarium bright aquatic LED glow (lengthwise along right edge of desk!)
  const aquaLight = new THREE.PointLight('#e8fcd0', 5.2, 5.8, 1.5);
  aquaLight.position.set(1.72, 1.56, -1.56);
  aquaLight.castShadow = true;
  scene.add(aquaLight);

  // 2. Monitor Light Bar warm cone down onto desk mat & keyboard
  const deskBarLight = new THREE.SpotLight('#ffebd2', 5.6, 5.0, Math.PI / 2.5, 0.68, 1.35);
  deskBarLight.position.set(0.35, 1.72, -1.68);
  deskBarLight.target.position.set(0.35, 0.86, -1.08);
  deskBarLight.castShadow = true;
  scene.add(deskBarLight);
  scene.add(deskBarLight.target);

  // 3. Cozy Amber Bedside Lamp glow (casts rich golden gradient across bed & left wall!)
  const bedLampLight = new THREE.PointLight('#ffaa52', 4.6, 6.2, 1.45);
  bedLampLight.position.set(-2.05, 1.45, -1.55);
  bedLampLight.castShadow = true;
  scene.add(bedLampLight);

  // 4. Warm bookshelf LED accent on left wall
  const shelfAccentLight = new THREE.PointLight('#fcd34d', 2.0, 4.0, 1.6);
  shelfAccentLight.position.set(-2.15, 2.38, 0.75);
  scene.add(shelfAccentLight);

  /* ---------- Materials ---------- */
  const plasterMat = new THREE.MeshStandardMaterial({
    map: createPlasterTexture(),
    roughness: 0.9,
    metalness: 0.02,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    map: createFloorWoodTexture(),
    roughness: 0.62,
    metalness: 0.06,
  });
  const deskWoodMat = new THREE.MeshStandardMaterial({
    map: createDeskWoodTexture(),
    roughness: 0.5,
    metalness: 0.06,
  });
  const oakTrimMat = new THREE.MeshStandardMaterial({ color: '#473020', roughness: 0.6 });
  const whiteMoldingMat = new THREE.MeshStandardMaterial({ color: '#e8e4dc', roughness: 0.7 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.38, metalness: 0.65 });
  const matteBlackMat = new THREE.MeshStandardMaterial({ color: '#14161d', roughness: 0.52, metalness: 0.28 });

  const roomGroup = new THREE.Group();
  scene.add(roomGroup);

  /* ---------- 1. FULL BEDROOM DIORAMA SHELL (5.4m x 5.4m) ---------- */
  // Beveled Diorama Base & Floor
  const dioramaBase = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.28, 5.6, 3, 0.04), oakTrimMat);
  dioramaBase.position.set(0, -0.14, 0);
  dioramaBase.receiveShadow = true;
  roomGroup.add(dioramaBase);

  const floorTop = new THREE.Mesh(new RoundedBoxGeometry(5.36, 0.06, 5.36, 2, 0.015), floorMat);
  floorTop.position.set(0, 0.03, 0);
  floorTop.receiveShadow = true;
  roomGroup.add(floorTop);

  // Left Wall (-X)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.35, 5.56), plasterMat);
  leftWall.position.set(-2.68, 1.675, 0);
  leftWall.receiveShadow = true;
  leftWall.castShadow = true;
  roomGroup.add(leftWall);

  // Baseboard molding along Left Wall
  const leftBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 5.36), whiteMoldingMat);
  leftBaseboard.position.set(-2.55, 0.13, 0.05);
  roomGroup.add(leftBaseboard);

  // Back Wall (-Z) with REAL Recessed Window Nook right behind the desk!
  const backLeft = new THREE.Mesh(new THREE.BoxGeometry(2.45, 3.35, 0.24), plasterMat);
  backLeft.position.set(-1.55, 1.675, -2.42);
  backLeft.receiveShadow = true;
  backLeft.castShadow = true;
  roomGroup.add(backLeft);

  const backRight = new THREE.Mesh(new THREE.BoxGeometry(1.98, 3.35, 0.24), plasterMat);
  backRight.position.set(1.75, 1.675, -2.42);
  backRight.receiveShadow = true;
  backRight.castShadow = true;
  roomGroup.add(backRight);

  const backBottom = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.56, 0.24), plasterMat);
  backBottom.position.set(0.22, 0.78, -2.42);
  backBottom.receiveShadow = true;
  roomGroup.add(backBottom);

  const backTop = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.84, 0.24), plasterMat);
  backTop.position.set(0.22, 2.93, -2.42);
  backTop.receiveShadow = true;
  roomGroup.add(backTop);

  // Recessed Window Nook Interior
  const nookBack = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.98, 0.06),
    new THREE.MeshStandardMaterial({ color: '#1b2232', roughness: 0.85 })
  );
  nookBack.position.set(0.22, 2.04, -2.66);
  roomGroup.add(nookBack);

  const nookSill = new THREE.Mesh(new RoundedBoxGeometry(1.14, 0.06, 0.34, 2, 0.015), whiteMoldingMat);
  nookSill.position.set(0.22, 1.57, -2.47);
  nookSill.receiveShadow = true;
  roomGroup.add(nookSill);

  const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(5.36, 0.14, 0.05), whiteMoldingMat);
  backBaseboard.position.set(0.05, 0.13, -2.28);
  roomGroup.add(backBaseboard);

  // Subtle warm LED cove strip along upper back wall
  const wallLedMat = new THREE.MeshStandardMaterial({
    color: '#fde68a',
    emissive: '#fbbf24',
    emissiveIntensity: 1.4,
  });
  const wallLed = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.03, 0.03), wallLedMat);
  wallLed.position.set(0.1, 3.16, -2.29);
  roomGroup.add(wallLed);

  // Cozy Woven Center Rug
  const centerRug = new THREE.Mesh(
    new RoundedBoxGeometry(2.65, 0.025, 2.35, 2, 0.01),
    new THREE.MeshStandardMaterial({ map: createWovenRugTexture(), roughness: 0.96 })
  );
  centerRug.position.set(0.35, 0.072, 0.65);
  centerRug.receiveShadow = true;
  roomGroup.add(centerRug);

  /* ---------- 2. YOUR REAL DESK CORNER (BACK-RIGHT OF BEDROOM) ---------- */
  const deskTop = new THREE.Mesh(new RoundedBoxGeometry(3.25, 0.075, 1.24, 3, 0.018), deskWoodMat);
  deskTop.position.set(0.45, 0.88, -1.62);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  roomGroup.add(deskTop);

  // Desk drawer pedestal on right + metal legs on left
  const drawerUnit = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.82, 1.08, 3, 0.02), matteBlackMat);
  drawerUnit.position.set(1.76, 0.44, -1.62);
  drawerUnit.castShadow = true;
  drawerUnit.receiveShadow = true;
  roomGroup.add(drawerUnit);

  [0.24, 0.5, 0.72].forEach((hy) => {
    const handle = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.02, 0.03, 2, 0.006), deskWoodMat);
    handle.position.set(1.76, hy, -1.07);
    roomGroup.add(handle);
  });

  [
    [-1.08, 0.44, -2.14],
    [-1.08, 0.44, -1.1],
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.84, 0.06), darkMetalMat);
    leg.position.set(lx, ly, lz);
    leg.castShadow = true;
    roomGroup.add(leg);
  });

  // Iconic Patchwork Floral & Cat Desk Mat
  const deskMat = new THREE.Mesh(
    new RoundedBoxGeometry(1.36, 0.014, 0.66, 2, 0.005),
    new THREE.MeshStandardMaterial({ map: createPatchworkMatTexture(), roughness: 0.92 })
  );
  deskMat.position.set(0.44, 0.925, -1.38);
  deskMat.receiveShadow = true;
  roomGroup.add(deskMat);

  /* ---------- ZONE "about": WINDOW NOOK (#DUONG #7 JERSEY + CUTE PLUSHIES) ---------- */
  const aboutGroup = new THREE.Group();
  roomGroup.add(aboutGroup);

  const jerseyBody = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.66, 0.045, 2, 0.015),
    new THREE.MeshStandardMaterial({ map: createDuongJerseyTexture(), roughness: 0.86 })
  );
  jerseyBody.position.set(0.22, 1.9, -2.44);
  jerseyBody.rotation.x = 0.06;
  jerseyBody.castShadow = true;
  aboutGroup.add(jerseyBody);

  const sleeveMat = new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.86 });
  const lSleeve = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.24, 0.04, 2, 0.015), sleeveMat);
  lSleeve.position.set(-0.1, 2.06, -2.42);
  lSleeve.rotation.z = 0.35;
  aboutGroup.add(lSleeve);
  const rSleeve = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.24, 0.04, 2, 0.015), sleeveMat);
  rSleeve.position.set(0.54, 2.06, -2.42);
  rSleeve.rotation.z = -0.35;
  aboutGroup.add(rSleeve);

  // Super Cute Detailed Plushies (Fox, Floppy-Ear Bunny, Big-Eye Frog!)
  const blushMat = new THREE.MeshStandardMaterial({ color: '#fda4af', roughness: 0.85 });
  const creamMat = new THREE.MeshStandardMaterial({ color: '#fffbeb', roughness: 0.9 });
  const eyeDarkMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.1, metalness: 0.1 });
  const sparkleMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  function addCuteEyes(parent, y, z, spacing = 0.046) {
    [-spacing, spacing].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 12), eyeDarkMat);
      eye.position.set(ex, y, z);
      parent.add(eye);
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 8), sparkleMat);
      sp.position.set(ex - 0.006, y + 0.007, z + 0.017);
      parent.add(sp);
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), blushMat);
      blush.scale.set(1.3, 0.7, 0.45);
      blush.position.set(ex * 1.48, y - 0.022, z - 0.006);
      parent.add(blush);
    });
  }

  // 1. Cute Orange Fox Plushie (left)
  const fox = new THREE.Group();
  fox.position.set(-0.08, 1.72, -2.35);
  const foxMat = new THREE.MeshStandardMaterial({ color: '#fb923c', roughness: 0.92 });
  const foxHead = new THREE.Mesh(new THREE.SphereGeometry(0.118, 18, 16), foxMat);
  foxHead.scale.set(1.12, 0.96, 0.98);
  foxHead.position.y = 0.14;
  foxHead.castShadow = true;
  fox.add(foxHead);
  const foxMuzzle = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), creamMat);
  foxMuzzle.scale.set(1.25, 0.72, 0.75);
  foxMuzzle.position.set(0, 0.105, 0.075);
  fox.add(foxMuzzle);
  const foxNose = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), eyeDarkMat);
  foxNose.position.set(0, 0.122, 0.124);
  fox.add(foxNose);
  [-0.078, 0.078].forEach((ex, idx) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.1, 10), foxMat);
    ear.position.set(ex, 0.255, 0);
    ear.rotation.z = idx === 0 ? 0.32 : -0.32;
    fox.add(ear);
    const inEar = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.062, 8), creamMat);
    inEar.position.set(ex, 0.25, 0.016);
    inEar.rotation.z = idx === 0 ? 0.32 : -0.32;
    fox.add(inEar);
  });
  const foxBody = new THREE.Mesh(new THREE.SphereGeometry(0.102, 16, 14), foxMat);
  foxBody.scale.set(1.0, 1.08, 0.9);
  fox.add(foxBody);
  const foxBelly = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), creamMat);
  foxBelly.position.set(0, -0.01, 0.055);
  fox.add(foxBelly);
  addCuteEyes(fox, 0.155, 0.105, 0.048);
  aboutGroup.add(fox);

  // 2. Cute Floppy-Ear Pink Bunny Plushie (right)
  const bunny = new THREE.Group();
  bunny.position.set(0.54, 1.74, -2.34);
  const bunnyMat = new THREE.MeshStandardMaterial({ color: '#fbcfe8', roughness: 0.94 });
  const bunnyHead = new THREE.Mesh(new THREE.SphereGeometry(0.112, 18, 16), bunnyMat);
  bunnyHead.scale.set(1.08, 0.96, 0.96);
  bunnyHead.position.y = 0.14;
  bunnyHead.castShadow = true;
  bunny.add(bunnyHead);
  const bunnyBody = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), bunnyMat);
  bunnyBody.scale.set(1.0, 1.1, 0.9);
  bunny.add(bunnyBody);
  const bunnyNose = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), blushMat);
  bunnyNose.position.set(0, 0.125, 0.108);
  bunny.add(bunnyNose);
  // Cute floppy bunny ears angled outward!
  [-0.095, 0.095].forEach((ex, idx) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), bunnyMat);
    ear.scale.set(0.75, 2.2, 0.55);
    ear.position.set(ex, 0.17, 0);
    ear.rotation.z = idx === 0 ? 0.55 : -0.55;
    bunny.add(ear);
  });
  addCuteEyes(bunny, 0.152, 0.1, 0.044);
  aboutGroup.add(bunny);

  // 3. Cute Big-Eye Green Frog Plushie (sitting on top!)
  const frog = new THREE.Group();
  frog.position.set(0.22, 2.08, -2.4);
  const frogMat = new THREE.MeshStandardMaterial({ color: '#86efac', roughness: 0.9 });
  const frogHead = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 14), frogMat);
  frogHead.scale.set(1.22, 0.86, 0.95);
  frogHead.position.y = 0.12;
  frogHead.castShadow = true;
  frog.add(frogHead);
  const frogBody = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), frogMat);
  frogBody.position.y = 0.01;
  frog.add(frogBody);
  // Signature cute protruding frog eyes on top of head!
  [-0.056, 0.056].forEach((ex) => {
    const bump = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), frogMat);
    bump.position.set(ex, 0.195, 0.02);
    frog.add(bump);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), eyeDarkMat);
    pupil.position.set(ex, 0.2, 0.05);
    frog.add(pupil);
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 8), sparkleMat);
    sp.position.set(ex - 0.006, 0.207, 0.066);
    frog.add(sp);
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), blushMat);
    blush.scale.set(1.3, 0.7, 0.45);
    blush.position.set(ex * 1.45, 0.115, 0.082);
    frog.add(blush);
  });
  aboutGroup.add(frog);

  tagInteractive(aboutGroup, 'about');

  /* ---------- ZONE "projects": MAIN MONITOR + LIGHT BAR + CLOCK + KEYBOARD ---------- */
  const projectsGroup = new THREE.Group();
  roomGroup.add(projectsGroup);

  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(0.35, 1.4, -1.94);
  projectsGroup.add(monitorGroup);

  const monFrame = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.65, 0.04, 2, 0.012), matteBlackMat);
  monFrame.castShadow = true;
  monitorGroup.add(monFrame);

  const catTex = createMainMonitorCatTexture();
  const monScreenMat = new THREE.MeshStandardMaterial({
    map: catTex,
    emissive: '#ffffff',
    emissiveMap: catTex,
    emissiveIntensity: 0.72,
    roughness: 0.22,
  });
  const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.6), monScreenMat);
  monScreen.position.z = 0.022;
  monitorGroup.add(monScreen);

  // Unified Single Wide Framed Project Showcase Board on Back Wall (right of window nook!)
  const boardGroup = new THREE.Group();
  boardGroup.position.set(1.64, 2.24, -2.28);
  const boardFrame = new THREE.Mesh(new RoundedBoxGeometry(1.38, 0.88, 0.04, 2, 0.012), matteBlackMat);
  boardFrame.castShadow = true;
  boardGroup.add(boardFrame);

  const boardTex = createCombinedProjectsBoardTexture({
    laocaiverse: '/media/projects/laocaiverse.jpg',
    tq: '/media/projects/t&q.jpg',
  });
  const boardArt = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.8),
    new THREE.MeshStandardMaterial({
      map: boardTex,
      emissive: '#ffffff',
      emissiveMap: boardTex,
      emissiveIntensity: 0.26,
      roughness: 0.42,
    })
  );
  boardArt.position.z = 0.022;
  boardGroup.add(boardArt);
  tagInteractive(boardGroup, 'projects', 'laocaiverse');
  roomGroup.add(boardGroup);

  // Clip-on Monitor Light Bar
  const lightBarBody = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.58, 16), darkMetalMat);
  lightBarBody.rotation.z = Math.PI / 2;
  lightBarBody.position.set(0, 0.345, 0.04);
  monitorGroup.add(lightBarBody);

  const lightBarStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.01, 0.014),
    new THREE.MeshStandardMaterial({ color: '#fff7ed', emissive: '#ffedd5', emissiveIntensity: 3.0 })
  );
  lightBarStrip.position.set(0, 0.328, 0.045);
  monitorGroup.add(lightBarStrip);

  const monNeck = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.05), darkMetalMat);
  monNeck.position.set(0, -0.34, -0.04);
  monitorGroup.add(monNeck);
  const monBase = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.022, 0.24, 2, 0.008), darkMetalMat);
  monBase.position.set(0, -0.47, 0.02);
  monitorGroup.add(monBase);

  // Live Digital Clock under monitor
  const clockObj = createClockCanvas();
  const clockBody = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.11, 0.075, 2, 0.015), matteBlackMat);
  clockBody.position.set(0.26, 0.98, -1.72);
  clockBody.rotation.y = 0.08;
  clockBody.castShadow = true;
  projectsGroup.add(clockBody);

  const clockFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.23, 0.09),
    new THREE.MeshStandardMaterial({
      map: clockObj.tex,
      emissive: '#ffffff',
      emissiveMap: clockObj.tex,
      emissiveIntensity: 0.9,
    })
  );
  clockFace.position.set(0.262, 0.98, -1.68);
  clockFace.rotation.y = 0.08;
  projectsGroup.add(clockFace);

  // 75% Mechanical Keyboard (Black + Pink Accent Keycaps)
  const kbGroup = new THREE.Group();
  kbGroup.position.set(0.4, 0.945, -1.42);
  kbGroup.rotation.y = 0.04;
  projectsGroup.add(kbGroup);

  const kbCase = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.03, 0.2, 2, 0.008), matteBlackMat);
  kbCase.castShadow = true;
  kbGroup.add(kbCase);

  const darkKeyMat = new THREE.MeshStandardMaterial({ color: '#27272a', roughness: 0.48 });
  const pinkKeyMat = new THREE.MeshStandardMaterial({
    color: '#ec4899',
    emissive: '#db2777',
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });
  for (let r = 0; r < 5; r++) {
    for (let k = 0; k < 14; k++) {
      const isAccent = k >= 12 || (r === 0 && k === 0) || (r === 4 && k >= 10);
      const key = new THREE.Mesh(
        new THREE.BoxGeometry(0.029, 0.015, 0.026),
        isAccent ? pinkKeyMat : darkKeyMat
      );
      key.position.set(-0.228 + k * 0.035, 0.021, -0.068 + r * 0.034);
      kbGroup.add(key);
    }
  }

  // Wireless Gaming Mouse
  const mouse = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 14, 10),
    new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.32 })
  );
  mouse.scale.set(0.85, 0.48, 1.42);
  mouse.position.set(0.86, 0.945, -1.44);
  mouse.castShadow = true;
  projectsGroup.add(mouse);

  // Glasses on desk mat
  const glassesMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7, roughness: 0.25 });
  [-0.08, 0.02].forEach((gx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.005, 8, 20), glassesMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(gx, 0.936, -1.2);
    projectsGroup.add(rim);
  });

  tagInteractive(projectsGroup, 'projects');

  /* ---------- ZONE "cv": ANGLED LEFT LAPTOP + TUMBLER ---------- */
  const cvGroup = new THREE.Group();
  roomGroup.add(cvGroup);

  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.68, 0.93, -1.44);
  laptopGroup.rotation.y = 0.56;
  cvGroup.add(laptopGroup);

  const lapBase = new THREE.Mesh(new RoundedBoxGeometry(0.64, 0.024, 0.44, 2, 0.008), matteBlackMat);
  lapBase.castShadow = true;
  laptopGroup.add(lapBase);

  const sticker = new THREE.Mesh(
    new THREE.CircleGeometry(0.038, 16),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 })
  );
  sticker.rotation.x = -Math.PI / 2;
  sticker.position.set(0.2, 0.014, 0.13);
  laptopGroup.add(sticker);

  const lapLid = new THREE.Group();
  lapLid.position.set(0, 0.012, -0.21);
  lapLid.rotation.x = -0.32;
  laptopGroup.add(lapLid);

  const lidBack = new THREE.Mesh(new RoundedBoxGeometry(0.64, 0.42, 0.018, 2, 0.006), matteBlackMat);
  lidBack.position.set(0, 0.21, 0);
  lidBack.castShadow = true;
  lapLid.add(lidBack);

  const lapTex = createLaptopTexture();
  const lapScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 0.37),
    new THREE.MeshStandardMaterial({
      map: lapTex,
      emissive: '#ffffff',
      emissiveMap: lapTex,
      emissiveIntensity: 0.68,
      roughness: 0.2,
    })
  );
  lapScreen.position.set(0, 0.21, 0.011);
  lapLid.add(lapScreen);

  // Insulated Tumbler Bottle
  const tumbler = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.068, 0.26, 18),
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.3, metalness: 0.45 })
  );
  tumbler.position.set(-0.96, 1.05, -1.12);
  tumbler.castShadow = true;
  cvGroup.add(tumbler);

  tagInteractive(cvGroup, 'cv');

  /* ---------- ZONE "contact": LENGTHWISE PLANTED AQUASCAPE + RUBIK'S CUBE ---------- */
  const contactGroup = new THREE.Group();
  roomGroup.add(contactGroup);

  // Placed LENGTHWISE along the right edge of the desk (long viewing face toward user on the left!)
  const tankGroup = new THREE.Group();
  tankGroup.position.set(1.74, 1.15, -1.58);
  tankGroup.rotation.y = -Math.PI / 2; // Local +Z faces left (toward user), local X runs back(-X) to front(+X)
  contactGroup.add(tankGroup);

  const tankL = 1.02;
  const tankH = 0.44;
  const tankW = 0.48;

  // Golden natural river sand substrate + dark aquasoil in back-left corner
  const sand = new THREE.Mesh(
    new THREE.BoxGeometry(tankL - 0.03, 0.065, tankW - 0.03),
    new THREE.MeshStandardMaterial({ color: '#cfa352', roughness: 0.96 })
  );
  sand.position.set(0, -tankH / 2 + 0.035, 0);
  sand.receiveShadow = true;
  tankGroup.add(sand);

  const backSoil = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.055, 0.16),
    new THREE.MeshStandardMaterial({ color: '#26201c', roughness: 0.98 })
  );
  backSoil.position.set(-0.26, -tankH / 2 + 0.05, -0.14);
  tankGroup.add(backSoil);

  // Black background panel on the far wall (-Z in local space) so plants & driftwood POP!
  const backFilm = new THREE.Mesh(
    new THREE.PlaneGeometry(tankL - 0.01, tankH - 0.01),
    new THREE.MeshStandardMaterial({ color: '#0c1014', roughness: 0.85, side: THREE.DoubleSide })
  );
  backFilm.position.set(0, 0, -tankW / 2 + 0.008);
  tankGroup.add(backFilm);

  // Crystal-clear water volume
  const water = new THREE.Mesh(
    new THREE.BoxGeometry(tankL - 0.025, tankH - 0.09, tankW - 0.025),
    new THREE.MeshPhysicalMaterial({
      color: '#d9f99d',
      transparent: true,
      opacity: 0.15,
      roughness: 0.08,
    })
  );
  water.position.y = 0.01;
  tankGroup.add(water);

  // Rimless Glass Walls
  const glassBox = new THREE.Mesh(
    new THREE.BoxGeometry(tankL, tankH, tankW),
    new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.14,
      roughness: 0.04,
      metalness: 0.1,
      side: THREE.DoubleSide,
    })
  );
  tankGroup.add(glassBox);

  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(tankL + 0.004, tankH + 0.004, tankW + 0.004)),
    new THREE.LineBasicMaterial({ color: '#e2e8f0', transparent: true, opacity: 0.55 })
  );
  tankGroup.add(edges);

  // Overhead Aluminum LED Bar (running lengthwise!)
  const ledBar = new THREE.Mesh(
    new RoundedBoxGeometry(tankL - 0.04, 0.028, 0.085, 2, 0.01),
    new THREE.MeshStandardMaterial({ color: '#d4d4d8', metalness: 0.88, roughness: 0.18 })
  );
  ledBar.position.set(0, tankH / 2 + 0.075, 0);
  tankGroup.add(ledBar);

  const ledGlow = new THREE.Mesh(
    new THREE.BoxGeometry(tankL - 0.08, 0.012, 0.055),
    new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fefce8', emissiveIntensity: 3.8 })
  );
  ledGlow.position.set(0, tankH / 2 + 0.058, 0);
  tankGroup.add(ledGlow);

  [-tankL / 2 + 0.01, tankL / 2 - 0.01].forEach((sx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.09, 0.03), darkMetalMat);
    leg.position.set(sx, tankH / 2 + 0.03, 0);
    tankGroup.add(leg);
  });

  // ICONIC CENTERPIECE: Dark Gnarled Driftwood Cave Arch with Twin Tips Emerging Above Water!
  const woodDarkMat = new THREE.MeshStandardMaterial({ color: '#452b18', roughness: 0.92 });
  const woodTipMat = new THREE.MeshStandardMaterial({ color: '#9c7858', roughness: 0.88 }); // Dry tips above water!

  // Left angled root leg of cave
  const leftRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 0.36, 7), woodDarkMat);
  leftRoot.position.set(-0.14, -0.02, -0.02);
  leftRoot.rotation.z = -0.42;
  leftRoot.rotation.x = 0.08;
  tankGroup.add(leftRoot);

  // Inner left pillar
  const midLeftRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.32, 7), woodDarkMat);
  midLeftRoot.position.set(-0.04, -0.03, -0.05);
  midLeftRoot.rotation.z = -0.15;
  tankGroup.add(midLeftRoot);

  // Right angled root leg of cave (forming the central cave opening!)
  const rightRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.085, 0.38, 7), woodDarkMat);
  rightRoot.position.set(0.14, -0.02, 0.01);
  rightRoot.rotation.z = 0.44;
  tankGroup.add(rightRoot);

  // Top bridge crown uniting the arch
  const archCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), woodDarkMat);
  archCrown.scale.set(1.35, 0.9, 0.85);
  archCrown.position.set(0.0, 0.09, -0.02);
  tankGroup.add(archCrown);

  // Two dry driftwood tips poking ABOVE the water surface (just like the real photo!)
  const tip1 = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 6), woodTipMat);
  tip1.position.set(-0.03, tankH / 2 + 0.025, -0.03);
  tip1.rotation.z = 0.08;
  tankGroup.add(tip1);

  const tip2 = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.16, 6), woodTipMat);
  tip2.position.set(0.045, tankH / 2 + 0.03, -0.02);
  tip2.rotation.z = -0.12;
  tankGroup.add(tip2);

  // Epiphyte Anubias Nana Petite clusters & moss clinging along the driftwood branches!
  const anubiasMat = new THREE.MeshStandardMaterial({
    color: '#65a30d',
    emissive: '#365314',
    emissiveIntensity: 0.3,
    roughness: 0.45,
  });
  const mossMat = new THREE.MeshStandardMaterial({ color: '#4d7c0f', roughness: 0.95 });
  [
    [-0.17, -0.07, 0.03],
    [-0.11, 0.03, 0.04],
    [-0.04, 0.08, 0.05],
    [0.06, 0.07, 0.04],
    [0.12, 0.01, 0.05],
    [0.18, -0.08, 0.06],
    [-0.08, -0.12, 0.04],
  ].forEach(([ax, ay, az], idx) => {
    const cluster = new THREE.Group();
    cluster.position.set(ax, ay, az);
    for (let j = 0; j < 4; j++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.02, 7, 6), j === 0 ? mossMat : anubiasMat);
      leaf.scale.set(1.3, 0.45, 1.0);
      leaf.position.set((j - 1.5) * 0.016, (j % 2) * 0.015, (j % 3) * 0.008);
      leaf.rotation.z = (idx + j) * 0.6;
      cluster.add(leaf);
    }
    tankGroup.add(cluster);
  });

  // Floating Frogbit / Duckweed Lily Pads on the left-to-center water surface + hanging roots!
  const floatMat = new THREE.MeshStandardMaterial({
    color: '#84cc16',
    emissive: '#4d7c0f',
    emissiveIntensity: 0.3,
    roughness: 0.5,
  });
  const rootHairMat = new THREE.MeshBasicMaterial({ color: '#bef264', transparent: true, opacity: 0.55 });
  const plants = [];
  for (let i = 0; i < 18; i++) {
    const fx = -0.44 + (i / 18) * 0.58;
    const fz = -0.16 + ((i * 41) % 32) / 100;
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.005, 8), floatMat);
    pad.position.set(fx, tankH / 2 - 0.042, fz);
    tankGroup.add(pad);

    if (i % 2 === 0) {
      const rootLen = 0.09 + (i % 4) * 0.035;
      const root = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.001, rootLen, 4), rootHairMat);
      root.position.set(fx, tankH / 2 - 0.045 - rootLen / 2, fz);
      root.userData.phase = i * 0.6;
      tankGroup.add(root);
      plants.push(root);
    }
  }

  // Broad-leaf Amazon Sword Rosette in the Right/Front-Right corner (+X)
  const swordMat = new THREE.MeshStandardMaterial({
    color: '#22c55e',
    emissive: '#14532d',
    emissiveIntensity: 0.25,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const h = 0.14 + (i % 3) * 0.04;
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.028, h, 5), swordMat);
    blade.scale.set(1.2, 1, 0.28);
    blade.position.set(0.32 + Math.cos(ang) * 0.06, -tankH / 2 + 0.06 + h / 2, -0.02 + Math.sin(ang) * 0.06);
    blade.rotation.z = -Math.cos(ang) * 0.45;
    blade.rotation.x = Math.sin(ang) * 0.35;
    blade.userData.phase = i * 0.8;
    tankGroup.add(blade);
    plants.push(blade);
  }

  // Tall Grassy Vallisneria Ribbons in Back-Left corner (-X)
  const valMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.55 });
  for (let i = 0; i < 8; i++) {
    const h = 0.22 + (i % 3) * 0.05;
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.012, h, 0.004), valMat);
    ribbon.position.set(-0.42 + (i % 4) * 0.04, -tankH / 2 + 0.06 + h / 2, -0.14 + (i % 2) * 0.05);
    ribbon.userData.phase = i * 0.9;
    tankGroup.add(ribbon);
    plants.push(ribbon);
  }

  // Black Internal Filter (Back-Right) + Clear Glass Feeding Tube (Front-Right)
  const filterBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.18, 12), matteBlackMat);
  filterBody.position.set(0.38, 0.04, -0.15);
  tankGroup.add(filterBody);

  const feedTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.38, 12),
    new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.32, roughness: 0.05 })
  );
  feedTube.position.set(0.43, 0.04, 0.14);
  tankGroup.add(feedTube);

  // Tiny Red Cherry Shrimp on the golden sand + Swimming small fish!
  const shrimpMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.5 });
  [
    [0.26, -tankH / 2 + 0.075, 0.14],
    [0.12, -tankH / 2 + 0.075, 0.11],
    [-0.18, -tankH / 2 + 0.075, 0.12],
  ].forEach(([sx, sy, sz], idx) => {
    const shrimp = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), shrimpMat);
    shrimp.scale.set(1.9, 0.8, 0.7);
    shrimp.position.set(sx, sy, sz);
    shrimp.rotation.y = idx * 1.4;
    tankGroup.add(shrimp);
  });

  const fishes = [];
  const fishMat = new THREE.MeshStandardMaterial({
    color: '#fb923c',
    emissive: '#f97316',
    emissiveIntensity: 0.6,
  });
  for (let i = 0; i < 4; i++) {
    const fish = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), fishMat);
    fish.scale.set(1.8, 0.85, 0.65);
    fish.userData = {
      speed: 0.5 + i * 0.11,
      radiusX: 0.24 + (i % 2) * 0.08,
      radiusZ: 0.08 + (i % 2) * 0.04,
      baseY: -0.02 + (i % 3) * 0.05,
      offset: i * 1.5,
    };
    tankGroup.add(fish);
    fishes.push(fish);
  }

  // Rising Air Bubbles near back-right filter
  const bubbles = [];
  const bubbleMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 });
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 6), bubbleMat);
    b.position.set(0.36 + (i % 2) * 0.02, -0.1, -0.14 + (i % 3) * 0.02);
    b.userData.phase = i * 0.5;
    tankGroup.add(b);
    bubbles.push(b);
  }

  // Cute Mini Panda Ornament clipped on the front rim of tank
  const panda = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 12, 12),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 })
  );
  panda.position.set(0.38, tankH / 2 + 0.01, 0.22);
  tankGroup.add(panda);
  [-0.026, 0.026].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), matteBlackMat);
    ear.position.set(0.38 + ex, tankH / 2 + 0.048, 0.22);
    tankGroup.add(ear);
  });

  // 3x3 Rubik's Cube placed right next to the left glass of the lengthwise tank!
  const rubikMats = ['#ef4444', '#f97316', '#f8fafc', '#eab308', '#22c55e', '#3b82f6'].map(
    (col) => new THREE.MeshStandardMaterial({ map: createRubikFaceTexture(col), roughness: 0.3 })
  );
  const rubik = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.105, 0.105), rubikMats);
  rubik.position.set(1.32, 0.97, -1.36);
  rubik.rotation.y = 0.45;
  rubik.castShadow = true;
  contactGroup.add(rubik);

  tagInteractive(contactGroup, 'contact');

  /* ---------- 3. ERGONOMIC CHAIR AT DESK ---------- */
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0.38, 0.06, -0.68);
  chairGroup.rotation.y = 0.22;
  roomGroup.add(chairGroup);

  const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.05, 5), darkMetalMat);
  chairBase.position.y = 0.08;
  chairGroup.add(chairBase);
  const chairPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.38, 12), darkMetalMat);
  chairPole.position.y = 0.28;
  chairGroup.add(chairPole);

  const chairFabricMat = new THREE.MeshStandardMaterial({ color: '#272c38', roughness: 0.85 });
  const chairSeat = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.1, 0.58, 3, 0.03), chairFabricMat);
  chairSeat.position.y = 0.5;
  chairSeat.castShadow = true;
  chairGroup.add(chairSeat);

  const chairBack = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.78, 0.1, 3, 0.03), chairFabricMat);
  chairBack.position.set(0, 0.92, 0.26);
  chairBack.rotation.x = -0.1;
  chairBack.castShadow = true;
  chairGroup.add(chairBack);

  [-0.32, 0.32].forEach((ax) => {
    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.04, 0.36, 2, 0.015), darkMetalMat);
    arm.position.set(ax, 0.7, 0.04);
    chairGroup.add(arm);
    const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.04), darkMetalMat);
    armPost.position.set(ax, 0.6, 0.06);
    chairGroup.add(armPost);
  });

  /* ---------- 4. FULL BEDROOM FURNISHINGS (BED, NIGHTSTAND, LAMP, BOOKSHELF, PLANTS, CHESS TABLE) ---------- */

  // A. Cozy Bed placed HORIZONTALLY at Front-Left Corner (headboard against Left Wall -X!)
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-1.38, 0.06, 1.52);
  bedGroup.rotation.y = Math.PI / 2;
  roomGroup.add(bedGroup);

  const bedFrame = new THREE.Mesh(new RoundedBoxGeometry(1.72, 0.28, 2.25, 3, 0.03), deskWoodMat);
  bedFrame.position.y = 0.18;
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  bedGroup.add(bedFrame);

  const headboard = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.98, 1.72, 3, 0.03), deskWoodMat);
  headboard.rotation.y = Math.PI / 2;
  headboard.position.set(0, 0.54, -1.08);
  headboard.castShadow = true;
  bedGroup.add(headboard);

  const mattress = new THREE.Mesh(
    new RoundedBoxGeometry(1.6, 0.24, 2.12, 4, 0.06),
    new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: 0.9 })
  );
  mattress.position.y = 0.42;
  mattress.castShadow = true;
  mattress.receiveShadow = true;
  bedGroup.add(mattress);

  // Folded Navy Duvet Blanket
  const duvet = new THREE.Mesh(
    new RoundedBoxGeometry(1.66, 0.16, 1.48, 4, 0.06),
    new THREE.MeshStandardMaterial({ color: '#2b4061', roughness: 0.92 })
  );
  duvet.position.set(0, 0.5, 0.34);
  duvet.castShadow = true;
  duvet.receiveShadow = true;
  bedGroup.add(duvet);

  // Warm Terracotta Throw Blanket strip across foot of bed
  const throwBlanket = new THREE.Mesh(
    new RoundedBoxGeometry(1.68, 0.06, 0.48, 3, 0.025),
    new THREE.MeshStandardMaterial({ color: '#c2593f', roughness: 0.92 })
  );
  throwBlanket.position.set(0, 0.57, 0.72);
  bedGroup.add(throwBlanket);

  // Two Fluffy Pillows
  const pillowMat = new THREE.MeshStandardMaterial({ color: '#faf6ef', roughness: 0.88 });
  [-0.4, 0.4].forEach((px) => {
    const pillow = new THREE.Mesh(new RoundedBoxGeometry(0.64, 0.16, 0.4, 4, 0.06), pillowMat);
    pillow.position.set(px, 0.6, -0.78);
    pillow.rotation.x = 0.22;
    pillow.castShadow = true;
    bedGroup.add(pillow);
  });

  // B. Bedside Nightstand + Glowing Warm Sphere Lamp (Back-Left Corner!)
  const nightstand = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.56, 0.62, 3, 0.025), deskWoodMat);
  nightstand.position.set(-2.05, 0.34, -1.65);
  nightstand.castShadow = true;
  nightstand.receiveShadow = true;
  roomGroup.add(nightstand);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.12, 16), oakTrimMat);
  lampBase.position.set(-2.05, 0.68, -1.65);
  roomGroup.add(lampBase);

  const lampOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 20, 18),
    new THREE.MeshStandardMaterial({
      color: '#fff3d6',
      emissive: '#ffb86c',
      emissiveIntensity: 2.2,
      roughness: 0.2,
    })
  );
  lampOrb.position.set(-2.05, 0.88, -1.65);
  roomGroup.add(lampOrb);

  // C. ZONE "experience": Designer Floating Wall Shelf (with metal brackets & warm LED) + Curated Decor + BA Gallery Frames!
  const experienceGroup = new THREE.Group();
  roomGroup.add(experienceGroup);

  const wallShelf = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.055, 2.05, 2, 0.015), deskWoodMat);
  wallShelf.position.set(-2.4, 2.15, 0.75);
  wallShelf.castShadow = true;
  wallShelf.receiveShadow = true;
  experienceGroup.add(wallShelf);

  // Matte-black metal shelf brackets + warm under-shelf LED strip
  [0.05, 1.45].forEach((bz) => {
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.03), darkMetalMat);
    br.position.set(-2.44, 2.11, bz);
    experienceGroup.add(br);
    const brV = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.03), darkMetalMat);
    brV.position.set(-2.55, 2.05, bz);
    experienceGroup.add(brV);
  });
  const shelfUnderLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.015, 1.85),
    new THREE.MeshStandardMaterial({ color: '#fef3c7', emissive: '#fbbf24', emissiveIntensity: 2.2 })
  );
  shelfUnderLed.position.set(-2.52, 2.118, 0.75);
  experienceGroup.add(shelfUnderLed);

  // Aesthetic muted-palette books (with one leaning book!)
  const bookCols = ['#1e293b', '#e2dcc8', '#334155', '#b45309', '#3f6212'];
  for (let i = 0; i < 5; i++) {
    const bh = 0.22 + (i % 3) * 0.035;
    const book = new THREE.Mesh(
      new RoundedBoxGeometry(0.2, bh, 0.048, 2, 0.008),
      new THREE.MeshStandardMaterial({ color: bookCols[i], roughness: 0.78 })
    );
    if (i === 4) {
      book.position.set(-2.4, 2.18 + bh / 2 - 0.01, -0.05 + i * 0.062 + 0.03);
      book.rotation.x = 0.24;
    } else {
      book.position.set(-2.4, 2.18 + bh / 2, -0.05 + i * 0.056);
    }
    book.castShadow = true;
    experienceGroup.add(book);
  }

  // Detailed Golden Trophies (Pedestal base + stem + chalice cup + ring handles!)
  const goldMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.88, roughness: 0.18 });
  [0.62, 0.92].forEach((tz, idx) => {
    const scale = idx === 0 ? 1.0 : 0.84;
    const tGroup = new THREE.Group();
    tGroup.position.set(-2.4, 2.18, tz);
    tGroup.scale.setScalar(scale);

    const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.05, 14), matteBlackMat);
    tBase.position.y = 0.025;
    tGroup.add(tBase);

    const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.028, 0.09, 12), goldMat);
    tStem.position.y = 0.09;
    tGroup.add(tStem);

    const tCup = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.032, 0.12, 16), goldMat);
    tCup.position.y = 0.18;
    tCup.castShadow = true;
    tGroup.add(tCup);

    [-0.068, 0.068].forEach((hz) => {
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 8, 14), goldMat);
      handle.rotation.y = Math.PI / 2;
      handle.position.set(0, 0.19, hz);
      tGroup.add(handle);
    });
    experienceGroup.add(tGroup);
  });

  // Mini Trailing Ceramic Plant on right end of shelf!
  const miniPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.052, 0.11, 14),
    new THREE.MeshStandardMaterial({ color: '#e7e5e4', roughness: 0.5 })
  );
  miniPot.position.set(-2.4, 2.23, 1.62);
  miniPot.castShadow = true;
  experienceGroup.add(miniPot);
  const vineMat = new THREE.MeshStandardMaterial({ color: '#4d7c0f', roughness: 0.6 });
  for (let v = 0; v < 6; v++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), vineMat);
    leaf.scale.set(1.2, 0.5, 1.0);
    leaf.position.set(-2.34 + (v % 2) * 0.04, 2.28 - v * 0.045, 1.6 + (v % 3 - 1) * 0.04);
    experienceGroup.add(leaf);
  }

  // Detailed Mini 4-Wheel Arduino Rescue Robot on shelf
  const botGroup = new THREE.Group();
  botGroup.position.set(-2.4, 2.25, 1.28);
  const botChassis = new THREE.Mesh(
    new RoundedBoxGeometry(0.16, 0.075, 0.24, 2, 0.015),
    new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.35, metalness: 0.2 })
  );
  botChassis.castShadow = true;
  botGroup.add(botChassis);
  const botEye = new THREE.Mesh(
    new RoundedBoxGeometry(0.045, 0.05, 0.11, 2, 0.01),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.2 })
  );
  botEye.position.set(0.075, 0.05, 0);
  botGroup.add(botEye);
  [
    [-0.085, -0.036, -0.075],
    [0.085, -0.036, -0.075],
    [-0.085, -0.036, 0.075],
    [0.085, -0.036, 0.075],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.028, 12), matteBlackMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, wy, wz);
    botGroup.add(w);
  });
  experienceGroup.add(botGroup);

  // Two Crisp Gallery-Matted Editorial BA & Timeline Prints on Left Wall
  [
    { z: -1.45, variant: 'ba' },
    { z: -0.68, variant: 'journey' },
  ].forEach((p) => {
    const frame = new THREE.Mesh(new RoundedBoxGeometry(0.038, 0.82, 0.64, 2, 0.01), oakTrimMat);
    frame.position.set(-2.55, 2.22, p.z);
    frame.castShadow = true;
    experienceGroup.add(frame);
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(0.58, 0.76),
      new THREE.MeshStandardMaterial({ map: createWallArtTexture(p.variant), roughness: 0.45 })
    );
    art.rotation.y = Math.PI / 2;
    art.position.set(-2.528, 2.22, p.z);
    experienceGroup.add(art);
  });

  tagInteractive(experienceGroup, 'experience');

  // D. Round Coffee Table + Mini 3D Chessboard + Interactive 3D Vinyl Turntable!
  const coffeeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.055, 32), deskWoodMat);
  coffeeTop.position.set(1.02, 0.48, 0.78);
  coffeeTop.castShadow = true;
  coffeeTop.receiveShadow = true;
  roomGroup.add(coffeeTop);

  [
    [0.8, 0.24, 0.6],
    [1.24, 0.24, 0.6],
    [1.02, 0.24, 1.04],
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.44, 10), darkMetalMat);
    leg.position.set(lx, ly, lz);
    leg.castShadow = true;
    roomGroup.add(leg);
  });

  const chessBoard = new THREE.Mesh(
    new RoundedBoxGeometry(0.38, 0.028, 0.38, 2, 0.006),
    new THREE.MeshStandardMaterial({ map: createChessTexture(), roughness: 0.45 })
  );
  chessBoard.position.set(0.82, 0.52, 0.92);
  chessBoard.rotation.y = 0.28;
  chessBoard.castShadow = true;
  roomGroup.add(chessBoard);

  // Interactive 3D Vinyl Record Player ("music") on Coffee Table!
  const musicGroup = new THREE.Group();
  musicGroup.position.set(1.26, 0.51, 0.66);
  musicGroup.rotation.y = -0.35;
  roomGroup.add(musicGroup);

  const plinth = new THREE.Mesh(
    new RoundedBoxGeometry(0.42, 0.065, 0.34, 3, 0.015),
    new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.48, metalness: 0.08 })
  );
  plinth.position.y = 0.032;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  musicGroup.add(plinth);

  // Spinning Vinyl Record Disc
  const vinylDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.012, 32),
    new THREE.MeshStandardMaterial({ map: createVinylTexture(), roughness: 0.22, metalness: 0.35 })
  );
  vinylDisc.position.set(-0.03, 0.072, 0);
  vinylDisc.castShadow = true;
  musicGroup.add(vinylDisc);

  // Silver Tonearm (pivots onto record when playing!)
  const tonearmPivot = new THREE.Group();
  tonearmPivot.position.set(0.15, 0.085, -0.1);
  musicGroup.add(tonearmPivot);

  const armBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.028, 0.028, 12),
    new THREE.MeshStandardMaterial({ color: '#d4d4d8', metalness: 0.85, roughness: 0.2 })
  );
  tonearmPivot.add(armBase);

  const armRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.2, 8),
    new THREE.MeshStandardMaterial({ color: '#e4e4e7', metalness: 0.85, roughness: 0.2 })
  );
  armRod.rotation.x = Math.PI / 2;
  armRod.position.set(0, 0.012, 0.1);
  tonearmPivot.add(armRod);

  // Status LED indicator on turntable corner
  const musicLedMat = new THREE.MeshStandardMaterial({
    color: '#64748b',
    emissive: '#64748b',
    emissiveIntensity: 0.4,
  });
  const musicLed = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 10), musicLedMat);
  musicLed.position.set(0.16, 0.07, 0.12);
  musicGroup.add(musicLed);

  tagInteractive(musicGroup, 'music');

  /* ---------- 5. FLOATING WARM DUST MOTES FOR MAGICAL DEPTH ---------- */
  const dustCount = 45;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 4.6;
    dustPos[i * 3 + 1] = 0.4 + Math.random() * 2.6;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 4.6;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustPoints = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: '#fde68a', size: 0.032, transparent: true, opacity: 0.45 })
  );
  roomGroup.add(dustPoints);

  /* ---------- Camera Fly-To & Lighting Mood ---------- */
  const targetCamPos = new THREE.Vector3(...CAMERA_PRESETS.overview.pos);
  const targetLookAt = new THREE.Vector3(...CAMERA_PRESETS.overview.target);
  let isFlying = false;

  function flyTo(zoneId) {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const portrait = w / h < 0.85;
    if (zoneId === 'overview' && portrait && !embedded) {
      targetCamPos.set(7.6, 5.8, 8.0);
      targetLookAt.set(0.05, 1.05, -0.15);
      isFlying = true;
      return;
    }
    const preset = CAMERA_PRESETS[zoneId] || CAMERA_PRESETS.overview;
    targetCamPos.set(...preset.pos);
    targetLookAt.set(...preset.target);
    isFlying = true;
  }

  let isMusicPlaying = false;
  function setMusicPlaying(playing) {
    isMusicPlaying = !!playing;
    if (isMusicPlaying) {
      musicLedMat.color.set('#34d399');
      musicLedMat.emissive.set('#10b981');
      musicLedMat.emissiveIntensity = 2.5;
    } else {
      musicLedMat.color.set('#64748b');
      musicLedMat.emissive.set('#64748b');
      musicLedMat.emissiveIntensity = 0.4;
    }
  }

  let activeProjectTex = null;
  function setMonitorProject(project) {
    if (activeProjectTex) {
      activeProjectTex.dispose();
      activeProjectTex = null;
    }
    if (!project) {
      monScreenMat.map = catTex;
      monScreenMat.emissiveMap = catTex;
      monScreenMat.needsUpdate = true;
      return;
    }
    activeProjectTex = createProjectMonitorTexture(project);
    monScreenMat.map = activeProjectTex;
    monScreenMat.emissiveMap = activeProjectTex;
    monScreenMat.needsUpdate = true;
  }

  function setLightingMood(mood) {
    if (mood === 'neon') {
      hemiLight.color.set('#818cf8');
      keyLight.intensity = 0.55;
      deskBarLight.color.set('#38bdf8');
      bedLampLight.color.set('#c084fc');
      wallLedMat.color.set('#38bdf8');
      wallLedMat.emissive.set('#38bdf8');
    } else {
      hemiLight.color.set('#b6c9e8');
      keyLight.intensity = 0.95;
      deskBarLight.color.set('#ffedd5');
      bedLampLight.color.set('#ffb56b');
      wallLedMat.color.set('#fde68a');
      wallLedMat.emissive.set('#fbbf24');
    }
  }

  controls.addEventListener('start', () => {
    isFlying = false;
  });

  /* ---------- Raycasting ---------- */
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };
  let hoveredZone = null;

  function pickHit(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(roomGroup.children, true);
    for (const h of hits) {
      if (h.object.userData && h.object.userData.zone) {
        return { zone: h.object.userData.zone, projectId: h.object.userData.projectId || null };
      }
    }
    return null;
  }

  function onPointerMove(e) {
    const hit = pickHit(e.clientX, e.clientY);
    const z = hit ? hit.zone : null;
    if (z !== hoveredZone) {
      hoveredZone = z;
      renderer.domElement.style.cursor = z ? 'pointer' : 'grab';
      if (onHoverZone) onHoverZone(z);
    }
  }

  function onPointerDown(e) {
    downPos = { x: e.clientX, y: e.clientY };
  }

  function onPointerUp(e) {
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
    const hit = pickHit(e.clientX, e.clientY);
    if (hit && onSelectZone) {
      if (!embedded && hit.zone !== 'music') {
        flyTo(hit.zone);
      }
      onSelectZone(hit.zone, hit.projectId);
    }
  }

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  function onResize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const portrait = w / h < 0.85;
    camera.fov = portrait ? 48 : baseFov;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  const clockInterval = setInterval(clockObj.update, 15000);
  const tempVec = new THREE.Vector3();
  let animId = 0;
  const clock = new THREE.Clock();

  function animate() {
    animId = requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    if (isFlying) {
      camera.position.lerp(targetCamPos, 0.068);
      controls.target.lerp(targetLookAt, 0.078);
      if (
        camera.position.distanceTo(targetCamPos) < 0.018 &&
        controls.target.distanceTo(targetLookAt) < 0.018
      ) {
        isFlying = false;
      }
    }

    // Sway aquarium plants
    plants.forEach((p) => {
      p.rotation.z = Math.sin(elapsed * 1.8 + p.userData.phase) * 0.1;
      p.rotation.x = Math.cos(elapsed * 1.4 + p.userData.phase) * 0.06;
    });

    // Swim fish
    fishes.forEach((f) => {
      const a = elapsed * f.userData.speed + f.userData.offset;
      const nx = Math.cos(a) * f.userData.radiusX;
      const nz = Math.sin(a * 1.3) * f.userData.radiusZ;
      f.rotation.y = Math.atan2(-(nz - f.position.z), nx - f.position.x);
      f.position.set(nx, f.userData.baseY + Math.sin(a * 2) * 0.025, nz);
    });

    // Rise bubbles
    bubbles.forEach((b) => {
      const cyc = (elapsed * 0.55 + b.userData.phase) % 1;
      b.position.y = -0.13 + cyc * 0.32;
    });

    // Subtle living motion
    chairGroup.rotation.y = 0.22 + Math.sin(elapsed * 0.6) * 0.05;
    aquaLight.intensity = 4.3 + Math.sin(elapsed * 3.0) * 0.18;
    dustPoints.rotation.y = elapsed * 0.03;

    // Spin vinyl record & pivot tonearm smoothly when music is playing!
    if (isMusicPlaying) {
      vinylDisc.rotation.y -= 0.035;
    }
    const targetArmRot = isMusicPlaying ? 0.48 : 0.05;
    tonearmPivot.rotation.y += (targetArmRot - tonearmPivot.rotation.y) * 0.08;

    controls.update();
    renderer.render(scene, camera);

    if (onHotspotsUpdate) {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const positions = {};
      for (const [key, anchor] of Object.entries(HOTSPOT_ANCHORS)) {
        tempVec.copy(anchor).project(camera);
        positions[key] = {
          x: (tempVec.x * 0.5 + 0.5) * w,
          y: (-tempVec.y * 0.5 + 0.5) * h,
          visible: tempVec.z < 1,
        };
      }
      onHotspotsUpdate(positions);
    }
  }
  animate();

  return {
    flyTo,
    setLightingMood,
    setMonitorProject,
    setMusicPlaying,
    dispose() {
      cancelAnimationFrame(animId);
      clearInterval(clockInterval);
      if (activeProjectTex) activeProjectTex.dispose();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      pmrem.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
