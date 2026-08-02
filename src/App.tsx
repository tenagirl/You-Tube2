import React, { useState } from 'react';
import { VideoFileInfo, AnalysisResult, LanguageCode, TitleItem } from './types';
import { translations } from './translations';
import { DesktopHeader } from './components/DesktopHeader';
import { VideoUploader } from './components/VideoUploader';
import { VideoPlayerPreview } from './components/VideoPlayerPreview';
import { AnalysisProgressBar } from './components/AnalysisProgressBar';
import { TitleGeneratorDashboard } from './components/TitleGeneratorDashboard';
import { AIVisionMetadataView } from './components/AIVisionMetadataView';
import { SEOAdditionalContent } from './components/SEOAdditionalContent';
import { ExportModal } from './components/ExportModal';
import { PythonSourceCodeModal } from './components/PythonSourceCodeModal';
import { Sparkles, Download, Code2, Eye, FileText, Tag, Image as ImageIcon, Sparkle, RefreshCw } from 'lucide-react';

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [language, setLanguage] = useState<LanguageCode>('en');

  // Video State
  const [videoInfo, setVideoInfo] = useState<VideoFileInfo | null>(null);
  const [userNotes, setUserNotes] = useState('');

  // AI Pipeline State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  // Tab State
  const [activeMainTab, setActiveMainTab] = useState<'titles' | 'vision' | 'desc' | 'tags' | 'thumbnails'>('titles');

  // Modals
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isPythonModalOpen, setIsPythonModalOpen] = useState(false);

  const t = translations[language];

  // Handle Video Loading
  const handleVideoLoaded = (info: VideoFileInfo) => {
    setVideoInfo(info);
    // Reset previous results
    setAnalysisResult(null);
  };

  // Run AI Analysis Pipeline
  const runAIAnalysis = async () => {
    if (!videoInfo) return;

    setIsAnalyzing(true);
    setProgress(15);
    setStatusMessage("Extracting keyframes & audio stream...");

    try {
      // Simulate visual extraction delay
      await new Promise(r => setTimeout(r, 600));
      setProgress(40);
      setStatusMessage("Running Computer Vision & Speech Recognition...");

      await new Promise(r => setTimeout(r, 600));
      setProgress(65);
      setStatusMessage("Sending multimodal payload to Gemini 3.6 Flash...");

      // API Call to server
      const response = await fetch('/api/analyze-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: videoInfo.name,
          fileSize: videoInfo.formattedSize,
          duration: videoInfo.formattedDuration,
          resolution: videoInfo.resolution,
          fps: videoInfo.fps,
          frames: videoInfo.frames || [],
          language: language,
          userNotes: userNotes,
        }),
      });

      const data: AnalysisResult = await response.json();

      setProgress(90);
      setStatusMessage("Formatting 60 Titles & SEO metadata...");

      await new Promise(r => setTimeout(r, 400));
      setProgress(100);
      setAnalysisResult(data);
    } catch (err) {
      console.error("Analysis failed:", err);
      setStatusMessage("Error running AI analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // In-place title update
  const handleUpdateTitle = (id: string, newTitleStr: string) => {
    if (!analysisResult) return;
    setAnalysisResult(prev => {
      if (!prev) return null;
      return {
        ...prev,
        titles: prev.titles.map(item => item.id === id ? { ...item, title: newTitleStr } : item)
      };
    });
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${
      darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
    }`}>
      {/* Desktop Header */}
      <DesktopHeader
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        language={language}
        setLanguage={setLanguage}
        onOpenPythonModal={() => setIsPythonModalOpen(true)}
        isAnalyzing={isAnalyzing}
      />

      {/* Main Container Layout: Left Control Panel + Right Main Content Area */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden p-3 md:p-4 gap-4 max-w-[1920px] mx-auto w-full">
        {/* LEFT COLUMN: Upload, Video Player, Analysis Trigger, Progress & Exports */}
        <div className="w-full lg:w-[400px] xl:w-[440px] flex flex-col space-y-4 shrink-0">
          {/* Uploader Box */}
          <VideoUploader
            language={language}
            darkMode={darkMode}
            onVideoLoaded={handleVideoLoaded}
            selectedVideo={videoInfo}
            userNotes={userNotes}
            setUserNotes={setUserNotes}
          />

          {/* Video Player & Specs Card */}
          {videoInfo && (
            <VideoPlayerPreview
              info={videoInfo}
              language={language}
              darkMode={darkMode}
            />
          )}

          {/* Analyze Button */}
          {videoInfo && (
            <button
              onClick={runAIAnalysis}
              disabled={isAnalyzing}
              className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm shadow-lg flex items-center justify-center space-x-2 transition-all ${
                isAnalyzing
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700'
                  : 'bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 hover:from-red-700 hover:to-amber-600 text-white shadow-red-600/30 hover:shadow-red-600/50 hover:scale-[1.01]'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin text-red-400" />
                  <span>{t.analyzingBtn}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-amber-300 fill-amber-300" />
                  <span>{analysisResult ? t.reAnalyzeBtn : t.analyzeBtn}</span>
                </>
              )}
            </button>
          )}

          {/* Progress Bar during execution */}
          {isAnalyzing && (
            <AnalysisProgressBar
              progress={progress}
              statusMessage={statusMessage}
              darkMode={darkMode}
            />
          )}

          {/* Export & Quick Python Buttons when results are ready */}
          {analysisResult && (
            <div className={`p-4 rounded-xl border space-y-3 transition-colors ${
              darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Export & Deliverables</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Ready (60 Titles)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setIsExportModalOpen(true)}
                  className="w-full py-2.5 px-3 text-xs font-bold rounded-lg bg-red-600 hover:bg-red-700 text-white flex items-center justify-center space-x-1.5 shadow-sm transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.exportResults}</span>
                </button>

                <button
                  onClick={() => setIsPythonModalOpen(true)}
                  className={`w-full py-2.5 px-3 text-xs font-bold rounded-lg border flex items-center justify-center space-x-1.5 transition-colors ${
                    darkMode
                      ? 'bg-slate-800 hover:bg-slate-700 text-cyan-400 border-slate-700'
                      : 'bg-slate-100 hover:bg-slate-200 text-cyan-700 border-slate-300'
                  }`}
                >
                  <Code2 className="w-4 h-4" />
                  <span>Python Source</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Main Tabs (Titles, Vision Analysis, Description, Tags, Thumbnails) */}
        <div className="flex-1 flex flex-col min-w-0">
          {analysisResult ? (
            <div className="flex-1 flex flex-col space-y-4">
              {/* Main Navigation Tabs Bar */}
              <div className={`p-1.5 rounded-xl border flex items-center space-x-1 overflow-x-auto scrollbar-none transition-colors ${
                darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                {[
                  { id: 'titles', label: t.tabTitles, icon: Sparkle },
                  { id: 'vision', label: t.tabMetadata, icon: Eye },
                  { id: 'desc', label: t.tabDescription, icon: FileText },
                  { id: 'tags', label: t.tabTags, icon: Tag },
                  { id: 'thumbnails', label: t.tabThumbnails, icon: ImageIcon },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeMainTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveMainTab(tab.id as any)}
                      className={`flex-1 min-w-[130px] py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap ${
                        isActive
                          ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                          : darkMode
                          ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Content Display */}
              <div className="flex-1 overflow-y-auto">
                {activeMainTab === 'titles' && (
                  <TitleGeneratorDashboard
                    titles={analysisResult.titles}
                    language={language}
                    darkMode={darkMode}
                    onUpdateTitle={handleUpdateTitle}
                  />
                )}

                {activeMainTab === 'vision' && (
                  <AIVisionMetadataView
                    metadata={analysisResult.videoMetadata}
                    language={language}
                    darkMode={darkMode}
                  />
                )}

                {(activeMainTab === 'desc' || activeMainTab === 'tags' || activeMainTab === 'thumbnails') && (
                  <SEOAdditionalContent
                    data={analysisResult}
                    language={language}
                    darkMode={darkMode}
                    activeSubTab={activeMainTab as any}
                  />
                )}
              </div>
            </div>
          ) : (
            /* Blank Empty State before analysis */
            <div className={`flex-1 rounded-2xl border flex flex-col items-center justify-center p-8 text-center min-h-[500px] transition-colors ${
              darkMode ? 'bg-slate-900/40 border-slate-800/80' : 'bg-white/60 border-slate-200'
            }`}>
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-red-600/20 via-rose-500/20 to-amber-500/20 text-red-500 flex items-center justify-center mb-4 border border-red-500/20">
                <Sparkles className="w-10 h-10 animate-pulse" />
              </div>
              <h3 className="font-bold text-xl mb-2">Ready to Analyze Video & Generate 60 YouTube Titles</h3>
              <p className="text-xs text-slate-400 max-w-md mb-6 leading-relaxed">
                Upload your video file (MP4, MOV, AVI, MKV, WEBM) or select one of our demo sample videos on the left to extract keyframes, detect speech & objects, and generate high-CTR titles with Gemini 3.6 AI.
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-left max-w-xl w-full text-xs">
                <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="font-bold text-red-400 mb-1">20 SEO Titles</div>
                  <div className="text-[11px] text-slate-400">High search volume intent</div>
                </div>
                <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="font-bold text-amber-400 mb-1">10 Viral Titles</div>
                  <div className="text-[11px] text-slate-400">High clickability hooks</div>
                </div>
                <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="font-bold text-sky-400 mb-1">10 Short Titles</div>
                  <div className="text-[11px] text-slate-400">Under 50 characters</div>
                </div>
                <div className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="font-bold text-purple-400 mb-1">10 Intl Titles</div>
                  <div className="text-[11px] text-slate-400">Multi-language audience</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Export Modal */}
      {analysisResult && (
        <ExportModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          data={analysisResult}
          videoName={videoInfo?.name || 'YouTube_AI_Titles'}
          language={language}
          darkMode={darkMode}
        />
      )}

      {/* Python Code Modal */}
      <PythonSourceCodeModal
        isOpen={isPythonModalOpen}
        onClose={() => setIsPythonModalOpen(false)}
        darkMode={darkMode}
      />
    </div>
  );
}
