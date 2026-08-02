import React from 'react';
import { Sparkles, CheckCircle2, Loader2 } from 'lucide-react';

interface AnalysisProgressBarProps {
  progress: number; // 0 to 100
  statusMessage: string;
  darkMode: boolean;
}

const STAGES = [
  { percent: 25, label: "Frame & Audio Extraction" },
  { percent: 50, label: "Computer Vision & Object Detection" },
  { percent: 75, label: "Gemini 3.6 Multimodal Reasoning" },
  { percent: 100, label: "Generating 60 Titles & SEO Metadata" },
];

export const AnalysisProgressBar: React.FC<AnalysisProgressBarProps> = ({
  progress,
  statusMessage,
  darkMode,
}) => {
  return (
    <div className={`p-4 rounded-xl border transition-colors ${
      darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
    }`}>
      {/* Progress Top Row */}
      <div className="flex items-center justify-between mb-2 text-xs">
        <div className="flex items-center space-x-2">
          <Loader2 className="w-4 h-4 text-red-500 animate-spin" />
          <span className="font-semibold">{statusMessage || "Processing AI Pipeline..."}</span>
        </div>
        <span className="font-bold font-mono text-red-500 text-sm">{Math.round(progress)}%</span>
      </div>

      {/* Progress Track */}
      <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mb-3 relative p-0.5">
        <div
          className="h-full bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 rounded-full transition-all duration-300 shadow-md shadow-red-500/30"
          style={{ width: `${Math.max(5, progress)}%` }}
        />
      </div>

      {/* Stage Indicators */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px]">
        {STAGES.map((stage, idx) => {
          const isDone = progress >= stage.percent;
          const isCurrent = progress < stage.percent && (idx === 0 || progress >= STAGES[idx - 1].percent);

          return (
            <div
              key={idx}
              className={`p-2 rounded-lg border transition-all flex items-center space-x-2 ${
                isDone
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                  : isCurrent
                  ? 'bg-red-500/10 border-red-500/30 text-red-500 font-semibold animate-pulse'
                  : darkMode
                  ? 'bg-slate-800/40 border-slate-800 text-slate-500'
                  : 'bg-slate-100 border-slate-200 text-slate-400'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="truncate">{stage.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
