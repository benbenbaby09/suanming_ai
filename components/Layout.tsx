
import React from 'react';
import { Sparkles, Globe, Settings } from 'lucide-react';
import { Language } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentLang: Language;
  onToggleLang: (lang: Language) => void;
  onAdminClick?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentLang, onToggleLang, onAdminClick }) => {
  const toggle = () => {
    onToggleLang(currentLang === 'ja' ? 'zh' : 'ja');
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950 via-slate-950 to-black text-slate-200 overflow-hidden relative">
      {/* Background Stars Effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-1 h-1 bg-white rounded-full opacity-70 animate-pulse" />
        <div className="absolute top-40 right-20 w-1 h-1 bg-amber-200 rounded-full opacity-50 animate-pulse delay-75" />
        <div className="absolute bottom-20 left-1/3 w-2 h-2 bg-purple-400 rounded-full opacity-30 animate-ping delay-1000" />
        <div className="absolute top-1/2 right-10 w-1 h-1 bg-blue-300 rounded-full opacity-60 animate-pulse delay-300" />
      </div>

      <header className="sticky top-0 z-50 backdrop-blur-md bg-black/20 border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-200 to-purple-400">
            MysticAI
          </h1>
        </div>
        
        <div className="flex items-center gap-3">
          {onAdminClick && (
            <button 
              onClick={onAdminClick}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
              title="Admin Panel"
            >
              <Settings className="w-5 h-5" />
            </button>
          )}
          <button 
            onClick={toggle}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-xs font-medium text-slate-300"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{currentLang === 'ja' ? '日本語' : '中文'}</span>
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 pb-24 relative z-10 min-h-[calc(100vh-60px)] flex flex-col">
        {children}
      </main>
    </div>
  );
};
