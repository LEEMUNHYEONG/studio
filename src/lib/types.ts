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
  step1Tags?: string[];

  // Step 2: Suno Conversion
  sunoLyrics?: string;
  sunoStylePrompt?: string;
  tempo?: string;
  step2Tags?: string;
  vocalParts?: string;

  // Step 3: Analysis
  analysis?: string;
  feedbacks?: string;

  // Step 4: Refined
  finalizedLyrics?: string;
  finalizedStyle?: string;

  // Step 5: Final Output
  finalOutputText?: string;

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
  apiKeyGemini?: string;
  apiKeyOpenAI?: string;
  theme: 'light' | 'dark';
  instructionBase: string;
}