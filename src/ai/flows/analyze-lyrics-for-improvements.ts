
'use server';

/**
 * @fileOverview Gemini 2.0-flash를 사용하여 가사와 스타일을 정밀 분석합니다.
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
  prompt: `당신은 세계적인 음악 프로듀서이자 비평가입니다. 
다음 제공된 가사와 Suno AI용 스타일 프롬프트를 바탕으로 한국어로 정밀 분석을 수행하고 점수를 매겨주세요.

📝 수노 가사: 
{{{lyrics}}}

🎨 스타일 프롬프트: 
{{{stylePrompt}}}

[분석 가이드라인]
1. structure: [Intro], [Chorus] 등 섹션 태그의 배치와 서사 전개의 논리성을 분석하세요.
2. emotion: 가사가 전달하는 감정의 깊이와 어휘의 풍부함을 분석하세요.
3. rhythm: 가사의 음절 수와 음악적 비트, Suno 지시어의 조화를 분석하세요.
4. creativity: 뻔한 표현 대신 비유와 상징 등 독창적인 요소가 있는지 분석하세요.
5. delivery: 가사의 메시지가 청자에게 명확하게 전달되는지 분석하세요.
6. styleMatch: 스타일 프롬프트에 명시된 장르/분위기가 가사의 내용과 잘 어울리는지 분석하세요.

반드시 모든 항목에 대해 전문적인 통찰이 담긴 분석 내용을 작성하고, 0~100점 사이의 overallScore와 전체 내용을 관통하는 1줄 summary를 포함하세요.`,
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
