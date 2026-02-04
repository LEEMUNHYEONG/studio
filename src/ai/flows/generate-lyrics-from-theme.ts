
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

const GenerateLyricsFromThemeInputSchema = z.object({
  theme: z.string().describe('노래의 주제.'),
  genre: z.string().describe('노래의 장르.'),
  style: z.string().describe('노래의 스타일.'),
  instructionManual: z.string().optional().describe('뮤직모리 제작 지침서.'),
  apiKey: z.string().optional().describe('사용자 제공 API 키.'),
  model: z.enum(['Gemini', 'ChatGPT']).optional().describe('사용할 AI 모델.'),
});

export type GenerateLyricsFromThemeInput = z.infer<typeof GenerateLyricsFromThemeInputSchema>;

const GenerateLyricsFromThemeOutputSchema = z.object({
  options: z.array(z.string()).min(4).max(4).describe('생성된 4가지 가사 선택지.'),
  progress: z.string().describe('가사 생성에 대한 짧은 요약.'),
});

export type GenerateLyricsFromThemeOutput = z.infer<typeof GenerateLyricsFromThemeOutputSchema>;

export async function generateLyricsFromTheme(input: GenerateLyricsFromThemeInput): Promise<GenerateLyricsFromThemeOutput> {
  return generateLyricsFromThemeFlow(input);
}

const generateLyricsPrompt = ai.definePrompt({
  name: 'generateLyricsPrompt',
  input: {schema: GenerateLyricsFromThemeInputSchema},
  output: {schema: GenerateLyricsFromThemeOutputSchema},
  prompt: `당신은 전문 AI 작사가입니다. 다음 기준과 뮤직모리 제작 지침서에 따라 서로 다른 감성과 서사를 가진 4가지 가사 선택지를 한국어로 작성해 주세요.

제작 지침서:
{{{instructionManual}}}

주제: {{{theme}}}
장르: {{{genre}}}
스타일: {{{style}}}

지침서 규칙 준수 사항:
1. 각 선택지 제목 표기: 한글(English) 형식 준수
2. 한글 중심 가사, 영어는 30% 이내 보조적 사용
3. [Intro], [Verse 1], [Chorus] 등 섹션 태그 사용
4. 4가지 선택지는 각각 다른 분위기(예: 슬픈, 희망찬, 담담한, 강렬한)를 가져야 합니다.

결과는 4개의 완성된 가사 문자열 배열로 제공하세요.`,
});

const generateLyricsFromThemeFlow = ai.defineFlow(
  {
    name: 'generateLyricsFromThemeFlow',
    inputSchema: GenerateLyricsFromThemeInputSchema,
    outputSchema: GenerateLyricsFromThemeOutputSchema,
  },
  async input => {
    const selectedModel = input.model === 'ChatGPT' 
      ? openAI.model('gpt-4o-mini', { apiKey: input.apiKey })
      : googleAI.model('gemini-1.5-flash', { apiKey: input.apiKey });

    const {output} = await generateLyricsPrompt(input, {
      model: selectedModel,
    });
    return output!;
  }
);
