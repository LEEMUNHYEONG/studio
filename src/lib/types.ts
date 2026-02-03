export interface Project {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  currentStep: number;
  
  // Step 1: Lyric Creation
  theme?: string;
  genre?: string;
  style?: string;
  originalLyrics?: string;
  isManualEntry?: boolean;
  referenceLyrics?: string;
  sunoStylePrompt?: string;

  // Step 2: Suno Conversion
  sunoLyrics?: string;
  tempo?: string;
  step2Tags?: string;

  // Step 3: Analysis
  analysis?: string;
  feedbacks?: string;

  // Step 4: Refined
  finalizedLyrics?: string;

  // Step 6: Marketing
  marketing?: {
    youtubeDescription?: string;
    tiktokDescription?: string;
    hashtags?: string;
    thumbnailIdeas?: string;
    mvPrompts?: string;
  };
}

export interface AppSettings {
  theme: 'light' | 'dark';
  instructionBase: string;
}