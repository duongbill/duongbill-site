import { ImageResponse } from 'next/og';

export const alt = 'Nguyễn Hải Dương — Business Analyst Portfolio';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #060913 0%, #0d1529 60%, #0f172a 100%)',
          color: '#f8fafc',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 18px',
              borderRadius: '999px',
              background: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              color: '#6ee7b7',
              fontSize: '18px',
              fontWeight: 700,
            }}
          >
            OPEN FOR FULL-TIME · HANOI, VIETNAM
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#60a5fa' }}>
            duongbill.fun
          </div>
        </div>

        {/* Center Title */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ fontSize: '68px', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-2px' }}>
            Nguyễn Hải Dương
          </div>
          <div style={{ fontSize: '36px', fontWeight: 700, color: '#38bdf8' }}>
            Business Analyst · Technical BA
          </div>
          <div style={{ fontSize: '22px', color: '#94a3b8', maxWidth: '920px', lineHeight: 1.5 }}>
            Requirement Analysis · Workflow Design · Figma · SQL · Jira · Full-Stack Background · GPA 3.68/4.0
          </div>
        </div>

        {/* Bottom Stats Strip */}
        <div
          style={{
            display: 'flex',
            gap: '24px',
            borderTop: '1px solid rgba(148, 163, 184, 0.2)',
            paddingTop: '28px',
            fontSize: '20px',
            color: '#cbd5e1',
          }}
        >
          <span>MH Solution · Zensho HSC</span>
          <span>•</span>
          <span>1,100+ Production Commits</span>
          <span>•</span>
          <span>duongbill.ba@gmail.com</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
