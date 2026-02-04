
'use server';

/**
 * @fileOverview 노래 가사와 스타일 프롬프트를 분석하여 6가지 카테고리로 개선 사항을 제안하고 점수를 매깁니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {openAI} from 'genkitx-openai';

const AnalyzeLyricsForImprovementsInputSchema = z.object({
  lyrics: z.string().describe('분석할 노래 가사.'),
  stylePrompt: z.string().describe('분석할 수노 스타일 프롬프트.'),
  apiKey: z.string().optional().describe('사용자 제공 API 키.'),
  model: z.enum(['Gemini', 'ChatGPT']).optional().describe('사용할 AI 모델.'),
});
export type AnalyzeLyricsForImprovementsInput = z.infer<
  typeof AnalyzeLyricsForImprovementsInputSchema
>;

const AnalyzeLyricsForImprovementsOutputSchema = z.object({
  structure: z.string().describe('구조적 분석 및 개선점.'),
  emotion: z.string().describe('감정 표현 분석 및 개선점.'),
  rhythm: z.string().describe('운율 및 리듬 분석 및 개선점.'),
  creativity: z.string().describe('창의성 및 비유 분석 및 개선점.'),
  delivery: z.string().describe('메시지 전달력 분석 및 개선점.'),
  styleMatch: z.string().describe('스타일 프롬프트 적합성 분석 및 개선점.'),
  overallScore: z.number().min(0).max(100).describe('100점 만점의 종합 점수.'),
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
  prompt: `당신은 노래 가사 및 음악 스타일 분석 전문 AI입니다. 제공된 가사와 스타일 프롬프트를 바탕으로 다음 6가지 항목에 대해 한국어로 정밀 분석과 구체적인 개선안을 제안하고, 종합 점수를 매겨주세요.

가사: {{{lyrics}}}
스타일 프롬프트: {{{stylePrompt}}}

출력 항목 상세:
1. structure: 곡의 구조(Intro, Verse, Chorus, Bridge 등)가 유기적인지, 전환점이 명확한지 분석.
2. emotion: 가사의 어휘와 감정 선이 풍부한지, 청자에게 전달되는 감정의 깊이 분석.
3. rhythm: 가사의 음절 수, 강세, 리듬감이 음악적 장르와 잘 어울리는지 분석.
4. creativity: 비유, 상징, 독특한 표현 등 참신함 정도 분석.
5. delivery: 메시지가 명확한지, 구체적인 상황 묘사가 잘 되었는지 분석.
6. styleMatch: 스타일 프롬프트의 키워드들이 가사의 내용 및 분위기와 일치하는지 분석.
7. overallScore: 위 항목들을 종합하여 0~100점 사이의 점수를 부여하세요.

모든 답변은 한국어로, 각 항목당 한 문장 또는 두 문장으로 핵심만 명확하게 제공하세요.`,
});

const analyzeLyricsForImprovementsFlow = ai.defineFlow(
  {
    name: 'analyzeLyricsForImprovementsFlow',
    inputSchema: AnalyzeLyricsForImprovementsInputSchema,
    outputSchema: AnalyzeLyricsForImprovementsOutputSchema,
  },
  async input => {
    const selectedModel = input.model === 'ChatGPT' 
      ? openAI.model('gpt-4o-mini', { apiKey: input.apiKey })
      : googleAI.model('gemini-1.5-flash', { apiKey: input.apiKey });

    const {output} = await prompt(input, {
      model: selectedModel,
    });
    return output!;
  }
);
