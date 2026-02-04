
'use server';

/**
 * @fileOverview API 키의 유효성을 검사하는 테스트 플로우입니다.
 * 레거시 코드의 fetch 방식을 사용하여 즉각적이고 정확한 연결 테스트를 수행합니다.
 */

export async function testGeminiKey(apiKey: string) {
  if (!apiKey) return { success: false, error: 'API 키가 입력되지 않았습니다.' };
  
  try {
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
        error: data.error?.message || `연결 실패 (${response.status})` 
      };
    }
  } catch (error: any) {
    return { success: false, error: error.message || '네트워크 오류 발생' };
  }
}

export async function testOpenAIKey(apiKey: string) {
  if (!apiKey) return { success: false, error: 'API 키가 입력되지 않았습니다.' };

  try {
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
    return { success: false, error: error.message || '네트워크 오류 발생' };
  }
}
