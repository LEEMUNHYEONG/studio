
'use server';

/**
 * @fileOverview 주제를 바탕으로 4가지 가사 선택지를 생성하는 AI 플로우입니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLyricsFromThemeInputSchema = z.object({
  theme: z.string().describe('노래의 주제 및 키워드.'),
  genre: z.string().describe('노래의 장르.'),
  style: z.string().describe('노래의 스타일.'),
  instructionManual: z.string().optional().describe('뮤직모리 제작 지침서.'),
  apiKey: z.string().optional().describe('API 키.'),
  model: z.enum(['Gemini', 'ChatGPT']).optional().default('ChatGPT'),
});
export type GenerateLyricsFromThemeInput = z.infer<typeof GenerateLyricsFromThemeInputSchema>;

const GenerateLyricsFromThemeOutputSchema = z.object({
  options: z.array(z.string()).min(4).max(4).describe('생성된 4가지 가사 선택지.'),
  summary: z.string().describe('가사 생성 요약.'),
});
export type GenerateLyricsFromThemeOutput = z.infer<typeof GenerateLyricsFromThemeOutputSchema>;

const prompt = ai.definePrompt({
  name: 'generateLyricsPrompt',
  input: {schema: GenerateLyricsFromThemeInputSchema},
  output: {schema: GenerateLyricsFromThemeOutputSchema},
  prompt: `당신은 전문 AI 작사가입니다. 다음 기준과 뮤직모리 제작 지침서에 따라 서로 다른 감성과 서사를 가진 4가지 가사 선택지를 한국어로 작성해 주세요.

【뮤직모리 제작 지침서 - 반드시 준수】
{{{instructionManual}}}

주제/키워드: {{{theme}}}
장르: {{{genre}}}
스타일: {{{style}}}

생성 규칙:
1. 각 선택지 제목 표기: 한글(English) 형식 엄수
2. 한글 중심 가사, 영어는 30% 이내 보조적 사용
3. [Intro], [Verse 1], [Chorus] 등 섹션 태그 사용
4. 4가지 선택지는 각각 다른 분위기(슬픈, 희망찬, 담담한, 강렬한 등)를 가져야 합니다.
5. Suno AI 지시어([Breath], [Tempo:] 등)를 가사 흐름에 맞게 포함하세요.

결과는 4개의 완성된 가사 배열과 짧은 요약을 JSON으로 제공하세요.`,
});

export async function generateLyricsFromTheme(input: GenerateLyricsFromThemeInput): Promise<GenerateLyricsFromThemeOutput> {
  if (!input.apiKey || input.apiKey.trim() === '' || input.apiKey === 'none') {
    throw new Error("API 키가 설정되지 않았습니다. 관리자 메뉴에서 API 키를 먼저 입력해 주세요.");
  }

  try {
    const isChatGPT = input.model === 'ChatGPT';
    const modelId = isChatGPT ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
    
    const {output} = await prompt(input, {
      model: modelId,
      config: { apiKey: input.apiKey }
    });
    return output!;
  } catch (error: any) {
    console.error("Lyric Generation Error:", error);
    if (error.message?.includes('401') || error.message?.includes('Incorrect API key') || error.message?.includes('environment variable is missing')) {
      throw new Error("유효하지 않은 API 키입니다. 관리자 메뉴에서 올바른 API 키를 다시 입력해 주세요.");
    }
    throw new Error(error.message || "가사 생성 중 오류가 발생했습니다. API 키를 확인해 주세요.");
  }
}
