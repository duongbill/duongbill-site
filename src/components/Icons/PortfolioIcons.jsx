'use client';

const PATHS = {
  home: (
    <>
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
      <path d="M9.5 21v-6h5v6" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M3 12h18" />
    </>
  ),
  monitor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8" />
      <path d="M12 16v4" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="8.5" r="5" />
      <path d="M8.5 13l-1.5 8 5-2.5L17 21l-1.5-8" />
    </>
  ),
  fileText: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M4 7l8 6 8-6" />
    </>
  ),
  disc: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 3a9 9 0 0 1 6.36 2.64" />
    </>
  ),
  volume: (
    <>
      <path d="M11 5L6 9H3v6h3l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 6a8.5 8.5 0 0 1 0 12" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77" />
    </>
  ),
  cube: (
    <>
      <path d="M12 2.5l8 4.5v10l-8 4.5-8-4.5V7l8-4.5z" />
      <path d="M12 12l8-4.5M12 12v9.5M12 12L4 7.5" />
    </>
  ),
  expand: (
    <>
      <path d="M15 4h5v5" />
      <path d="M9 20H4v-5" />
      <path d="M20 4l-6 6" />
      <path d="M4 20l6-6" />
    </>
  ),
  phone: (
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
  ),
  message: (
    <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-4-.9L3 20.5l1.4-4.2A8.5 8.5 0 1 1 21 11.5z" />
  ),
  cat: (
    <>
      <path d="M5 9V4l4 3h6l4-3v5a7 7 0 0 1-14 0z" />
      <circle cx="9.5" cy="11.5" r="0.8" fill="currentColor" />
      <circle cx="14.5" cy="11.5" r="0.8" fill="currentColor" />
      <path d="M11 14l1 1 1-1" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  trophy: (
    <>
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M6 4h12v5a6 6 0 0 1-12 0V4z" />
      <path d="M12 15v5" />
      <path d="M8 20h8" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0" />
      <path d="M12 18v3" />
      <path d="M8 21h8" />
    </>
  ),
  heart: (
    <path d="M19.5 12.57L12 20l-7.5-7.43A5 5 0 0 1 12 5.65a5 5 0 0 1 7.5 6.92z" />
  ),
  fish: (
    <>
      <path d="M6.5 12c2.5-4.5 7.5-5.5 11.5-2.5 1 .75 1.8 1.6 2.5 2.5-.7.9-1.5 1.75-2.5 2.5-4 3-9 2-11.5-2.5z" />
      <path d="M6.5 12L3 8.5v7L6.5 12z" />
      <circle cx="16.5" cy="11.5" r="0.8" fill="currentColor" stroke="none" />
    </>
  ),
  utensils: (
    <>
      <path d="M4 3v7a3 3 0 0 0 6 0V3" />
      <path d="M7 3v18" />
      <path d="M19 3v18" />
      <path d="M19 3a4 4 0 0 0-4 4v5h4" />
    </>
  ),
  racket: (
    <>
      <ellipse cx="14.5" cy="9.5" rx="5" ry="6.2" transform="rotate(45 14.5 9.5)" />
      <path d="M10.1 13.9L4.5 19.5" />
      <path d="M3.5 18.5l2 2" />
      <circle cx="18.5" cy="18.5" r="1.8" />
    </>
  ),
  football: (
    <>
      <circle cx="12" cy="12" r="9" />
      <polygon points="12,8 15.5,10.5 14.2,14.5 9.8,14.5 8.5,10.5" />
      <path d="M12 8V3" />
      <path d="M15.5 10.5L20.5 9.2" />
      <path d="M14.2 14.5L17.3 19.3" />
      <path d="M9.8 14.5L6.7 19.3" />
      <path d="M8.5 10.5L3.5 9.2" />
    </>
  ),
  chess: (
    <>
      <circle cx="12" cy="6.5" r="2.8" />
      <path d="M9.5 11h5" />
      <path d="M10 11l-1.5 6h7L14 11" />
      <path d="M6.5 20h11a1 1 0 0 0 0-2h-11a1 1 0 0 0 0 2z" />
    </>
  ),
  graduationCap: (
    <>
      <path d="M22 10L12 5 2 10l10 5 10-5z" />
      <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
      <path d="M22 10v6" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
      <path d="M19 3v3M17.5 4.5h3" />
      <path d="M5 17v3M3.5 18.5h3" />
    </>
  ),
  flame: (
    <path d="M12 3c.5 3.2-2.5 5-2.5 8a2.5 2.5 0 0 0 5 0c0-1.3-.5-2.3-1-3 2.5 1.3 4.5 3.8 4.5 7a6 6 0 1 1-12 0c0-4.2 3-7.5 6-12z" />
  ),
  cpu: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="0.5" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </>
  ),
  cloud: (
    <path d="M17.5 19H7a4.5 4.5 0 0 1-.5-8.97A6 6 0 0 1 18 11a4 4 0 0 1-.5 8z" />
  ),
  cloudFog: (
    <>
      <path d="M17.5 15H7a4 4 0 0 1-.4-7.98A5.5 5.5 0 0 1 17.5 8a3.5 3.5 0 0 1 0 7z" />
      <path d="M5 18.5h14M7 21.5h10" />
    </>
  ),
  cloudDrizzle: (
    <>
      <path d="M17.5 15H7a4 4 0 0 1-.4-7.98A5.5 5.5 0 0 1 17.5 8a3.5 3.5 0 0 1 0 7z" />
      <path d="M8 18.5v1.5M12 19v1.5M16 18.5v1.5" />
    </>
  ),
  cloudRain: (
    <>
      <path d="M17.5 15H7a4 4 0 0 1-.4-7.98A5.5 5.5 0 0 1 17.5 8a3.5 3.5 0 0 1 0 7z" />
      <path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3" />
    </>
  ),
  cloudLightning: (
    <>
      <path d="M17.5 14.5H7a4 4 0 0 1-.4-7.98A5.5 5.5 0 0 1 17.5 7.5a3.5 3.5 0 0 1 0 7z" />
      <path d="M13 14.5l-2.5 4h3l-2 4" />
    </>
  ),
  snowflake: (
    <>
      <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1" />
    </>
  ),
};

export default function PortfolioIcon({ name, size = 14, className = '', style = {} }) {
  const content = PATHS[name];
  if (!content) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
    >
      {content}
    </svg>
  );
}
