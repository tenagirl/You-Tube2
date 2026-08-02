export type LanguageCode = 'en' | 'km' | 'th' | 'vi' | 'zh' | 'ja';

export type CategoryType = 'all' | 'seo' | 'viral' | 'short' | 'professional' | 'international';

export interface VideoFileInfo {
  name: string;
  size: number;
  formattedSize: string;
  type: string;
  duration: number;
  formattedDuration: string;
  width: number;
  height: number;
  resolution: string;
  fps: number;
  frames: string[]; // Base64 data URLs
  fileBlob?: Blob;
  previewUrl?: string;
}

export interface TitleItem {
  id: string;
  title: string;
  category: CategoryType;
  seoScore: number;
  clickabilityScore: number;
  searchVolume: string; // e.g. "120K/mo"
  competition: 'Low' | 'Medium' | 'High';
  suggestedCategory: string;
  isFavorite?: boolean;
}

export interface VideoAnalysisData {
  languageDetected: string;
  detectedObjects: string[];
  detectedPeopleActions: string[];
  detectedEnvironmentPlaces: string[];
  speechToTextTranscript: string;
  mainTopic: string;
  primaryCategory: string;
  emotionsAndContext: string;
}

export interface ThumbnailIdea {
  id: string;
  text: string;
  fontStyle: string;
  colorScheme: string;
  placement: string;
  psychologicalHook: string;
}

export interface AnalysisResult {
  videoMetadata: VideoAnalysisData;
  titles: TitleItem[];
  description: string;
  tags: string[];
  hashtags: string[];
  keywords: { keyword: string; intent: string; volume: string }[];
  thumbnailIdeas: ThumbnailIdea[];
}

export interface ProgressStep {
  step: number;
  title: string;
  description: string;
  progress: number;
}
