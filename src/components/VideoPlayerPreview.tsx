import React from 'react';
import { VideoFileInfo, LanguageCode } from '../types';
import { translations } from '../translations';
import { Clock, Monitor, Activity, HardDrive, FileText, CheckCircle2 } from 'lucide-react';

interface VideoPlayerPreviewProps {
  info: VideoFileInfo;
  language: LanguageCode;
  darkMode: boolean;
}

export const VideoPlayerPreview: React.FC<VideoPlayerPreviewProps> = ({
  info,
  language,
  darkMode,
}) => {
  const t = translations[language];

  return (
    <div className={`p-4 rounded-xl border transition-colors ${
      darkMode ? 'bg-slate-900/90 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-xs tracking-wider uppercase text-slate-400 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          {t.videoPreviewTitle}
        </h3>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700">
          {info.name}
        </span>
      </div>

      {/* Video or Frame Preview Canvas */}
      <div className="relative rounded-lg overflow-hidden bg-black aspect-video mb-4 flex items-center justify-center border border-slate-800 shadow-inner">
        {info.previewUrl ? (
          <video
            src={info.previewUrl}
            controls
            className="w-full h-full object-contain"
          />
        ) : info.frames && info.frames.length > 0 ? (
          <img
            src={info.frames[0]}
            alt="Keyframe Preview"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-center p-6 text-slate-500">
            <Monitor className="w-12 h-12 mx-auto mb-2 opacity-40" />
            <p className="text-xs">Video Stream Loaded</p>
          </div>
        )}
      </div>

      {/* Extracted Frame Strips if available */}
      {info.frames && info.frames.length > 0 && (
        <div className="mb-4">
          <p className="text-[11px] font-semibold text-slate-400 mb-1.5">Keyframe Analysis Strips:</p>
          <div className="grid grid-cols-3 gap-2">
            {info.frames.map((frame, idx) => (
              <div key={idx} className="aspect-video rounded border border-slate-800 overflow-hidden bg-slate-950">
                <img src={frame} alt={`Frame ${idx}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Specs Grid */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className={`p-2.5 rounded-lg border flex items-center space-x-2.5 ${
          darkMode ? 'bg-slate-800/60 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <Clock className="w-4 h-4 text-sky-400 shrink-0" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">{t.durationLabel}</div>
            <div className="font-bold">{info.formattedDuration}</div>
          </div>
        </div>

        <div className={`p-2.5 rounded-lg border flex items-center space-x-2.5 ${
          darkMode ? 'bg-slate-800/60 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <Monitor className="w-4 h-4 text-purple-400 shrink-0" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">{t.resolutionLabel}</div>
            <div className="font-bold">{info.resolution}</div>
          </div>
        </div>

        <div className={`p-2.5 rounded-lg border flex items-center space-x-2.5 ${
          darkMode ? 'bg-slate-800/60 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <Activity className="w-4 h-4 text-emerald-400 shrink-0" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">{t.fpsLabel}</div>
            <div className="font-bold">{info.fps} FPS</div>
          </div>
        </div>

        <div className={`p-2.5 rounded-lg border flex items-center space-x-2.5 ${
          darkMode ? 'bg-slate-800/60 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <HardDrive className="w-4 h-4 text-amber-400 shrink-0" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">{t.fileSizeLabel}</div>
            <div className="font-bold">{info.formattedSize}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
