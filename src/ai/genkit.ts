
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

export const ai = genkit({
  plugins: [
    googleAI(),
    // 서버 기동 시 환경 변수 누락으로 인한 크래시 방지를 위해 더미 키 설정
    openAI({ apiKey: process.env.OPENAI_API_KEY || 'dummy-key-for-initialization' })
  ],
});
