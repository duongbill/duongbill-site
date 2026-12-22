import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { VignetteShader } from 'three/examples/jsm/shaders/VignetteShader.js';
import { buildIntroWorld } from './buildIntroWorld';
import { getHanoiWeather, isNoelSeason } from './hanoiWeather';

/**
 * Full Cozy Developer Bedroom Diorama (5.6m x 5.6m)
 * Centered around the user's real desk setup + full bedroom furnishings.
 */
export const CAMERA_PRESETS = {
  overview: {
    pos: [5.82, 4.58, 6.16],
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
  life: {
    pos: [-0.55, 1.72, 1.55],
    target: [-2.55, 1.72, 1.45],
  },
};

export const HOTSPOT_ANCHORS = {
  projects: new THREE.Vector3(0.38, 1.88, -1.78),
  cv: new THREE.Vector3(-0.82, 1.52, -1.35),
  about: new THREE.Vector3(0.22, 2.62, -2.18),
  experience: new THREE.Vector3(-2.38, 2.68, 0.45),
  contact: new THREE.Vector3(1.74, 1.66, -1.56),
  music: new THREE.Vector3(1.26, 0.88, 0.66),
  life: new THREE.Vector3(-2.45, 2.02, 1.45),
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
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  // Warm oatmeal wool base
  ctx.fillStyle = '#a89a84';
  ctx.fillRect(0, 0, 1024, 1024);
  // Fine woven fleck so it reads as fabric up close
  for (let i = 0; i < 26000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,248,235,0.09)' : 'rgba(60,45,30,0.07)';
    ctx.fillRect(x, y, 2, 1.4);
  }
  // Soft berber rows
  ctx.strokeStyle = 'rgba(70,52,36,0.07)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 1024; y += 9) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y + 2);
    ctx.stroke();
  }
  // Terracotta double border
  ctx.strokeStyle = '#8a4f37';
  ctx.lineWidth = 22;
  ctx.strokeRect(54, 54, 916, 916);
  ctx.strokeStyle = 'rgba(138,79,55,0.75)';
  ctx.lineWidth = 6;
  ctx.strokeRect(104, 104, 816, 816);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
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
  const W = 512;
  const H = 640;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  // red fabric with soft vertical sheen
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#a3141b');
  g.addColorStop(0.5, '#d01f26');
  g.addColorStop(1, '#a3141b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);
  // collar band
  ctx.fillStyle = '#b5161d';
  ctx.beginPath();
  ctx.ellipse(W / 2, 0, 92, 26, 0, 0, Math.PI);
  ctx.fill();
  // centre tabs (white with a black pinstripe) at the neck and at the hem
  const tab = (y, h) => {
    ctx.fillStyle = '#f7f7f5';
    ctx.fillRect(W / 2 - 15, y, 30, h);
    ctx.fillStyle = '#141414';
    ctx.fillRect(W / 2 - 2, y + 8, 4, h - 8);
  };
  tab(30, 74);
  tab(H - 96, 96);
  // arched name
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 58px "Arial Rounded MT Bold", "Trebuchet MS", sans-serif';
  const name = 'RONALDO';
  const R = 560;
  const cx = W / 2;
  const cy = 182 + R;
  const step = 0.104;
  [...name].forEach((ch, i) => {
    const a = (i - (name.length - 1) / 2) * step;
    ctx.save();
    ctx.translate(cx + Math.sin(a) * R, cy - Math.cos(a) * R);
    ctx.rotate(a);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  // big number
  ctx.font = '700 300px "Trebuchet MS", "Arial", sans-serif';
  ctx.fillText('7', W / 2, 390);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Round sleeve patch: white disc with a ring of little stars. */
function createSleevePatchTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f4f4f2';
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9aa0a8';
  ctx.lineWidth = 4;
  ctx.stroke();
  const star = (x, y, r) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  };
  ctx.fillStyle = '#2b2f36';
  star(64, 64, 18);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    star(64 + Math.cos(a) * 36, 64 + Math.sin(a) * 36, 10);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Cute sitting teddy bear (toy proportions: big head, round ears, stubby limbs).
 * opts: fur, inner (muzzle/ears/paws), scarf (colour or null), hat (Santa hat), bow (colour or null)
 */
function createTeddyBear({ fur = '#b07a4f', inner = '#f1dcc0', scarf = null, hat = false, bow = null } = {}) {
  const bear = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: fur, roughness: 1 });
  const innerMat = new THREE.MeshStandardMaterial({ color: inner, roughness: 1 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1a1412', roughness: 0.35 });
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.castShadow = true;
    bear.add(m);
    return m;
  };
  // body + belly
  add(new THREE.SphereGeometry(0.1, 20, 16), furMat, 0, 0.1, 0, 1, 1.08, 0.92);
  add(new THREE.SphereGeometry(0.062, 16, 12), innerMat, 0, 0.09, 0.058, 1, 1.1, 0.55);
  // legs sticking forward with paw pads
  [-1, 1].forEach((sd) => {
    add(new THREE.SphereGeometry(0.046, 14, 12), furMat, sd * 0.058, 0.035, 0.07, 1, 0.9, 1.35);
    add(new THREE.CircleGeometry(0.03, 16), innerMat, sd * 0.058, 0.035, 0.133);
    // arms
    const arm = add(new THREE.SphereGeometry(0.036, 12, 10), furMat, sd * 0.1, 0.12, 0.03, 0.9, 1.5, 0.9);
    arm.rotation.z = sd * 0.5;
  });
  // head
  add(new THREE.SphereGeometry(0.088, 22, 18), furMat, 0, 0.255, 0.005, 1.06, 0.97, 0.98);
  [-1, 1].forEach((sd) => {
    add(new THREE.SphereGeometry(0.032, 14, 12), furMat, sd * 0.066, 0.33, -0.005, 1, 1, 0.6);
    add(new THREE.SphereGeometry(0.019, 12, 10), innerMat, sd * 0.066, 0.33, 0.009, 1, 1, 0.4);
    // small shiny bead eyes
    add(new THREE.SphereGeometry(0.0115, 10, 8), darkMat, sd * 0.033, 0.27, 0.079);
  });
  add(new THREE.SphereGeometry(0.038, 16, 12), innerMat, 0, 0.232, 0.07, 1.15, 0.85, 0.8);
  add(new THREE.SphereGeometry(0.0125, 10, 8), darkMat, 0, 0.247, 0.1, 1.3, 0.85, 0.8);
  if (scarf) {
    const scarfMat = new THREE.MeshStandardMaterial({ color: scarf, roughness: 0.95 });
    const ring = add(new THREE.TorusGeometry(0.06, 0.017, 8, 24), scarfMat, 0, 0.185, 0.005);
    ring.rotation.x = Math.PI / 2;
    const tail = add(new THREE.BoxGeometry(0.03, 0.07, 0.012), scarfMat, 0.03, 0.145, 0.065);
    tail.rotation.z = 0.25;
  }
  if (bow) {
    const bowMat = new THREE.MeshStandardMaterial({ color: bow, roughness: 0.6 });
    [-1, 1].forEach((sd) => {
      const lobe = add(new THREE.SphereGeometry(0.02, 10, 8), bowMat, sd * 0.022, 0.19, 0.075, 1.2, 0.8, 0.5);
      lobe.rotation.z = sd * 0.4;
    });
    add(new THREE.SphereGeometry(0.01, 8, 6), bowMat, 0, 0.19, 0.08);
  }
  if (hat) {
    const red = new THREE.MeshStandardMaterial({ color: '#c3262c', roughness: 0.9 });
    const white = new THREE.MeshStandardMaterial({ color: '#f6f3ee', roughness: 1 });
    const cone = add(new THREE.ConeGeometry(0.068, 0.13, 18), red, 0.01, 0.38, -0.005);
    cone.rotation.z = -0.35;
    const brim = add(new THREE.TorusGeometry(0.064, 0.016, 8, 24), white, 0, 0.33, -0.005);
    brim.rotation.x = Math.PI / 2 - 0.12;
    add(new THREE.SphereGeometry(0.02, 10, 8), white, 0.058, 0.43, -0.005);
  }
  return bear;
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
  let tempLabel = '--°C';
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
    ctx.fillText(`${tempLabel}  ·  HANOI`, 128, 104);
    tex.needsUpdate = true;
  }
  /** Live Hanoi temperature on the desk clock. */
  function setTemp(t) {
    tempLabel = typeof t === 'number' ? `${t}°C` : '--°C';
    update();
  }
  update();
  return { tex, update, setTemp };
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

/** Soft vertical gradient used as the scene backdrop (replaces the flat colour + fog). */
function createBackdropTexture() {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#1d1a2e');
  g.addColorStop(0.55, '#14121f');
  g.addColorStop(1, '#0b0a12');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Round, soft-edged sprite so dust motes are glowing dots instead of squares. */
function createDustSpriteTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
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
  const {
    onSelectZone,
    onHoverZone,
    onHotspotsUpdate,
    onReady,
    onProgress,
    onLookAround,
    embedded = false,
    scrollMode = false,
    withIntro = false,
    lifePhotos = [],
    portraitPhoto = null,
    familyPhoto = null,
  } = callbacks;

  // Loading progress for the page's loader: scene build, photo textures, first frame.
  const loadManager = new THREE.LoadingManager();
  let assetsLoaded = 0;
  let assetsTotal = 0;
  let assetsDone = false;
  const reportProgress = (p) => {
    if (onProgress && !disposed) onProgress(Math.min(1, p));
  };
  loadManager.onProgress = (_url, loaded, total) => {
    assetsLoaded = loaded;
    assetsTotal = total;
    reportProgress(0.62 + 0.28 * (loaded / Math.max(1, total)));
  };
  loadManager.onLoad = () => {
    assetsDone = true;
  };
  // count queued items so a page without photos does not wait for an onLoad that never comes
  const baseItemStart = loadManager.itemStart;
  loadManager.itemStart = (url) => {
    assetsTotal += 1;
    baseItemStart.call(loadManager, url);
  };

  const scene = new THREE.Scene();
  let backdropTex = null;
  if (!embedded) {
    // Gradient backdrop instead of flat colour + fog: fog only greyed out the far side of the diorama.
    backdropTex = createBackdropTexture();
    scene.background = backdropTex;
  }

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;
  const isPortrait = width / height < 0.85;

  // Quality tier: embedded preview renders directly (transparent canvas).
  //  high: desktop with GTAO + 4x MSAA at up to 2x resolution
  //  mid:  narrow windows / tablets: no GTAO, up to 1.75x
  //  low:  phones and weak machines (<=4 cores or <=4 GB): no GTAO, 1.5x, smaller shadow map,
  //        lighter rain/snow and a cheaper window texture in the opening world.
  // On top of that, a frame-time monitor (see adaptQuality) steps quality down if scrolling stutters.
  const cores = navigator.hardwareConcurrency || 8;
  const memory = navigator.deviceMemory || 8;
  const coarsePointer = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const tier =
    cores <= 4 || memory <= 4 || (coarsePointer && Math.min(width, height) < 820) ? 'low' : width < 820 ? 'mid' : 'high';
  const isLowEnd = tier !== 'high';
  const usePostFx = !embedded;
  const useHeavyFx = usePostFx && !isLowEnd;
  // Native resolution up to 2x: the 1.5x cap made text-like detail look soft on high-DPI screens.
  const maxPixelRatio = tier === 'low' ? 1.5 : tier === 'mid' ? 1.75 : 2;
  let pixelRatio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
  // The opening world's live window shows the room at a slightly lower resolution on weak devices.
  const roomRTScale = tier === 'low' ? 0.7 : 1;

  const baseFov = embedded ? 35 : 36;
  // Portrait: widen the vertical FOV so the horizontal view stays close to a 0.9-aspect screen,
  // otherwise every close-up preset only shows a sliver of the object on a phone.
  const fovFor = (aspect) => {
    if (aspect >= 0.85) return baseFov;
    const half = Math.atan((Math.tan(THREE.MathUtils.degToRad(baseFov / 2)) * 0.9) / aspect);
    return Math.min(74, Math.max(48, THREE.MathUtils.radToDeg(half * 2)));
  };
  const camera = new THREE.PerspectiveCamera(fovFor(width / height), width / height, 0.05, 60);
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
  renderer.setPixelRatio(pixelRatio);
  renderer.shadowMap.enabled = true;
  // PCFSoftShadowMap is deprecated in r184: PCFShadowMap + shadow.radius gives the soft edges.
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // AgX rolls highlights off softly (ACES clipped lamps & screens to harsh white).
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.0;
  container.appendChild(renderer.domElement);

  // Soft Studio IBL Environment Map for realistic PBR reflections!
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envTex = pmrem.fromScene(envScene, 0.04).texture;
  envScene.dispose();
  scene.environment = envTex;
  // 0.22 left metals nearly black; a bit more IBL gives readable reflections without flattening the mood.
  scene.environmentIntensity = 0.34;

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
  if (scrollMode) {
    // Camera is driven by page scroll: no orbit/zoom, and let touch/wheel scroll the page.
    controls.enabled = false;
    renderer.domElement.style.touchAction = 'pan-y';
  }

  /* ---------- Cinematic Moody Evening Lighting (Rich Contrast, No Washed-Out Walls!) ---------- */
  // Base values per mood: setLightingMood() restores from here so toggling never drifts from the initial look.
  const LIGHT_MOODS = {
    cozy: {
      hemi: '#8a9cc4',
      hemiIntensity: 0.42,
      key: 0.62,
      desk: '#ffebd2',
      bed: '#ffaa52',
      shelf: '#fcd34d',
      led: '#fde68a',
      ledEmissive: '#fbbf24',
      outline: '#ffd28a',
    },
    neon: {
      hemi: '#818cf8',
      hemiIntensity: 0.4,
      key: 0.42,
      desk: '#38bdf8',
      bed: '#c084fc',
      shelf: '#f472b6',
      led: '#38bdf8',
      ledEmissive: '#38bdf8',
      outline: '#7dd3fc',
    },
  };

  const hemiLight = new THREE.HemisphereLight(LIGHT_MOODS.cozy.hemi, '#2d1e14', LIGHT_MOODS.cozy.hemiIntensity);
  scene.add(hemiLight);

  // Soft Moonlight Directional Key
  const keyLight = new THREE.DirectionalLight('#ffe4c4', LIGHT_MOODS.cozy.key);
  keyLight.position.set(5.5, 8.5, 5.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(tier === 'low' ? 1024 : 2048, tier === 'low' ? 1024 : 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 22;
  const sd = 5.2;
  keyLight.shadow.camera.left = -sd;
  keyLight.shadow.camera.right = sd;
  keyLight.shadow.camera.top = sd;
  keyLight.shadow.camera.bottom = -sd;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  keyLight.shadow.radius = 4;
  scene.add(keyLight);

  // 1. Aquarium bright aquatic LED glow (lengthwise along right edge of desk!)
  // No shadow: point-light shadows render 6 cube faces at 512px each — costly and blocky.
  const aquaLight = new THREE.PointLight('#c9f2e4', 2.4, 4.2, 1.6);
  aquaLight.position.set(1.72, 1.56, -1.56);
  scene.add(aquaLight);

  // 2. Monitor Light Bar warm cone down onto desk mat & keyboard
  const deskBarLight = new THREE.SpotLight('#ffebd2', 3.4, 5.0, Math.PI / 2.5, 0.75, 1.35);
  deskBarLight.position.set(0.35, 1.72, -1.68);
  deskBarLight.target.position.set(0.35, 0.86, -1.08);
  deskBarLight.castShadow = true;
  deskBarLight.shadow.mapSize.set(1024, 1024);
  deskBarLight.shadow.bias = -0.0005;
  deskBarLight.shadow.normalBias = 0.015;
  deskBarLight.shadow.radius = 5;
  scene.add(deskBarLight);
  scene.add(deskBarLight.target);

  // 3. Cozy Amber Bedside Lamp glow (casts rich golden gradient across bed & left wall!)
  const bedLampLight = new THREE.PointLight('#ffaa52', 2.9, 5.6, 1.5);
  bedLampLight.position.set(-2.0, 1.12, -1.55);
  scene.add(bedLampLight);

  // 4. Warm bookshelf LED accent on left wall
  const shelfAccentLight = new THREE.PointLight('#fcd34d', 1.3, 3.6, 1.6);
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
    emissiveIntensity: 0.9,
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

  /* ---------- ZONE "about": WINDOW NOOK (RONALDO #7 SHIRT + TEDDY BEARS) ---------- */
  const aboutGroup = new THREE.Group();
  roomGroup.add(aboutGroup);

  // Long-sleeve "RONALDO 7" home shirt pinned up in the nook (back view)
  const jerseyRed = new THREE.MeshStandardMaterial({ color: '#c01d24', roughness: 0.86 });
  const jerseyBody = new THREE.Mesh(
    new RoundedBoxGeometry(0.44, 0.56, 0.03, 2, 0.012),
    [jerseyRed, jerseyRed, jerseyRed, jerseyRed, new THREE.MeshStandardMaterial({ map: createDuongJerseyTexture(), roughness: 0.86 }), jerseyRed]
  );
  jerseyBody.position.set(0.22, 2.16, -2.5);
  jerseyBody.castShadow = true;
  aboutGroup.add(jerseyBody);
  const sleeveGeo = new RoundedBoxGeometry(0.11, 0.5, 0.026, 2, 0.01);
  [-1, 1].forEach((sd) => {
    const sleeve = new THREE.Mesh(sleeveGeo, jerseyRed);
    sleeve.position.set(0.22 + sd * 0.27, 2.17, -2.505);
    sleeve.rotation.z = sd * 0.16;
    sleeve.castShadow = true;
    aboutGroup.add(sleeve);
    // white cuff
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.03, 0.028), jerseyRed.clone());
    cuff.material.color.set('#a8161c');
    cuff.position.set(0.22 + sd * 0.31, 1.935, -2.503);
    cuff.rotation.z = sd * 0.16;
    aboutGroup.add(cuff);
    if (sd === 1) {
      const patch = new THREE.Mesh(
        new THREE.CircleGeometry(0.03, 24),
        new THREE.MeshStandardMaterial({ map: createSleevePatchTexture(), roughness: 0.6 })
      );
      patch.position.set(0.22 + 0.265, 2.25, -2.49);
      patch.rotation.z = 0.16;
      aboutGroup.add(patch);
    }
  });

  // Teddy bears sitting on the sill corners (below the shirt, never in front of the name)
  const sillBearL = createTeddyBear({ fur: '#c89a6b', inner: '#f5e4cc', scarf: '#c3262c' });
  sillBearL.position.set(-0.19, 1.6, -2.4);
  sillBearL.rotation.y = 0.35;
  sillBearL.scale.setScalar(0.95);
  aboutGroup.add(sillBearL);
  const sillBearR = createTeddyBear({ fur: '#8a5a3c', inner: '#e8cfae', hat: true });
  sillBearR.position.set(0.64, 1.6, -2.4);
  sillBearR.rotation.y = -0.35;
  sillBearR.scale.setScalar(0.95);
  aboutGroup.add(sillBearR);
  const sillBearMini = createTeddyBear({ fur: '#f3eee6', inner: '#f9d9d4', bow: '#e889a0' });
  sillBearMini.position.set(0.47, 1.6, -2.34);
  sillBearMini.rotation.y = -0.6;
  sillBearMini.scale.setScalar(0.6);
  aboutGroup.add(sillBearMini);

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
    emissiveIntensity: 0.5,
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
    new THREE.MeshStandardMaterial({ color: '#fff7ed', emissive: '#ffedd5', emissiveIntensity: 1.5 })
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
      emissiveIntensity: 0.38,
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
  tumbler.position.set(-0.16, 1.05, -1.12);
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
      color: '#8fd6c4',
      transparent: true,
      opacity: 0.12,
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
      opacity: 0.08,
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
    new THREE.MeshStandardMaterial({ color: '#f1f5f9', emissive: '#e6fff6', emissiveIntensity: 1.4 })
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

  // Low oak platform on short tapered legs (reads lighter than a solid block)
  const bedFrame = new THREE.Mesh(new RoundedBoxGeometry(1.78, 0.16, 2.28, 3, 0.03), deskWoodMat);
  bedFrame.position.y = 0.2;
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  bedGroup.add(bedFrame);
  [
    [-0.78, -1.02],
    [0.78, -1.02],
    [-0.78, 1.02],
    [0.78, 1.02],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.14, 10), oakTrimMat);
    leg.position.set(lx, 0.07, lz);
    bedGroup.add(leg);
  });

  // Upholstered channel-tufted headboard (sage fabric)
  const headFabricMat = new THREE.MeshStandardMaterial({ color: '#6f7d68', roughness: 0.95 });
  const headboard = new THREE.Mesh(new RoundedBoxGeometry(1.86, 1.0, 0.14, 4, 0.05), headFabricMat);
  headboard.position.set(0, 0.68, -1.12);
  headboard.castShadow = true;
  bedGroup.add(headboard);
  for (let i = 0; i < 5; i++) {
    const channel = new THREE.Mesh(new RoundedBoxGeometry(0.33, 0.86, 0.08, 4, 0.035), headFabricMat);
    channel.position.set(-0.72 + i * 0.36, 0.7, -1.04);
    channel.castShadow = true;
    bedGroup.add(channel);
  }

  const mattress = new THREE.Mesh(
    new RoundedBoxGeometry(1.62, 0.22, 2.12, 4, 0.07),
    new THREE.MeshStandardMaterial({ color: '#f1ece2', roughness: 0.9 })
  );
  mattress.position.y = 0.39;
  mattress.castShadow = true;
  mattress.receiveShadow = true;
  bedGroup.add(mattress);

  // Soft dusty-blue duvet, wider than the mattress so it drapes over the sides
  const duvetMat = new THREE.MeshStandardMaterial({ color: '#56688a', roughness: 0.95 });
  const duvet = new THREE.Mesh(new RoundedBoxGeometry(1.74, 0.2, 1.56, 5, 0.09), duvetMat);
  duvet.position.set(0, 0.45, 0.3);
  duvet.castShadow = true;
  duvet.receiveShadow = true;
  bedGroup.add(duvet);
  // Cream sheet folded back over the duvet top edge
  const sheetFold = new THREE.Mesh(
    new RoundedBoxGeometry(1.76, 0.06, 0.26, 4, 0.028),
    new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.9 })
  );
  sheetFold.position.set(0, 0.56, -0.42);
  sheetFold.castShadow = true;
  bedGroup.add(sheetFold);

  // Rust knit throw tossed across the foot, spilling over one side
  const throwMat = new THREE.MeshStandardMaterial({ color: '#b4613f', roughness: 0.97 });
  const throwTop = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.05, 0.62, 4, 0.022), throwMat);
  throwTop.position.set(-0.22, 0.575, 0.66);
  throwTop.rotation.y = -0.12;
  throwTop.castShadow = true;
  bedGroup.add(throwTop);
  const throwDrape = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.36, 0.6, 4, 0.022), throwMat);
  throwDrape.position.set(-0.86, 0.42, 0.72);
  throwDrape.rotation.set(0, -0.12, -0.08);
  bedGroup.add(throwDrape);

  // Plump pillows + one mustard accent cushion
  const pillowMat = new THREE.MeshStandardMaterial({ color: '#faf6ef', roughness: 0.9 });
  [-0.4, 0.4].forEach((px) => {
    const pillow = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.2, 0.42, 5, 0.09), pillowMat);
    pillow.position.set(px, 0.6, -0.8);
    pillow.rotation.x = 0.32;
    pillow.castShadow = true;
    bedGroup.add(pillow);
  });
  const cushion = new THREE.Mesh(
    new RoundedBoxGeometry(0.4, 0.36, 0.13, 5, 0.06),
    new THREE.MeshStandardMaterial({ color: '#cf9a3e', roughness: 0.95 })
  );
  cushion.position.set(0.05, 0.68, -0.6);
  // Big cream teddy leaning on the pillows
  const bedBear = createTeddyBear({ fur: '#ead9bf', inner: '#fbefdc', scarf: '#2f6d4a' });
  bedBear.position.set(-0.5, 0.5, -0.52);
  bedBear.rotation.set(-0.18, 0.25, 0);
  bedBear.scale.setScalar(1.4);
  bedGroup.add(bedBear);
  cushion.rotation.set(-0.35, 0.18, 0.06);
  cushion.castShadow = true;
  bedGroup.add(cushion);

  // B. Bedside Nightstand + Glowing Warm Sphere Lamp (Back-Left Corner!)
  const nightstand = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.56, 0.62, 3, 0.025), deskWoodMat);
  nightstand.position.set(-2.05, 0.34, -1.65);
  nightstand.castShadow = true;
  nightstand.receiveShadow = true;
  roomGroup.add(nightstand);

  // Ceramic gourd lamp with a fabric drum shade (glows through, no blown-out orb)
  const lampBody = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, 0),
        new THREE.Vector2(0.07, 0),
        new THREE.Vector2(0.11, 0.06),
        new THREE.Vector2(0.1, 0.14),
        new THREE.Vector2(0.05, 0.22),
        new THREE.Vector2(0.025, 0.28),
        new THREE.Vector2(0.0, 0.28),
      ],
      24
    ),
    new THREE.MeshStandardMaterial({ color: '#d9cbb3', roughness: 0.55 })
  );
  lampBody.position.set(-2.05, 0.62, -1.65);
  lampBody.castShadow = true;
  roomGroup.add(lampBody);

  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.2, 0.24, 28, 1, true),
    new THREE.MeshStandardMaterial({
      color: '#f3e6cf',
      emissive: '#ffb86c',
      emissiveIntensity: 0.55,
      roughness: 0.9,
      side: THREE.DoubleSide,
    })
  );
  lampShade.position.set(-2.05, 1.0, -1.65);
  roomGroup.add(lampShade);

  // Small warm bulb peeking under the shade
  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffc07a', emissiveIntensity: 1.6 })
  );
  lampBulb.position.set(-2.05, 0.95, -1.65);
  roomGroup.add(lampBulb);

  // Books stacked on the nightstand
  [
    ['#8c5a44', 0.3, 0.035],
    ['#4b5d73', 0.27, 0.03],
  ].forEach(([col, w, h], i) => {
    const bk = new THREE.Mesh(
      new RoundedBoxGeometry(w, h, 0.2, 2, 0.006),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 })
    );
    bk.position.set(-1.88, 0.62 + h / 2 + i * 0.036, -1.42);
    bk.rotation.y = 0.3 + i * 0.25;
    bk.castShadow = true;
    roomGroup.add(bk);
  });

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
    new THREE.MeshStandardMaterial({ color: '#fef3c7', emissive: '#fbbf24', emissiveIntensity: 1.2 })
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

  // Award-winning Arduino rescue robot (modelled on the real one): red 4WD chassis on chunky
  // off-road tyres with yellow rims, black servo arm + gripper, white hoses and a red spray nozzle.
  // Long axis runs along the shelf (Z) so the camera sees its side profile; front (-Z) faces the trophies.
  const botGroup = new THREE.Group();
  botGroup.position.set(-2.4, 2.178, 1.3);
  const botRed = new THREE.MeshStandardMaterial({ color: '#d42028', roughness: 0.32, metalness: 0.25 });
  const botBlack = new THREE.MeshStandardMaterial({ color: '#17181c', roughness: 0.45, metalness: 0.35 });
  const tyreMat = new THREE.MeshStandardMaterial({ color: '#111114', roughness: 0.95 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#e8c21a', roughness: 0.4, metalness: 0.3 });
  const hoseMat = new THREE.MeshStandardMaterial({ color: '#eef0f2', roughness: 0.35 });

  // Chassis: lower tub + raised deck
  const tub = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.045, 0.27, 2, 0.01), botRed);
  tub.position.set(0, 0.07, 0);
  tub.castShadow = true;
  botGroup.add(tub);
  const deck = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.03, 0.2, 2, 0.008), botRed);
  deck.position.set(0, 0.105, 0.02);
  deck.castShadow = true;
  botGroup.add(deck);
  // Battery / controller boxes on the deck
  const ctrlBox = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.035, 0.06, 2, 0.006), botBlack);
  ctrlBox.position.set(0.01, 0.137, 0.085);
  botGroup.add(ctrlBox);
  const sensorBox = new THREE.Mesh(new RoundedBoxGeometry(0.045, 0.03, 0.04, 2, 0.005), botBlack);
  sensorBox.position.set(-0.02, 0.135, -0.07);
  botGroup.add(sensorBox);

  // Off-road wheels: tyre + tread ring + yellow rim + hub
  [
    [-0.088, -0.095],
    [0.088, -0.095],
    [-0.088, 0.095],
    [0.088, 0.095],
  ].forEach(([wx, wz]) => {
    const wheel = new THREE.Group();
    wheel.position.set(wx, 0.046, wz);
    wheel.rotation.z = Math.PI / 2;
    botGroup.add(wheel);
    const tyre = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.038, 20), tyreMat);
    tyre.castShadow = true;
    wheel.add(tyre);
    const tread = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.006, 6, 20), tyreMat);
    tread.rotation.x = Math.PI / 2;
    wheel.add(tread);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.04, 14), rimMat);
    wheel.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.044, 8), botBlack);
    wheel.add(hub);
  });

  // Servo arm: turntable → upright bracket → angled forearm → open gripper
  const botArmBase = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.02, 16), botBlack);
  botArmBase.position.set(0, 0.13, 0.02);
  botGroup.add(botArmBase);
  const shoulder = new THREE.Group();
  shoulder.position.set(0, 0.14, 0.02);
  shoulder.rotation.x = 0.12;
  botGroup.add(shoulder);
  [-0.016, 0.016].forEach((px) => {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.15, 0.028), botBlack);
    plate.position.set(px, 0.075, 0);
    plate.castShadow = true;
    shoulder.add(plate);
  });
  const servo1 = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.04, 0.026, 2, 0.004), botBlack);
  servo1.position.set(0, 0.035, 0);
  shoulder.add(servo1);
  const elbow = new THREE.Group();
  elbow.position.set(0, 0.15, 0);
  elbow.rotation.x = 0.55;
  shoulder.add(elbow);
  const servo2 = new THREE.Mesh(new RoundedBoxGeometry(0.034, 0.03, 0.03, 2, 0.004), botBlack);
  elbow.add(servo2);
  const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.1, 0.02), botBlack);
  forearm.position.set(0, 0.05, 0);
  forearm.castShadow = true;
  elbow.add(forearm);
  const wrist = new THREE.Group();
  wrist.position.set(0, 0.1, 0);
  wrist.rotation.x = 0.5;
  elbow.add(wrist);
  const palm = new THREE.Mesh(new RoundedBoxGeometry(0.04, 0.022, 0.03, 2, 0.004), botBlack);
  wrist.add(palm);
  [-1, 1].forEach((side) => {
    const finger = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.07, 0.016), botBlack);
    finger.position.set(side * 0.016, 0.04, 0);
    finger.rotation.z = -side * 0.22;
    finger.castShadow = true;
    wrist.add(finger);
  });

  // White hoses snaking from the tank up the arm and down to the nozzle
  const hoseA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.03, 0.14, 0.11),
    new THREE.Vector3(0.05, 0.2, 0.06),
    new THREE.Vector3(0.035, 0.27, 0.02),
    new THREE.Vector3(0.02, 0.31, -0.03),
  ]);
  const hoseB = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.03, 0.14, 0.11),
    new THREE.Vector3(-0.06, 0.2, 0.04),
    new THREE.Vector3(-0.06, 0.16, -0.06),
    new THREE.Vector3(-0.05, 0.1, -0.12),
    new THREE.Vector3(-0.04, 0.07, -0.16),
  ]);
  [hoseA, hoseB].forEach((curve) => {
    const hose = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.0045, 6, false), hoseMat);
    hose.castShadow = true;
    botGroup.add(hose);
  });

  // Red spray nozzle poking out of the front
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.015, 0.085, 12), botRed);
  nozzle.position.set(-0.035, 0.062, -0.18);
  nozzle.rotation.x = Math.PI / 2 + 0.25;
  nozzle.castShadow = true;
  botGroup.add(nozzle);
  const nozzleTip = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.014, 0.018, 12), botRed);
  nozzleTip.position.set(-0.035, 0.052, -0.222);
  nozzleTip.rotation.x = Math.PI / 2 + 0.25;
  botGroup.add(nozzleTip);
  experienceGroup.add(botGroup);

  // Bronze medal on a V ribbon, pinned to the wall above the trophies
  const medalGroup = new THREE.Group();
  medalGroup.position.set(-2.545, 2.74, 0.77);
  experienceGroup.add(medalGroup);
  const ribbonMats = [
    new THREE.MeshStandardMaterial({ color: '#c62a35', roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: '#f3f0ea', roughness: 0.7 }),
  ];
  [-1, 1].forEach((side, k) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.2, 0.045), ribbonMats[k]);
    strap.position.set(0.004, -0.09, side * 0.032);
    strap.rotation.x = side * 0.3;
    medalGroup.add(strap);
  });
  const pin = new THREE.Mesh(
    new THREE.SphereGeometry(0.01, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#d4d4d8', metalness: 0.8, roughness: 0.3 })
  );
  pin.position.set(0.006, 0.0, 0);
  medalGroup.add(pin);
  const bronzeMat = new THREE.MeshStandardMaterial({ color: '#b4733c', metalness: 0.85, roughness: 0.3 });
  const medal = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.01, 32), bronzeMat);
  medal.rotation.z = Math.PI / 2;
  medal.position.set(0.012, -0.215, 0);
  medal.castShadow = true;
  medalGroup.add(medal);
  const medalRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.004, 8, 28), bronzeMat);
  medalRing.rotation.y = Math.PI / 2;
  medalRing.position.set(0.018, -0.215, 0);
  medalGroup.add(medalRing);
  const medalStar = new THREE.Mesh(new THREE.CircleGeometry(0.018, 5), bronzeMat);
  medalStar.rotation.y = Math.PI / 2;
  medalStar.position.set(0.0185, -0.215, 0);
  medalGroup.add(medalStar);
  const medalLoop = new THREE.Mesh(new THREE.TorusGeometry(0.01, 0.003, 6, 12), bronzeMat);
  medalLoop.rotation.y = Math.PI / 2;
  medalLoop.position.set(0.012, -0.16, 0);
  medalGroup.add(medalLoop);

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

  /* ---------- 4b. COZY EXTRAS: wainscot, fairy lights, floor plant, knit pouf ---------- */
  // Sage wainscot panelling on the lower walls (gives the bare walls depth & colour)
  const wainscotMat = new THREE.MeshStandardMaterial({ color: '#5d6a58', roughness: 0.85 });
  const capMat = new THREE.MeshStandardMaterial({ color: '#e8e4dc', roughness: 0.6 });
  const wainLeft = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.05, 4.98), wainscotMat);
  wainLeft.position.set(-2.56, 0.585, 0.1);
  wainLeft.receiveShadow = true;
  roomGroup.add(wainLeft);
  const capLeft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 4.98), capMat);
  capLeft.position.set(-2.55, 1.12, 0.1);
  roomGroup.add(capLeft);
  const wainBack = new THREE.Mesh(new THREE.BoxGeometry(2.22, 1.05, 0.02), wainscotMat);
  wainBack.position.set(-1.45, 0.585, -2.29);
  wainBack.receiveShadow = true;
  roomGroup.add(wainBack);
  const capBack = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.035, 0.05), capMat);
  capBack.position.set(-1.45, 1.12, -2.28);
  roomGroup.add(capBack);
  // Vertical panel battens
  for (let z = -2.0; z <= 2.4; z += 0.55) {
    const batten = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.96, 0.035), wainscotMat);
    batten.position.set(-2.545, 0.6, z);
    roomGroup.add(batten);
  }
  for (let x = -2.3; x <= -0.5; x += 0.55) {
    const batten = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.96, 0.03), wainscotMat);
    batten.position.set(x, 0.6, -2.275);
    roomGroup.add(batten);
  }

  // Fairy lights swagging along the top of the left wall (tiny emissive bulbs, no real lights = cheap)
  const fairyGroup = new THREE.Group();
  const fairyWireMat = new THREE.LineBasicMaterial({ color: '#3a3128' });
  // Christmas: warm white, red and green bulbs
  const fairyBulbMats = [
    ['#ffe3b0', '#ffb45c'],
    ['#ffb3a8', '#ff4a3d'],
    ['#c8f5c0', '#3fcf6a'],
  ].map(([c, e]) => new THREE.MeshStandardMaterial({ color: c, emissive: e, emissiveIntensity: 2.0 }));
  const fairyGeo = new THREE.SphereGeometry(0.018, 8, 6);
  const swagPts = [];
  const zStart = -2.15;
  const zEnd = 2.55;
  const swags = 4;
  for (let i = 0; i <= 120; i++) {
    const t = i / 120;
    const z = zStart + (zEnd - zStart) * t;
    const local = (t * swags) % 1;
    const y = 3.02 - Math.sin(local * Math.PI) * 0.22;
    swagPts.push(new THREE.Vector3(-2.52, y, z));
    if (i % 4 === 2) {
      const bulb = new THREE.Mesh(fairyGeo, fairyBulbMats[(i / 4) % 3 | 0]);
      bulb.position.set(-2.51, y - 0.025, z);
      fairyGroup.add(bulb);
    }
  }
  fairyGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(swagPts), fairyWireMat));
  fairyGroup.traverse((o) => {
    o.raycast = () => {};
  });
  roomGroup.add(fairyGroup);

  // Christmas tree in the gap between nightstand and desk: tiered fir, ornaments,
  // a spiral of twinkling bulbs, a gold star on top and gifts underneath.
  const xmasGroup = new THREE.Group();
  xmasGroup.position.set(-1.44, 0.06, -1.95);
  roomGroup.add(xmasGroup);
  // Woven basket pot with a red band
  const basket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.17, 0.3, 28),
    new THREE.MeshStandardMaterial({ color: '#b98a5a', roughness: 0.95 })
  );
  basket.position.y = 0.15;
  basket.castShadow = true;
  xmasGroup.add(basket);
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.205, 0.195, 0.06, 28),
    new THREE.MeshStandardMaterial({ color: '#a3262a', roughness: 0.7 })
  );
  band.position.y = 0.2;
  xmasGroup.add(band);
  const xTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.045, 0.25, 10),
    new THREE.MeshStandardMaterial({ color: '#5a3d26', roughness: 0.9 })
  );
  xTrunk.position.y = 0.4;
  xmasGroup.add(xTrunk);

  const firMats = [
    new THREE.MeshStandardMaterial({ color: '#1f4d36', roughness: 0.85, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#28603f', roughness: 0.85, flatShading: true }),
  ];
  // [radius, height, base y]
  const tiers = [
    [0.44, 0.5, 0.48],
    [0.37, 0.46, 0.76],
    [0.29, 0.42, 1.02],
    [0.21, 0.36, 1.26],
    [0.13, 0.3, 1.46],
  ];
  const coneRadiusAt = (y) => {
    // outer surface radius of the tier stack at height y (max of all tiers covering y)
    let r = 0;
    tiers.forEach(([R, H, y0]) => {
      if (y >= y0 && y <= y0 + H) r = Math.max(r, R * (1 - (y - y0) / H));
    });
    return r;
  };
  tiers.forEach(([R, H, y0], i) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(R, H, 14, 1), firMats[i % 2]);
    cone.position.y = y0 + H / 2;
    cone.rotation.y = i * 0.4;
    cone.castShadow = true;
    xmasGroup.add(cone);
  });

  // Ornaments: glossy red / gold / silver baubles resting on the tiers
  const baubleMats = [
    new THREE.MeshStandardMaterial({ color: '#c0262d', roughness: 0.18, metalness: 0.55 }),
    new THREE.MeshStandardMaterial({ color: '#e0b04c', roughness: 0.2, metalness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: '#d9dde3', roughness: 0.15, metalness: 0.9 }),
  ];
  const baubleGeo = new THREE.SphereGeometry(0.032, 14, 10);
  for (let i = 0; i < 30; i++) {
    const y = 0.55 + (i / 30) * 1.0;
    const ang = i * 2.39996;
    const r = coneRadiusAt(y) * 0.95;
    if (r < 0.04) continue;
    const bb = new THREE.Mesh(baubleGeo, baubleMats[i % 3]);
    bb.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
    bb.scale.setScalar(0.85 + (i % 4) * 0.12);
    xmasGroup.add(bb);
  }

  // Spiral string of twinkling bulbs (reuse the fairy materials so they twinkle in sync)
  const treeBulbGeo = new THREE.SphereGeometry(0.014, 8, 6);
  const lightPts = [];
  for (let i = 0; i <= 140; i++) {
    const t = i / 140;
    const y = 0.52 + t * 1.08;
    const ang = t * Math.PI * 2 * 5.5;
    const r = coneRadiusAt(y) * 0.99 + 0.008;
    const v = new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r);
    lightPts.push(v);
    if (i % 3 === 0) {
      const bulb = new THREE.Mesh(treeBulbGeo, fairyBulbMats[(i / 3) % 3 | 0]);
      bulb.position.copy(v);
      xmasGroup.add(bulb);
    }
  }
  xmasGroup.add(
    new THREE.Line(new THREE.BufferGeometry().setFromPoints(lightPts), new THREE.LineBasicMaterial({ color: '#2a3a22' }))
  );

  // Gold star topper
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? 0.1 : 0.042;
    const a2 = Math.PI / 2 + (i * Math.PI) / 5;
    if (i === 0) starShape.moveTo(Math.cos(a2) * rr, Math.sin(a2) * rr);
    else starShape.lineTo(Math.cos(a2) * rr, Math.sin(a2) * rr);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.025, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 });
  starGeo.center();
  const treeStarMat = new THREE.MeshStandardMaterial({ color: '#ffd77a', emissive: '#ffb83d', emissiveIntensity: 1.6, metalness: 0.4, roughness: 0.3 });
  const treeStar = new THREE.Mesh(starGeo, treeStarMat);
  treeStar.position.y = 1.83;
  treeStar.rotation.y = 0.5;
  xmasGroup.add(treeStar);

  // Wrapped gifts under the tree
  const gifts = [
    [0.2, 0.16, 0.18, '#b8312f', '#f2d27a', 0.32, 0.08, 0.9],
    [0.16, 0.13, 0.16, '#2f6d4a', '#f4efe6', -0.3, 0.2, 0.35],
    [0.13, 0.1, 0.13, '#e8dcc6', '#b8312f', 0.05, 0.36, -0.3],
  ];
  gifts.forEach(([w, h, d, col, rib, x, z, ry]) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    const box = new THREE.Mesh(
      new RoundedBoxGeometry(w, h, d, 2, 0.008),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })
    );
    box.position.y = h / 2;
    box.castShadow = true;
    g.add(box);
    const ribMat = new THREE.MeshStandardMaterial({ color: rib, roughness: 0.4, metalness: 0.2 });
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.004, h + 0.004, 0.022), ribMat);
    r1.position.y = h / 2;
    g.add(r1);
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.022, h + 0.004, d + 0.004), ribMat);
    r2.position.y = h / 2;
    g.add(r2);
    [-1, 1].forEach((sd) => {
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 6, 14), ribMat);
      bow.position.set(sd * 0.022, h + 0.02, 0);
      bow.rotation.y = Math.PI / 2;
      bow.rotation.z = sd * 0.5;
      g.add(bow);
    });
    xmasGroup.add(g);
  });

  // A teddy with a Santa hat waiting among the gifts
  const giftBear = createTeddyBear({ fur: '#b07a4f', inner: '#f1dcc0', hat: true });
  giftBear.position.set(0.3, 0, 0.42);
  giftBear.rotation.y = 0.5;
  giftBear.scale.setScalar(0.9);
  xmasGroup.add(giftBear);

  // Wreath on the back wall, right of the posters
  const wreath = new THREE.Group();
  wreath.position.set(-0.62, 2.28, -2.22);
  roomGroup.add(wreath);
  const wreathRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.05, 10, 28),
    new THREE.MeshStandardMaterial({ color: '#24563a', roughness: 0.9, flatShading: true })
  );
  wreath.add(wreathRing);
  for (let i = 0; i < 9; i++) {
    const a3 = (i / 9) * Math.PI * 2;
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), baubleMats[i % 3 === 1 ? 1 : 0]);
    berry.position.set(Math.cos(a3) * 0.15, Math.sin(a3) * 0.15, 0.045);
    wreath.add(berry);
  }
  const wreathBow = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 14), baubleMats[0]);
  wreathBow.position.set(0, -0.16, 0.05);
  wreathBow.scale.set(1.5, 0.8, 1);
  wreath.add(wreathBow);

  // Chunky knit pouf between the bed and the coffee table
  const pouf = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 28, 18),
    new THREE.MeshStandardMaterial({ color: '#d2b48c', roughness: 1 })
  );
  pouf.scale.set(1, 0.62, 1);
  pouf.position.set(0.05, 0.27, 1.42);
  pouf.castShadow = true;
  pouf.receiveShadow = true;
  roomGroup.add(pouf);
  const poufBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.29, 0.03, 10, 32),
    new THREE.MeshStandardMaterial({ color: '#b89870', roughness: 1 })
  );
  poufBand.rotation.x = Math.PI / 2;
  poufBand.position.set(0.05, 0.27, 1.42);
  roomGroup.add(poufBand);

  /* ---------- 4c. LIVED-IN DETAILS: life photo garland, sleeping cat, coffee steam, headphones, framed portrait ---------- */
  const texLoader = new THREE.TextureLoader(loadManager);
  /** Load a photo into a material, cropped to cover a w:h frame. */
  function loadCoverPhoto(url, mat, frameAspect) {
    texLoader.load(url, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      const img = tex.image;
      const imgAspect = img.width / img.height;
      if (imgAspect > frameAspect) {
        tex.repeat.set(frameAspect / imgAspect, 1);
        tex.offset.set((1 - tex.repeat.x) / 2, 0);
      } else {
        tex.repeat.set(1, imgAspect / frameAspect);
        tex.offset.set(0, (1 - tex.repeat.y) / 2);
      }
      mat.map = tex;
      mat.color.set('#ffffff');
      mat.needsUpdate = true;
    });
  }

  // Polaroid garland above the headboard ("Về mình")
  const lifeGroup = new THREE.Group();
  roomGroup.add(lifeGroup);
  const garlandPts = [];
  const gz0 = 0.32;
  const gz1 = 2.5;
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    garlandPts.push(new THREE.Vector3(-2.535, 2.0 - Math.sin(t * Math.PI) * 0.12, gz0 + (gz1 - gz0) * t));
  }
  lifeGroup.add(
    new THREE.Line(new THREE.BufferGeometry().setFromPoints(garlandPts), new THREE.LineBasicMaterial({ color: '#c8b8a0' }))
  );
  const polaroidPaper = new THREE.MeshStandardMaterial({ color: '#f7f3ea', roughness: 0.85 });
  const clipMat = new THREE.MeshStandardMaterial({ color: '#b98a5a', roughness: 0.6 });
  const polaroids = [];
  const photoCount = Math.min(6, lifePhotos.length || 6);
  for (let i = 0; i < photoCount; i++) {
    const t = (i + 0.5) / photoCount;
    const z = gz0 + (gz1 - gz0) * t;
    const yTop = 2.0 - Math.sin(t * Math.PI) * 0.12;
    const pivot = new THREE.Group();
    pivot.position.set(-2.525, yTop, z);
    pivot.userData.phase = i * 1.3;
    lifeGroup.add(pivot);
    const card = new THREE.Mesh(new RoundedBoxGeometry(0.012, 0.29, 0.24, 1, 0.004), polaroidPaper);
    card.position.set(0, -0.16, 0);
    card.castShadow = true;
    pivot.add(card);
    const photoMat = new THREE.MeshStandardMaterial({ color: '#3a3f4f', roughness: 0.55 });
    if (lifePhotos[i]) loadCoverPhoto(lifePhotos[i], photoMat, 1);
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), photoMat);
    photo.rotation.y = Math.PI / 2;
    photo.position.set(0.007, -0.14, 0);
    pivot.add(photo);
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.022), clipMat);
    clip.position.set(0.006, -0.01, 0);
    pivot.add(clip);
    pivot.rotation.x = (i % 2 ? 1 : -1) * 0.05;
    polaroids.push(pivot);
  }
  tagInteractive(lifeGroup, 'life');

  // Framed portrait on the nightstand
  if (portraitPhoto) {
    const pfGroup = new THREE.Group();
    pfGroup.position.set(-2.24, 0.62, -1.42);
    pfGroup.rotation.y = 0.95;
    roomGroup.add(pfGroup);
    const pf = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.21, 0.02, 2, 0.006), oakTrimMat);
    pf.position.y = 0.105;
    pf.rotation.x = -0.12;
    pf.castShadow = true;
    pfGroup.add(pf);
    const pMat = new THREE.MeshStandardMaterial({ color: '#555', roughness: 0.5 });
    loadCoverPhoto(portraitPhoto, pMat, 0.13 / 0.17);
    const pPhoto = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.17), pMat);
    pPhoto.position.z = 0.011;
    pf.add(pPhoto);
    tagInteractive(pfGroup, 'life');
  }

  // Family photo: landscape stand-up frame on the front-left corner of the desk (beside the laptop),
  // turned toward the room so the laptop / overview shots see it
  if (familyPhoto) {
    const ffGroup = new THREE.Group();
    ffGroup.position.set(-1.03, 0.918, -1.15);
    ffGroup.rotation.y = 0.33;
    roomGroup.add(ffGroup);
    const FW = 0.22;
    const FH = 0.16;
    const ff = new THREE.Mesh(new RoundedBoxGeometry(FW, FH, 0.018, 2, 0.006), oakTrimMat);
    ff.position.y = FH / 2 + 0.004;
    ff.rotation.x = -0.14;
    ff.castShadow = true;
    ffGroup.add(ff);
    // cream mat board, then the photo
    const matBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(FW - 0.026, FH - 0.026),
      new THREE.MeshStandardMaterial({ color: '#f3ece0', roughness: 0.9 })
    );
    matBoard.position.z = 0.0095;
    ff.add(matBoard);
    const PW = FW - 0.05;
    const PH = FH - 0.05;
    const fMat = new THREE.MeshStandardMaterial({ color: '#555', roughness: 0.45 });
    loadCoverPhoto(familyPhoto, fMat, PW / PH);
    const fPhoto = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), fMat);
    fPhoto.position.z = 0.0105;
    ff.add(fPhoto);
    // easel leg behind the frame
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.008), oakTrimMat);
    leg.position.set(0, 0.06, -0.04);
    leg.rotation.x = 0.42;
    ffGroup.add(leg);
    tagInteractive(ffGroup, 'life');
  }

  // Sleeping orange cat curled on the duvet (breathes!)
  const catGroup = new THREE.Group();
  catGroup.position.set(0.42, 0.58, 0.12);
  catGroup.rotation.y = 0.6;
  bedGroup.add(catGroup);
  const catFur = new THREE.MeshStandardMaterial({ color: '#e39a54', roughness: 0.95 });
  const catCream = new THREE.MeshStandardMaterial({ color: '#f6e2c4', roughness: 0.95 });
  const catBody = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), catFur);
  catBody.scale.set(1.25, 0.62, 1);
  catBody.position.y = 0.09;
  catBody.castShadow = true;
  catGroup.add(catBody);
  const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), catFur);
  catHead.position.set(0.17, 0.09, 0.08);
  catHead.scale.set(1, 0.85, 1.05);
  catHead.castShadow = true;
  catGroup.add(catHead);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), catCream);
  muzzle.position.set(0.235, 0.07, 0.1);
  muzzle.scale.set(0.8, 0.7, 1);
  catGroup.add(muzzle);
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.06, 4), catFur);
    ear.position.set(0.16, 0.165, 0.08 + side * 0.045);
    ear.rotation.set(side * 0.3, 0, -0.25);
    catGroup.add(ear);
  });
  const catTailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.2, 0.05, -0.02),
    new THREE.Vector3(-0.16, 0.04, 0.14),
    new THREE.Vector3(0.0, 0.035, 0.2),
    new THREE.Vector3(0.14, 0.035, 0.18),
  ]);
  const catTail = new THREE.Mesh(new THREE.TubeGeometry(catTailCurve, 20, 0.024, 8, false), catFur);
  catTail.castShadow = true;
  catGroup.add(catTail);

  // Coffee mug with rising steam, right of the mouse
  const mugGroup = new THREE.Group();
  mugGroup.position.set(1.2, 0.918, -1.08);
  roomGroup.add(mugGroup);
  const mugMat = new THREE.MeshStandardMaterial({ color: '#e8dccb', roughness: 0.45 });
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 20, 1, true), mugMat);
  mug.position.y = 0.05;
  mug.material.side = THREE.DoubleSide;
  mug.castShadow = true;
  mugGroup.add(mug);
  const mugBottom = new THREE.Mesh(new THREE.CircleGeometry(0.04, 20), mugMat);
  mugBottom.rotation.x = -Math.PI / 2;
  mugBottom.position.y = 0.002;
  mugGroup.add(mugBottom);
  const coffee = new THREE.Mesh(
    new THREE.CircleGeometry(0.042, 20),
    new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.2 })
  );
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.085;
  mugGroup.add(coffee);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 8, 16, Math.PI), mugMat);
  handle.position.set(0.045, 0.05, 0);
  handle.rotation.z = -Math.PI / 2;
  mugGroup.add(handle);
  const steamTex = createDustSpriteTexture();
  const steamPuffs = [];
  for (let i = 0; i < 6; i++) {
    const sm = new THREE.SpriteMaterial({ map: steamTex, color: '#f5efe6', transparent: true, opacity: 0, depthWrite: false });
    const puff = new THREE.Sprite(sm);
    puff.userData.phase = i / 6;
    puff.raycast = () => {};
    mugGroup.add(puff);
    steamPuffs.push(puff);
  }

  // Over-ear headphones resting flat behind the laptop
  const hpGroup = new THREE.Group();
  hpGroup.position.set(-0.32, 0.93, -2.02);
  hpGroup.rotation.set(-Math.PI / 2, 0, 0.3);
  roomGroup.add(hpGroup);
  const hpBand = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 24, Math.PI), matteBlackMat);
  hpBand.castShadow = true;
  hpGroup.add(hpBand);
  [-0.09, 0.09].forEach((x) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.035, 18), matteBlackMat);
    cup.position.set(x, -0.01, 0);
    cup.rotation.z = Math.PI / 2;
    cup.castShadow = true;
    hpGroup.add(cup);
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.012, 18),
      new THREE.MeshStandardMaterial({ color: '#c58f6b', roughness: 0.9 })
    );
    pad.position.set(x - Math.sign(x) * 0.022, -0.01, 0);
    pad.rotation.z = Math.PI / 2;
    hpGroup.add(pad);
  });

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
    new THREE.PointsMaterial({
      color: '#fde68a',
      map: createDustSpriteTexture(),
      size: 0.05,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  roomGroup.add(dustPoints);

  // Dust is decoration only: never let it intercept pointer picking.
  dustPoints.raycast = () => {};

  /* ---------- Camera Fly-To & Lighting Mood ---------- */
  const OVERVIEW_PORTRAIT = { pos: [7.6, 5.8, 8.0], target: [0.05, 1.05, -0.15] };
  const targetCamPos = new THREE.Vector3(...CAMERA_PRESETS.overview.pos);
  const targetLookAt = new THREE.Vector3(...CAMERA_PRESETS.overview.target);
  let isFlying = false;

  function flyTo(zoneId) {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const portrait = w / h < 0.85;
    const preset =
      zoneId === 'overview' && portrait && !embedded
        ? OVERVIEW_PORTRAIT
        : CAMERA_PRESETS[zoneId] || CAMERA_PRESETS.overview;
    targetCamPos.set(...preset.pos);
    targetLookAt.set(...preset.target);
    isFlying = true;
  }

  // Horizontal framing offset in px (positive = room shifts right on screen), eased each frame.
  // In scroll mode on portrait screens the story card is a bottom sheet, so the subject is also
  // lifted into the upper part of the screen (framingY, a fraction of the height).
  let framingTarget = 0;
  let framingCurrent = 0;
  let framingYCurrent = 0;
  function framingYTarget() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    return scrollMode && w / h < 0.85 && !introWanted ? 0.2 : 0;
  }
  function applyFraming() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const fy = framingYCurrent * h;
    if (Math.abs(framingCurrent) < 0.5 && Math.abs(fy) < 0.5) camera.clearViewOffset();
    else camera.setViewOffset(w, h, -framingCurrent, fy, w, h);
  }
  function setFraming(px) {
    framingTarget = px || 0;
  }

  /** Scroll mode: move the camera goal (the render loop eases toward it). */
  function setCameraGoal(pos, target, instant = false) {
    const moved =
      Math.abs(targetCamPos.x - pos[0]) + Math.abs(targetCamPos.y - pos[1]) + Math.abs(targetCamPos.z - pos[2]) > 0.01 ||
      Math.abs(targetLookAt.x - target[0]) + Math.abs(targetLookAt.y - target[1]) + Math.abs(targetLookAt.z - target[2]) > 0.01;
    targetCamPos.set(pos[0], pos[1], pos[2]);
    targetLookAt.set(target[0], target[1], target[2]);
    if (moved) {
      look.yawGoal = 0;
      look.pitchGoal = 0;
    }
    if (instant) {
      camera.position.copy(targetCamPos);
      controls.target.copy(targetLookAt);
      look.yaw = look.pitch = look.yawGoal = look.pitchGoal = 0;
      look.applied.set(0, 0, 0);
    }
    isFlying = true;
  }

  // Practical lamps dim/brighten together (0 = lights off, 1 = normal) — used for the "lights come on" intro.
  const LAMP_BASE = { desk: deskBarLight.intensity, bed: bedLampLight.intensity, shelf: shelfAccentLight.intensity };
  let lampLevel = 1;
  function setLightLevel(level) {
    const l = Math.min(1, Math.max(0, level));
    lampLevel = 0.08 + 0.92 * l;
    deskBarLight.intensity = LAMP_BASE.desk * lampLevel;
    bedLampLight.intensity = LAMP_BASE.bed * lampLevel;
    shelfAccentLight.intensity = LAMP_BASE.shelf * lampLevel;
    renderer.toneMappingExposure = 0.5 + 0.5 * l;
  }

  // Intro: start further out and swung to the side, then glide into the overview shot.
  if (!embedded && !scrollMode) {
    const intro = isPortrait ? OVERVIEW_PORTRAIT : CAMERA_PRESETS.overview;
    targetCamPos.set(...intro.pos);
    targetLookAt.set(...intro.target);
    const offset = new THREE.Vector3().subVectors(targetCamPos, targetLookAt);
    const sph = new THREE.Spherical().setFromVector3(offset);
    sph.radius = Math.min(controls.maxDistance - 0.1, sph.radius * 1.35);
    sph.theta = Math.min(controls.maxAzimuthAngle - 0.05, sph.theta + 0.55);
    sph.phi = Math.max(controls.minPolarAngle + 0.05, sph.phi - 0.18);
    camera.position.copy(targetLookAt).add(new THREE.Vector3().setFromSpherical(sph));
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

  /* ---------- Post-processing: AO for contact shadows, bloom for glowing lights, hover outline, vignette ---------- */
  let composer = null;
  let renderPass = null;
  let gtaoPass = null;
  let outlinePass = null;
  let bloomPass = null;
  if (usePostFx) {
    const rt = new THREE.WebGLRenderTarget(width * pixelRatio, height * pixelRatio, {
      type: THREE.HalfFloatType,
      samples: useHeavyFx ? 4 : 2,
    });
    composer = new EffectComposer(renderer, rt);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(width, height);
    renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    if (useHeavyFx) {
      gtaoPass = new GTAOPass(scene, camera, width, height);
      gtaoPass.updateGtaoMaterial({ radius: 0.32, distanceExponent: 1.4, thickness: 1.2, scale: 1.0, samples: 12 });
      gtaoPass.blendIntensity = 0.8;
      composer.addPass(gtaoPass);

      outlinePass = new OutlinePass(new THREE.Vector2(width, height), scene, camera);
      outlinePass.edgeStrength = 3.2;
      outlinePass.edgeGlow = 0.35;
      outlinePass.edgeThickness = 1.4;
      outlinePass.visibleEdgeColor.set(LIGHT_MOODS.cozy.outline);
      outlinePass.hiddenEdgeColor.set('#3a2a14');
      outlinePass.enabled = false;
      composer.addPass(outlinePass);
    }

    // Threshold ~1 in linear HDR: only emissive LEDs / lamps / screens bloom, lit walls don't.
    bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), scrollMode ? 0.16 : 0.26, 0.45, 1.25);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    const vignettePass = new ShaderPass(VignetteShader);
    vignettePass.uniforms.offset.value = 1.0;
    vignettePass.uniforms.darkness.value = 1.1;
    composer.addPass(vignettePass);
  }

  /* ---------- Opening world (scroll story): rendered instead of the room until the hand-off ---------- */
  let intro = null;
  let roomRT = null;
  const introGoalPos = new THREE.Vector3();
  const introGoalTarget = new THREE.Vector3();
  const introLook = new THREE.Vector3();
  let introWanted = false;
  let introShowing = false;
  let introReveal = 0;
  if (withIntro && composer) {
    roomRT = new THREE.WebGLRenderTarget(width * pixelRatio * roomRTScale, height * pixelRatio * roomRTScale, {
      type: THREE.HalfFloatType,
      samples: 2,
    });
    intro = buildIntroWorld(roomRT.texture, width / height, { lite: tier === 'low' });
  }

  /** Scroll story: drive the opening world. active=false hands off to the room once the camera arrives. */
  function setIntroState({ active, pos, target, rain = 1, reveal = 0, instant = false }) {
    if (!intro) return;
    introWanted = !!active;
    if (pos) introGoalPos.set(pos[0], pos[1], pos[2]);
    if (target) introGoalTarget.set(target[0], target[1], target[2]);
    intro.setRain(rain);
    introReveal = reveal;
    if (instant) {
      intro.camera.position.copy(introGoalPos);
      introLook.copy(introGoalTarget);
    }
    if (introWanted) introShowing = true;
  }

  function introHandoffDistance() {
    return intro ? intro.handoffDistance() : 1;
  }

  // Meshes per interactive zone (used for the hover outline).
  const zoneMeshes = {};
  roomGroup.traverse((child) => {
    const z = child.isMesh && child.userData.zone;
    if (z) (zoneMeshes[z] ||= []).push(child);
  });

  let highlightedZone = null;
  function setHighlight(zoneId) {
    highlightedZone = zoneId || null;
    // The scroll story already frames each object with the camera; a glowing outline on top of
    // bright screens + bloom only adds glare (esp. on phones).
    if (!outlinePass || scrollMode) return;
    outlinePass.selectedObjects = highlightedZone ? zoneMeshes[highlightedZone] || [] : [];
    outlinePass.enabled = outlinePass.selectedObjects.length > 0;
  }

  function setLightingMood(mood) {
    const m = LIGHT_MOODS[mood] || LIGHT_MOODS.cozy;
    hemiLight.color.set(m.hemi);
    hemiLight.intensity = m.hemiIntensity;
    keyLight.intensity = m.key;
    deskBarLight.color.set(m.desk);
    bedLampLight.color.set(m.bed);
    shelfAccentLight.color.set(m.shelf);
    wallLedMat.color.set(m.led);
    wallLedMat.emissive.set(m.ledEmissive);
    if (outlinePass) outlinePass.visibleEdgeColor.set(m.outline);
    if (bloomPass) bloomPass.strength = (mood === "neon" ? 0.4 : 0.26) * (scrollMode ? 0.62 : 1);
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
    if (introShowing) return null;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(roomGroup.children, true);
    for (const h of hits) {
      const o = h.object;
      if (!o.isMesh || !o.visible) continue;
      if (o.userData.zone) {
        return { zone: o.userData.zone, projectId: o.userData.projectId || null };
      }
      // Faint see-through meshes (glass, light rays) shouldn't block what's behind them.
      const mat = Array.isArray(o.material) ? o.material[0] : o.material;
      if (mat && mat.transparent && mat.opacity < 0.5) continue;
      // First solid, non-interactive surface: the object behind it is hidden, so nothing is picked.
      return null;
    }
    return null;
  }

  function onPointerMove(e) {
    if (e.pointerType === 'touch') return;
    const hit = pickHit(e.clientX, e.clientY);
    const z = hit ? hit.zone : null;
    if (z !== hoveredZone) {
      hoveredZone = z;
      renderer.domElement.style.cursor = z ? 'pointer' : 'grab';
      setHighlight(z);
      if (onHoverZone) onHoverZone(z);
    }
  }

  function onPointerLeave() {
    if (hoveredZone) {
      hoveredZone = null;
      setHighlight(null);
      if (onHoverZone) onHoverZone(null);
    }
  }

  // Scroll mode look-around: drag (mouse) or swipe sideways (touch) to orbit a little around the
  // current stop's look target. Clamped so the camera never leaves the room; a new stop springs back.
  const look = {
    yaw: 0,
    pitch: 0,
    yawGoal: 0,
    pitchGoal: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    used: false,
    applied: new THREE.Vector3(),
  };
  const LOOK_YAW = 0.62;
  const LOOK_PITCH = 0.22;
  const lookSph = new THREE.Spherical();
  const lookVec = new THREE.Vector3();

  function onPointerDown(e) {
    downPos = { x: e.clientX, y: e.clientY };
    if (scrollMode && !introShowing) {
      look.dragging = true;
      look.lastX = e.clientX;
      look.lastY = e.clientY;
      if (e.pointerType !== 'touch') renderer.domElement.style.cursor = 'grabbing';
    }
  }

  function onLookMove(e) {
    if (!look.dragging) return;
    const w = container.clientWidth || window.innerWidth;
    const dx = e.clientX - look.lastX;
    const dy = e.clientY - look.lastY;
    look.lastX = e.clientX;
    look.lastY = e.clientY;
    const speed = (Math.PI * 0.9) / Math.max(320, w);
    look.yawGoal = THREE.MathUtils.clamp(look.yawGoal - dx * speed, -LOOK_YAW, LOOK_YAW);
    // touch: vertical swipes belong to page scroll (touch-action: pan-y), so only yaw there
    if (e.pointerType !== 'touch') {
      look.pitchGoal = THREE.MathUtils.clamp(look.pitchGoal - dy * speed, -LOOK_PITCH, LOOK_PITCH);
    }
    if (!look.used && Math.abs(look.yawGoal) + Math.abs(look.pitchGoal) > 0.08) {
      look.used = true;
      if (onLookAround) onLookAround();
    }
  }

  function endLook(e) {
    if (!look.dragging) return;
    look.dragging = false;
    if (e && e.pointerType !== 'touch') renderer.domElement.style.cursor = hoveredZone ? 'pointer' : 'grab';
  }

  function onPointerUp(e) {
    endLook(e);
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
    const hit = pickHit(e.clientX, e.clientY);
    if (hit && onSelectZone) {
      if (!embedded && !scrollMode && hit.zone !== 'music') {
        flyTo(hit.zone);
      }
      onSelectZone(hit.zone, hit.projectId);
    }
  }

  renderer.domElement.style.cursor = 'grab';
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerleave', onPointerLeave);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  if (scrollMode) {
    window.addEventListener('pointermove', onLookMove);
    window.addEventListener('pointerup', endLook);
    renderer.domElement.addEventListener('pointercancel', endLook);
  }
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  function onResize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const portrait = w / h < 0.85;
    camera.fov = fovFor(w / h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (composer) composer.setSize(w, h);
    if (roomRT) roomRT.setSize(w * pixelRatio * roomRTScale, h * pixelRatio * roomRTScale);
    if (intro) intro.resize(w, h);
    applyFraming();
  }
  window.addEventListener('resize', onResize);

  const clockInterval = setInterval(clockObj.update, 15000);

  // Live Hanoi weather: temperature on the desk clock, sky/rain/snow in the opening scene
  let disposed = false;
  function setWeather(w) {
    if (disposed || !w) return;
    clockObj.setTemp(w.temp);
    if (intro) intro.setWeather({ kind: w.kind, noel: isNoelSeason() });
  }
  getHanoiWeather().then(setWeather);
  const tempVec = new THREE.Vector3();
  let animId = 0;
  const clock = new THREE.Clock();
  let readyFired = false;
  let firstFrameAt = 0;

  /** Change render resolution at runtime (adaptive quality). */
  function applyPixelRatio(pr) {
    pixelRatio = pr;
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h);
    if (composer) {
      composer.setPixelRatio(pr);
      composer.setSize(w, h);
    }
    if (roomRT) roomRT.setSize(w * pr * roomRTScale, h * pr * roomRTScale);
  }

  // Adaptive quality: average the real frame time over ~1.5 s windows once the page is ready;
  // if it stays above ~26 ms (< ~38 fps), drop one step: GTAO -> resolution (down to 1x) -> bloom.
  const MIN_PIXEL_RATIO = 1;
  let gtaoOff = false;
  let perfLast = 0;
  let perfSum = 0;
  let perfFrames = 0;
  let perfCooldownUntil = 0;
  let qualityLocked = embedded || !usePostFx;
  function downgradeQuality() {
    if (gtaoPass && !gtaoOff) {
      gtaoOff = true;
      gtaoPass.enabled = false;
      return true;
    }
    if (pixelRatio > MIN_PIXEL_RATIO + 0.01) {
      applyPixelRatio(Math.max(MIN_PIXEL_RATIO, Math.round((pixelRatio - 0.25) * 100) / 100));
      return true;
    }
    if (bloomPass && bloomPass.enabled) {
      bloomPass.enabled = false;
      return true;
    }
    return false;
  }
  function adaptQuality(now) {
    if (qualityLocked || !firstFrameAt) return;
    const frame = perfLast ? now - perfLast : 0;
    perfLast = now;
    // skip the warm-up after the first frame, tab switches and long hitches (shader compiles, GC)
    if (now - firstFrameAt < 2500 || now < perfCooldownUntil || frame <= 0 || frame > 250) return;
    perfSum += frame;
    perfFrames += 1;
    if (perfSum < 1500) return;
    const avg = perfSum / perfFrames;
    perfSum = 0;
    perfFrames = 0;
    if (avg > 26) {
      if (downgradeQuality()) perfCooldownUntil = now + 1200;
      else qualityLocked = true;
    }
  }

  function animate() {
    animId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.elapsedTime;

    if (scrollMode) camera.position.sub(look.applied);

    if (isFlying) {
      // Frame-rate independent easing (same feel as the old per-frame 0.068 lerp at 60fps).
      camera.position.lerp(targetCamPos, 1 - Math.exp(-4.2 * dt));
      controls.target.lerp(targetLookAt, 1 - Math.exp(-4.9 * dt));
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

    // Lived-in motion: cat breathing & tail flick, coffee steam, fairy-light twinkle, swaying polaroids
    const breath = Math.sin(elapsed * 1.6);
    catBody.scale.set(1.25 + breath * 0.012, 0.62 + breath * 0.03, 1 + breath * 0.012);
    catHead.position.y = 0.09 + breath * 0.004;
    catTail.rotation.y = Math.sin(elapsed * 0.7) * 0.08;
    steamPuffs.forEach((p) => {
      const k = (elapsed * 0.32 + p.userData.phase) % 1;
      p.position.set(Math.sin(k * 6 + p.userData.phase * 9) * 0.02, 0.1 + k * 0.28, 0);
      p.scale.setScalar(0.04 + k * 0.09);
      p.material.opacity = Math.sin(k * Math.PI) * 0.28;
    });
    treeStarMat.emissiveIntensity = 1.4 + Math.sin(elapsed * 1.6) * 0.35;
    fairyBulbMats.forEach((m, i) => {
      m.emissiveIntensity = 1.7 + Math.sin(elapsed * (1.3 + i * 0.4) + i * 2.1) * 0.8;
    });
    polaroids.forEach((pv) => {
      pv.rotation.z = Math.sin(elapsed * 0.9 + pv.userData.phase) * 0.035;
    });

    // Subtle living motion
    chairGroup.rotation.y = 0.22 + Math.sin(elapsed * 0.6) * 0.05;
    aquaLight.intensity = (2.4 + Math.sin(elapsed * 3.0) * 0.08) * lampLevel;
    dustPoints.rotation.y = elapsed * 0.03;

    // Spin vinyl record & pivot tonearm smoothly when music is playing!
    if (isMusicPlaying) {
      vinylDisc.rotation.y -= 2.1 * dt;
    }
    const targetArmRot = isMusicPlaying ? 0.48 : 0.05;
    tonearmPivot.rotation.y += (targetArmRot - tonearmPivot.rotation.y) * (1 - Math.exp(-5 * dt));

    const fyT = framingYTarget();
    if (Math.abs(framingTarget - framingCurrent) > 0.3 || Math.abs(fyT - framingYCurrent) > 0.001) {
      const k = 1 - Math.exp(-5 * dt);
      framingCurrent += (framingTarget - framingCurrent) * k;
      framingYCurrent += (fyT - framingYCurrent) * k;
      applyFraming();
    }

    if (scrollMode) {
      const lk = 1 - Math.exp(-7 * dt);
      look.yaw += (look.yawGoal - look.yaw) * lk;
      look.pitch += (look.pitchGoal - look.pitch) * lk;
      look.applied.set(0, 0, 0);
      if (Math.abs(look.yaw) > 1e-4 || Math.abs(look.pitch) > 1e-4) {
        lookVec.copy(camera.position).sub(controls.target);
        lookSph.setFromVector3(lookVec);
        lookSph.theta += look.yaw;
        lookSph.phi = THREE.MathUtils.clamp(lookSph.phi + look.pitch, 0.35, Math.PI / 2.05);
        lookVec.setFromSpherical(lookSph).add(controls.target);
        look.applied.copy(lookVec).sub(camera.position);
        camera.position.copy(lookVec);
      }
      camera.lookAt(controls.target);
    } else controls.update();

    if (intro && introShowing) {
      const k = 1 - Math.exp(-6 * dt);
      intro.camera.position.lerp(introGoalPos, k);
      introLook.lerp(introGoalTarget, k);
      intro.camera.lookAt(introLook);
      intro.update(elapsed, dt);
      // Stay in the opening world until the camera has actually reached the hand-off frame
      if (!introWanted && intro.camera.position.distanceTo(introGoalPos) < 0.02) introShowing = false;
    }

    if (intro && introShowing) {
      // 1) live room view for the rain window, 2) the opening world through the full post stack
      renderer.setRenderTarget(roomRT);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderPass.scene = intro.scene;
      renderPass.camera = intro.camera;
      if (gtaoPass) gtaoPass.enabled = false;
      if (outlinePass) outlinePass.enabled = false;
      composer.render(dt);
    } else if (composer) {
      if (renderPass.scene !== scene) {
        renderPass.scene = scene;
        renderPass.camera = camera;
        if (gtaoPass) gtaoPass.enabled = !gtaoOff;
        if (outlinePass) outlinePass.enabled = outlinePass.selectedObjects.length > 0;
      }
      composer.render(dt);
    } else renderer.render(scene, camera);

    // Ready once the first frame is on screen and the photos are in (or after 2.5 s, whichever first).
    const now = performance.now();
    if (!firstFrameAt) {
      firstFrameAt = now;
      reportProgress(assetsDone ? 0.96 : 0.62 + 0.28 * (assetsLoaded / Math.max(1, assetsTotal)));
    }
    if (!readyFired && (assetsDone || now - firstFrameAt > 2500)) {
      readyFired = true;
      reportProgress(1);
      if (onReady) onReady();
    }
    adaptQuality(now);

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
  if (!assetsTotal) assetsDone = true;
  reportProgress(0.6);
  animate();

  return {
    flyTo,
    setCameraGoal,
    setLightLevel,
    setFraming,
    setIntroState,
    introHandoffDistance,
    setHighlight,
    setLightingMood,
    setMonitorProject,
    setMusicPlaying,
    setWeather,
    /** 'high' | 'mid' | 'low': the starting quality tier picked for this device. */
    qualityTier: tier,
    dispose() {
      disposed = true;
      cancelAnimationFrame(animId);
      clearInterval(clockInterval);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onLookMove);
      window.removeEventListener('pointerup', endLook);
      renderer.domElement.removeEventListener('pointercancel', endLook);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();

      // Free every GPU resource the scene created (geometries, materials, canvas textures).
      const textures = new Set([catTex, activeProjectTex, backdropTex].filter(Boolean));
      const materials = new Set();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
        mats.forEach((m) => materials.add(m));
      });
      materials.forEach((m) => {
        for (const v of Object.values(m)) {
          if (v && v.isTexture) textures.add(v);
        }
        m.dispose();
      });
      textures.forEach((t) => t.dispose());

      if (intro) intro.dispose();
      if (roomRT) roomRT.dispose();
      if (composer) {
        composer.passes.forEach((p) => p.dispose && p.dispose());
        composer.dispose();
      }
      pmrem.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
