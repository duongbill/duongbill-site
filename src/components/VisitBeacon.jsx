'use client';

import { useEffect } from 'react';
import { bumpVisitCount, collectClientInfo, isTrackingDisabled } from '@/utils/visitorInfo';

const SESSION_KEY = 'db_visit_sent';

/** Sends one visit notice per browser session (the server also rate-limits). Renders nothing. */
export default function VisitBeacon() {
  useEffect(() => {
    try {
      if (isTrackingDisabled() || sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      return;
    }
    // wait until the page has settled so the 3D scene's first frames are not competing with it
    const t = setTimeout(() => {
      bumpVisitCount();
      fetch('/api/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(collectClientInfo()),
        keepalive: true,
      }).catch(() => {});
    }, 1500);
    return () => clearTimeout(t);
  }, []);
  return null;
}
