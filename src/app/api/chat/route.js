import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { DUONGBILL_SYSTEM_INSTRUCTION } from '@/utils/geminiClient';

export const runtime = 'nodejs';

export async function POST(request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (!apiKey || apiKey.trim() === '') {
      console.error('GEMINI_API_KEY is missing in environment variables.');
      return NextResponse.json(
        { error: 'Cấu hình Server lỗi: Thiếu GEMINI_API_KEY trong biến môi trường.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { messages, prompt } = body || {};

    // Input Validation
    let formattedContents = [];

    if (Array.isArray(messages) && messages.length > 0) {
      formattedContents = messages.map((msg) => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: String(msg.content || msg.text || '') }],
      }));
    } else if (typeof prompt === 'string' && prompt.trim().length > 0) {
      formattedContents = [
        {
          role: 'user',
          parts: [{ text: prompt.trim() }],
        },
      ];
    } else {
      return NextResponse.json(
        { error: 'Nội dung tin nhắn không được để trống.' },
        { status: 400 }
      );
    }

    // Initialize Official @google/genai SDK
    const ai = new GoogleGenAI({ apiKey });

    let responseStream = null;

    try {
      responseStream = await ai.models.generateContentStream({
        model: 'gemini-flash-latest',
        contents: formattedContents,
        config: { systemInstruction: DUONGBILL_SYSTEM_INSTRUCTION },
      });
    } catch (primaryErr) {
      console.warn('gemini-flash-latest failed, attempting fallback to gemini-flash-lite-latest:', primaryErr.message);
      responseStream = await ai.models.generateContentStream({
        model: 'gemini-flash-lite-latest',
        contents: formattedContents,
        config: { systemInstruction: DUONGBILL_SYSTEM_INSTRUCTION },
      });
    }

    if (!responseStream) {
      throw new Error('Không thể kết nối đến máy chủ Gemini AI.');
    }

    // Create ReadableStream to stream real-time text to client
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of responseStream) {
            if (chunk.text) {
              controller.enqueue(encoder.encode(chunk.text));
            }
          }
          controller.close();
        } catch (streamError) {
          console.error('Streaming error from Gemini:', streamError);
          controller.error(streamError);
        }
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Error in /api/chat route:', error);
    return NextResponse.json(
      {
        error:
          error.message || 'Có lỗi xảy ra khi xử lý phản hồi từ Gemini AI. Vui lòng thử lại sau.',
      },
      { status: 500 }
    );
  }
}
