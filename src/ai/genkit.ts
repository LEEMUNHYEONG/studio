
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

export const ai = genkit({
  plugins: [
    googleAI(),
    // 환경 변수가 없을 경우 startup crash를 방지하기 위해 플레이스홀더 설정
    openAI({ apiKey: process.env.OPENAI_API_KEY || 'undefined' })
  ],
});
