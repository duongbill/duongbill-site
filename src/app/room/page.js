'use client';

import dynamic from 'next/dynamic';
import { LanguageProvider } from '@/context/LanguageContext';

const DevRoom3D = dynamic(() => import('@/components/DevRoom3D'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: '100vw',
        height: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#070b14',
        color: '#94a3b8',
        fontFamily: 'monospace',
        fontSize: '0.9rem',
      }}
    >
      Loading 3D Dev Room...
    </div>
  ),
});

export default function RoomPage() {
  return (
    <LanguageProvider>
      <DevRoom3D />
    </LanguageProvider>
  );
}
