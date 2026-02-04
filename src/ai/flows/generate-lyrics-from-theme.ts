
'use server';

/**
 * @fileOverview 주제 및 설정을 바탕으로 4가지 가사 선택지를 생성하는 AI 플로우입니다.
 * 레거시 로직의 참고 가사 반영 및 가사 길이 조절 기능을 포함합니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLyricsFromThemeInputSchema = z.object({
  theme: z.string().describe('노래의 주제 및 키워드.'),
  genre: z.string().describe('노래의 장르.'),
  style: z.string().describe('노래의 스타일.'),
  additionalKeywords: z.string().optional().describe('추가 키워드.'),
  lyricsLength: z.string().optional().describe('가사 길이 (short, medium, long).'),
  referenceLyrics: z.object({
    title: z.string().optional(),
    artist: z.string().optional(),
    content: z.string().optional(),
  }).optional().describe('참고할 가사 정보.'),
  instructionManual: z.string().optional().describe('뮤직모리 제작 지침서.'),
  apiKey: z.string().optional().describe('API 키.'),
  model: z.enum(['Gemini', 'ChatGPT']).optional().default('ChatGPT'),
});
export type GenerateLyricsFromThemeInput = z.infer<typeof GenerateLyricsFromThemeInputSchema>;

const GenerateLyricsFromThemeOutputSchema = z.object({
  options: z.array(z.string()).min(4).max(4).describe('생성된 4가지 가사 선택지 (제목 포함).'),
  summary: z.string().describe('가사 생성 요약.'),
});
export type GenerateLyricsFromThemeOutput = z.infer<typeof GenerateLyricsFromThemeOutputSchema>;

const prompt = ai.definePrompt({
  name: 'generateLyricsPrompt',
  input: {schema: GenerateLyricsFromThemeInputSchema},
  output: {schema: GenerateLyricsFromThemeOutputSchema},
  prompt: `당신은 전문 AI 작사가이자 음악 프로듀서입니다. 다음 기준과 '뮤직모리 제작 지침서'를 바탕으로 서로 다른 감성과 서사를 가진 4가지 가사 선택지를 한국어로 작성해 주세요.

【뮤직모리 제작 지침서 - 반드시 준수】
{{{instructionManual}}}

주제/키워드: {{{theme}}}
장르: {{{genre}}}
스타일: {{{style}}}
추가 키워드: {{{additionalKeywords}}}
가사 길이 목표: {{{lyricsLength}}}

{{#if referenceLyrics.content}}
【참고 가사 스타일】
제목: {{{referenceLyrics.title}}}
아티스트: {{{referenceLyrics.artist}}}
내용:
{{{referenceLyrics.content}}}
참고 가사의 감성, 어휘 선택, 문체 등을 분석하여 이와 유사한 깊이와 스타일을 생성물에 반영하되, 내용은 완전히 새롭게 창작하세요.
{{/if}}

생성 규칙:
1. 각 선택지는 반드시 [제목(English)] 형식의 첫 줄로 시작해야 합니다.
2. 한글 중심의 가사를 작성하되, 영어는 30% 이내로 보조적으로 사용하세요.
3. [Intro], [Verse 1], [Chorus], [Outro] 등 섹션 구조 태그를 엄격히 사용하세요.
4. Suno AI 지시어([Breath], [Tempo: 82 BPM], [Vocal: Clean], [Final Fade] 등)를 가사 흐름에 맞게 포함하세요.
5. 가사 길이에 따라 구성을 조절하세요:
   - short: Intro, Verse 1, Chorus, Outro
   - medium: Intro, Verse 1, Pre-Chorus, Chorus, Verse 2, Chorus, Outro
   - long: Intro, Verse 1, Pre-Chorus, Chorus, Verse 2, Bridge, Final Chorus, Outro
6. 4가지 선택지는 각각 다른 분위기(예: 애절한 발라드, 강렬한 락, 트렌디한 팝, 몽환적인 알앤비 등)를 가져야 합니다.
7. 결과는 반드시 4개의 완성된 가사 문자열 배열과 짧은 요약을 포함한 JSON 형식이어야 합니다.`,
});

export async function generateLyricsFromTheme(input: GenerateLyricsFromThemeInput): Promise<GenerateLyricsFromThemeOutput> {
  if (!input.apiKey || input.apiKey.trim() === '' || input.apiKey === 'none') {
    throw new Error("API 키가 설정되지 않았습니다. 관리자 메뉴에서 API 키를 먼저 설정해 주세요.");
  }

  try {
    const isChatGPT = input.model === 'ChatGPT';
    const modelId = isChatGPT ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
    
    const {output} = await prompt(input, {
      model: modelId,
      config: { apiKey: input.apiKey }
    });
    
    if (!output || !output.options || output.options.length < 4) {
      throw new Error("AI가 충분한 가사 선택지를 생성하지 못했습니다. 다시 시도해 주세요.");
    }

    return output;
  } catch (error: any) {
    console.error("Lyric Generation Error:", error);
    
    if (error.message?.includes('401') || error.message?.includes('Incorrect API key')) {
      throw new Error("유효하지 않은 API 키입니다. 관리자 메뉴에서 올바른 API 키를 다시 입력해 주세요.");
    }
    
    throw new Error(error.message || "가사 생성 중 오류가 발생했습니다. API 키를 확인해 주세요.");
  }
}
