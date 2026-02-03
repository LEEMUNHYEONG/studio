
'use server';

/**
 * @fileOverview API 키의 유효성을 검사하는 테스트 플로우입니다.
 */

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { openAI } from 'genkitx-openai';

export async function testGeminiKey(apiKey: string) {
  if (!apiKey) return { success: false, error: 'API 키가 입력되지 않았습니다.' };
  
  // 임시 인스턴스를 생성하여 입력된 키를 테스트합니다.
  const testAi = genkit({
    plugins: [googleAI({ apiKey })],
  });

  try {
    // 1.5-flash 모델을 사용하여 짧은 응답을 테스트합니다.
    await testAi.generate({
      model: 'googleai/gemini-1.5-flash',
      prompt: 'Connection test. Reply "OK".',
      config: { maxOutputTokens: 5 }
    });
    return { success: true };
  } catch (error: any) {
    console.error('Gemini Test Error:', error);
    // 에러 메시지 상세화
    let errorMsg = '연결 실패';
    if (error.message?.includes('403')) errorMsg = '권한 없음 (403)';
    else if (error.message?.includes('401')) errorMsg = '잘못된 키 (401)';
    return { success: false, error: error.message || errorMsg };
  }
}

export async function testOpenAIKey(apiKey: string) {
  if (!apiKey) return { success: false, error: 'API 키가 입력되지 않았습니다.' };

  const testAi = genkit({
    plugins: [openAI({ apiKey })],
  });

  try {
    // gpt-4o-mini 모델을 사용하여 테스트합니다.
    await testAi.generate({
      model: 'openai/gpt-4o-mini',
      prompt: 'Connection test. Reply "OK".',
      config: { maxOutputTokens: 5 }
    });
    return { success: true };
  } catch (error: any) {
    console.error('OpenAI Test Error:', error);
    // 에러 메시지 상세화
    let errorMsg = '연결 실패';
    if (error.message?.includes('401')) errorMsg = '잘못된 키 (401)';
    else if (error.message?.includes('429')) errorMsg = '한도 초과 (429)';
    return { success: false, error: error.message || errorMsg };
  }
}
