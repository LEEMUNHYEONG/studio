import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

export const ai = genkit({
  plugins: [
    googleAI(),
    // 초기화 시 환경 변수 누락으로 인한 서버 중단을 방지하기 위해 기본 설정을 제공합니다.
    // 실제 키는 호출 시 동적으로 주입됩니다.
    openAI({ apiKey: process.env.OPENAI_API_KEY || 'unused-key' })
  ],
});
