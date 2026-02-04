
import { config } from 'dotenv';
config();

import '@/ai/flows/convert-lyrics-to-suno-prompt.ts';
import '@/ai/flows/generate-lyrics-from-theme.ts';
import '@/ai/flows/analyze-lyrics-for-improvements.ts';
import '@/ai/flows/generate-marketing-material.ts';
import '@/ai/flows/apply-improvements.ts';
import '@/ai/flows/test-api-key.ts';
import '@/ai/flows/evaluate-final-lyrics.ts';
import '@/ai/flows/generate-mv-scenes.ts';
