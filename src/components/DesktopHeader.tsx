import React from 'react';
import { LanguageCode } from '../types';
import { translations } from '../translations';
import { Sun, Moon, Languages, Code2, Video, Sparkles } from 'lucide-react';

interface DesktopHeaderProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  onOpenPythonModal: () => void;
  isAnalyzing: boolean;
}

export const DesktopHeader: React.FC<DesktopHeaderProps> = ({
  darkMode,
  setDarkMode,
  language,
  setLanguage,
  onOpenPythonModal,
  isAnalyzing,
}) => {
  const t = translations[language];

  return (
    <header className={`h-16 px-4 md:px-6 flex items-center justify-between border-b select-none transition-colors ${
      darkMode ? 'bg-slate-900/95 border-slate-800 text-slate-100' : 'bg-white/95 border-slate-200 text-slate-800'
    }`}>
      {/* Left: Window controls & Logo */}
      <div className="flex items-center space-x-4">
        {/* CustomTkinter / macOS Window Controls */}
        <div className="flex items-center space-x-2 mr-2">
          <div className="w-3 h-3 rounded-full bg-red-500/80 hover:bg-red-500 transition-colors cursor-pointer" title="Close Window" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/80 hover:bg-yellow-500 transition-colors cursor-pointer" title="Minimize Window" />
          <div className="w-3 h-3 rounded-full bg-green-500/80 hover:bg-green-500 transition-colors cursor-pointer" title="Maximize Window" />
        </div>

        <div className="h-4 w-px bg-slate-700/40 hidden sm:block" />

        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-red-600 via-rose-500 to-amber-500 flex items-center justify-center shadow-lg shadow-red-500/20">
            <Video className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-bold text-base leading-tight tracking-tight">{t.appTitle}</h1>
              <span className="px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase rounded bg-red-500/10 text-red-500 border border-red-500/20">
                PRO v2.5
              </span>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" /> Multimodal Video Vision AI
            </p>
          </div>
        </div>
      </div>

      {/* Right: Controls (Language, Theme, Python Code) */}
      <div className="flex items-center space-x-3">
        {/* Language selector */}
        <div className="relative flex items-center">
          <Languages className="w-4 h-4 text-slate-400 absolute left-2.5 pointer-events-none" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className={`pl-8 pr-3 py-1.5 text-xs font-medium rounded-lg border appearance-none cursor-pointer outline-none transition-colors ${
              darkMode
                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-750'
                : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200'
            }`}
          >
            <option value="en">English (US)</option>
            <option value="km">ភាសាខ្មែរ (Khmer)</option>
            <option value="th">ไทย (Thai)</option>
            <option value="vi">Tiếng Việt (Vietnamese)</option>
            <option value="zh">中文 (Chinese)</option>
            <option value="ja">日本語 (Japanese)</option>
          </select>
        </div>

        {/* Python Source Code Modal Button */}
        <button
          onClick={onOpenPythonModal}
          className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
            darkMode
              ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-cyan-400'
              : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-cyan-700'
          }`}
          title="View & Export CustomTkinter Python Code"
        >
          <Code2 className="w-4 h-4" />
          <span className="hidden md:inline">Python Code</span>
        </button>

        {/* Dark/Light Mode Switch */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`p-2 rounded-lg border transition-colors ${
            darkMode
              ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700'
              : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
          }`}
          title={darkMode ? t.lightMode : t.darkMode}
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
