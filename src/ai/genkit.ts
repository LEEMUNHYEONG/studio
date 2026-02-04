import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

export const ai = genkit({
  plugins: [
    googleAI(),
    // 서버 환경 변수가 없어도 초기화될 수 있도록 apiKey 옵션에 기본값을 제공합니다.
    // 실제 호출 시 클라이언트에서 전달된 키가 config를 통해 적용됩니다.
    openAI({apiKey: process.env.OPENAI_API_KEY || 'none'})
  ],
});
