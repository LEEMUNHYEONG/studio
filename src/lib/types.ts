export interface Project {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  currentStep: number;
  
  // Step 1: Lyric Creation
  isManualEntry?: boolean;
  theme?: string;
  originalLyrics?: string;
  referenceLyrics?: string;
  sunoStylePrompt?: string;
  
  // New AI Selection Fields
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

  // Step 2: Suno Conversion
  sunoLyrics?: string;
  tempo?: string;
  step2Tags?: string;
  soundSetting?: string;
  performanceLocations?: string[];
  vocalStyles?: string[];
  partVocalStyles?: { part: string; style: string }[];
  selectedInstruments?: string[];
  sunoStylePromptFull?: string;
  sunoStylePromptTranslation?: string;

  // Step 3: Analysis
  analysisResults?: {
    structure?: string;
    emotion?: string;
    rhythm?: string;
    creativity?: string;
    delivery?: string;
    styleMatch?: string;
  };
  analysis?: string;
  feedbacks?: string;

  // Step 4: Refined
  selectedImprovementIds?: string[];
  finalizedLyrics?: string;
  finalizedStylePrompt?: string;

  // Step 6: Marketing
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

  // MV Prompt Settings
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
    gender?: string;
    age?: string;
    ethnicity?: string;
    hairStyle?: string;
    otherDescription?: string;
  };

  // SRT Settings
  srtSettings?: {
    displayTime?: string;
    linesPerSubtitle?: string;
  };
}

export interface AppSettings {
  theme: 'light' | 'dark';
  instructionBase: string;
}
