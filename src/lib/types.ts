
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
    manualStylePrompt?: string;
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
      mvScenes?: MVScene[];
      thumbnails?: string[];
      // 3대 핵심 프롬프트
      thumbnailPromptEn?: string;
      thumbnailPromptKo?: string;
      backgroundPromptEn?: string;
      backgroundPromptKo?: string;
      characterPromptEn?: string;
      characterPromptKo?: string;
    };
    mvSettings?: {
      durationMin?: string;
      durationSec?: string;
      interval?: string;
      era?: string;
      country?: string;
      locations?: string[];
      characterCount?: string;
      characters?: MVCharacter[];
      lighting?: string;
      cameraWork?: string;
      mood?: string;
      customSettings?: string;
    };
  };
}

export interface MVScene {
  time: string;
  scene: string;
  promptEn: string;
  promptKo: string;
  location?: string;
  emotion?: string;
  mood?: string;
  lighting?: string;
  characterAction?: string;
  cameraWork?: string;
  lyrics?: string;
}

export interface MVCharacter {
  gender: string;
  age: string;
  race: string;
  style: string;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  instructionBase: string;
  editMode: boolean;
}
