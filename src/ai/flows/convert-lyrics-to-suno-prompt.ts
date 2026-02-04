
'use server';

/**
 * @fileOverview 가사를 Suno를 위한 상세 프롬프트(음악 스타일 포함)로 변환합니다.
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
export type ConvertLyricsToSunoPromptInput = z.infer<
  typeof ConvertLyricsToSunoPromptInputSchema
>;

const ConvertLyricsToSunoPromptOutputSchema = z.object({
  sunoLyrics: z.string().describe('구조 태그(Intro, Verse, Chorus 등)가 포함된 수노용 가사.'),
  sunoStylePrompt: z.string().describe('1,000자 이내의 영어 스타일 프롬프트.'),
  translation: z.string().describe('스타일 프롬프트의 한글 해석.'),
});
export type ConvertLyricsToSunoPromptOutput = z.infer<
  typeof ConvertLyricsToSunoPromptOutputSchema
>;

export async function convertLyricsToSunoPrompt(
  input: ConvertLyricsToSunoPromptInput
): Promise<ConvertLyricsToSunoPromptOutput> {
  try {
    return await convertLyricsToSunoPromptFlow(input);
  } catch (error: any) {
    console.error("AI Flow Error (convertLyricsToSunoPrompt):", error);
    // 에러 발생 시 사용자 키가 누락되었는지 확인하여 더 구체적인 안내 제공
    if (error.message?.includes('API_KEY')) {
      throw new Error("API 키가 올바르지 않거나 설정되지 않았습니다. 관리자 메뉴에서 키를 확인해 주세요.");
    }
    throw new Error(error.message || "AI 생성 중 오류가 발생했습니다.");
  }
}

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
1. sunoLyrics: 
   - 지침서의 [ ] 태그 형식을 엄격히 준수하세요. (괄호 () 사용 금지)
   - [Intro], [Verse 1], [Chorus] 등 지침서에 명시된 구조를 따르세요.
   - [Breath: Soft inhale before first word], [Reverb: Wide stereo] 등 지침서의 핵심 지시어를 적절히 배치하세요.
   - [Final Fade: 4 s slow fade]를 Outro에 반드시 포함하세요.
2. sunoStylePrompt: 
   - 100% 영어로 작성하세요 (최대 1,000자).
   - 지침서의 사운드 철학(Wide Stereo, 명료도)을 반영하는 키워드를 포함하세요.
3. translation: 생성된 sunoStylePrompt의 한글 해석을 제공하세요.`,
});

const convertLyricsToSunoPromptFlow = ai.defineFlow(
  {
    name: 'convertLyricsToSunoPromptFlow',
    inputSchema: ConvertLyricsToSunoPromptInputSchema,
    outputSchema: ConvertLyricsToSunoPromptOutputSchema,
  },
  async input => {
    const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-1.5-flash';
    
    const {output} = await prompt(input, {
      model: modelId,
      config: {
        // 클라이언트에서 전달된 실제 API 키를 최우선 적용
        apiKey: input.apiKey,
      }
    });
    return output!;
  }
);
