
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
  const googlePlugin = googleAI({ apiKey });
  const testAi = genkit({
    plugins: [googlePlugin],
  });

  try {
    // gemini-1.5-flash 모델을 사용하여 매우 짧은 응답을 테스트합니다.
    await testAi.generate({
      model: googlePlugin.model('gemini-1.5-flash'),
      prompt: 'hi',
      config: { maxOutputTokens: 1 }
    });
    return { success: true };
  } catch (error: any) {
    console.error('Gemini Test Error:', error);
    let errorMsg = '연결 실패';
    const message = error.message || '';
    
    if (message.includes('403')) errorMsg = '권한 없음 (API 키가 유효하지 않거나 모델 접근 권한이 없습니다.)';
    else if (message.includes('401')) errorMsg = '잘못된 API 키 (인증에 실패했습니다.)';
    else if (message.includes('429')) errorMsg = '할당량 초과 (무료 티어 한도에 도달했습니다.)';
    else if (message.includes('NOT_FOUND')) errorMsg = '모델을 찾을 수 없음';
    
    return { success: false, error: errorMsg };
  }
}

export async function testOpenAIKey(apiKey: string) {
  if (!apiKey) return { success: false, error: 'API 키가 입력되지 않았습니다.' };

  const openaiPlugin = openAI({ apiKey });
  const testAi = genkit({
    plugins: [openaiPlugin],
  });

  try {
    // gpt-4o-mini 모델을 사용하여 테스트합니다.
    await testAi.generate({
      model: openaiPlugin.model('gpt-4o-mini'),
      prompt: 'hi',
      config: { maxOutputTokens: 1 }
    });
    return { success: true };
  } catch (error: any) {
    console.error('OpenAI Test Error:', error);
    let errorMsg = '연결 실패';
    const message = error.message || '';
    
    if (message.includes('401')) errorMsg = '잘못된 키 (API 키를 확인해 주세요.)';
    else if (message.includes('429')) errorMsg = '한도 초과 (계정 잔액 또는 할당량을 확인해 주세요.)';
    
    return { success: false, error: errorMsg };
  }
}
