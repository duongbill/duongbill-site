'use client';

import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { LanguageProvider } from '@/context/LanguageContext';

const StarsCanvas = dynamic(() => import('@/components/canvas/Stars'), { ssr: false });

export default function Layout({ children }) {
  return (
    <LanguageProvider>
      <StarsCanvas />
      <div className="app-shell">
        <Navbar />
        <main>{children}</main>
        <Footer />
      </div>
    </LanguageProvider>
  );
}
