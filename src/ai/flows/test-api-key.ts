'use server';

/**
 * @fileOverview API 키의 유효성을 검사하는 테스트 플로우입니다.
 * Genkit 1.x 구문을 사용하여 모델 연결을 확인합니다.
 */

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { openAI } from 'genkitx-openai';

export async function testGeminiKey(apiKey: string) {
  if (!apiKey) return { success: false, error: 'API 키가 입력되지 않았습니다.' };
  
  try {
    // 테스트용 독립 인스턴스 생성
    const ai = genkit({
      plugins: [googleAI({ apiKey })],
    });

    // gemini-1.5-flash 모델을 사용하여 응답 확인
    await ai.generate({
      model: 'googleai/gemini-1.5-flash',
      prompt: 'Connection test. Reply with "ok".',
      config: { maxOutputTokens: 5 }
    });
    return { success: true };
  } catch (error: any) {
    console.error('Gemini Test Error:', error);
    let errorMsg = error.message || '연결 실패';
    
    if (errorMsg.includes('403')) errorMsg = '권한 없음 (API 키 유효성 또는 할당량 확인 필요)';
    else if (errorMsg.includes('401')) errorMsg = '잘못된 API 키';
    else if (errorMsg.includes('429')) errorMsg = '할당량 초과';
    
    return { success: false, error: errorMsg };
  }
}

export async function testOpenAIKey(apiKey: string) {
  if (!apiKey) return { success: false, error: 'API 키가 입력되지 않았습니다.' };

  try {
    // 테스트용 독립 인스턴스 생성
    const ai = genkit({
      plugins: [openAI({ apiKey })],
    });

    // gpt-4o-mini 모델을 사용하여 응답 확인
    await ai.generate({
      model: 'openai/gpt-4o-mini',
      prompt: 'Connection test. Reply with "ok".',
      config: { maxOutputTokens: 5 }
    });
    return { success: true };
  } catch (error: any) {
    console.error('OpenAI Test Error:', error);
    let errorMsg = error.message || '연결 실패';
    
    if (errorMsg.includes('401')) errorMsg = '잘못된 키 (API 키 확인 필요)';
    else if (errorMsg.includes('429')) errorMsg = '한도 초과 (계정 잔액 확인 필요)';
    
    return { success: false, error: errorMsg };
  }
}
