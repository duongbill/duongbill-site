// Browser-side details attached to visit / contact notifications (no cookies, no third parties).

const VISITOR_KEY = 'db_vid';
const COUNT_KEY = 'db_visits';
const NOTRACK_KEY = 'db_notrack';

const safe = (fn, fallback = '') => {
  try {
    return fn() ?? fallback;
  } catch {
    return fallback;
  }
};

/** Owner opt-out: open the site once with ?notrack=1 (undo with ?notrack=0). */
export function isTrackingDisabled() {
  return safe(() => {
    const q = new URLSearchParams(window.location.search).get('notrack');
    if (q === '1') localStorage.setItem(NOTRACK_KEY, '1');
    if (q === '0') localStorage.removeItem(NOTRACK_KEY);
    return localStorage.getItem(NOTRACK_KEY) === '1';
  }, false);
}

function visitorId() {
  return safe(() => {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = (crypto.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`).toLowerCase();
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  });
}

/** Count this browser session as one visit (call once per session). */
export function bumpVisitCount() {
  return safe(() => {
    const n = (Number(localStorage.getItem(COUNT_KEY)) || 0) + 1;
    localStorage.setItem(COUNT_KEY, String(n));
    return n;
  }, 1);
}

export function collectClientInfo() {
  const params = safe(() => new URLSearchParams(window.location.search), new URLSearchParams());
  const utm = ['utm_source', 'utm_medium', 'utm_campaign']
    .map((k) => params.get(k))
    .filter(Boolean)
    .join(' / ');
  const conn = safe(() => navigator.connection, null);
  const mem = safe(() => navigator.deviceMemory);
  const cores = safe(() => navigator.hardwareConcurrency);
  return {
    page: safe(() => window.location.href),
    referrer: safe(() => document.referrer),
    utm,
    timezone: safe(() => Intl.DateTimeFormat().resolvedOptions().timeZone),
    language: safe(() => navigator.language),
    screen: safe(() => `${screen.width}x${screen.height} @${window.devicePixelRatio || 1}x`),
    viewport: safe(() => `${window.innerWidth}x${window.innerHeight}`),
    hardware: [cores && `${cores} nhân CPU`, mem && `${mem} GB RAM`].filter(Boolean).join(', '),
    connection: conn ? [conn.effectiveType, conn.downlink && `${conn.downlink} Mbps`, conn.saveData && 'tiết kiệm dữ liệu'].filter(Boolean).join(', ') : '',
    theme: safe(() => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'Tối' : 'Sáng')),
    visitorId: visitorId(),
    visitCount: safe(() => Number(localStorage.getItem(COUNT_KEY)) || 0, 0),
  };
}
