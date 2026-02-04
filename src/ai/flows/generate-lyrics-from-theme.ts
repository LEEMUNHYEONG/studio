
'use server';

/**
 * @fileOverview 주제 및 설정을 바탕으로 4가지 가사 선택지를 생성하는 AI 플로우입니다.
 * JSON 파싱 오류를 방지하기 위해 정밀한 프롬프트 제어 로직이 포함되어 있습니다.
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
  instructionManual: z.string().optional().describe('제작 지침서.'),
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
  prompt: `당신은 전문 AI 작사가이자 음악 프로듀서입니다. 다음 기준과 '제작 지침서'를 바탕으로 서로 다른 감성과 서사를 가진 4가지 가사 선택지를 한국어로 작성해 주세요.

【제작 지침서 - 반드시 준수】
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

생성 규칙 (JSON 출력 시 오류 방지를 위해 준수):
1. 각 선택지는 반드시 [제목(English)] 형식의 첫 줄로 시작해야 합니다.
2. 한글 중심의 가사를 작성하되, 영어는 30% 이내로 보조적으로 사용하세요.
3. [Intro], [Verse 1], [Chorus], [Outro] 등 섹션 구조 태그를 엄격히 사용하세요.
4. Suno AI 지시어([Breath], [Tempo: 82 BPM], [Vocal: Clean], [Final Fade] 등)를 가사 흐름에 맞게 포함하세요.
5. 가사 길이에 따라 구성을 조절하세요:
   - short: Intro, Verse 1, Chorus, Outro
   - medium: Intro, Verse 1, Pre-Chorus, Chorus, Verse 2, Chorus, Outro
   - long: Intro, Verse 1, Pre-Chorus, Chorus, Verse 2, Bridge, Final Chorus, Outro
6. 4가지 선택지는 각각 다른 분위기를 가져야 합니다.
7. 출력 데이터 내부에 역슬래시(\)나 제어 문자가 포함되지 않도록 순수한 텍스트로만 구성하세요.`,
});

export async function generateLyricsFromTheme(input: GenerateLyricsFromThemeInput): Promise<GenerateLyricsFromThemeOutput> {
  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  
  // 동적으로 API 키 주입
  if (input.model === 'ChatGPT' && input.apiKey) {
    process.env.OPENAI_API_KEY = input.apiKey;
  } else if (input.model === 'Gemini' && input.apiKey) {
    process.env.GEMINI_API_KEY = input.apiKey;
  }

  try {
    const {output} = await prompt(input, {
      model: modelId,
      config: { 
        apiKey: input.apiKey,
        temperature: 0.8
      }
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
