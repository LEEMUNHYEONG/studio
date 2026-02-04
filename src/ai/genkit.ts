import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

export const ai = genkit({
  plugins: [
    googleAI(),
    // 초기화 시 환경 변수 체크를 피하기 위해 플레이스홀더 설정
    // 실제 키는 호출 시 config.apiKey를 통해 동적으로 전달됨
    openAI({apiKey: 'none'})
  ],
});
