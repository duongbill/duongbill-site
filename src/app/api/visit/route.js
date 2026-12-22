import { NextResponse } from 'next/server';
import {
  cleanClient,
  escapeHtml,
  infoBlock,
  isBotUA,
  isSameOrigin,
  linkOrText,
  rateLimit,
  readJson,
  requestInfo,
  sendTelegram,
  vnTime,
} from '@/lib/telegram';

export const runtime = 'nodejs';

// Telegram notice for each new visit (one per browser session, sent by <VisitBeacon />).
// Always answers 204 so the endpoint tells nothing to someone probing it.
export async function POST(request) {
  const done = () => new NextResponse(null, { status: 204 });
  try {
    if (!isSameOrigin(request)) return done();
    const info = requestInfo(request);
    if (isBotUA(info.ua)) return done();

    const body = await readJson(request);
    if (!body) return done();
    const c = cleanClient(body);

    // anti-spam: at most one notice per visitor/IP per 30 min, and 20 per IP per day
    const who = c.visitorId || info.ip;
    if (!rateLimit(`visit:${who}`, 1, 30 * 60e3)) return done();
    if (!rateLimit(`visit-ip:${info.ip}`, 20, 24 * 3600e3)) return done();

    const returning = c.visitCount > 1;
    const text =
      `<b>👀 ${returning ? `Khách quay lại (lần ${c.visitCount})` : 'Có người mới ghé portfolio'}</b>\n` +
      `🕒 ${escapeHtml(vnTime())}\n\n` +
      `🧭 <b>Truy cập</b>\n` +
      `• <b>Trang:</b> ${linkOrText(c.page)}\n` +
      `• <b>Đến từ:</b> ${c.referrer ? linkOrText(c.referrer) : 'Gõ trực tiếp / bookmark'}\n` +
      (c.utm ? `• <b>Chiến dịch:</b> <code>${escapeHtml(c.utm)}</code>\n` : '') +
      (c.visitorId ? `• <b>Mã khách:</b> <code>${escapeHtml(c.visitorId.slice(0, 8))}</code>\n` : '') +
      `\n` +
      infoBlock(info, c);

    await sendTelegram(text);
  } catch (err) {
    console.error('[visit] error', err?.message);
  }
  return done();
}
