'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';

const QUICK_PROMPTS = [
  'Tóm tắt kinh nghiệm Full-Stack của Dương',
  'Kiến trúc dự án sàn BĐS T&Q & hệ thống VHT?',
  'Dương dùng AI Agents & Playwright như thế nào?',
  'Thông tin liên hệ & lịch sẵn sàng phỏng vấn?',
];

export default function DraggableChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      role: 'assistant',
      content:
        'Xin chào! Tôi là Trợ lý AI đại diện cho Nguyễn Hải Dương (Full-Stack Developer). Bạn có thể chọn nhanh câu hỏi bên dưới hoặc nhập thắc mắc về kinh nghiệm, dự án và kỹ năng của Dương.',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Position state (null initially to position naturally at bottom-right via CSS)
  const [position, setPosition] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Refs for dragging and scrolling
  const dragRef = useRef(null);
  const widgetRef = useRef(null);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const elementStartPos = useRef({ x: 0, y: 0 });
  const hasDraggedFar = useRef(false);

  // Handle Window Resize to keep chatbot inside viewport if dragged
  useEffect(() => {
    const handleResize = () => {
      if (!position) return;
      const widgetWidth = isOpen ? (window.innerWidth < 480 ? window.innerWidth - 32 : 420) : 64;
      const widgetHeight = isOpen ? 580 : 64;
      const maxX = Math.max(10, window.innerWidth - widgetWidth - 10);
      const maxY = Math.max(10, window.innerHeight - widgetHeight - 10);

      setPosition((prevPos) => {
        if (!prevPos) return prevPos;
        return {
          x: Math.min(Math.max(10, prevPos.x), maxX),
          y: Math.min(Math.max(10, prevPos.y), maxY),
        };
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isOpen, position]);

  // Auto scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isLoading, isOpen]);

  // Handle Dragging Events (Mouse & Touch)
  const handleDragStart = (e) => {
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    dragStartPos.current = { x: clientX, y: clientY };
    hasDraggedFar.current = false;

    if (widgetRef.current) {
      const rect = widgetRef.current.getBoundingClientRect();
      elementStartPos.current = { x: rect.left, y: rect.top };
    }

    setIsDragging(true);
  };

  const handleDragMove = useCallback(
    (e) => {
      if (!isDragging) return;

      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      const deltaX = clientX - dragStartPos.current.x;
      const deltaY = clientY - dragStartPos.current.y;

      if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
        hasDraggedFar.current = true;
      }

      const widgetWidth = isOpen ? (window.innerWidth < 480 ? window.innerWidth - 32 : 420) : 64;
      const widgetHeight = isOpen ? 580 : 64;

      const newX = Math.max(10, Math.min(window.innerWidth - widgetWidth - 10, elementStartPos.current.x + deltaX));
      const newY = Math.max(10, Math.min(window.innerHeight - widgetHeight - 10, elementStartPos.current.y + deltaY));

      setPosition({ x: newX, y: newY });
    },
    [isDragging, isOpen]
  );

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleDragMove);
      window.addEventListener('mouseup', handleDragEnd);
      window.addEventListener('touchmove', handleDragMove);
      window.addEventListener('touchend', handleDragEnd);
    } else {
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragEnd);
      window.removeEventListener('touchmove', handleDragMove);
      window.removeEventListener('touchend', handleDragEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragEnd);
      window.removeEventListener('touchmove', handleDragMove);
      window.removeEventListener('touchend', handleDragEnd);
    };
  }, [isDragging, handleDragMove, handleDragEnd]);

  // Handle Textarea dynamic resizing
  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  };

  // Submit Message handler (Supports Server API + Static Web Client-side Fallback)
  const handleSendMessage = async (e, overrideText = null) => {
    if (e) e.preventDefault();
    const trimmedInput = (overrideText !== null ? overrideText : input).trim();
    if (!trimmedInput || isLoading) return;

    setErrorMsg('');
    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmedInput,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setIsLoading(true);

    const botMessageId = `bot-${Date.now()}`;
    const initialBotMessage = {
      id: botMessageId,
      role: 'assistant',
      content: '',
    };

    setMessages((prev) => [...prev, initialBotMessage]);

    try {
      const apiMessages = updatedMessages
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      let isStreamHandled = false;

      // 1. Attempt Server API Route first
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ messages: apiMessages }),
        });

        if (response.ok && response.body) {
          const reader = response.body.getReader();
          const decoder = new TextDecoder('utf-8');
          let accumulatedContent = '';

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunkText = decoder.decode(value, { stream: true });
            accumulatedContent += chunkText;

            setMessages((prevMessages) =>
              prevMessages.map((msg) =>
                msg.id === botMessageId
                  ? { ...msg, content: accumulatedContent }
                  : msg
              )
            );
          }
          isStreamHandled = true;
        }
      } catch (apiErr) {
        console.warn('Server API route unavailable, falling back to Client-side Gemini:', apiErr);
      }

      // 2. Fallback for Static Web Export (Web Tĩnh) if Server API failed or 404/500
      if (!isStreamHandled) {
        const { streamGeminiClientSide } = await import('@/utils/geminiClient');
        let accumulatedContent = '';
        await streamGeminiClientSide(apiMessages, (chunkText) => {
          accumulatedContent += chunkText;
          setMessages((prevMessages) =>
            prevMessages.map((msg) =>
              msg.id === botMessageId
                ? { ...msg, content: accumulatedContent }
                : msg
            )
          );
        });
      }
    } catch (err) {
      console.error('Chat error:', err);
      setErrorMsg(err.message || 'Không thể kết nối đến AI. Vui lòng thử lại sau.');
      setMessages((prevMessages) =>
        prevMessages.filter((msg) => msg.id !== botMessageId || msg.content.length > 0)
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: 'Lịch sử cuộc trò chuyện đã được dọn dẹp. Hãy đặt câu hỏi mới cho tôi!',
      },
    ]);
    setErrorMsg('');
  };

  const toggleOpen = () => {
    if (!hasDraggedFar.current) {
      setIsOpen((prev) => !prev);
    }
  };

  // Position style: default to bottom-right fixed CSS until dragged
  const stylePos = position
    ? { left: `${position.x}px`, top: `${position.y}px` }
    : { right: '20px', bottom: '20px' };

  return (
    <div
      ref={widgetRef}
      style={stylePos}
      className={`fixed z-[10000000] transition-shadow duration-300 select-none ${
        isDragging ? 'opacity-95 scale-[0.99] cursor-grabbing' : ''
      }`}
    >
      {!isOpen ? (
        /* Floating Draggable Launcher Button */
        <button
          onMouseDown={handleDragStart}
          onTouchStart={handleDragStart}
          onClick={toggleOpen}
          className="group relative w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 p-0.5 shadow-2xl shadow-cyan-500/40 hover:scale-105 active:scale-95 transition-all duration-200 cursor-grab flex items-center justify-center"
          title="Kéo di chuyển hoặc Bấm để mở Chatbot Gemini AI"
        >
          <div className="w-full h-full bg-slate-950/50 rounded-[14px] flex items-center justify-center group-hover:bg-transparent transition-colors">
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
              />
            </svg>
          </div>
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-900 rounded-full"></span>
        </button>
      ) : (
        /* Expanded Floating Chat Window */
        <div className="w-[calc(100vw-32px)] sm:w-[400px] h-[540px] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100 font-sans">
          {/* Drag Handle Header */}
          <div
            ref={dragRef}
            onMouseDown={handleDragStart}
            onTouchStart={handleDragStart}
            className="flex items-center justify-between px-4 py-3 bg-slate-950/80 border-b border-slate-800 cursor-grab active:cursor-grabbing hover:bg-slate-950/90 transition-colors"
          >
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shadow-md">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <h3 className="font-bold text-sm text-white">Trợ lý AI DuongBill</h3>
                  <span className="text-[10px] text-cyan-400 bg-cyan-950/80 border border-cyan-800 px-1.5 py-0.2 rounded font-mono">
                    ❖ Kéo thả
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">Hỗ trợ tra cứu hồ sơ & dự án</p>
              </div>
            </div>

            {/* Header Action Controls */}
            <div className="flex items-center space-x-1">
              <button
                onClick={handleClearHistory}
                title="Làm mới cuộc trò chuyện"
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Thu nhỏ Chatbot"
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="mx-4 mt-3 p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-lg flex items-center justify-between text-rose-300 text-xs">
              <span>{errorMsg}</span>
              <button onClick={() => setErrorMsg('')} className="text-rose-400 font-bold px-1">
                ✕
              </button>
            </div>
          )}

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs sm:text-sm scrollbar-thin scrollbar-thumb-slate-700">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start space-x-2.5 ${
                    isUser ? 'flex-row-reverse space-x-reverse' : 'flex-row'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 font-bold text-[10px] shadow-sm ${
                      isUser ? 'bg-blue-600 text-white' : 'bg-indigo-600 text-white'
                    }`}
                  >
                    {isUser ? 'BẠN' : 'AI'}
                  </div>
                  <div
                    className={`max-w-[82%] rounded-xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap break-words shadow-sm ${
                      isUser
                        ? 'bg-blue-600/90 text-white rounded-tr-none border border-blue-500/30'
                        : 'bg-slate-800/90 text-slate-100 rounded-tl-none border border-slate-700/60'
                    }`}
                  >
                    {msg.content ? (
                      msg.content
                    ) : (
                      <div className="flex items-center space-x-1 py-1">
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Recruiter Quick Prompts (shown on initial state) */}
            {messages.length === 1 && !isLoading && (
              <div className="pt-2 flex flex-col gap-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Gợi ý cho Nhà tuyển dụng:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSendMessage(null, q)}
                      className="text-left text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-800/90 hover:bg-blue-600/25 border border-slate-700 hover:border-blue-500/50 text-slate-200 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Footer Input Area */}
          <div className="p-3 border-t border-slate-800 bg-slate-950/90">
            <form onSubmit={handleSendMessage} className="flex items-end space-x-2">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Nhập câu hỏi về DuongBill (Enter để gửi)..."
                disabled={isLoading}
                rows={1}
                className="flex-1 bg-slate-900 border border-slate-700/70 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 resize-none max-h-[100px] disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="h-9 px-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium text-xs flex items-center justify-center space-x-1 shadow-md hover:from-cyan-400 hover:to-blue-500 transition-all disabled:opacity-40 shrink-0"
              >
                {isLoading ? (
                  <svg className="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <svg className="w-4 h-4 transform rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
