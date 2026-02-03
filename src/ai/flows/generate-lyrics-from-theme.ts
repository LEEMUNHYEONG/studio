
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLyricsFromThemeInputSchema = z.object({
  theme: z.string().describe('노래의 주제.'),
  genre: z.string().describe('노래의 장르.'),
  style: z.string().describe('노래의 스타일.'),
  instructionManual: z.string().optional().describe('뮤직모리 제작 지침서.'),
});

export type GenerateLyricsFromThemeInput = z.infer<typeof GenerateLyricsFromThemeInputSchema>;

const GenerateLyricsFromThemeOutputSchema = z.object({
  lyrics: z.string().describe('생성된 노래 가사.'),
  progress: z.string().describe('가사 생성에 대한 짧은 요약.'),
});

export type GenerateLyricsFromThemeOutput = z.infer<typeof GenerateLyricsFromThemeOutputSchema>;

export async function generateLyricsFromTheme(input: GenerateLyricsFromThemeInput): Promise<GenerateLyricsFromThemeOutput> {
  return generateLyricsFromThemeFlow(input);
}

const generateLyricsPrompt = ai.definePrompt({
  name: 'generateLyricsPrompt',
  model: 'googleai/gemini-1.5-flash',
  input: {schema: GenerateLyricsFromThemeInputSchema},
  output: {schema: GenerateLyricsFromThemeOutputSchema},
  prompt: `당신은 전문 AI 작사가입니다. 다음 기준과 뮤직모리 제작 지침서에 따라 노래 가사를 한국어로 작성해 주세요:

제작 지침서:
{{{instructionManual}}}

주제: {{{theme}}}
장르: {{{genre}}}
스타일: {{{style}}}

지침서 규칙 준수 사항:
1. 제목 표기: 한글(English) 형식 준수
2. 한글 중심 가사, 영어는 30% 이내 보조적 사용
3. 자연스러운 숨소리 [Breath] 지시어 포함
4. 지침서에 명시된 섹션 태그 [Intro], [Verse 1], [Chorus] 등 사용
5. 서사가 부족할 경우 [Optional Verse 3] 규칙 적용

제공된 주제, 장르, 스타일에 적합한 가사를 작성하세요. progress 필드에는 생성된 가사에 대한 한 문장 요약을 포함하세요.
`,
});

const generateLyricsFromThemeFlow = ai.defineFlow(
  {
    name: 'generateLyricsFromThemeFlow',
    inputSchema: GenerateLyricsFromThemeInputSchema,
    outputSchema: GenerateLyricsFromThemeOutputSchema,
  },
  async input => {
    const {output} = await generateLyricsPrompt(input);
    return output!;
  }
);
