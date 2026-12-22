import { NextResponse } from 'next/server';
import {
  clean,
  cleanClient,
  escapeHtml,
  infoBlock,
  isSameOrigin,
  linkOrText,
  rateLimit,
  readJson,
  requestInfo,
  sendTelegram,
  telegramConfigured,
  vnTime,
} from '@/lib/telegram';

export const runtime = 'nodejs';

const fail = (error, status) => NextResponse.json({ error }, { status });

// Contact form -> Telegram. Guards: same-origin only, size caps, honeypot + fill-time check,
// per-IP rate limit. The bot token / chat id stay server-side (env).
export async function POST(request) {
  try {
    if (!isSameOrigin(request)) return fail('Yêu cầu không hợp lệ.', 403);

    const body = await readJson(request);
    if (!body) return fail('Yêu cầu không hợp lệ.', 400);

    const name = clean(body.name, 80);
    const email = clean(body.email, 120);
    const message = clean(body.message, 2000);
    const c = cleanClient(body.clientInfo || {});
    const info = requestInfo(request);

    // Honeypot (hidden field humans never fill) or a form "filled" faster than a person can type:
    // pretend success so bots get no signal, but send nothing.
    const filledMs = Number(body.filledMs) || 0;
    if (clean(body.website, 200) || filledMs < 2500) return NextResponse.json({ success: true });

    if (!message) return fail('Vui lòng điền nội dung tin nhắn.', 400);

    if (!rateLimit(`contact:${info.ip}`, 3, 10 * 60e3) || !rateLimit(`contact-day:${info.ip}`, 10, 24 * 3600e3)) {
      return fail('Bạn gửi hơi nhiều rồi, thử lại sau ít phút nhé.', 429);
    }

    if (!telegramConfigured()) return fail('Hệ thống nhận tin đang bảo trì, bạn gửi email giúp mình nhé.', 503);

    const text =
      `<b>📬 Tin nhắn mới từ portfolio</b>\n` +
      `🕒 ${escapeHtml(vnTime())}\n\n` +
      `👤 <b>Tên:</b> ${escapeHtml(name || 'Ẩn danh')}\n` +
      `📧 <b>Liên hệ lại:</b> ${escapeHtml(email || 'Không để lại')}\n` +
      `📝 <b>Nội dung:</b>\n<blockquote>${escapeHtml(message)}</blockquote>\n\n` +
      `🧭 <b>Gửi từ:</b> ${linkOrText(c.page, 'trang liên hệ')}` +
      (c.visitCount ? ` · lượt ghé thứ ${c.visitCount}` : '') +
      `\n\n` +
      infoBlock(info, c);

    const ok = await sendTelegram(text);
    if (!ok) return fail('Chưa gửi được tin nhắn, bạn thử lại sau hoặc gửi email giúp mình nhé.', 502);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[contact] error', err?.message);
    return fail('Lỗi hệ thống, bạn thử lại sau nhé.', 500);
  }
}
