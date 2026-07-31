'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitText } from '@/utils/textSplit';
import { useLanguage } from '@/context/LanguageContext';
import styles from './GallerySection.module.css';

gsap.registerPlugin(ScrollTrigger);

import galleryItems from './galleryItems.json';

const categories = [
  { code: 'ALL', label: 'All Photos', labelVi: 'Tất cả' },
  { code: 'Childhood', label: 'Childhood', labelVi: 'Hồi bé' },
  { code: 'Family', label: 'Family', labelVi: 'Gia đình' },
  { code: 'Friends', label: 'Friends', labelVi: 'Bạn bè' },
  { code: 'Dbill', label: 'Dbill', labelVi: 'Dbill' },
];

export default function GallerySection() {
  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const gridRef = useRef(null);

  const [allItems, setAllItems] = useState(galleryItems);
  const [filter, setFilter] = useState('ALL');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const { t } = useLanguage();

  // Fetch live images from API route so new images show dynamically on page load/refresh
  useEffect(() => {
    fetch('/api/gallery')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setAllItems(data);
        }
      })
      .catch(() => {});
  }, []);

  // Filter items (exclude the hobby showcase images from the general Moments gallery)
  const filteredItems = allItems.filter(
    (item) => 
      (filter === 'ALL' || item.category === filter) &&
      !item.image.includes('guppy_aquarium') &&
      !item.image.includes('yellow_bellied_turtle') &&
      !item.image.includes('moment-1')
  );

  // Reset zoom state on image change
  useEffect(() => {
    setIsZoomed(false);
  }, [lightboxIndex]);

  // GSAP text animations
  useEffect(() => {
    let revertSplit = () => {};

    const ctx = gsap.context(() => {
      const titleEl = titleRef.current;
      if (titleEl) {
        revertSplit = splitText(titleEl);
        gsap.from(titleEl.querySelectorAll('.split-word'), {
          y: 60,
          opacity: 0,
          duration: 0.9,
          stagger: 0.04,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        });
      }

      gsap.from('[data-animate="gallery-subtitle"]', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
        },
      });

      // Bento cards animation
      const cards = sectionRef.current?.querySelectorAll(`.${styles.bentoCard}`);
      if (cards) {
        gsap.from(cards, {
          y: 50,
          opacity: 0,
          stagger: 0.1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
          },
        });
      }
    }, sectionRef);

    return () => {
      ctx.revert();
      revertSplit();
    };
  }, []);

  // Animate grid elements when filter or showAll changes
  useEffect(() => {
    const cards = gridRef.current?.querySelectorAll(`.${styles.gridItem}`);
    if (cards && cards.length > 0) {
      gsap.fromTo(cards, 
        { opacity: 0, y: 15, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, stagger: 0.03, duration: 0.4, ease: 'power2.out', overwrite: 'auto' }
      );
    }
  }, [filter, showAll]);

  // Lightbox Keyboard Navigation
  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev + 1) % filteredItems.length);
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredItems]);

  const openLightbox = (index) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const showNext = (e) => {
    e.stopPropagation();
    setLightboxIndex((prev) => (prev + 1) % filteredItems.length);
  };

  const showPrev = (e) => {
    e.stopPropagation();
    setLightboxIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
  };

  return (
    <section ref={sectionRef} id="gallery" className={`section ${styles.gallery}`}>
      
      {/* Background Glow */}
      <div className={styles.ambientGlow} />

      <div className="container">
        
        {/* Section Header */}
        <div className={styles.header}>
          <span className={styles.sectionLabel}>{t('playground.label')}</span>
          <h2 ref={titleRef} className={`${styles.heading} split-text`}>
            {t('playground.titlePart1')} <span className="text-gradient">{t('playground.titlePart2')}</span>
          </h2>
          <p data-animate="gallery-subtitle" className={styles.subtitle}>
            {t('playground.subtitle')}
          </p>
        </div>

        {/* Bento Grid Playground */}
        <div className={styles.playgroundGrid}>
          
          {/* Card 1: Khoảnh khắc (Moments) */}
          <div className={`${styles.bentoCard} ${styles.cardMoments}`}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>{t('playground.momentsTitle')}</h3>
              <p className={styles.cardDesc}>{t('playground.momentsDesc')}</p>
            </div>
            
            {/* Category Filters */}
            <div className={styles.filterTabs}>
              {categories.map((cat) => (
                <button
                  key={cat.code}
                  className={`${styles.filterTab} ${filter === cat.code ? styles.activeTab : ''}`}
                  onClick={() => setFilter(cat.code)}
                >
                  <span className={styles.tabText}>
                    {cat.code === 'ALL' && t('gallery.all')}
                    {cat.code === 'Childhood' && t('gallery.childhood')}
                    {cat.code === 'Family' && t('gallery.family')}
                    {cat.code === 'Friends' && t('gallery.friends')}
                    {cat.code === 'Dbill' && t('gallery.dbill')}
                  </span>
                </button>
              ))}
            </div>

            {/* Gallery Grid - Render all items for smooth horizontal swiping */}
            <div ref={gridRef} className={styles.momentsGrid}>
              {filteredItems.map((item, index) => (
                <div
                  key={item.image + index}
                  className={styles.gridItem}
                  onClick={() => openLightbox(index)}
                >
                  <div className={styles.imageCard}>
                    <Image
                      src={item.image}
                      alt={item.title || 'Gallery image'}
                      fill
                      sizes="(max-width: 576px) 100vw, 33vw"
                      className={styles.image}
                      unoptimized
                    />
                    
                    <div className={styles.overlay}>
                      <div className={styles.overlayContent}>
                        <span className={styles.zoomIcon}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                          </svg>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* GORGEOUS LIGHTBOX MODAL */}
      {lightboxIndex !== null && (
        <div className={styles.lightbox} onClick={closeLightbox}>
          
          {/* Blurred Background Wallpaper */}
          <div 
            className={styles.lightboxBlurBg} 
            style={{ backgroundImage: `url(${filteredItems[lightboxIndex].image})` }} 
          />

          {/* Close button */}
          <button className={styles.closeBtn} onClick={closeLightbox} aria-label="Close lightbox">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          {/* Prev button */}
          <button className={styles.navBtn} onClick={showPrev} style={{ left: '24px' }} aria-label="Previous image">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          {/* Next button */}
          <button className={styles.navBtn} onClick={showNext} style={{ right: '24px' }} aria-label="Next image">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          {/* Main Content Area */}
          <div className={`${styles.lightboxContainer} ${isZoomed ? styles.zoomedContainer : ''}`} onClick={(e) => e.stopPropagation()}>
            <div className={`${styles.lightboxImageWrapper} ${isZoomed ? styles.zoomedWrapper : ''}`}>
              <img
                src={filteredItems[lightboxIndex].image}
                alt={filteredItems[lightboxIndex].title}
                className={`${styles.lightboxImg} ${isZoomed ? styles.zoomedImg : ''}`}
                onClick={() => setIsZoomed(!isZoomed)}
              />
            </div>
            
            {/* Meta Text details */}
            {!isZoomed && (
              <div className={styles.lightboxMeta}>
                <div>
                  <span className={styles.metaCategory}>
                    {filteredItems[lightboxIndex].category === 'Childhood' && t('gallery.childhood')}
                    {filteredItems[lightboxIndex].category === 'Family' && t('gallery.family')}
                    {filteredItems[lightboxIndex].category === 'Friends' && t('gallery.friends')}
                    {filteredItems[lightboxIndex].category === 'Dbill' && t('gallery.dbill')}
                  </span>
                  <h4 className={styles.metaTitle}>
                    {filteredItems[lightboxIndex].title === 'Sweet Memory' && t('gallery.sweetMemory')}
                    {filteredItems[lightboxIndex].title === 'Family Reunion' && t('gallery.familyReunion')}
                    {filteredItems[lightboxIndex].title === 'Family Gathering' && t('gallery.familyGathering')}
                    {filteredItems[lightboxIndex].title === 'Warmth of Home' && t('gallery.warmthOfHome')}
                    {filteredItems[lightboxIndex].title === 'Friendship Story' && t('gallery.friendshipStory')}
                    {filteredItems[lightboxIndex].title === 'Joyful Moments' && t('gallery.joyfulMoments')}
                    {filteredItems[lightboxIndex].title === 'Personal Style' && t('gallery.personalStyle')}
                    {filteredItems[lightboxIndex].title === 'Casual Look' && t('gallery.casualLook')}
                    {filteredItems[lightboxIndex].title === 'Profile Shoot' && t('gallery.profileShoot')}
                    {filteredItems[lightboxIndex].title === 'Candid Shot' && t('gallery.candidShot')}
                    {filteredItems[lightboxIndex].title === 'Studio Session 1' && t('gallery.studioSession1')}
                    {filteredItems[lightboxIndex].title === 'Studio Session 2' && t('gallery.studioSession2')}
                    {!['Sweet Memory', 'Family Reunion', 'Family Gathering', 'Warmth of Home', 'Friendship Story', 'Joyful Moments', 'Personal Style', 'Casual Look', 'Profile Shoot', 'Candid Shot', 'Studio Session 1', 'Studio Session 2'].includes(filteredItems[lightboxIndex].title) && filteredItems[lightboxIndex].title}
                  </h4>
                </div>
                <span className={styles.metaCounter}>
                  {lightboxIndex + 1} / {filteredItems.length}
                </span>
              </div>
            )}
          </div>

        </div>
      )}

    </section>
  );
}
