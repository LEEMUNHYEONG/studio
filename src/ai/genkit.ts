
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

export const ai = genkit({
  plugins: [
    googleAI(),
    // 초기화 시 환경 변수 체크를 건너뛰기 위해 플레이스홀더 키 설정
    // 실제 키는 Flow 실행 시 클라이언트에서 전달받아 사용함
    openAI({apiKey: 'none'})
  ],
});
