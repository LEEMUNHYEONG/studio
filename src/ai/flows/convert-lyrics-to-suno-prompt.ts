'use server';

/**
 * @fileOverview 가사를 수노용 프롬프트로 변환 및 스타일 빌드를 수행하는 AI 플로우입니다.
 * 템포(BPM) 정보가 스타일 프롬프트 및 가사 태그에 명확히 반영되도록 개선되었습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConvertLyricsToSunoPromptInputSchema = z.object({
  lyrics: z.string().describe('Suno 프롬프트로 변환할 가사.'),
  genre: z.string().optional().describe('노래의 장르.'),
  mood: z.string().optional().describe('노래의 분위기.'),
  tempo: z.string().optional().describe('노래의 템포 (예: 82 BPM).'),
  soundSetting: z.string().optional().describe('음향 설정.'),
  venues: z.array(z.string()).optional().describe('연주 장소.'),
  vocalStyles: z.array(z.string()).optional().describe('전체 보컬 스타일.'),
  vocalPartAssignments: z.record(z.string()).optional().describe('파트별 보컬 스타일 지정.'),
  instruments: z.array(z.string()).optional().describe('악기 구성.'),
  manualStylePrompt: z.string().optional().describe('1단계에서 작성한 수동 스타일 프롬프트.'),
  currentStylePrompt: z.string().optional().describe('2단계의 현재 스타일 프롬프트.'),
  instructionManual: z.string().optional().describe('뮤직모리 제작 지침서.'),
  apiKey: z.string().optional().describe('사용자 제공 API 키.'),
  model: z.enum(['Gemini', 'ChatGPT']).optional().default('ChatGPT'),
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
  prompt: `당신은 Suno AI 음악 프로듀서이자 프롬프트 엔지니어입니다. 다음 정보를 바탕으로 최적화된 수노 가사와 스타일 프롬프트를 생성하세요.

【제작 지침서】
{{{instructionManual}}}

【참조 정보】
가사: {{{lyrics}}}
장르/분위기: {{{genre}}}, {{{mood}}}
템포: {{{tempo}}}
음향 설정: {{{soundSetting}}}
연주 장소: {{#each venues}}{{{this}}}, {{/each}}
악기 구성: {{#each instruments}}{{{this}}}, {{/each}}
전체 보컬 스타일: {{#each vocalStyles}}{{{this}}}, {{/each}}

【파트별 보컬 지정】
{{#each vocalPartAssignments}}
- {{{@key}}}: {{{this}}}
{{/each}}

【스타일 요청 사항】
1단계 수동 입력 스타일: {{{manualStylePrompt}}}
2단계 현재 스타일 프롬프트: {{{currentStylePrompt}}}

【생성 규칙 - 엄격 준수】
1. sunoLyrics: [Intro], [Chorus] 등 지침서 구조를 엄격히 준수하여 가사를 재구성하세요. 
   - 가사 맨 첫 줄에 반드시 [Tempo: {{{tempo}}}] 태그를 삽입하세요. 
   - 파트별 보컬 지정({{@key}})이 있다면 해당 파트 시작 시점에 [Vocal: ...] 태그를 삽입하세요.
2. sunoStylePrompt: 수집된 모든 설정(장소, 악기, 음향, 보컬 스타일, 템포)을 융합하여 1,000자 이내의 고품질 영문 스타일 프롬프트를 작성하세요. 
   - **중요**: 지정된 템포(예: {{{tempo}}})를 영문 스타일 프롬프트의 **가장 앞부분**에 명시적으로 포함시키세요 (예: "{{{tempo}}}, ...").
3. translation: 생성된 sunoStylePrompt의 핵심 내용을 한글로 설명하세요.`,
});

export async function convertLyricsToSunoPrompt(input: z.infer<typeof ConvertLyricsToSunoPromptInputSchema>) {
  if (!input.apiKey) {
    throw new Error("API 키가 설정되지 않았습니다. 관리자 메뉴에서 API 키를 먼저 입력해 주세요.");
  }

  // API 인증 오류 해결을 위해 강제 주입
  if (input.model === 'ChatGPT') {
    process.env.OPENAI_API_KEY = input.apiKey;
  } else {
    process.env.GOOGLE_GENAI_API_KEY = input.apiKey;
  }

  try {
    const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
    
    const {output} = await prompt(input, {
      model: modelId,
      config: { apiKey: input.apiKey }
    });
    return output!;
  } catch (error: any) {
    console.error("AI Flow Error (convertLyricsToSunoPrompt):", error);
    throw new Error(error.message || "AI 생성 중 오류가 발생했습니다.");
  }
}
