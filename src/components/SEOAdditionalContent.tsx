import React, { useState } from 'react';
import { AnalysisResult, LanguageCode } from '../types';
import { translations } from '../translations';
import { Copy, Check, Hash, Image, FileText, Key, Sparkles } from 'lucide-react';

interface SEOAdditionalContentProps {
  data: AnalysisResult;
  language: LanguageCode;
  darkMode: boolean;
  activeSubTab: 'desc' | 'tags' | 'thumbnails';
}

export const SEOAdditionalContent: React.FC<SEOAdditionalContentProps> = ({
  data,
  language,
  darkMode,
  activeSubTab,
}) => {
  const t = translations[language];
  const [copiedDesc, setCopiedDesc] = useState(false);
  const [copiedTags, setCopiedTags] = useState(false);
  const [copiedHashtags, setCopiedHashtags] = useState(false);

  const copyDesc = () => {
    navigator.clipboard.writeText(data.description);
    setCopiedDesc(true);
    setTimeout(() => setCopiedDesc(false), 2000);
  };

  const copyAllTags = () => {
    const formattedTags = data.tags.join(', ');
    navigator.clipboard.writeText(formattedTags);
    setCopiedTags(true);
    setTimeout(() => setCopiedTags(false), 2000);
  };

  const copyHashtags = () => {
    const formattedHashtags = data.hashtags.join(' ');
    navigator.clipboard.writeText(formattedHashtags);
    setCopiedHashtags(true);
    setTimeout(() => setCopiedHashtags(false), 2000);
  };

  return (
    <div className={`p-5 rounded-xl border space-y-6 transition-colors ${
      darkMode ? 'bg-slate-900/90 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
    }`}>
      {/* 1. SEO Description Tab */}
      {activeSubTab === 'desc' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base flex items-center space-x-2">
              <FileText className="w-5 h-5 text-red-500" />
              <span>{t.tabDescription}</span>
            </h3>

            <button
              onClick={copyDesc}
              className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                copiedDesc
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-red-600 hover:bg-red-700 border-red-600 text-white shadow-sm'
              }`}
            >
              {copiedDesc ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedDesc ? t.copied : t.copyDescription}</span>
            </button>
          </div>

          <textarea
            readOnly
            value={data.description}
            rows={12}
            className={`w-full p-4 text-xs font-mono rounded-xl border outline-none leading-relaxed transition-colors ${
              darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          />
        </div>
      )}

      {/* 2. Tags & Keywords Tab */}
      {activeSubTab === 'tags' && (
        <div className="space-y-6">
          {/* Tags Cloud */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center space-x-2">
                <TagIcon className="w-4 h-4 text-cyan-400" />
                <span>YouTube Studio Tags ({data.tags.length})</span>
              </h3>

              <button
                onClick={copyAllTags}
                className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                  copiedTags
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-red-600 hover:bg-red-700 border-red-600 text-white shadow-sm'
                }`}
              >
                {copiedTags ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTags ? t.copied : t.copyAllTags}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2 p-4 rounded-xl border bg-slate-950/40 border-slate-800">
              {data.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 text-cyan-400 border border-slate-700 flex items-center space-x-1"
                >
                  <span>{tag}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Hashtags */}
          <div className="space-y-3 pt-4 border-t border-slate-800/60">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center space-x-2">
                <Hash className="w-4 h-4 text-amber-400" />
                <span>Hashtags ({data.hashtags.length})</span>
              </h3>

              <button
                onClick={copyHashtags}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 flex items-center space-x-1"
              >
                {copiedHashtags ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedHashtags ? t.copied : 'Copy Hashtags'}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {data.hashtags.map((hash, idx) => (
                <span key={idx} className="px-3 py-1 text-xs font-bold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  {hash}
                </span>
              ))}
            </div>
          </div>

          {/* High Intent Keywords Table */}
          <div className="space-y-3 pt-4 border-t border-slate-800/60">
            <h3 className="font-bold text-sm flex items-center space-x-2">
              <Key className="w-4 h-4 text-emerald-400" />
              <span>High-Intent Search Keywords</span>
            </h3>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className={`border-b ${darkMode ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'}`}>
                  <tr>
                    <th className="p-3">Keyword</th>
                    <th className="p-3">Search Intent</th>
                    <th className="p-3">Est. Volume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {data.keywords.map((kw, i) => (
                    <tr key={i} className={darkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}>
                      <td className="p-3 font-semibold text-slate-200">{kw.keyword}</td>
                      <td className="p-3 text-cyan-400">{kw.intent}</td>
                      <td className="p-3 font-mono text-emerald-400">{kw.volume}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. Thumbnail Overlay Ideas Tab */}
      {activeSubTab === 'thumbnails' && (
        <div className="space-y-4">
          <h3 className="font-bold text-base flex items-center space-x-2">
            <Image className="w-5 h-5 text-purple-400" />
            <span>High-CTR Thumbnail Visual Text Ideas</span>
          </h3>
          <p className="text-xs text-slate-400">
            Use these psychological text overlays on your video thumbnail to maximize Click-Through-Rate (CTR):
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.thumbnailIdeas.map((idea) => (
              <div
                key={idea.id}
                className={`p-4 rounded-xl border space-y-3 transition-transform hover:-translate-y-1 ${
                  darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                {/* Visual Thumbnail Mockup Card */}
                <div className="aspect-video rounded-lg bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 border border-slate-700 flex items-center justify-center p-3 relative overflow-hidden shadow-lg">
                  <div className="absolute inset-0 bg-black/40" />
                  <span className="relative z-10 font-extrabold text-xl md:text-2xl text-yellow-300 tracking-wider uppercase text-center drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)]">
                    {idea.text}
                  </span>
                  <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-red-600 text-white font-mono text-[9px] font-bold">
                    PREVIEW
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="font-bold text-slate-200">{idea.text}</div>
                  <div className="text-slate-400">Style: <strong className="text-slate-300">{idea.fontStyle}</strong></div>
                  <div className="text-slate-400">Color: <strong className="text-slate-300">{idea.colorScheme}</strong></div>
                  <div className="text-slate-400">Hook: <span className="text-amber-400 font-medium">{idea.psychologicalHook}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

function TagIcon(props: any) {
  return (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
    </svg>
  );
}
