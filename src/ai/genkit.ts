import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

export const ai = genkit({
  plugins: [
    googleAI(),
    // 초기화 시에는 최소한의 설정만 유지하며, 실제 호출 시 Flow에서 전달된 apiKey를 사용합니다.
    openAI()
  ],
});
