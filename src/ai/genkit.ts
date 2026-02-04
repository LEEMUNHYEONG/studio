import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

export const ai = genkit({
  plugins: [
    googleAI(),
    // 환경 변수가 없어도 초기화 시 중단되지 않도록 설정을 비워둡니다.
    // 실제 키는 각 Flow 호출 시 config를 통해 동적으로 주입됩니다.
    openAI()
  ],
});
