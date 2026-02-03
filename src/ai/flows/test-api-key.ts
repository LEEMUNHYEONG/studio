
'use server';

/**
 * @fileOverview API 키의 유효성을 검사하는 테스트 플로우입니다.
 * 제공된 레거시 코드의 로직을 반영하여 직접적인 API 호출(fetch) 방식으로 검증합니다.
 */

export async function testGeminiKey(apiKey: string) {
  if (!apiKey) return { success: false, error: 'API 키가 입력되지 않았습니다.' };
  
  try {
    // 레거시 코드의 Gemini 연결 테스트 로직 반영
    const response = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      return { success: true };
    } else {
      const data = await response.json();
      return { 
        success: false, 
        error: data.error?.message || `연결 실패 (${response.status})` 
      };
    }
  } catch (error: any) {
    console.error('Gemini Test Error:', error);
    return { success: false, error: error.message || '네트워크 오류 발생' };
  }
}

export async function testOpenAIKey(apiKey: string) {
  if (!apiKey) return { success: false, error: 'API 키가 입력되지 않았습니다.' };

  try {
    // 레거시 코드의 OpenAI 연결 테스트 로직 반영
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
        error: data.error?.message || `연결 실패 (${response.status})` 
      };
    }
  } catch (error: any) {
    console.error('OpenAI Test Error:', error);
    return { success: false, error: error.message || '네트워크 오류 발생' };
  }
}
