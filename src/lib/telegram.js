// Server-only helpers for the Telegram notifications (visits + contact messages).
// The bot token and chat id are read from env (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID) and never
// reach the browser: only API routes import this file.

const MAX_BODY_BYTES = 8 * 1024;
const BOT_UA = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|pingdom|uptime|curl|wget|python|axios|node-fetch|go-http|java\//i;

export const escapeHtml = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Trim and cap a client-supplied value; anything non-primitive becomes ''. */
export const clean = (v, max = 200) => {
  if (typeof v !== 'string' && typeof v !== 'number' && typeof v !== 'boolean') return '';
  return String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
};

export function telegramConfigured() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  return Boolean(token && chatId && chatId !== 'YOUR_TELEGRAM_CHAT_ID');
}

export async function sendTelegram(text) {
  if (!telegramConfigured()) {
    console.error('[telegram] TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID missing');
    return false;
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: process.env.TELEGRAM_CHAT_ID,
        text: text.slice(0, 4000),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error('[telegram] sendMessage failed', res.status, (await res.text()).slice(0, 300));
    return res.ok;
  } catch (err) {
    console.error('[telegram] sendMessage error', err?.message);
    return false;
  }
}

/** Parse a small JSON body with a size cap (returns null when too big or invalid). */
export async function readJson(request) {
  const len = Number(request.headers.get('content-length') || 0);
  if (len > MAX_BODY_BYTES) return null;
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return null;
  try {
    const data = JSON.parse(raw);
    return data && typeof data === 'object' ? data : null;
  } catch {
    return null;
  }
}

/** Only accept calls made by pages of this site (blocks other sites / scripts replaying the endpoint). */
export function isSameOrigin(request) {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const origin = request.headers.get('origin') || request.headers.get('referer');
  if (!host || !origin) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export const isBotUA = (ua) => !ua || BOT_UA.test(ua);

export const clientIp = (request) =>
  (request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown').split(',')[0].trim();

/**
 * In-memory sliding-window limiter. Best effort: on serverless each warm instance keeps its own
 * window, which is still enough to stop a single client from flooding the chat.
 */
const buckets = new Map();
export function rateLimit(key, limit, windowMs) {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < 24 * 3600e3)) buckets.delete(k);
  }
  return true;
}

function decodeHeader(v) {
  if (!v) return '';
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
}

/** OS / browser / device from the User-Agent (with versions where cheap to read). */
export function parseUserAgent(ua = '') {
  let os = 'Không rõ';
  let m;
  if ((m = ua.match(/Windows NT ([\d.]+)/))) os = `Windows ${{ '10.0': '10/11', '6.3': '8.1', '6.1': '7' }[m[1]] || m[1]}`;
  else if ((m = ua.match(/iPhone OS ([\d_]+)/))) os = `iOS ${m[1].replace(/_/g, '.')}`;
  else if ((m = ua.match(/iPad.*OS ([\d_]+)/))) os = `iPadOS ${m[1].replace(/_/g, '.')}`;
  else if ((m = ua.match(/Android ([\d.]+)/))) os = `Android ${m[1]}`;
  else if ((m = ua.match(/Mac OS X ([\d_]+)/))) os = `macOS ${m[1].replace(/_/g, '.')}`;
  else if (/CrOS/.test(ua)) os = 'ChromeOS';
  else if (/Linux/.test(ua)) os = 'Linux';

  let browser = 'Không rõ';
  if ((m = ua.match(/Zalo[ /]([\d.]+)/i))) browser = `Zalo in-app ${m[1]}`;
  else if (/FBAN|FBAV|FB_IAB/.test(ua)) browser = 'Facebook in-app';
  else if (/Instagram/.test(ua)) browser = 'Instagram in-app';
  else if ((m = ua.match(/CocCoc\/([\d.]+)/i)) || (m = ua.match(/coc_coc_browser\/([\d.]+)/i))) browser = `Cốc Cốc ${m[1]}`;
  else if ((m = ua.match(/Edg(?:A|iOS)?\/([\d.]+)/))) browser = `Edge ${m[1]}`;
  else if ((m = ua.match(/OPR\/([\d.]+)/))) browser = `Opera ${m[1]}`;
  else if ((m = ua.match(/SamsungBrowser\/([\d.]+)/))) browser = `Samsung Internet ${m[1]}`;
  else if ((m = ua.match(/(?:Chrome|CriOS)\/([\d.]+)/))) browser = `Chrome ${m[1]}`;
  else if ((m = ua.match(/(?:Firefox|FxiOS)\/([\d.]+)/))) browser = `Firefox ${m[1]}`;
  else if ((m = ua.match(/Version\/([\d.]+).*Safari/))) browser = `Safari ${m[1]}`;

  let device = /iPad|Tablet/.test(ua) ? 'Máy tính bảng' : /Mobi|iPhone|Android/.test(ua) ? 'Điện thoại' : 'Máy tính';
  if ((m = ua.match(/Android [\d.]+; ([^;)]+?)(?: Build|\))/))) {
    const model = m[1].trim();
    if (model && model !== 'K') device += ` (${model})`;
  } else if (/iPhone/.test(ua)) device += ' (iPhone)';
  return { os, browser, device };
}

/** Network / location details from the request (Vercel geo headers when deployed). */
export function requestInfo(request) {
  const h = request.headers;
  const ua = h.get('user-agent') || '';
  return {
    ip: clientIp(request),
    city: decodeHeader(h.get('x-vercel-ip-city')),
    region: h.get('x-vercel-ip-country-region') || '',
    country: h.get('x-vercel-ip-country') || '',
    lat: h.get('x-vercel-ip-latitude') || '',
    lon: h.get('x-vercel-ip-longitude') || '',
    timezone: h.get('x-vercel-ip-timezone') || '',
    language: (h.get('accept-language') || '').split(',')[0].trim(),
    ua,
    ...parseUserAgent(ua),
  };
}

export const vnTime = (d = new Date()) =>
  d.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false });

/** Telegram HTML block with location / network / device lines (skips unknown values). */
export function infoBlock(info, client = {}) {
  const line = (label, value, code = false) =>
    value ? `• <b>${label}:</b> ${code ? `<code>${escapeHtml(value)}</code>` : escapeHtml(value)}\n` : '';
  const place = [info.city, info.region, info.country].filter(Boolean).join(', ');
  const map =
    info.lat && info.lon
      ? `• <b>Tọa độ:</b> <a href="https://maps.google.com/?q=${encodeURIComponent(`${info.lat},${info.lon}`)}">${escapeHtml(`${info.lat}, ${info.lon}`)}</a>\n`
      : '';
  return (
    `🌐 <b>Vị trí & mạng</b>\n` +
    line('IP', info.ip, true) +
    line('Địa điểm', place || 'Không rõ (chỉ có khi chạy trên Vercel)') +
    map +
    line('Múi giờ', client.timezone || info.timezone) +
    line('Mạng', client.connection) +
    `\n💻 <b>Thiết bị</b>\n` +
    line('Loại', info.device) +
    line('Hệ điều hành', info.os) +
    line('Trình duyệt', info.browser) +
    line('Ngôn ngữ', client.language || info.language, true) +
    line('Màn hình', client.screen, true) +
    line('Cửa sổ', client.viewport, true) +
    line('Cấu hình', client.hardware) +
    line('Giao diện', client.theme)
  );
}

/** Pick the client-reported fields we show, capped and stringified. */
export function cleanClient(c = {}) {
  return {
    page: clean(c.page, 300),
    referrer: clean(c.referrer, 300),
    utm: clean(c.utm, 200),
    timezone: clean(c.timezone, 60),
    language: clean(c.language, 40),
    screen: clean(c.screen, 40),
    viewport: clean(c.viewport, 40),
    hardware: clean(c.hardware, 80),
    connection: clean(c.connection, 60),
    theme: clean(c.theme, 20),
    visitorId: clean(c.visitorId, 40).replace(/[^a-z0-9-]/gi, ''),
    visitCount: Math.max(0, Math.min(100000, Number(c.visitCount) || 0)),
  };
}

/** Safe link text for a URL the client reported (only http/https of any host is linked). */
export function linkOrText(url, label) {
  try {
    const u = new URL(url);
    if (u.protocol === 'http:' || u.protocol === 'https:') return `<a href="${escapeHtml(u.href)}">${escapeHtml(label || u.href)}</a>`;
  } catch {}
  return escapeHtml(url || 'Không rõ');
}
