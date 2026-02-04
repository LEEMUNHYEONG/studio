
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

export const ai = genkit({
  plugins: [
    googleAI(),
    // 초기화 시 더미 키를 제거하여 클라이언트에서 전달되는 동적 키가 정상 작동하도록 함
    openAI()
  ],
});
