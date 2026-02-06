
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
    selectedVenues?: string[];
    selectedInstruments?: string[];
    vocalStyles?: string[];
    vocalPartAssignments?: Record<string, string>;
    tempo?: string; // 단일 템포 또는 설명 문자열
    tempoEnabled?: boolean;
    tempoMin?: string;
    tempoMax?: string;
    tempoMode?: 'constant' | 'accelerating' | 'decelerating';
    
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
      youtubeDescription?: string;
      tiktokDescription?: string;
      hashtags?: string;
      thumbnails?: string[];
      srtSubtitles?: string;
      uploadGuide?: string;
      mvScenes?: MVScene[];
      // 핵심 프롬프트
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
      selectedLocations?: string[];
      lighting?: string;
      cameraWork?: string;
      mood?: string;
      customSettings?: string;
      characterCount?: string;
      characters?: Array<{
        gender: string;
        age: string;
        race: string;
        appearance: string;
      }>;
    };
    srtSettings?: {
      displayDuration?: string;
      linesPerSubtitle?: string;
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
  lyricsExcerpt?: string;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  instructionBase: string;
  editMode: boolean;
}
