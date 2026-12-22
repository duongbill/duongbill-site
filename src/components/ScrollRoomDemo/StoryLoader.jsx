'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './StoryLoader.module.css';

const STEPS = [
  [0, 'Đang mở cửa'],
  [0.3, 'Dựng thành phố'],
  [0.62, 'Treo ảnh lên tường'],
  [0.9, 'Bật đèn phòng'],
];

/**
 * Full-screen loading screen with a percentage bar.
 * `progress` (0..1) is a target: the shown number eases toward it and creeps slowly while
 * waiting, so a long synchronous step never looks frozen at one value.
 */
export default function StoryLoader({ progress = 0.06, done = false }) {
  const [shown, setShown] = useState(() => Math.max(0, progress - 0.04));
  const targetRef = useRef(progress);
  targetRef.current = done ? 1 : progress;

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now) => {
      // rAF timestamps can be slightly behind performance.now(): never let dt go negative
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.1);
      last = Math.max(last, now);
      setShown((v) => {
        const target = targetRef.current;
        if (target >= 1) return Math.min(1, v + Math.max(0.015, (1 - v) * 6 * dt));
        // ease up to the target, then creep a little (max +8%, never past 97%) while the next step runs
        if (v < target - 0.002) return v + (target - v) * (1 - Math.exp(-5 * dt));
        return Math.min(v + 0.02 * dt, target + 0.08, 0.97);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const pct = Math.round(shown * 100);
  const label = STEPS.reduce((acc, [at, text]) => (shown >= at ? text : acc), STEPS[0][1]);

  return (
    <div className={`${styles.loader} ${done && shown >= 0.999 ? styles.hidden : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Đang tải trang">
      <div className={styles.inner}>
        <p className={styles.logo}>
          Duong<span className={styles.logoAccent}>Bill</span>
        </p>
        <p className={styles.greet}>Chào, mình là Dương</p>
        <div className={styles.row}>
          <span className={styles.label}>{label}</span>
          <span className={styles.pct}>{pct}%</span>
        </div>
        <div className={styles.track}>
          <div className={styles.bar} style={{ transform: `scaleX(${shown})` }} />
        </div>
      </div>
    </div>
  );
}
