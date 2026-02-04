
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

export const ai = genkit({
  plugins: [
    googleAI(),
    // 초기화 시 환경 변수 오류 방지를 위해 'none' 설정
    // 실제 키는 호출 시 클라이언트에서 전달받아 사용함
    openAI({apiKey: 'none'})
  ],
});
