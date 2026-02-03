'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLyricsFromThemeInputSchema = z.object({
  theme: z.string().describe('노래의 주제.'),
  genre: z.string().describe('노래의 장르.'),
  style: z.string().describe('노래의 스타일.'),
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
  prompt: `당신은 전문 AI 작사가입니다. 다음 기준에 따라 노래 가사를 한국어로 작성해 주세요:

주제: {{{theme}}}
장르: {{{genre}}}
스타일: {{{style}}}

제공된 주제, 장르, 스타일에 적합한 가사를 작성하세요. 가사 구조(절, 후렴, 브릿지 등)를 명확히 하고, 정서적인 깊이가 있는 한국어 표현을 사용하세요. [Intro], [Verse], [Chorus] 등의 태그를 포함하여 구성하세요. progress 필드에는 생성된 가사에 대한 한 문장 요약을 포함하세요.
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
