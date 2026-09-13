import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  MessageCircle, 
  User 
} from 'lucide-react';
import { AI_KNOWLEDGE_BASE } from '../data/agencyData';
import { useData } from '../context/DataContext';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const AiAssistant: React.FC = () => {
  const { siteSettings } = useData();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'assistant',
      text: 'Hello! I am the WebSolverCafe AI Assistant. Ask me anything about our custom web dev, mobile apps, AI automation, or pricing.',
      timestamp: 'Just now'
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const quickPrompts = [
    'What services do you offer?',
    'Tell me about AI automation',
    'How much does a project cost?',
    'What is your development timeline?'
  ];

  const handleSendMessage = (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const lower = query.toLowerCase();
      let reply = 'Thank you for your question! We specialize in custom software, mobile apps, and AI agents. For a customized statement of work, you can submit the project form above or chat directly with our engineering lead on WhatsApp.';

      for (const item of AI_KNOWLEDGE_BASE) {
        if (item.trigger.some(k => lower.includes(k))) {
          reply = item.response;
          break;
        }
      }

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 600);
  };

  const openWhatsApp = () => {
    window.open(`https://wa.me/${siteSettings.whatsappNumber}?text=Hello%20WebSolverCafe,%20I%20was%20chatting%20with%20your%20AI%20Assistant%20and%20want%20to%20speak%20with%20a%20human.`, '_blank');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      
      {/* Floating Chat Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="relative group p-3.5 rounded-full bg-[#0B1F33] border border-gold-500/40 shadow-2xl shadow-black/80 hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
          aria-label="Open AI Assistant"
        >
          {/* Status Ping */}
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-gold-500"></span>
          </span>

          <Bot className="w-6 h-6 text-gold-400 group-hover:text-gold-300 transition-colors" />

          {/* Tooltip on Hover */}
          <div className="hidden sm:block absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl bg-[#060F1A] border border-gold-500/30 text-[11px] font-semibold text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-lg pointer-events-none">
            Ask AI Assistant
          </div>
        </button>
      )}

      {/* Floating Chat Panel */}
      {isOpen && (
        <div className="w-[92vw] sm:w-96 rounded-3xl bg-[#0B1F33] border border-gold-500/40 shadow-2xl shadow-black/90 overflow-hidden flex flex-col h-[520px] animate-in fade-in slide-in-from-bottom-6 duration-200 backdrop-blur-2xl">
          
          {/* Header */}
          <div className="p-4 bg-[#060F1A] border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative p-2 rounded-xl bg-[#0B1F33] border border-gold-500/30">
                <Bot className="w-5 h-5 text-gold-400" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#060F1A]" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white font-heading">
                  WebSolverCafe Assistant
                </h4>
                <p className="text-[10px] text-gold-400 flex items-center gap-1 font-medium">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>AI-powered support</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'assistant' && (
                  <div className="w-6 h-6 rounded-lg bg-[#060F1A] border border-gold-500/20 text-gold-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`p-3 rounded-2xl max-w-[80%] leading-relaxed ${
                    m.sender === 'user'
                      ? 'btn-gold text-[#060F1A] font-medium rounded-tr-xs'
                      : 'bg-[#060F1A]/90 border border-white/10 text-slate-200 rounded-tl-xs'
                  }`}
                >
                  <p>{m.text}</p>
                  <span className={`block text-[9px] mt-1 ${m.sender === 'user' ? 'text-black/60 text-right' : 'text-slate-500'}`}>
                    {m.timestamp}
                  </span>
                </div>

                {m.sender === 'user' && (
                  <div className="w-6 h-6 rounded-lg bg-gold-500/20 text-gold-300 flex items-center justify-center shrink-0 mt-0.5 border border-gold-500/30">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-slate-400 text-[11px] pl-8">
                <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-bounce [animation-delay:0.4s]" />
                <span>AI typing...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestion Chips */}
          <div className="px-4 py-2 border-t border-white/5 bg-[#060F1A]/60">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 text-[10px]">
              {quickPrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(prompt)}
                  className="whitespace-nowrap px-2.5 py-1 rounded-full bg-[#0B1F33] hover:bg-gold-500/10 border border-white/10 hover:border-gold-500/40 text-slate-300 hover:text-gold-300 transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Footer Input Form */}
          <div className="p-3 bg-[#060F1A] border-t border-white/10 space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#0B1F33] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-gold-400"
              />
              <button
                type="submit"
                className="p-2 rounded-xl btn-gold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Quick WhatsApp Connect in Chat */}
            <button
              onClick={openWhatsApp}
              className="w-full py-1.5 rounded-lg text-[10px] font-bold text-white bg-whatsapp-600/90 hover:bg-whatsapp-500 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <MessageCircle className="w-3 h-3 fill-white" />
              <span>Talk with a human on WhatsApp</span>
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
