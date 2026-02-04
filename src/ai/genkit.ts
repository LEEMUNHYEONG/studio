import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

export const ai = genkit({
  plugins: [
    googleAI(),
    // 환경 변수가 없을 때만 최소한의 플레이스홀더 사용
    // 실제 호출 시 클라이언트에서 전달된 apiKey가 config를 통해 적용됩니다.
    openAI({apiKey: process.env.OPENAI_API_KEY || 'sk-placeholder-key-for-init'})
  ],
});
