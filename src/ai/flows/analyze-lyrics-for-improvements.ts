'use server';

/**
 * @fileOverview Gemini 2.0-flash를 사용하여 가사와 스타일을 정밀 분석합니다.
 * 인증 오류 해결을 위해 apiKey 주입 로직을 전면 보강했습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeLyricsForImprovementsInputSchema = z.object({
  lyrics: z.string().describe('분석할 노래 가사.'),
  stylePrompt: z.string().describe('분석할 스타일 프롬프트.'),
  apiKey: z.string().optional().describe('API 키.'),
  model: z.enum(['Gemini', 'ChatGPT']).optional().default('Gemini'),
});
export type AnalyzeLyricsForImprovementsInput = z.infer<
  typeof AnalyzeLyricsForImprovementsInputSchema
>;

const AnalyzeLyricsForImprovementsOutputSchema = z.object({
  structure: z.string().describe('구조적 분석.'),
  emotion: z.string().describe('감정 표현 분석.'),
  rhythm: z.string().describe('운율 및 리듬 분석.'),
  creativity: z.string().describe('창의성 분석.'),
  delivery: z.string().describe('메시지 전달력 분석.'),
  styleMatch: z.string().describe('스타일 적합성 분석.'),
  overallScore: z.number().min(0).max(100).describe('종합 점수.'),
  summary: z.string().describe('분석 요약.'),
});
export type AnalyzeLyricsForImprovementsOutput = z.infer<
  typeof AnalyzeLyricsForImprovementsOutputSchema
>;

export async function analyzeLyricsForImprovements(
  input: AnalyzeLyricsForImprovementsInput
): Promise<AnalyzeLyricsForImprovementsOutput> {
  return analyzeLyricsForImprovementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeLyricsPrompt',
  input: {schema: AnalyzeLyricsForImprovementsInputSchema},
  output: {schema: AnalyzeLyricsForImprovementsOutputSchema},
  prompt: `당신은 음악 분석 전문가입니다. 다음 가사와 스타일 프롬프트를 바탕으로 한국어로 정밀 분석을 수행하고 점수를 매겨주세요.

📝 수노 가사: {{{lyrics}}}
🎨 스타일 프롬프트: {{{stylePrompt}}}

분석 항목:
1. structure: 곡의 구조와 섹션 배치의 적절성
2. emotion: 가사의 어휘와 감정 선의 풍부함
3. rhythm: 가사의 음절 수와 음악적 리듬감의 조화
4. creativity: 비유와 상징 등 독창적 표현력
5. delivery: 메시지 전달력 및 상황 묘사의 구체성
6. styleMatch: 스타일 프롬프트의 키워드와 가사 분위기의 일치도
7. overallScore: 0~100점 사이의 종합 점수`,
});

const analyzeLyricsForImprovementsFlow = ai.defineFlow(
  {
    name: 'analyzeLyricsForImprovementsFlow',
    inputSchema: AnalyzeLyricsForImprovementsInputSchema,
    outputSchema: AnalyzeLyricsForImprovementsOutputSchema,
  },
  async input => {
    if (!input.apiKey) {
      throw new Error("API 키가 누락되었습니다.");
    }

    const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
    
    if (input.model === 'ChatGPT') {
      process.env.OPENAI_API_KEY = input.apiKey;
    } else {
      process.env.GOOGLE_GENAI_API_KEY = input.apiKey;
    }

    try {
      const {output} = await prompt(input, {
        model: modelId,
        config: { apiKey: input.apiKey }
      });
      return output!;
    } catch (error: any) {
      console.error("Analysis Error:", error);
      throw new Error(error.message || "분석 중 오류가 발생했습니다.");
    }
  }
);
