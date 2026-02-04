'use server';

/**
 * @fileOverview API 키의 유효성을 검사하는 테스트 플로우입니다.
 * 외부 라이브러리 의존성 없이 표준 fetch를 사용하여 즉각적이고 정확한 연결 테스트를 수행합니다.
 */

/**
 * Gemini API 키 유효성 테스트
 * @param apiKey 사용자가 입력한 Gemini API 키
 */
export async function testGeminiKey(apiKey: string) {
  if (!apiKey || apiKey.trim() === '') {
    return { success: false, error: 'API 키가 입력되지 않았습니다.' };
  }
  
  try {
    // 모델 리스트를 조회하여 키의 유효성을 가장 가볍게 확인합니다.
    const response = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    if (response.ok) {
      return { success: true };
    } else {
      const data = await response.json();
      return { 
        success: false, 
        error: data.error?.message || `연결 실패 (상태 코드: ${response.status})` 
      };
    }
  } catch (error: any) {
    return { success: false, error: error.message || '네트워크 오류가 발생했습니다.' };
  }
}

/**
 * OpenAI API 키 유효성 테스트
 * @param apiKey 사용자가 입력한 OpenAI API 키
 */
export async function testOpenAIKey(apiKey: string) {
  if (!apiKey || apiKey.trim() === '') {
    return { success: false, error: 'API 키가 입력되지 않았습니다.' };
  }

  try {
    // 모델 리스트를 조회하여 키의 유효성을 확인합니다.
    const response = await fetch('https://api.openai.com/v1/models', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      return { success: true };
    } else {
      const data = await response.json();
      return { 
        success: false, 
        error: data.error?.message || `연결 실패 (상태 코드: ${response.status})` 
      };
    }
  } catch (error: any) {
    return { success: false, error: error.message || '네트워크 오류가 발생했습니다.' };
  }
}
