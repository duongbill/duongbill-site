import React from 'react';
import Chatbot from '@/components/Chatbot';
import PortfolioIcon from '@/components/Icons/PortfolioIcons';

export const metadata = {
  title: 'Gemini AI Chatbot - Demo Trải nghiệm Trực tiếp',
  description: 'Tính năng Chatbot AI sử dụng Google Gemini SDK (@google/genai) hỗ trợ phản hồi streaming thời gian thực.',
};

export default function ChatbotPage() {
  return (
    <main className="min-h-screen bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center">
      <div className="w-full max-w-4xl text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight inline-flex items-center justify-center gap-3">
          <PortfolioIcon name="cpu" size={30} className="text-cyan-400" />
          Gemini AI Chatbot Feature
        </h1>
        <p className="mt-3 text-base sm:text-lg text-slate-400">
          Trải nghiệm trò chuyện thời gian thực với AI bằng SDK <code className="text-cyan-400 font-mono text-sm bg-slate-900 px-2 py-1 rounded">@google/genai</code> chuẩn xác & bảo mật.
        </p>
      </div>

      <Chatbot />
    </main>
  );
}
