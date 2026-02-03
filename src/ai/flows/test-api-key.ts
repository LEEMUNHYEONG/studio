
'use server';

/**
 * @fileOverview API 키의 유효성을 검사하는 테스트 플로우입니다.
 */

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { openai } from 'genkitx-openai';

export async function testGeminiKey(apiKey: string) {
  if (!apiKey) return { success: false, error: 'API 키가 입력되지 않았습니다.' };
  
  // 임시 인스턴스를 생성하여 입력된 키를 테스트합니다.
  const testAi = genkit({
    plugins: [googleAI({ apiKey })],
  });

  try {
    await testAi.generate({
      model: 'googleai/gemini-1.5-flash',
      prompt: 'API 연결 확인용 메시지입니다. 짧게 OK라고 답해주세요.',
      config: { maxOutputTokens: 10 }
    });
    return { success: true };
  } catch (error: any) {
    console.error('Gemini Test Error:', error);
    return { success: false, error: error.message || '연결 실패' };
  }
}

export async function testOpenAIKey(apiKey: string) {
  if (!apiKey) return { success: false, error: 'API 키가 입력되지 않았습니다.' };

  const testAi = genkit({
    plugins: [openai({ apiKey })],
  });

  try {
    await testAi.generate({
      model: 'openai/gpt-4o-mini',
      prompt: 'API 연결 확인용 메시지입니다. 짧게 OK라고 답해주세요.',
      config: { maxOutputTokens: 10 }
    });
    return { success: true };
  } catch (error: any) {
    console.error('OpenAI Test Error:', error);
    return { success: false, error: error.message || '연결 실패' };
  }
}
