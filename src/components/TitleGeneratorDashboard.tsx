import React, { useState } from 'react';
import { TitleItem, CategoryType, LanguageCode } from '../types';
import { translations } from '../translations';
import { Copy, Check, Star, Search, ArrowUpDown, Sparkles, Edit3, Flame, TrendingUp } from 'lucide-react';

interface TitleGeneratorDashboardProps {
  titles: TitleItem[];
  language: LanguageCode;
  darkMode: boolean;
  onUpdateTitle?: (id: string, newTitle: string) => void;
}

export const TitleGeneratorDashboard: React.FC<TitleGeneratorDashboardProps> = ({
  titles,
  language,
  darkMode,
  onUpdateTitle,
}) => {
  const t = translations[language];
  const [activeTab, setActiveTab] = useState<CategoryType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'seo' | 'clickability' | 'volume'>('seo');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  // Count titles by category
  const counts = {
    all: titles.length,
    seo: titles.filter(t => t.category === 'seo').length,
    viral: titles.filter(t => t.category === 'viral').length,
    short: titles.filter(t => t.category === 'short').length,
    professional: titles.filter(t => t.category === 'professional').length,
    international: titles.filter(t => t.category === 'international').length,
  };

  // Filter & Search
  const filteredTitles = titles.filter(item => {
    const matchesCategory = activeTab === 'all' || item.category === activeTab;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Sort
  const sortedTitles = [...filteredTitles].sort((a, b) => {
    if (sortBy === 'seo') return b.seoScore - a.seoScore;
    if (sortBy === 'clickability') return b.clickabilityScore - a.clickabilityScore;
    if (sortBy === 'volume') {
      const volA = parseInt(a.searchVolume) || 0;
      const volB = parseInt(b.searchVolume) || 0;
      return volB - volA;
    }
    return 0;
  });

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleFavorite = (id: string) => {
    setFavorites(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const startEdit = (id: string, currentText: string) => {
    setEditingId(id);
    setEditingText(currentText);
  };

  const saveEdit = (id: string) => {
    if (onUpdateTitle && editingText.trim()) {
      onUpdateTitle(id, editingText.trim());
    }
    setEditingId(null);
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 80) return 'text-sky-500 bg-sky-500/10 border-sky-500/20';
    return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
  };

  const getCompetitionBadge = (comp: string) => {
    if (comp === 'Low') return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
    if (comp === 'Medium') return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
    return 'bg-red-500/10 text-red-500 border-red-500/20';
  };

  return (
    <div className="space-y-4">
      {/* Category Tabs */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
        {[
          { key: 'all', label: t.catAll, count: counts.all },
          { key: 'seo', label: t.catSeo, count: counts.seo },
          { key: 'viral', label: t.catViral, count: counts.viral },
          { key: 'short', label: t.catShort, count: counts.short },
          { key: 'professional', label: t.catProfessional, count: counts.professional },
          { key: 'international', label: t.catInternational, count: counts.international },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as CategoryType)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap transition-all flex items-center space-x-1.5 ${
              activeTab === tab.key
                ? 'bg-red-600 text-white border-red-600 shadow-sm'
                : darkMode
                ? 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-300'
                : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-slate-700/20 text-slate-400'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search & Sort Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className={`w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border outline-none transition-colors ${
              darkMode
                ? 'bg-slate-900 border-slate-800 text-slate-200 focus:border-red-500'
                : 'bg-white border-slate-200 text-slate-800 focus:border-red-500'
            }`}
          />
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs text-slate-400 font-medium">{t.sortBy}:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border outline-none cursor-pointer ${
              darkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <option value="seo">{t.sortScoreHigh}</option>
            <option value="clickability">{t.sortClickabilityHigh}</option>
            <option value="volume">{t.sortVolumeHigh}</option>
          </select>
        </div>
      </div>

      {/* Title Cards Grid */}
      <div className="space-y-3">
        {sortedTitles.map((item) => {
          const isCopied = copiedId === item.id;
          const isFav = favorites[item.id];
          const isEditing = editingId === item.id;

          return (
            <div
              key={item.id}
              className={`p-4 rounded-xl border transition-all hover:border-red-500/40 ${
                darkMode ? 'bg-slate-900/90 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                {/* Editable Title or Text */}
                {isEditing ? (
                  <div className="flex-1 flex items-center space-x-2">
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className="flex-1 px-2.5 py-1 text-sm rounded bg-slate-800 border border-red-500 text-white outline-none"
                      autoFocus
                    />
                    <button
                      onClick={() => saveEdit(item.id)}
                      className="px-3 py-1 text-xs font-semibold rounded bg-emerald-600 text-white"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <h4 className="font-bold text-sm md:text-base leading-snug flex-1 flex items-center gap-2 group">
                    <span>{item.title}</span>
                    <button
                      onClick={() => startEdit(item.id, item.title)}
                      className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-white transition-opacity p-1"
                      title="Edit title text"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </h4>
                )}

                {/* Favorite & Copy Button */}
                <div className="flex items-center space-x-1.5 shrink-0">
                  <button
                    onClick={() => toggleFavorite(item.id)}
                    className={`p-2 rounded-lg border transition-colors ${
                      isFav
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                        : darkMode
                        ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-amber-400'
                        : 'bg-slate-100 border-slate-200 text-slate-400 hover:text-amber-500'
                    }`}
                  >
                    <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400' : ''}`} />
                  </button>

                  <button
                    onClick={() => copyToClipboard(item.id, item.title)}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                      isCopied
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-red-600 hover:bg-red-700 border-red-600 text-white shadow-sm'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t.copyTitle}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Title Metrics Grid */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/40 text-xs">
                {/* Category Badge */}
                <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase bg-slate-800 text-cyan-400 border border-slate-700">
                  {item.category}
                </span>

                {/* SEO Score Badge */}
                <span className={`px-2 py-0.5 rounded font-bold border flex items-center gap-1 ${getScoreColor(item.seoScore)}`}>
                  <Sparkles className="w-3 h-3" />
                  SEO {item.seoScore}/100
                </span>

                {/* Clickability Score Badge */}
                <span className={`px-2 py-0.5 rounded font-bold border flex items-center gap-1 ${getScoreColor(item.clickabilityScore)}`}>
                  <Flame className="w-3 h-3 text-red-500" />
                  CTR {item.clickabilityScore}%
                </span>

                {/* Search Volume */}
                <span className="px-2 py-0.5 rounded bg-slate-800/60 text-slate-300 border border-slate-700/60 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                  Vol: {item.searchVolume}
                </span>

                {/* Competition Level */}
                <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${getCompetitionBadge(item.competition)}`}>
                  Comp: {item.competition}
                </span>

                {/* Suggested YouTube Category */}
                <span className="ml-auto text-[11px] text-slate-400 hidden sm:inline">
                  Cat: <strong className="text-slate-300">{item.suggestedCategory}</strong>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
