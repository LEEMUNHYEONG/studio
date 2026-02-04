
export interface Project {
  id: string;
  title: string;
  savedAt?: string;
  updatedAt: number;
  createdAt: number;
  lastStep: number;
  currentStep?: number;
  
  data: {
    // 1단계: 가사 작성
    isManualEntry?: boolean;
    originalLyrics?: string;
    lyricOptions?: string[];
    manualStylePrompt?: string; // 1단계 직접 작성용 스타일 프롬프트
    step1Tags?: {
      genre?: string[];
      mood?: string[];
      era?: string[];
      theme?: string[];
      perspective?: string[];
      timeframe?: string[];
      element?: string[];
      location?: string[];
    };
    additionalKeywords?: string;
    lyricsLength?: string;
    referenceLyrics?: {
      title?: string;
      artist?: string;
      content?: string;
    };
    
    // 2단계: 수노 변환
    sunoLyrics?: string;
    sunoStylePromptFull?: string;
    sunoStylePromptTranslation?: string;
    soundSetting?: string;
    performanceLocations?: string[];
    selectedInstruments?: string[];
    vocalStyles?: string[];
    tempo?: string;
    
    // 3단계: AI 분석
    analysisResults?: {
      structure: string;
      emotion: string;
      rhythm: string;
      creativity: string;
      delivery: string;
      styleMatch: string;
      overallScore: number;
    };

    // 4단계: 개선 및 확정
    selectedImprovementIds?: string[];
    finalizedLyrics?: string;
    finalizedStylePrompt?: string;

    // 6단계: 마케팅 자료
    marketing?: {
      youtubeDescription: string;
      tiktokDescription: string;
      hashtags: string;
      thumbnailIdeas: string;
      mvPrompts: string;
      srtSubtitles: string;
      uploadGuide: string;
    };
    mvSettings?: {
      durationMin?: string;
      durationSec?: string;
      imageStyle?: string;
      imageCount?: string;
      era?: string;
      region?: string;
      locations?: string[];
      peopleCount?: string;
      lighting?: string;
      cameraWork?: string;
      mood?: string;
    };
    srtSettings?: {
      displayTime?: string;
      linesPerSubtitle?: string;
    };
    marketingChecklist?: string[];
  };
}

export interface AppSettings {
  theme: 'light' | 'dark';
  instructionBase: string;
  editMode: boolean;
}
