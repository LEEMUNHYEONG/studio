
'use server';

/**
 * @fileOverview API 키의 유효성을 검사하는 테스트 플로우입니다.
 */

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { openAI } from 'genkitx-openai';

export async function testGeminiKey(apiKey: string) {
  if (!apiKey) return { success: false, error: 'API 키가 입력되지 않았습니다.' };
  
  try {
    const plugin = googleAI({ apiKey });
    const ai = genkit({
      plugins: [plugin],
    });

    // gemini-1.5-flash 모델을 사용하여 테스트합니다.
    await ai.generate({
      model: plugin.model('gemini-1.5-flash'),
      prompt: 'hi',
      config: { maxOutputTokens: 1 }
    });
    return { success: true };
  } catch (error: any) {
    console.error('Gemini Test Error:', error);
    let errorMsg = error.message || '연결 실패';
    
    if (errorMsg.includes('403')) errorMsg = '권한 없음 (API 키 유효성 확인 필요)';
    else if (errorMsg.includes('401')) errorMsg = '잘못된 API 키';
    else if (errorMsg.includes('429')) errorMsg = '할당량 초과';
    
    return { success: false, error: errorMsg };
  }
}

export async function testOpenAIKey(apiKey: string) {
  if (!apiKey) return { success: false, error: 'API 키가 입력되지 않았습니다.' };

  try {
    const plugin = openAI({ apiKey });
    const ai = genkit({
      plugins: [plugin],
    });

    // gpt-4o-mini 모델을 사용하여 테스트합니다.
    await ai.generate({
      model: plugin.model('gpt-4o-mini'),
      prompt: 'hi',
      config: { maxOutputTokens: 1 }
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
