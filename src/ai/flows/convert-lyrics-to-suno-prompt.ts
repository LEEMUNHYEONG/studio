
'use server';

/**
 * @fileOverview 가사를 수노용 프롬프트로 변환하는 AI 플로우입니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConvertLyricsToSunoPromptInputSchema = z.object({
  lyrics: z.string().describe('Suno 프롬프트로 변환할 가사.'),
  genre: z.string().optional().describe('노래의 장르.'),
  mood: z.string().optional().describe('노래의 분위기.'),
  tempo: z.string().optional().describe('노래의 템포.'),
  soundSetting: z.string().optional().describe('음향 설정.'),
  locations: z.array(z.string()).optional().describe('연주 장소.'),
  vocalStyles: z.array(z.string()).optional().describe('보컬 스타일.'),
  instruments: z.array(z.string()).optional().describe('악기 구성.'),
  instructionManual: z.string().optional().describe('뮤직모리 제작 지침서.'),
  apiKey: z.string().optional().describe('사용자 제공 API 키.'),
  model: z.enum(['Gemini', 'ChatGPT']).optional().describe('사용할 AI 모델.'),
});

const ConvertLyricsToSunoPromptOutputSchema = z.object({
  sunoLyrics: z.string().describe('구조 태그가 포함된 수노용 가사.'),
  sunoStylePrompt: z.string().describe('1,000자 이내의 영어 스타일 프롬프트.'),
  translation: z.string().describe('스타일 프롬프트의 한글 해석.'),
});

const prompt = ai.definePrompt({
  name: 'convertToSunoPrompt',
  input: {schema: ConvertLyricsToSunoPromptInputSchema},
  output: {schema: ConvertLyricsToSunoPromptOutputSchema},
  prompt: `당신은 Suno AI 전문가입니다. 다음 지침서와 설정값을 바탕으로 최적화된 수노 가사와 스타일 프롬프트를 생성하세요.

제작 지침서:
{{{instructionManual}}}

가사: {{{lyrics}}}
장르: {{{genre}}}
분위기: {{{mood}}}
템포: {{{tempo}}}
음향 설정: {{{soundSetting}}}
장소: {{#each locations}}{{{this}}}, {{/each}}
보컬: {{#each vocalStyles}}{{{this}}}, {{/each}}
악기: {{#each instruments}}{{{this}}}, {{/each}}

생성 규칙:
1. sunoLyrics: [ ] 태그 형식을 엄격히 준수하세요. [Intro], [Verse 1], [Chorus] 등 지침서 구조를 따르세요.
2. sunoStylePrompt: 100% 영어로 작성하세요.
3. translation: 생성된 sunoStylePrompt의 한글 해석을 제공하세요.`,
});

export async function convertLyricsToSunoPrompt(input: z.infer<typeof ConvertLyricsToSunoPromptInputSchema>) {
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
    console.error("AI Flow Error (convertLyricsToSunoPrompt):", error);
    if (error.message?.includes('401') || error.message?.includes('Incorrect API key') || error.message?.includes('environment variable is missing')) {
      throw new Error("유효하지 않은 API 키입니다. 관리자 메뉴에서 올바른 API 키를 다시 입력해 주세요.");
    }
    throw new Error(error.message || "AI 생성 중 오류가 발생했습니다. API 키를 확인해 주세요.");
  }
}
