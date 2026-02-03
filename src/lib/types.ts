
export interface Project {
  id: string;
  title: string;
  savedAt?: string;
  updatedAt: number;
  createdAt: number;
  lastStep: number; 
  
  // 설계도 4.1 데이터 구조 반영
  data: {
    // 1단계: 가사 작성
    isManualEntry?: boolean;
    originalLyrics?: string;
    manualStylePrompt?: string;
    step1Tags?: {
      genre?: string[];
      mood?: string[];
      era?: string[];
      theme?: string[];
      perspective?: string[];
      time?: string[];
      element?: string[];
      location?: string[];
    };
    lyricOptions?: string[]; // AI가 생성한 4개 선택지
    
    // 2단계: 수노 변환
    sunoLyrics?: string;
    stylePrompt?: string;
    step2Tags?: {
      audioFormat?: string;
      venue?: string[];
      vocalStyle?: string[];
      instruments?: string[];
    };
    tempo?: string;
    vocalPartAssignments?: Record<string, string>;
    sunoStylePromptTranslation?: string;

    // 3단계: AI 분석
    analysis?: {
      structure?: string;
      emotion?: string;
      rhythm?: string;
      creativity?: string;
      delivery?: string;
      styleMatch?: string;
      overallScore?: number;
    };

    // 4단계: 개선 및 확정
    selectedImprovementIds?: string[];
    finalizedLyrics?: string;
    finalizedStyle?: string;

    // 5단계: 최종 출력 및 평가
    finalLyrics?: string;
    finalStyle?: string;
    evaluation?: {
      scoreBefore: number;
      scoreAfter: number;
      grade: string;
      comment: string;
    };

    // 6단계: 마케팅 자료
    marketing?: {
      youtubeDesc?: string;
      tiktokDesc?: string;
      hashtags?: string;
      thumbnails?: string[];
      mvSettings?: {
        durationMin?: string;
        durationSec?: string;
        imageStyle?: string;
        era?: string;
        region?: string;
        locations?: string[];
        peopleCount?: string;
        lighting?: string;
        cameraWork?: string;
        mood?: string;
      };
      srtSubtitles?: string;
      mvPrompts?: string;
    };
    marketingChecklist?: string[];
  };
}

export interface AppSettings {
  theme: 'light' | 'dark';
  instructionBase: string;
  editMode: boolean;
}
