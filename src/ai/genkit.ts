import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

export const ai = genkit({
  plugins: [
    googleAI(),
    // API 키를 여기서 고정하지 않고, 호출 시 config를 통해 동적으로 전달받음
    // 환경 변수가 없는 경우에도 플러그인 로드 자체는 허용됨
    openAI()
  ],
});
