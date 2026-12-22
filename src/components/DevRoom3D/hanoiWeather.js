/**
 * Live Hanoi weather from Open-Meteo (free, no API key, CORS-enabled).
 * One request per tab: the promise is shared and the result cached in sessionStorage for 15 min
 * (the API itself refreshes "current" values every 15 min).
 */
const URL =
  'https://api.open-meteo.com/v1/forecast?latitude=21.0285&longitude=105.8542' +
  '&current=temperature_2m,weather_code,is_day,precipitation&timezone=Asia%2FBangkok';
const CACHE_KEY = 'hanoi-weather-v1';
const TTL = 15 * 60 * 1000;

/** WMO weather code → scene kind + Vietnamese label */
function describe(code) {
  if (code === 0) return { kind: 'clear', label: 'Trời quang' };
  if (code === 1) return { kind: 'clear', label: 'Ít mây' };
  if (code === 2) return { kind: 'cloudy', label: 'Có mây' };
  if (code === 3) return { kind: 'cloudy', label: 'Nhiều mây' };
  if (code === 45 || code === 48) return { kind: 'fog', label: 'Sương mù' };
  if (code >= 51 && code <= 57) return { kind: 'drizzle', label: 'Mưa phùn' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82))
    return { kind: 'rain', label: code >= 80 ? 'Mưa rào' : 'Đang mưa' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { kind: 'snow', label: 'Có tuyết' };
  if (code >= 95) return { kind: 'storm', label: 'Có giông' };
  return { kind: 'cloudy', label: 'Nhiều mây' };
}

/** Christmas season (15/12 – 1/1): the opening scene shows snow for fun, Hanoi or not. */
export function isNoelSeason(date = new Date()) {
  const m = date.getMonth();
  const d = date.getDate();
  return (m === 11 && d >= 15) || (m === 0 && d <= 1);
}

/** Used when the request fails: keep the original rainy-night mood. */
export const FALLBACK_WEATHER = { kind: 'rain', label: 'Đang mưa', temp: null, live: false };

let pending = null;

/** @returns {Promise<{kind:string,label:string,temp:number|null,live:boolean}>} never rejects */
export function getHanoiWeather() {
  if (pending) return pending;
  pending = (async () => {
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (cached && Date.now() - cached.at < TTL) return cached.data;
    } catch {
      /* storage unavailable */
    }
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch(URL, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const cur = json.current || {};
      const data = {
        ...describe(Number(cur.weather_code)),
        temp: typeof cur.temperature_2m === 'number' ? Math.round(cur.temperature_2m) : null,
        live: true,
      };
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
      } catch {
        /* ignore */
      }
      return data;
    } catch {
      pending = null; // allow a retry on the next call
      return FALLBACK_WEATHER;
    }
  })();
  return pending;
}
