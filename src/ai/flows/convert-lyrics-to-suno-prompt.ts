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
  return convertLyricsToSunoPromptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'convertToSunoPrompt',
  model: 'googleai/gemini-1.5-flash',
  input: {schema: ConvertLyricsToSunoPromptInputSchema},
  output: {schema: ConvertLyricsToSunoPromptOutputSchema},
  prompt: `당신은 Suno AI 전문가입니다. 제공된 가사와 설정값을 바탕으로 최적화된 수노 가사와 스타일 프롬프트를 생성하세요.

가사: {{{lyrics}}}
장르: {{{genre}}}
분위기: {{{mood}}}
템포: {{{tempo}}}
음향 설정: {{{soundSetting}}}
장소: {{#each locations}}{{{this}}}, {{/each}}
보컬: {{#each vocalStyles}}{{{this}}}, {{/each}}
악기: {{#each instruments}}{{{this}}}, {{/each}}

생성 규칙:
1. sunoLyrics: 가사에 [Intro], [Verse], [Chorus], [Bridge], [Outro] 등 구조 태그를 적절히 삽입하고, 가사 내부에 연주 지시어(예: [Guitar Solo])를 추가하세요.
2. sunoStylePrompt: 
   - 100% 영어로 작성하세요.
   - 최대 1,000자 이내.
   - 아티스트 이름 언급 금지.
   - 장르, 분위기, 악기, 보컬 특성, 음향 설정, 장소를 쉼표로 구분된 단어들로 구성하세요.
3. translation: 생성된 sunoStylePrompt의 한글 해석을 제공하세요.

출력 형식은 반드시 JSON이어야 합니다.`,
});

const convertLyricsToSunoPromptFlow = ai.defineFlow(
  {
    name: 'convertLyricsToSunoPromptFlow',
    inputSchema: ConvertLyricsToSunoPromptInputSchema,
    outputSchema: ConvertLyricsToSunoPromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
