
'use server';

/**
 * @fileOverview Gemini 2.0-flash 또는 GPT-4o-mini를 사용하여 가사와 스타일을 정밀 분석합니다.
 * 타임아웃 및 API 키 반영 로직을 강화했습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CategoryAnalysisSchema = z.object({
  score: z.number().min(0).max(100).describe('해당 항목의 점수 (0-100).'),
  analysis: z.string().describe('상세 분석 내용.'),
  improvements: z.array(z.string()).describe('점수를 높이기 위한 구체적인 개선 제안 목록.'),
});

const AnalyzeLyricsForImprovementsInputSchema = z.object({
  lyrics: z.string().describe('분석할 노래 가사.'),
  stylePrompt: z.string().describe('분석할 스타일 프롬프트.'),
  apiKey: z.string().optional().describe('API 키.'),
  model: z.enum(['Gemini', 'ChatGPT']).optional().default('Gemini'),
});
export type AnalyzeLyricsForImprovementsInput = z.infer<typeof AnalyzeLyricsForImprovementsInputSchema>;

const AnalyzeLyricsForImprovementsOutputSchema = z.object({
  structure: CategoryAnalysisSchema,
  emotion: CategoryAnalysisSchema,
  rhythm: CategoryAnalysisSchema,
  creativity: CategoryAnalysisSchema,
  delivery: CategoryAnalysisSchema,
  styleMatch: CategoryAnalysisSchema,
  overallScore: z.number().min(0).max(100).describe('종합 점수.'),
  summary: z.string().describe('전체적인 총평.'),
});
export type AnalyzeLyricsForImprovementsOutput = z.infer<typeof AnalyzeLyricsForImprovementsOutputSchema>;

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
제공된 가사와 Suno AI용 스타일 프롬프트를 바탕으로 다음 6가지 항목에 대해 100점 만점 기준의 점수와 개선안을 한국어로 생성하세요.

📝 수노 가사: 
{{{lyrics}}}

🎨 스타일 프롬프트: 
{{{stylePrompt}}}

[분석 및 채점 규칙]
1. structure: [Intro], [Chorus] 등 섹션 배치의 논리성과 서사 흐름.
2. emotion: 어휘의 풍부함과 감정의 깊이.
3. rhythm: 음절 수와 음악적 비트, Suno 지시어([Breath] 등)의 조화.
4. creativity: 비유와 상징 등 독창적인 요소.
5. delivery: 메시지 전달력과 대중성.
6. styleMatch: 스타일 프롬프트와 가사의 조화.

각 항목별로 현재 상태를 분석하고, 100점이 안 될 경우 점수를 올리기 위해 '무엇을 어떻게 고쳐야 하는지'를 improvements 배열에 리스트 형태로 아주 구체적으로 작성하세요.`,
});

const analyzeLyricsForImprovementsFlow = ai.defineFlow(
  {
    name: 'analyzeLyricsForImprovementsFlow',
    inputSchema: AnalyzeLyricsForImprovementsInputSchema,
    outputSchema: AnalyzeLyricsForImprovementsOutputSchema,
  },
  async input => {
    if (!input.apiKey) {
      throw new Error("API 키가 누락되었습니다. 관리자 메뉴에서 설정해 주세요.");
    }

    const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
    
    // 환경 변수 강제 주입 (Genkit 모델 호출 전 필수)
    if (input.model === 'ChatGPT') {
      process.env.OPENAI_API_KEY = input.apiKey;
    } else {
      process.env.GOOGLE_GENAI_API_KEY = input.apiKey;
    }

    try {
      const {output} = await prompt(input, {
        model: modelId,
      });

      if (!output) {
        throw new Error("AI가 분석 결과를 생성하지 못했습니다. 다시 시도해 주세요.");
      }

      return output;
    } catch (error: any) {
      console.error("Analysis Flow Error:", error);
      // "Failed to fetch" 대신 구체적인 에러 메시지 반환
      throw new Error(error.message || "AI 분석 중 통신 오류가 발생했습니다.");
    }
  }
);
