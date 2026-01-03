import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, ArrowRight, User, Bot, Sparkles, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ChatMessage, Sentiment } from '../types';
import { ChatbotService } from '../services/chatbot';

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'bot',
      content: 'Hi! I am your Clothing Sentiment Assistant. Upload your dataset to start querying reviews in real-time!',
      timestamp: Date.now(),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Telegram-like HH:mm time
  const formatTime = (ts: number) =>
    new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(async () => {
      const botResponse = await ChatbotService.processMessage(userMsg.content);
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        timestamp: Date.now(),
        ...botResponse,
      } as ChatMessage;

      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 600);
  };

  return (
    <div className="fixed bottom-8 right-8 z-50">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-2xl flex items-center justify-center transform transition hover:scale-110"
        >
          <MessageSquare size={28} />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
          </span>
        </button>
      )}

      {isOpen && (
        <div className="bg-white w-[400px] h-[600px] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-10">
          {/* Header */}
          <div className="bg-blue-600 p-4 text-white flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <Sparkles size={20} className="text-white" />
              </div>
              <div>
                <h3 className="font-bold">Sentiment Assistant</h3>
                <p className="text-xs text-blue-100 flex items-center">
                  <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span> Online
                </p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-blue-700 rounded transition">
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 custom-scrollbar">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';

              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {/* Bot avatar (LEFT) */}
                  {!isUser && (
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                      <Bot size={14} className="text-blue-600" />
                    </div>
                  )}

                  {/* Bubble + extras */}
                  <div className="max-w-[85%]">
                    <div
                      className={`p-3 rounded-2xl shadow-sm ${
                        isUser
                          ? 'bg-blue-600 text-white rounded-tr-none'
                          : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>

                      {/* footer: intent (left) + time (right) */}
                      <div className="mt-1 flex items-center gap-2">
                        {msg.intent && !isUser && (
                          <div className="flex items-center text-[10px] opacity-60">
                            <Filter size={10} className="mr-1" />
                            <span>
                              {msg.intent} • {Math.round((msg.confidence || 0.8) * 100)}% Match
                            </span>
                          </div>
                        )}

                        <span
                          className={`ml-auto text-[10px] whitespace-nowrap ${
                            isUser ? 'text-white/70' : 'text-slate-400'
                          }`}
                        >
                          {formatTime(msg.timestamp)}
                        </span>
                      </div>
                    </div>

                    {/* Review Cards */}
                    {msg.data?.reviews && (
                      <div className="mt-2 space-y-2">
                        {msg.data.reviews.map((rev, i) => (
                          <div
                            key={i}
                            className="bg-white p-2 rounded-lg border border-slate-200 text-xs shadow-sm hover:border-blue-300 transition-colors"
                          >
                            <div className="flex justify-between items-center mb-1">
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                  rev.sentiment === Sentiment.POSITIVE
                                    ? 'bg-green-100 text-green-700'
                                    : rev.sentiment === Sentiment.NEGATIVE
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-amber-100 text-amber-700'
                                }`}
                              >
                                Rating {rev.rating}
                              </span>
                              <span className="text-slate-400 italic">{rev.department}</span>
                            </div>
                            <p className="line-clamp-2 text-slate-600">"{rev.text}"</p>
                          </div>
                        ))}
                        {msg.data.meta && (
                          <p className="text-[10px] text-slate-400 text-center">
                            Showing {msg.data.meta.shown} of {msg.data.meta.total_matched} results
                          </p>
                        )}
                      </div>
                    )}

                    {/* Redirect Link */}
                    {msg.redirect && (
                      <Link
                        to={msg.redirect}
                        onClick={() => setIsOpen(false)}
                        className="mt-2 inline-flex items-center text-xs font-semibold text-blue-600 hover:text-blue-800 transition"
                      >
                        View full results <ArrowRight size={12} className="ml-1" />
                      </Link>
                    )}
                  </div>

                  {/* User avatar (RIGHT) */}
                  {isUser && (
                    <div className="w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center">
                      <User size={14} className="text-slate-500" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Typing bubble */}
            {isTyping && (
              <div className="flex items-end gap-2 justify-start">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                  <Bot size={14} className="text-blue-600" />
                </div>
                <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-slate-100 flex space-x-1">
                  <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-slate-100 bg-white">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about negative reviews..."
                className="flex-1 bg-slate-100 border-none rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white p-2 rounded-full transition shadow-md"
              >
                <Send size={18} />
              </button>
            </div>
            <p className="text-[10px] text-center text-slate-400 mt-2">
              Supports: listing negative reviews, counting stats, keyword search.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
