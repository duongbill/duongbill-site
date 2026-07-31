'use client';

import { useEffect } from 'react';

export function useDragToScroll() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkIsTouchDevice = () => {
      return (
        'ontouchstart' in window || 
        navigator.maxTouchPoints > 0 || 
        window.matchMedia('(pointer: coarse)').matches ||
        window.innerWidth <= 768
      );
    };

    if (checkIsTouchDevice()) return;

    let isDown = false;
    let lastY = 0;
    let velocityY = 0;
    let rafId = null;

    const onMouseDown = (e) => {
      // Ignore right click or clicks on interactive elements
      const target = e.target;
      if (
        e.button !== 0 || 
        target.tagName === 'INPUT' || 
        target.tagName === 'TEXTAREA' || 
        target.tagName === 'BUTTON' || 
        target.tagName === 'A' || 
        target.closest('button') || 
        target.closest('a') ||
        target.closest('input') ||
        target.closest('textarea') ||
        target.closest('.no-drag') ||
        target.closest('p, span, li, h1, h2, h3, h4, h5, h6, code, pre, strong, em, b, i, u, td, th')
      ) {
        return;
      }

      isDown = true;
      document.body.style.cursor = 'grabbing';
      lastY = e.clientY;
      velocityY = 0;
      if (rafId) cancelAnimationFrame(rafId);
    };

    const onMouseMove = (e) => {
      if (!isDown) return;
      e.preventDefault(); // Prevents selection
      const walk = e.clientY - lastY;
      velocityY = walk;
      lastY = e.clientY;

      window.scrollTo({
        top: window.scrollY - walk,
        behavior: 'auto'
      });
    };

    const onMouseUp = () => {
      if (!isDown) return;
      isDown = false;
      document.body.style.cursor = '';

      // Decay momentum (friction)
      const momentum = () => {
        if (Math.abs(velocityY) > 0.5) {
          window.scrollTo({
            top: window.scrollY - velocityY,
            behavior: 'auto'
          });
          velocityY *= 0.95;
          rafId = requestAnimationFrame(momentum);
        }
      };
      momentum();
    };

    const onMouseLeave = () => {
      if (!isDown) return;
      isDown = false;
      document.body.style.cursor = '';
    };

    window.addEventListener('mousedown', onMouseDown, { passive: false });
    window.addEventListener('mousemove', onMouseMove, { passive: false });
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mouseleave', onMouseLeave);

    return () => {
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mouseleave', onMouseLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);
}
