'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import ProjectsSection from '@/components/ProjectsSection';
import { Contact } from '@/components';
import LifeStoryModal from '@/components/LifeStoryModal/LifeStoryModal';
import EntryChoiceOverlay from '@/components/EntryChoiceOverlay/EntryChoiceOverlay';

export default function Home() {
  // 'choice': chưa chọn (hiện màn hình tách 2 luồng)
  // 'work': xem trang công việc (Web portfolio tiêu chuẩn)
  // 'life': xem giao diện cuộc sống (Dating/Story App full screen)
  const [activeFlow, setActiveFlow] = useState('choice');

  return (
    <Layout activeFlow={activeFlow}>
      {/* 1. Màn hình & Các section chính của trang (Hiển thị ở nền khi có alert chọn luồng) */}
      {(activeFlow === 'work' || activeFlow === 'choice') && (
        <>
          <HeroSection />
          <AboutSection />
          <ProjectsSection />
          <Contact />
        </>
      )}

      {/* Alert chọn luồng trải nghiệm ban đầu */}
      {activeFlow === 'choice' && (
        <EntryChoiceOverlay 
          onSelectWork={() => setActiveFlow('work')} 
          onSelectLife={() => setActiveFlow('life')} 
        />
      )}

      {/* 2. Luồng Cuộc Sống (Minimalist Tinder Card Story Modal) */}
      {activeFlow === 'life' && (
        <LifeStoryModal 
          isOpen={true} 
          onClose={() => setActiveFlow('choice')} 
        />
      )}
    </Layout>
  );
}
