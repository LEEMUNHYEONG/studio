
export interface Project {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  currentStep: number;
  lastStep: number; // 마지막 진행 단계 추적용
  
  // 1단계: 가사 작성
  isManualEntry?: boolean;
  theme?: string;
  originalLyrics?: string;
  referenceLyrics?: string;
  sunoStylePrompt?: string;
  
  // 선택 태그들 (1단계)
  selectedEras?: string[];
  selectedThemes?: string[];
  selectedPerspectives?: string[];
  selectedTimeframes?: string[];
  selectedElements?: string[];
  selectedLocations?: string[];
  selectedGenres?: string[];
  selectedMoods?: string[];
  lyricLength?: string;
  additionalKeywords?: string;

  // 2단계: 수노 변환
  sunoLyrics?: string;
  tempo?: string;
  soundSetting?: string;
  performanceLocations?: string[];
  vocalStyles?: string[];
  partVocalStyles?: { part: string; style: string }[];
  selectedInstruments?: string[];
  sunoStylePromptFull?: string;
  sunoStylePromptTranslation?: string;

  // 3단계: AI 분석
  analysisResults?: {
    structure?: string;
    emotion?: string;
    rhythm?: string;
    creativity?: string;
    delivery?: string;
    styleMatch?: string;
    overallScore?: number; // 5단계 비교용 점수
  };

  // 4단계: 개선 및 확정
  selectedImprovementIds?: string[];
  finalizedLyrics?: string;
  finalizedStylePrompt?: string;

  // 5단계: 최종 출력 및 평가
  finalEvaluation?: {
    scoreBefore: number;
    scoreAfter: number;
    comment: string;
    grade: string;
  };

  // 6단계: 마케팅 자료
  marketing?: {
    youtubeDescription?: string;
    tiktokDescription?: string;
    hashtags?: string;
    thumbnailIdeas?: string;
    mvPrompts?: string;
    srtSubtitles?: string;
    uploadGuide?: string;
  };
  marketingChecklist?: string[];

  // MV 설정 (6단계)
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

  // SRT 설정 (6단계)
  srtSettings?: {
    displayTime?: string;
    linesPerSubtitle?: string;
  };
}

export interface AppSettings {
  theme: 'light' | 'dark';
  instructionBase: string;
}
