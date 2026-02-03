'use server';

/**
 * @fileOverview 노래 가사를 분석하고 주제, 라임 구성, 감정적 영향을 기반으로 개선 사항을 제안합니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeLyricsForImprovementsInputSchema = z.object({
  lyrics: z.string().describe('분석할 노래 가사.'),
  style: z.string().describe('노래 가사의 스타일.'),
});
export type AnalyzeLyricsForImprovementsInput = z.infer<
  typeof AnalyzeLyricsForImprovementsInputSchema
>;

const AnalyzeLyricsForImprovementsOutputSchema = z.object({
  analysis: z.string().describe('가사에 대한 AI 분석 결과.'),
  feedbacks: z.string().describe('가사 개선을 위한 구체적인 제안.'),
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
  name: 'analyzeLyricsForImprovementsPrompt',
  input: {schema: AnalyzeLyricsForImprovementsInputSchema},
  output: {schema: AnalyzeLyricsForImprovementsOutputSchema},
  prompt: `당신은 노래 가사 분석 및 개선 전문 AI입니다. 다음 가사를 분석하고 주제, 라임 구성, 감정적 영향을 바탕으로 한국어로 개선 사항을 제안해 주세요.

가사: {{{lyrics}}}
스타일: {{{style}}}

노래의 품질을 높이기 위한 상세한 분석과 구체적인 피드백을 한국어로 제공하세요. 구조적 개선점과 단어 선택에 대한 조언을 포함하세요.
`,
});

const analyzeLyricsForImprovementsFlow = ai.defineFlow(
  {
    name: 'analyzeLyricsForImprovementsFlow',
    inputSchema: AnalyzeLyricsForImprovementsInputSchema,
    outputSchema: AnalyzeLyricsForImprovementsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
