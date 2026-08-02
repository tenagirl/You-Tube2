import React, { useRef, useState } from 'react';
import { VideoFileInfo, LanguageCode } from '../types';
import { translations } from '../translations';
import { Upload, Film, FileVideo, Sparkles, AlertCircle } from 'lucide-react';

interface VideoUploaderProps {
  language: LanguageCode;
  darkMode: boolean;
  onVideoLoaded: (info: VideoFileInfo) => void;
  selectedVideo: VideoFileInfo | null;
  userNotes: string;
  setUserNotes: (notes: string) => void;
}

// Sample presets for quick testing
const SAMPLE_PRESETS = [
  {
    name: "Tech Review - M4 MacBook Pro Unboxing.mp4",
    topic: "Apple M4 MacBook Pro performance test & hands-on review",
    duration: 385, // ~6m 25s
    formattedDuration: "06:25",
    resolution: "3840x2160 (4K)",
    width: 3840,
    height: 2160,
    fps: 60,
    size: 245 * 1024 * 1024,
    formattedSize: "245 MB",
    type: "video/mp4",
    frames: [
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'><rect width='640' height='360' fill='%231e293b'/><text x='320' y='180' fill='%2338bdf8' font-size='24' font-family='sans-serif' text-anchor='middle'>M4 MacBook Pro Desk Unboxing</text></svg>",
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'><rect width='640' height='360' fill='%230f172a'/><text x='320' y='180' fill='%23f43f5e' font-size='24' font-family='sans-serif' text-anchor='middle'>Geekbench 6 & M4 Thermal Test</text></svg>",
    ]
  },
  {
    name: "Gaming - GTA 6 Gameplay & Speedrun.mp4",
    topic: "GTA 6 ultra graphics gameplay highlights & secret Easter eggs",
    duration: 512, // ~8m 32s
    formattedDuration: "08:32",
    resolution: "1920x1080 (1080p)",
    width: 1920,
    height: 1080,
    fps: 60,
    size: 180 * 1024 * 1024,
    formattedSize: "180 MB",
    type: "video/mp4",
    frames: [
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'><rect width='640' height='360' fill='%234c0519'/><text x='320' y='180' fill='%23fbbf24' font-size='24' font-family='sans-serif' text-anchor='middle'>GTA VI Vice City Chase Sequence</text></svg>",
    ]
  },
  {
    name: "Travel Vlog - Tokyo Japan Food Tour.mov",
    topic: "Exploring Tokyo hidden ramen shops & street food guide",
    duration: 620, // ~10m 20s
    formattedDuration: "10:20",
    resolution: "1920x1080 (1080p)",
    width: 1920,
    height: 1080,
    fps: 30,
    size: 310 * 1024 * 1024,
    formattedSize: "310 MB",
    type: "video/quicktime",
    frames: []
  },
  {
    name: "AI & Coding - Build AI Desktop App with React.webm",
    topic: "Building full-stack AI web and desktop app with Gemini 3.6 API",
    duration: 740, // ~12m 20s
    formattedDuration: "12:20",
    resolution: "2560x1440 (2K)",
    width: 2560,
    height: 1440,
    fps: 60,
    size: 210 * 1024 * 1024,
    formattedSize: "210 MB",
    type: "video/webm",
    frames: []
  }
];

export const VideoUploader: React.FC<VideoUploaderProps> = ({
  language,
  darkMode,
  onVideoLoaded,
  selectedVideo,
  userNotes,
  setUserNotes,
}) => {
  const t = translations[language];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processVideoFile(e.target.files[0]);
    }
  };

  const processVideoFile = (file: File) => {
    setIsExtracting(true);
    const videoUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.src = videoUrl;

    video.onloadedmetadata = () => {
      const durationSec = Math.floor(video.duration || 0);
      const mins = Math.floor(durationSec / 60);
      const secs = durationSec % 60;
      const formattedDuration = `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;

      const width = video.videoWidth || 1920;
      const height = video.videoHeight || 1080;
      const fps = 30; // Standard estimate
      const formattedSize = formatBytes(file.size);

      // Extract keyframe base64 images at 20%, 50%, 80%
      extractFramesFromVideo(video, videoUrl, (frames) => {
        setIsExtracting(false);
        const info: VideoFileInfo = {
          name: file.name,
          size: file.size,
          formattedSize,
          type: file.type || 'video/mp4',
          duration: durationSec,
          formattedDuration,
          width,
          height,
          resolution: `${width}x${height}`,
          fps,
          frames,
          fileBlob: file,
          previewUrl: videoUrl,
        };
        onVideoLoaded(info);
      });
    };

    video.onerror = () => {
      setIsExtracting(false);
      // Fallback
      const info: VideoFileInfo = {
        name: file.name,
        size: file.size,
        formattedSize: formatBytes(file.size),
        type: file.type || 'video/mp4',
        duration: 180,
        formattedDuration: '03:00',
        width: 1920,
        height: 1080,
        resolution: '1920x1080',
        fps: 30,
        frames: [],
        previewUrl: videoUrl,
      };
      onVideoLoaded(info);
    };
  };

  const extractFramesFromVideo = (
    video: HTMLVideoElement,
    videoUrl: string,
    callback: (frames: string[]) => void
  ) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const frames: string[] = [];

    const timestamps = [
      video.duration * 0.15,
      video.duration * 0.45,
      video.duration * 0.75,
    ];
    let currentIndex = 0;

    const captureNextFrame = () => {
      if (currentIndex >= timestamps.length) {
        callback(frames);
        return;
      }
      video.currentTime = timestamps[currentIndex];
    };

    video.onseeked = () => {
      if (ctx) {
        canvas.width = 640;
        canvas.height = 360;
        ctx.drawImage(video, 0, 0, 640, 360);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        frames.push(dataUrl);
      }
      currentIndex++;
      captureNextFrame();
    };

    captureNextFrame();
  };

  const loadSamplePreset = (preset: typeof SAMPLE_PRESETS[0]) => {
    const info: VideoFileInfo = {
      name: preset.name,
      size: preset.size,
      formattedSize: preset.formattedSize,
      type: preset.type,
      duration: preset.duration,
      formattedDuration: preset.formattedDuration,
      width: preset.width,
      height: preset.height,
      resolution: preset.resolution,
      fps: preset.fps,
      frames: preset.frames,
    };
    setUserNotes(preset.topic);
    onVideoLoaded(info);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className={`p-4 rounded-xl border transition-colors ${
      darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
    }`}>
      {/* Upload Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processVideoFile(e.dataTransfer.files[0]);
          }
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
          dragActive
            ? 'border-red-500 bg-red-500/10'
            : darkMode
            ? 'border-slate-700 hover:border-red-500/50 hover:bg-slate-800/60'
            : 'border-slate-300 hover:border-red-500/50 hover:bg-slate-50'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="video/mp4,video/quicktime,video/x-msvideo,video/x-matroska,video/webm"
          className="hidden"
        />

        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center">
          <Upload className="w-6 h-6" />
        </div>

        <h3 className="font-semibold text-sm mb-1">{t.uploadTitle}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{t.dragDropText}</p>

        <span className="inline-flex items-center space-x-2 px-4 py-2 text-xs font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white shadow-sm transition-colors">
          <FileVideo className="w-4 h-4" />
          <span>{t.browseFile}</span>
        </span>

        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-3">{t.supportedFormats}</p>
      </div>

      {isExtracting && (
        <div className="mt-3 flex items-center space-x-2 text-xs text-amber-500 animate-pulse">
          <Sparkles className="w-4 h-4" />
          <span>{t.extractingFrames}</span>
        </div>
      )}

      {/* User Notes Input */}
      <div className="mt-4">
        <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
          Optional Video Description / Target Keywords (Guides AI accuracy):
        </label>
        <input
          type="text"
          value={userNotes}
          onChange={(e) => setUserNotes(e.target.value)}
          placeholder="e.g. M4 MacBook Pro benchmark test, gaming speedrun, travel vlog..."
          className={`w-full px-3 py-2 text-xs rounded-lg border outline-none transition-colors ${
            darkMode
              ? 'bg-slate-800 border-slate-700 text-slate-200 focus:border-red-500'
              : 'bg-slate-50 border-slate-300 text-slate-800 focus:border-red-500'
          }`}
        />
      </div>

      {/* Quick Demo Sample Presets */}
      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
        <p className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1">
          <Film className="w-3.5 h-3.5 text-red-500" /> {t.sampleVideos}
        </p>

        <div className="grid grid-cols-2 gap-2">
          {SAMPLE_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => loadSamplePreset(preset)}
              className={`text-left p-2 text-xs rounded-lg border transition-all ${
                selectedVideo?.name === preset.name
                  ? 'border-red-500 bg-red-500/10 text-red-500 font-medium'
                  : darkMode
                  ? 'border-slate-800 bg-slate-800/40 hover:bg-slate-800 text-slate-300'
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <div className="font-semibold truncate">{preset.name.split('.')[0]}</div>
              <div className="text-[10px] opacity-75">{preset.formattedDuration} • {preset.resolution}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
