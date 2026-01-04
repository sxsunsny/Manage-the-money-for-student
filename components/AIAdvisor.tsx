import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, Transaction } from '../types';
import { analyzeFinances, sendChatMessage } from '../services/geminiService';
import { Send, Sparkles, Bot, User, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useAppContext } from '../context/AppContext';

interface AIAdvisorProps {
  transactions: Transaction[];
}

export const AIAdvisor: React.FC<AIAdvisorProps> = ({ transactions }) => {
  const { t, themeClasses, theme } = useAppContext();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [hasAnalyzedInitial, setHasAnalyzedInitial] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial analysis on first mount of this component if not empty
  useEffect(() => {
    const doInitialAnalysis = async () => {
        if (!hasAnalyzedInitial && transactions.length > 0) {
            setHasAnalyzedInitial(true);
            setIsTyping(true);
            const initialMsg: ChatMessage = {
                id: 'init-bot',
                role: 'model',
                text: "Hi! I'm Gemini. I'm analyzing your finances...",
                timestamp: Date.now()
            };
            setMessages([initialMsg]);

            const analysis = await analyzeFinances(transactions);
            
            setMessages(prev => {
                const updated = [...prev];
                updated[0] = { ...updated[0], text: analysis };
                return updated;
            });
            setIsTyping(false);
        } else if (messages.length === 0) {
           setMessages([{
               id: 'welcome',
               role: 'model',
               text: "Hello! I'm your Gemini financial assistant. Add some transactions, and I can help you analyze your spending habits!",
               timestamp: Date.now()
           }]);
        }
    };
    doInitialAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions.length]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const botResponseText = await sendChatMessage(messages, input, transactions);

    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: botResponseText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, botMsg]);
    setIsTyping(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={`${themeClasses.card} rounded-3xl border ${themeClasses.border} flex flex-col h-[600px] overflow-hidden shadow-lg`}>
      <div className={`p-4 border-b ${themeClasses.border} ${theme === 'dark' ? 'bg-gradient-to-r from-indigo-900/50 to-slate-900' : 'bg-slate-50'} flex items-center gap-3`}>
        <div className="p-2 bg-indigo-500/20 rounded-full border border-indigo-500/30">
            <Sparkles size={20} className="text-indigo-500" />
        </div>
        <div>
            <h3 className={`font-bold ${themeClasses.textHeading}`}>{t('geminiAdvisor')}</h3>
            <p className="text-xs text-indigo-500">{t('poweredBy')}</p>
        </div>
      </div>

      <div className={`flex-1 overflow-y-auto p-4 space-y-4 ${theme === 'dark' ? 'bg-[#0f172a]' : 'bg-slate-50'}`}>
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[85%] gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-slate-700 text-slate-300' : 'bg-indigo-600 text-white'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : `${themeClasses.card} ${themeClasses.text} rounded-tl-none border ${themeClasses.border}`
              }`}>
                {msg.role === 'model' ? (
                    <div className="prose prose-sm max-w-none prose-p:my-1 prose-headings:my-2 prose-strong:text-indigo-500 dark:prose-invert">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>
                ) : (
                    msg.text
                )}
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
             <div className="flex max-w-[80%] gap-3 flex-row">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center flex-shrink-0">
                <Bot size={16} />
              </div>
              <div className={`${themeClasses.card} p-4 rounded-2xl rounded-tl-none border ${themeClasses.border} shadow-sm flex items-center gap-2 ${themeClasses.textMuted} text-sm`}>
                <Loader2 size={16} className="animate-spin" />
                {t('thinking')}
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className={`p-4 ${themeClasses.card} border-t ${themeClasses.border}`}>
        <div className={`flex items-center gap-3 ${theme === 'dark' ? 'bg-[#0f172a]' : 'bg-slate-50'} rounded-xl px-4 py-2 border ${themeClasses.border} focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all`}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder={t('askAdvisor')}
            className={`flex-1 bg-transparent border-none focus:ring-0 ${themeClasses.text} placeholder-slate-400 h-10`}
            disabled={isTyping}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="p-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 disabled:text-slate-500 text-white rounded-lg transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
