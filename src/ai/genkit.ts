import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

// 서버 사이드에서 API 키 누락 시 앱이 중단되는 것을 방지하기 위해 
// 환경 변수가 없으면 더미 값을 제공합니다. 실제 호출 시에는 사용자가 
// 입력한 키로 config를 통해 덮어씌워집니다.
if (typeof process !== 'undefined' && !process.env.OPENAI_API_KEY) {
  process.env.OPENAI_API_KEY = 'temporary-dummy-key';
}
if (typeof process !== 'undefined' && !process.env.GOOGLE_GENAI_API_KEY) {
  process.env.GOOGLE_GENAI_API_KEY = 'temporary-dummy-key';
}

export const ai = genkit({
  plugins: [
    googleAI(),
    openAI()
  ],
});
