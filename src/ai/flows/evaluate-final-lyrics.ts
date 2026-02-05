'use server';

/**
 * @fileOverview Gemini 2.0-flash를 사용하여 개선 전/후 가사를 비교 평가합니다.
 * API 인증 오류 해결을 위해 환경 변수 강제 주입 로직을 추가했습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluateFinalLyricsInputSchema = z.object({
  originalLyrics: z.string().describe('개선 전 가사.'),
  finalLyrics: z.string().describe('개선 후 가사.'),
  originalStyle: z.string().describe('개선 전 스타일.'),
  finalStyle: z.string().describe('개선 후 스타일.'),
  apiKey: z.string().optional().describe('API 키.'),
  model: z.enum(['Gemini', 'ChatGPT']).optional().default('Gemini'),
});

const EvaluateFinalLyricsOutputSchema = z.object({
  beforeScore: z.number().describe('개선 전 점수.'),
  afterScore: z.number().describe('개선 후 점수.'),
  aiComment: z.string().describe('AI 최종 코멘트 및 격려.'),
});

const finalEvalPrompt = ai.definePrompt({
  name: 'evaluateFinalPrompt',
  input: {schema: EvaluateFinalLyricsInputSchema},
  output: {schema: EvaluateFinalLyricsOutputSchema},
  prompt: `당신은 음악 비평가이자 프로듀서입니다. 다음 개선 전과 개선 후의 정보를 바탕으로 정밀 평가를 수행하세요.

=== 개선 전 ===
가사: {{{originalLyrics}}}
스타일: {{{originalStyle}}}

=== 개선 후 ===
가사: {{{finalLyrics}}}
스타일: {{{finalStyle}}}

평가 요청:
1. beforeScore (0-100): 개선 전 상태의 완성도 점수
2. afterScore (0-100): 개선 후 상태의 완성도 점수
3. aiComment: 어떤 점이 음악적으로 더 나아졌는지, 그리고 향후 제작에 대한 격려를 한국어로 따뜻하게 작성하세요.

JSON 형식으로 응답하세요.`,
});

export async function evaluateFinalLyrics(input: z.infer<typeof EvaluateFinalLyricsInputSchema>) {
  if (!input.apiKey) {
    throw new Error("API 키가 누락되었습니다. 관리자 메뉴에서 설정해 주세요.");
  }

  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  
  // API 인증 오류 해결을 위해 강제 주입
  if (input.model === 'ChatGPT') {
    process.env.OPENAI_API_KEY = input.apiKey;
  } else {
    process.env.GOOGLE_GENAI_API_KEY = input.apiKey;
  }

  try {
    const {output} = await finalEvalPrompt(input, {
      model: modelId,
      config: { apiKey: input.apiKey }
    });
    return output!;
  } catch (error: any) {
    console.error("Final Evaluation Error:", error);
    throw new Error(error.message || "최종 평가 중 오류가 발생했습니다.");
  }
}
