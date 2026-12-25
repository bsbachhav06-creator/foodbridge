import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { aiApi } from '../api/client';
import { Bot, X, Send, Sparkles, ArrowRight } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  suggestedRoute?: string;
}

const SUGGESTED_PROMPTS = [
  'How do I list surplus food?',
  'Find available food for NGOs',
  'Food storage & safety rules',
  'Show urgent NGO requests',
];

export const AiAssistantWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: "Hi! I'm the FoodBridge Assistant. Ask me how to donate surplus food, split-claim large donations, check cold-chain storage safety, or view urgent shelter requests.",
      suggestedRoute: '/impact-map',
    },
  ]);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, typing, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: trimmed },
    ]);
    setInput('');
    setTyping(true);

    try {
      const res = await aiApi.askAssistant(trimmed);
      if (res.data.success) {
        const data = res.data.data;
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            sender: 'assistant',
            text: data.reply,
            suggestedRoute: data.suggestedRoute,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: 'Unable to reach the FoodBridge backend on port 8080 right now.',
        },
      ]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.22 }}
            className="mb-3 w-[340px] sm:w-[390px] bg-white dark:bg-[#0D281A] rounded-2xl border border-black/[0.1] dark:border-emerald-900/50 shadow-2xl overflow-hidden flex flex-col max-h-[540px]"
          >
            <div className="px-5 py-4 bg-gradient-to-r from-[#183D29] to-[#245B38] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center relative">
                  <Bot className="w-5 h-5 text-amber-300" />
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#F05A0A] ring-2 ring-[#183D29] animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold leading-tight">FoodBridge AI Assistant</h3>
                  <p className="text-[11px] text-emerald-100/80">Live Platform &amp; Safety Guide</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Assistant"
                className="p-1.5 rounded-lg hover:bg-white/15 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              ref={listRef}
              className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAF7] dark:bg-[#07160F]"
            >
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                      m.sender === 'user'
                        ? 'bg-[#245B38] text-white rounded-br-sm'
                        : 'bg-white dark:bg-[#0D281A] text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-emerald-900/40 rounded-bl-sm'
                    }`}
                  >
                    <p>{m.text}</p>
                    {m.sender === 'assistant' && m.suggestedRoute && (
                      <Link
                        to={m.suggestedRoute}
                        onClick={() => setOpen(false)}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#F05A0A] hover:underline"
                      >
                        Open recommended section
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              ))}

              {typing && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-[#0D281A] border border-slate-200/80 rounded-2xl rounded-bl-sm px-4 py-2.5 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#245B38] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#245B38] animate-bounce [animation-delay:0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F05A0A] animate-bounce [animation-delay:0.3s]" />
                  </div>
                </div>
              )}
            </div>

            <div className="px-3 py-2 bg-white dark:bg-[#0D281A] border-t border-slate-100 dark:border-emerald-900/40 flex gap-1.5 overflow-x-auto">
              {SUGGESTED_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="px-2.5 py-1 rounded-full bg-[#F8FAF7] dark:bg-[#07160F] border border-slate-200 dark:border-emerald-800/50 text-[11px] font-semibold text-[#245B38] dark:text-emerald-300 whitespace-nowrap hover:border-[#F05A0A] transition"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-3 bg-white dark:bg-[#0D281A] border-t border-slate-200/80 dark:border-emerald-900/40 flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about donations, NGOs, safety..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-emerald-800/60 bg-[#F8FAF7] dark:bg-[#07160F] text-xs focus:outline-none focus:border-[#245B38]"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing}
                aria-label="Send message"
                className="px-3.5 py-2 rounded-xl bg-[#F05A0A] hover:bg-[#d94e07] text-white text-xs font-bold transition disabled:opacity-50 flex items-center justify-center"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Open FoodBridge AI Assistant"
        className="ml-auto flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#183D29] to-[#245B38] text-white shadow-xl hover:shadow-2xl hover:scale-105 transition-all border border-white/15"
      >
        <Sparkles className="w-4 h-4 text-[#F05A0A]" />
        <span className="text-xs font-extrabold tracking-wide">AI Assistant</span>
      </button>
    </div>
  );
};
