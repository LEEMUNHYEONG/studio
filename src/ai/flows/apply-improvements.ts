'use server';

/**
 * @fileOverview 선택된 개선 사항을 가사와 스타일 프롬프트에 반영하여 최종본을 생성합니다.
 * 인증 오류 해결을 위해 apiKey 주입 로직을 강화했습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ApplyImprovementsInputSchema = z.object({
  lyrics: z.string().describe('원본 가사.'),
  stylePrompt: z.string().describe('원본 스타일 프롬프트.'),
  selectedImprovements: z.array(z.string()).describe('적용할 개선 사항 목록.'),
  apiKey: z.string().optional().describe('사용자 제공 API 키.'),
  model: z.enum(['Gemini', 'ChatGPT']).optional().describe('사용할 AI 모델.'),
});
export type ApplyImprovementsInput = z.infer<typeof ApplyImprovementsInputSchema>;

const ApplyImprovementsOutputSchema = z.object({
  refinedLyrics: z.string().describe('개선 사항이 반영된 최종 가사.'),
  refinedStylePrompt: z.string().describe('개선 사항이 반영된 최종 스타일 프롬프트.'),
});
export type ApplyImprovementsOutput = z.infer<typeof ApplyImprovementsOutputSchema>;

export async function applyImprovements(input: ApplyImprovementsInput): Promise<ApplyImprovementsOutput> {
  return applyImprovementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'applyImprovementsPrompt',
  input: {schema: ApplyImprovementsInputSchema},
  output: {schema: ApplyImprovementsOutputSchema},
  prompt: `당신은 전문 작사가이자 음악 프로듀서입니다. 다음 가사와 스타일 프롬프트에 선택된 개선 사항들을 반영하여 최적화된 최종본을 생성하세요.

원본 가사:
{{{lyrics}}}

원본 스타일 프롬프트:
{{{stylePrompt}}}

적용할 개선 사항:
{{#each selectedImprovements}}
- {{{this}}}
{{/each}}

반드시 다음 규칙을 지키세요:
1. refinedLyrics: 가사 구조 태그([Intro], [Chorus] 등)를 유지하세요.
2. refinedStylePrompt: 1,000자 이내의 영어로 된 스타일 프롬프트를 생성하세요.`,
});

const applyImprovementsFlow = ai.defineFlow(
  {
    name: 'applyImprovementsFlow',
    inputSchema: ApplyImprovementsInputSchema,
    outputSchema: ApplyImprovementsOutputSchema,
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
      console.error("Apply Improvements Error:", error);
      throw new Error(error.message || "개선안 반영 중 오류가 발생했습니다.");
    }
  }
);
