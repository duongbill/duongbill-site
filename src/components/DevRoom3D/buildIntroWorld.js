import * as THREE from 'three';

/**
 * Opening world for the scroll story: crisp night sky with shooting stars → clouds → a sleeping
 * city → one lit apartment window with rain on the glass. The window shows the live room render
 * (roomTexture), so flying into it hands off seamlessly to the real room scene.
 *
 * Coordinates: the hero house window is centred at WINDOW_CENTER, facing +Z.
 */
export const WINDOW_CENTER = new THREE.Vector3(0, 1.45, 1.52);
export const WINDOW_HEIGHT = 1.0;

function softDotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.12)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function cloudTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  for (let i = 0; i < 26; i++) {
    const x = 60 + Math.random() * 136;
    const y = 90 + Math.random() * 76;
    const r = 30 + Math.random() * 50;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.16)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Building facade: grid of windows, ~35% lit (warm or cool), the rest dark. Pixel (0,0) = wall. */
function windowsTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 512, 512);
  const cols = 8;
  const rows = 8;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const r = Math.random();
      // the city is asleep: only ~7% of windows still lit
      if (r > 0.93) ctx.fillStyle = r > 0.985 ? "#9fc4ff" : "#ffc98a";
      else ctx.fillStyle = '#0b0d14';
      ctx.fillRect(x * 64 + 18, y * 64 + 16, 28, 34);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Scale a BoxGeometry's UVs so the window texture tiles at a constant world size (1 tile = 4m, 8x8 windows). */
function tileBoxUVs(geo, w, h, d) {
  const uv = geo.attributes.uv;
  // face order: +x, -x, +y, -y, +z, -z (4 verts each)
  const sizes = [
    [d, h], [d, h], [0, 0], [0, 0], [w, h], [w, h],
  ];
  for (let f = 0; f < 6; f++) {
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * (sizes[f][0] / 4), uv.getY(i) * (sizes[f][1] / 4));
    }
  }
  uv.needsUpdate = true;
}

const rainVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Rain on glass: fogged, blurred view of the room, with clear refracting droplets & trails.
const rainFragment = /* glsl */ `
  uniform sampler2D tRoom;
  uniform float uTime;
  uniform float uRain;
  uniform float uAspect;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  // One layer of drops. Returns xy = refraction offset, z = drop mask, w = trail mask.
  vec4 dropLayer(vec2 uv, float t, float scale, float moving) {
    vec2 g = uv * vec2(scale * uAspect, scale);
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    float h = hash(id);
    float present = step(0.3, h);
    float speed = (0.15 + h * 0.5) * moving;
    float cy = 0.45 - fract(h * 13.7 + t * speed) * 0.9;
    float cx = (hash(id + 4.3) - 0.5) * 0.55 + sin(t * 2.0 + h * 20.0) * 0.03 * moving;
    vec2 d = (f - vec2(cx, cy)) * vec2(1.0, 1.25);
    float r = 0.1 + 0.12 * hash(id + 1.9);
    float m = smoothstep(r, r * 0.55, length(d)) * present;
    float trail = moving * present * smoothstep(r * 0.45, 0.0, abs(f.x - cx)) * step(cy, f.y) * smoothstep(0.5, cy, f.y);
    return vec4(d * m * 1.6 / scale, m, trail);
  }

  vec3 blurSample(vec2 uv, float radius) {
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 12; i++) {
      float a = float(i) * 2.39996;
      float rr = radius * sqrt((float(i) + 0.5) / 12.0);
      acc += texture2D(tRoom, uv + vec2(cos(a), sin(a) * uAspect) * rr).rgb;
    }
    return acc / 12.0;
  }

  void main() {
    vec2 uv = vUv;
    vec4 a = dropLayer(uv, uTime, 7.0, 1.0);
    vec4 b = dropLayer(uv + 0.37, uTime, 16.0, 0.0);
    vec4 c = dropLayer(uv + 0.71, uTime, 28.0, 0.0);
    vec2 offset = (a.xy + b.xy * 0.7 + c.xy * 0.5) * uRain;
    float clear = clamp(a.z + b.z + c.z + a.w * 0.8, 0.0, 1.0) * uRain;

    vec3 sharp = texture2D(tRoom, uv - offset * 2.2).rgb;
    vec3 fogged = blurSample(uv, 0.018 * uRain);
    // condensation: slightly lifted, cooler haze
    fogged = mix(fogged, fogged * 0.75 + vec3(0.05, 0.06, 0.09), 0.5 * uRain);
    vec3 col = mix(fogged, sharp, mix(1.0 - uRain, 1.0, clear));
    // bright rim on drops catching the street light
    col += vec3(0.25, 0.22, 0.2) * pow(a.z, 6.0) * uRain;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function buildIntroWorld(roomTexture, aspect, { lite = false } = {}) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#0d1226', 0.012);
  const camera = new THREE.PerspectiveCamera(50, aspect, 0.05, 1200);
  const disposables = [];
  const track = (o) => (disposables.push(o), o);

  // Sky gradient dome
  const skyGeo = track(new THREE.SphereGeometry(600, 32, 16));
  const skyMat = track(
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {},
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `varying vec3 vP; void main(){
        float h = normalize(vP).y;
        vec3 top = vec3(0.008, 0.011, 0.035);
        vec3 mid = vec3(0.025, 0.032, 0.08);
        vec3 low = vec3(0.06, 0.055, 0.1);
        vec3 col = mix(low, mid, smoothstep(-0.05, 0.2, h));
        col = mix(col, top, smoothstep(0.2, 0.8, h));
        gl_FragColor = vec4(col, 1.0);
      }`,
    })
  );
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // Star field (upper hemisphere)
  const dot = track(softDotTexture());
  const starCount = 2600;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 0.95);
    const r = 450;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 10;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const warm = Math.random();
    const b = 0.35 + Math.random() * 0.6;
    starCol[i * 3] = b * (warm > 0.7 ? 1.0 : 0.8);
    starCol[i * 3 + 1] = b * 0.85;
    starCol[i * 3 + 2] = b * (warm > 0.7 ? 0.7 : 1.0);
  }
  const starGeo = track(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const starMat = track(
    new THREE.PointsMaterial({
      size: 2.4,
      sizeAttenuation: false,
      map: dot,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Moon
  const moonCanvas = document.createElement('canvas');
  moonCanvas.width = moonCanvas.height = 128;
  const mctx = moonCanvas.getContext('2d');
  const mg = mctx.createRadialGradient(56, 56, 4, 64, 64, 60);
  mg.addColorStop(0, '#fffaf0');
  mg.addColorStop(0.92, '#efe4cf');
  mg.addColorStop(1, 'rgba(239,228,207,0)');
  mctx.fillStyle = mg;
  mctx.beginPath();
  mctx.arc(64, 64, 60, 0, Math.PI * 2);
  mctx.fill();
  mctx.fillStyle = 'rgba(160,150,135,0.18)';
  [[48, 50, 9], [76, 70, 12], [60, 84, 6]].forEach(([x, y, r]) => {
    mctx.beginPath();
    mctx.arc(x, y, r, 0, Math.PI * 2);
    mctx.fill();
  });
  const moonTex = track(new THREE.CanvasTexture(moonCanvas));
  moonTex.colorSpace = THREE.SRGBColorSpace;
  const moon = new THREE.Sprite(
    track(new THREE.SpriteMaterial({ map: moonTex, color: new THREE.Color(1.05, 1.02, 0.95), fog: false, depthWrite: false }))
  );
  moon.position.set(-150, 175, -280);
  moon.scale.setScalar(24);
  scene.add(moon);
  const halo = new THREE.Sprite(
    track(new THREE.SpriteMaterial({ map: dot, color: '#b9c3ff', transparent: true, opacity: 0.08, fog: false, depthWrite: false }))
  );
  halo.position.copy(moon.position);
  halo.scale.setScalar(70);
  scene.add(halo);

  // Shooting stars: a few streaks crossing the sky now and then (head bright, tail fades)
  const meteors = [];
  const meteorMat = track(
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, fog: false, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  for (let i = 0; i < 4; i++) {
    const g = track(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array([1, 0.97, 0.9, 0, 0, 0]), 3));
    const line = new THREE.Line(g, meteorMat);
    line.frustumCulled = false;
    line.userData = { t: -Math.random() * 6 - i * 2.5, start: new THREE.Vector3(), dir: new THREE.Vector3() };
    scene.add(line);
    meteors.push(line);
  }
  function respawnMeteor(m) {
    m.userData.start.set(-120 + Math.random() * 240, 110 + Math.random() * 90, -260 + Math.random() * 60);
    m.userData.dir.set(-(0.6 + Math.random() * 0.5), -(0.35 + Math.random() * 0.3), 0).normalize();
    m.userData.t = 0;
  }

  // Clouds layer the camera dives through
  const cloudTex = track(cloudTexture());
  const clouds = [];
  for (let i = 0; i < 30; i++) {
    const m = track(
      new THREE.SpriteMaterial({
        map: cloudTex,
        color: '#3f4769',
        transparent: true,
        opacity: 0.2 + Math.random() * 0.18,
        depthWrite: false,
      })
    );
    const s = new THREE.Sprite(m);
    s.position.set((Math.random() - 0.5) * 120, 12 + Math.random() * 6, -30 + Math.random() * 75);
    s.scale.setScalar(26 + Math.random() * 30);
    s.userData.drift = 0.3 + Math.random() * 0.5;
    s.userData.baseOpacity = m.opacity;
    scene.add(s);
    clouds.push(s);
  }

  // Lights
  scene.add(new THREE.HemisphereLight('#6f7fb8', '#140e18', 0.55));
  const moonLight = new THREE.DirectionalLight('#aab8ff', 0.6);
  moonLight.position.set(-60, 80, -40);
  scene.add(moonLight);
  const porch = new THREE.PointLight('#ffb468', 6, 9, 1.6);
  porch.position.set(0, 2.6, 3.2);
  scene.add(porch);

  // Ground + road leading to the house
  const ground = new THREE.Mesh(
    track(new THREE.PlaneGeometry(400, 400)),
    track(new THREE.MeshStandardMaterial({ color: '#141421', roughness: 0.95 }))
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  const road = new THREE.Mesh(
    track(new THREE.PlaneGeometry(4.2, 80)),
    track(new THREE.MeshStandardMaterial({ color: '#1d1e2b', roughness: 0.35, metalness: 0.2 }))
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.01, 44);
  scene.add(road);

  // Street lamps along the road (emissive heads + soft ground pools)
  const lampHeadMat = track(new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffb45c', emissiveIntensity: 1.4 }));
  const poleMat = track(new THREE.MeshStandardMaterial({ color: '#2a2a35', roughness: 0.6 }));
  const poolMat = track(
    new THREE.MeshBasicMaterial({ map: dot, color: '#ffae5c', transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  const poleGeo = track(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8));
  const headGeo = track(new THREE.SphereGeometry(0.16, 10, 8));
  const poolGeo = track(new THREE.PlaneGeometry(5, 5));
  for (let z = 8; z < 80; z += 9) {
    [-2.7, 2.7].forEach((x, k) => {
      if ((z / 9 + k) % 2 > 1) return;
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(x, 1.6, z);
      scene.add(pole);
      const head = new THREE.Mesh(headGeo, lampHeadMat);
      head.position.set(x, 3.25, z);
      scene.add(head);
      const pool = new THREE.Mesh(poolGeo, poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(x * 0.7, 0.02, z);
      scene.add(pool);
    });
  }

  // Town blocks: keep a clear corridor (|x| < 5) along the camera path to the house
  const facadeTex = [track(windowsTexture()), track(windowsTexture()), track(windowsTexture())];
  const wallColors = ['#22243a', '#2a2433', '#1f2a33', '#2e2a3a'];
  const buildingMats = facadeTex.map((t, i) =>
    track(
      new THREE.MeshStandardMaterial({
        color: wallColors[i],
        roughness: 0.85,
        emissive: '#ffffff',
        emissiveMap: t,
        emissiveIntensity: 0.7,
      })
    )
  );
  const roofMat = track(new THREE.MeshStandardMaterial({ color: '#191a26', roughness: 0.9 }));
  for (let gx = -11; gx <= 11; gx++) {
    for (let gz = -8; gz <= 14; gz++) {
      const x = gx * 7 + (Math.random() - 0.5) * 2;
      const z = gz * 7 + (Math.random() - 0.5) * 2;
      if (Math.abs(x) < 6.5 && z > -6) continue; // avenue corridor + apartment plot
      if (Math.random() < 0.18) continue;
      const w = 3 + Math.random() * 2.6;
      const d = 3 + Math.random() * 2.6;
      const far = Math.hypot(x, z) > 45;
      const h = far ? 18 + Math.random() * 42 : 9 + Math.random() * 18;
      const geo = track(new THREE.BoxGeometry(w, h, d));
      tileBoxUVs(geo, w, h, d);
      const b = new THREE.Mesh(geo, [
        buildingMats[(gx + gz + 30) % 3],
        buildingMats[(gx + 31) % 3],
        roofMat,
        roofMat,
        buildingMats[(gz + 32) % 3],
        buildingMats[(gx * gz + 33) % 3],
      ]);
      b.position.set(x, h / 2, z);
      scene.add(b);
    }
  }

  // Hero apartment block: dark mid-rise, the only warm window is on the first floor
  const house = new THREE.Group();
  scene.add(house);
  const houseWallMat = track(new THREE.MeshStandardMaterial({ color: '#2b2838', roughness: 0.9 }));
  const bodyGeo = track(new THREE.BoxGeometry(5, 14, 3));
  const body = new THREE.Mesh(bodyGeo, houseWallMat);
  body.position.set(0, 7, 0);
  house.add(body);
  // Dark (sleeping) window rows on the facade above
  const darkWinMat = track(new THREE.MeshStandardMaterial({ color: '#141520', roughness: 0.3, metalness: 0.4 }));
  const darkWinGeo = track(new THREE.PlaneGeometry(0.9, 1.0));
  for (let fl = 1; fl < 5; fl++) {
    [-1.5, 0, 1.5].forEach((x) => {
      const w = new THREE.Mesh(darkWinGeo, darkWinMat);
      w.position.set(x, 1.45 + fl * 2.8, 1.505);
      house.add(w);
    });
  }
  const balcony = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.12, 0.5)), houseWallMat);
  balcony.position.set(0, 2.85, 1.7);
  house.add(balcony);

  const rainMat = track(
    new THREE.ShaderMaterial({
      uniforms: {
        tRoom: { value: roomTexture },
        uTime: { value: 0 },
        uRain: { value: 1 },
        uAspect: { value: aspect },
      },
      vertexShader: rainVertex,
      fragmentShader: rainFragment,
      fog: false,
    })
  );
  const windowPlane = new THREE.Mesh(track(new THREE.PlaneGeometry(1, 1)), rainMat);
  windowPlane.position.copy(WINDOW_CENTER);
  house.add(windowPlane);
  // Frame + sill (sit just outside the glass, so they leave the screen at hand-off)
  const frameMat = track(new THREE.MeshStandardMaterial({ color: '#e9e1d2', roughness: 0.6 }));
  const frameBars = [];
  for (let i = 0; i < 4; i++) {
    const bar = new THREE.Mesh(track(new THREE.BoxGeometry(1, 1, 1)), frameMat);
    house.add(bar);
    frameBars.push(bar);
  }
  const glow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1, 1)),
    track(new THREE.MeshBasicMaterial({ map: dot, color: '#ffb066', transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending }))
  );
  // halo sits behind the glass so it never tints the hand-off frame
  glow.position.copy(WINDOW_CENTER).add(new THREE.Vector3(0, 0, -0.012));
  house.add(glow);

  // Falling rain streaks around the house
  const rainCount = lite ? 700 : 1400;
  const rainPos = new Float32Array(rainCount * 6);
  for (let i = 0; i < rainCount; i++) {
    const x = (Math.random() - 0.5) * 24;
    const y = Math.random() * 14;
    const z = -4 + Math.random() * 22;
    rainPos.set([x, y, z, x - 0.04, y - 0.35, z], i * 6);
  }
  const rainGeo = track(new THREE.BufferGeometry());
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainLineMat = track(new THREE.LineBasicMaterial({ color: '#8fa0c8', transparent: true, opacity: 0.35 }));
  const rainLines = new THREE.LineSegments(rainGeo, rainLineMat);
  scene.add(rainLines);

  // Snowfall (live snow, or the Christmas-season treat): soft flakes drifting down with a sway
  const snowCount = lite ? 1100 : 2200;
  const snowPos = new Float32Array(snowCount * 3);
  const snowSeed = new Float32Array(snowCount);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 24;
    snowPos[i * 3 + 1] = Math.random() * 14;
    snowPos[i * 3 + 2] = -4 + Math.random() * 22;
    snowSeed[i] = Math.random() * Math.PI * 2;
  }
  const snowGeo = track(new THREE.BufferGeometry());
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowMat = track(
    new THREE.PointsMaterial({
      map: dot,
      color: '#eef3ff',
      size: 0.1,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
  );
  const snow = new THREE.Points(snowGeo, snowMat);
  snow.visible = false;
  scene.add(snow);

  // Weather mix, set from live Hanoi weather (defaults = the original rainy night)
  const weather = { rainLines: 1, glass: 1, snow: 0, clouds: 1, fog: 0.012 };
  /** kind: clear | cloudy | fog | drizzle | rain | storm | snow; noel: show snow for the season */
  function setWeather({ kind = 'rain', noel = false } = {}) {
    const W = {
      clear: { rainLines: 0, glass: 0.15, snow: 0, clouds: 0.45, fog: 0.008 },
      cloudy: { rainLines: 0, glass: 0.2, snow: 0, clouds: 1.4, fog: 0.011 },
      fog: { rainLines: 0, glass: 0.45, snow: 0, clouds: 1.2, fog: 0.03 },
      drizzle: { rainLines: 0.35, glass: 0.6, snow: 0, clouds: 1.3, fog: 0.014 },
      rain: { rainLines: 1, glass: 1, snow: 0, clouds: 1.3, fog: 0.014 },
      storm: { rainLines: 1, glass: 1, snow: 0, clouds: 1.6, fog: 0.016 },
      snow: { rainLines: 0, glass: 0.35, snow: 1, clouds: 1.2, fog: 0.013 },
    }[kind] || { rainLines: 1, glass: 1, snow: 0, clouds: 1, fog: 0.012 };
    Object.assign(weather, W);
    if (noel && weather.snow === 0) {
      // rain turns into heavier snow, dry nights get a gentle one; frosty glass instead of drops
      weather.snow = weather.rainLines > 0 ? 1 : 0.55;
      weather.rainLines = 0;
      weather.glass = Math.min(weather.glass, 0.35);
    }
    rainGeo.setDrawRange(0, Math.round(rainCount * weather.rainLines) * 2);
    rainLines.visible = weather.rainLines > 0;
    snow.visible = weather.snow > 0;
    snowGeo.setDrawRange(0, Math.round(snowCount * weather.snow));
    clouds.forEach((c) => {
      c.material.opacity = Math.min(0.75, c.userData.baseOpacity * weather.clouds);
    });
    scene.fog.density = weather.fog;
    rainMat.uniforms.uRain.value = glassRain * weather.glass;
  }
  let glassRain = 1;

  function layoutWindow(aspectRatio) {
    const h = WINDOW_HEIGHT;
    const w = h * aspectRatio;
    windowPlane.scale.set(w, h, 1);
    rainMat.uniforms.uAspect.value = aspectRatio;
    glow.scale.set(w * 1.7, h * 1.9, 1);
    const t = 0.08;
    const c = WINDOW_CENTER;
    frameBars[0].scale.set(w + 2 * t, t, 0.12);
    frameBars[0].position.set(c.x, c.y + h / 2 + t / 2, c.z);
    frameBars[1].scale.set(w + 2 * t + 0.2, t * 1.4, 0.3);
    frameBars[1].position.set(c.x, c.y - h / 2 - t * 0.7, c.z + 0.06);
    frameBars[2].scale.set(t, h, 0.12);
    frameBars[2].position.set(c.x - w / 2 - t / 2, c.y, c.z);
    frameBars[3].scale.set(t, h, 0.12);
    frameBars[3].position.set(c.x + w / 2 + t / 2, c.y, c.z);
    // House facade wide enough for the window
    body.scale.set(Math.max(1, (w + 2.4) / 5), 1, 1);
  }
  layoutWindow(aspect);
  fitPortrait(aspect);

  /** Camera distance at which the window exactly fills the view (vertical fit). */
  function handoffDistance() {
    return WINDOW_HEIGHT / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  }

  function update(elapsed, dt) {
    rainMat.uniforms.uTime.value = elapsed;
    stars.rotation.y = elapsed * 0.004;
    clouds.forEach((c) => {
      c.position.x += c.userData.drift * dt;
      if (c.position.x > 70) c.position.x = -70;
    });
    // fall rain
    const arr = rainGeo.attributes.position.array;
    for (let i = 0; i < rainCount; i++) {
      const o = i * 6;
      arr[o + 1] -= 14 * dt;
      arr[o + 4] -= 14 * dt;
      if (arr[o + 4] < 0) {
        arr[o + 1] += 14;
        arr[o + 4] += 14;
      }
    }
    rainGeo.attributes.position.needsUpdate = true;
    // no streaks between the lens and the glass near the hand-off
    const dWin = camera.position.distanceTo(WINDOW_CENTER);
    const nearFade = THREE.MathUtils.smoothstep(dWin, 1.8, 4.5);
    rainLineMat.opacity = 0.35 * nearFade;
    if (snow.visible) {
      const sp = snowGeo.attributes.position.array;
      const n = Math.round(snowCount * weather.snow);
      for (let i = 0; i < n; i++) {
        const o = i * 3;
        sp[o + 1] -= (0.9 + (i % 5) * 0.12) * dt;
        sp[o] += Math.sin(elapsed * 0.8 + snowSeed[i]) * 0.25 * dt;
        if (sp[o + 1] < 0) sp[o + 1] += 14;
      }
      snowGeo.attributes.position.needsUpdate = true;
      snowMat.opacity = 0.85 * nearFade;
    }
    // shooting stars
    meteors.forEach((m) => {
      const u = m.userData;
      u.t += dt;
      if (u.t < 0) {
        m.visible = false;
        return;
      }
      if (!u.live) {
        respawnMeteor(m);
        u.live = true;
      }
      const life = 1.1;
      if (u.t > life) {
        u.t = -(3 + Math.random() * 7);
        u.live = false;
        m.visible = false;
        return;
      }
      m.visible = true;
      const head = u.start.clone().addScaledVector(u.dir, u.t * 170);
      const tail = head.clone().addScaledVector(u.dir, -28 * Math.sin((u.t / life) * Math.PI));
      const pos = m.geometry.attributes.position;
      pos.setXYZ(0, head.x, head.y, head.z);
      pos.setXYZ(1, tail.x, tail.y, tail.z);
      pos.needsUpdate = true;
    });
  }

  function setRain(v) {
    glassRain = v;
    rainMat.uniforms.uRain.value = v * weather.glass;
  }

  // Portrait phones: wider lens so the city and the window still frame nicely
  function fitPortrait(a) {
    camera.fov = a < 0.8 ? 66 : 50;
    camera.updateProjectionMatrix();
  }

  function resize(w, h) {
    camera.aspect = w / h;
    fitPortrait(w / h);
    layoutWindow(w / h);
  }

  function dispose() {
    disposables.forEach((d) => d.dispose && d.dispose());
  }

  return { scene, camera, update, setRain, setWeather, resize, handoffDistance, dispose };
}
