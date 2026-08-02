import React from 'react';
import { VideoAnalysisData, LanguageCode } from '../types';
import { translations } from '../translations';
import { Eye, Mic, Tag, Smile, Globe, FolderKanban } from 'lucide-react';

interface AIVisionMetadataViewProps {
  metadata: VideoAnalysisData;
  language: LanguageCode;
  darkMode: boolean;
}

export const AIVisionMetadataView: React.FC<AIVisionMetadataViewProps> = ({
  metadata,
  language,
  darkMode,
}) => {
  const t = translations[language];

  return (
    <div className={`p-5 rounded-xl border space-y-5 transition-colors ${
      darkMode ? 'bg-slate-900/90 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
    }`}>
      <h3 className="font-bold text-base flex items-center space-x-2 border-b pb-3 border-slate-800/60">
        <Eye className="w-5 h-5 text-cyan-400" />
        <span>Multimodal AI Vision & Audio Intelligence</span>
      </h3>

      {/* Main Topic & Language Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
          <div className="text-xs text-slate-400 font-semibold uppercase flex items-center gap-1.5 mb-1">
            <Globe className="w-3.5 h-3.5 text-sky-400" />
            Detected Language
          </div>
          <div className="font-bold text-sm text-sky-400">{metadata.languageDetected || 'English'}</div>
        </div>

        <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
          <div className="text-xs text-slate-400 font-semibold uppercase flex items-center gap-1.5 mb-1">
            <FolderKanban className="w-3.5 h-3.5 text-purple-400" />
            Main Topic & Category
          </div>
          <div className="font-bold text-sm text-purple-400">{metadata.mainTopic} ({metadata.primaryCategory})</div>
        </div>

        <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
          <div className="text-xs text-slate-400 font-semibold uppercase flex items-center gap-1.5 mb-1">
            <Smile className="w-3.5 h-3.5 text-amber-400" />
            Emotions & Tone
          </div>
          <div className="font-bold text-sm text-amber-400">{metadata.emotionsAndContext}</div>
        </div>
      </div>

      {/* Detected Visual Elements */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
          <Tag className="w-4 h-4 text-emerald-400" />
          {t.detectedObjects}
        </h4>
        <div className="flex flex-wrap gap-2">
          {metadata.detectedObjects?.map((obj, i) => (
            <span key={i} className="px-2.5 py-1 text-xs font-medium rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {obj}
            </span>
          ))}
          {metadata.detectedPeopleActions?.map((act, i) => (
            <span key={i} className="px-2.5 py-1 text-xs font-medium rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {act}
            </span>
          ))}
          {metadata.detectedEnvironmentPlaces?.map((place, i) => (
            <span key={i} className="px-2.5 py-1 text-xs font-medium rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
              {place}
            </span>
          ))}
        </div>
      </div>

      {/* Speech to Text Transcript Box */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
          <Mic className="w-4 h-4 text-red-500" />
          {t.speechToText}
        </h4>
        <div className={`p-4 rounded-xl border font-mono text-xs leading-relaxed ${
          darkMode ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
        }`}>
          "{metadata.speechToTextTranscript || 'Extracting speech transcript...'}"
        </div>
      </div>
    </div>
  );
};
