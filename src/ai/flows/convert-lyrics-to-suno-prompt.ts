
'use server';

/**
 * @fileOverview 가사와 다양한 음악적 설정값을 융합하여 수노용 스타일 프롬프트를 생성하는 AI 플로우입니다.
 * 템포 다이나믹스(가속/감속) 정보를 스타일 프롬프트 최우선 키워드로 반영하도록 로직이 강화되었습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConvertLyricsToSunoPromptInputSchema = z.object({
  lyrics: z.string().describe('분석 및 참조용 가사.'),
  genre: z.string().optional().describe('노래의 장르.'),
  mood: z.string().optional().describe('노래의 분위기.'),
  tempo: z.string().optional().describe('노래의 템포 설명 (예: 137 BPM 또는 Accelerating from 80 to 140 BPM).'),
  soundSetting: z.string().optional().describe('음향 설정 (Audio Fidelity).'),
  venues: z.array(z.string()).optional().describe('연주 장소 (Venue Reverb).'),
  vocalStyles: z.array(z.string()).optional().describe('전체 보컬 스타일 (Vocal Timbre).'),
  vocalPartAssignments: z.record(z.string()).optional().describe('파트별 보컬 스타일 지정.'),
  instruments: z.array(z.string()).optional().describe('악기 구성 (Instrumentation).'),
  manualStylePrompt: z.string().optional().describe('1단계에서 작성한 스타일 힌트.'),
  instructionManual: z.string().optional().describe('뮤직모리 제작 지침서.'),
  apiKey: z.string().optional().describe('사용자 제공 API 키.'),
  model: z.enum(['Gemini', 'ChatGPT']).optional().default('ChatGPT'),
  preserveLyrics: z.boolean().optional().default(true).describe('가사 구조를 변경하지 않고 스타일만 생성할지 여부.'),
});

const ConvertLyricsToSunoPromptOutputSchema = z.object({
  sunoLyrics: z.string().describe('최종 수노용 가사 (요청 시 원본 유지).'),
  sunoStylePrompt: z.string().describe('1,000자 이내의 영문 스타일 프롬프트.'),
  translation: z.string().describe('스타일 프롬프트의 한글 해석.'),
});

const prompt = ai.definePrompt({
  name: 'convertToSunoPrompt',
  input: {schema: ConvertLyricsToSunoPromptInputSchema},
  output: {schema: ConvertLyricsToSunoPromptOutputSchema},
  prompt: `당신은 세계 최고의 Suno AI 프롬프트 엔지니어입니다. 제공된 모든 자료를 예술적으로 융합하여 최상의 스타일 프롬프트를 생성하십시오.

【핵심 참조 자료】
1. 제작 지침서: {{{instructionManual}}}
2. 1단계 스타일 힌트 (최우선 반영): {{{manualStylePrompt}}}
3. 가사 내용: {{{lyrics}}}

【세부 음악 설정】
- 템포 및 리듬 변화: {{{tempo}}} (반드시 영문 프롬프트 시작부에 반영하십시오)
- 음향 질감: {{{soundSetting}}}
- 공간/반향: {{#each venues}}{{{this}}}, {{/each}}
- 악기 구성: {{#each instruments}}{{{this}}}, {{/each}}
- 보컬 톤: {{#each vocalStyles}}{{{this}}}, {{/each}}
- 파트별 보컬 상세:
{{#each vocalPartAssignments}}
  * {{{@key}}}: {{{this}}}
{{/each}}

【생성 규칙】
1. sunoStylePrompt (영문): 
   - 반드시 설정된 템포와 리듬 변화(예: {{{tempo}}})로 시작하십시오.
   - 템포가 가속(Accelerating)되거나 감속(Decelerating)되는 경우 이를 프롬프트에 명시하여 역동성을 부여하십시오.
   - 1단계 스타일 힌트와 2단계 세부 설정을 창의적으로 조합하여 1,000자 이내의 고품질 영문 문장을 작성하십시오.
   - 보컬의 성별, 나이대, 음색 디테일을 매우 구체적으로 기술하십시오.
2. sunoLyrics:
   - preserveLyrics가 true라면 입력받은 가사를 절대 수정하지 말고 그대로 반환하십시오.
   - 단, 템포 정보가 있다면 가사 첫 줄에 [Tempo: {{{tempo}}}]와 같은 수노용 태그를 삽입하십시오.
3. translation (한글): 생성된 영문 프롬프트의 음악적 의도와 템포 다이나믹스의 특징을 전문적인 어조로 설명하십시오.`,
});

export async function convertLyricsToSunoPrompt(input: z.infer<typeof ConvertLyricsToSunoPromptInputSchema>) {
  if (!input.apiKey) {
    throw new Error("API 키가 설정되지 않았습니다.");
  }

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
