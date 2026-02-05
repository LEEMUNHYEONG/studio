
'use server';

/**
 * @fileOverview 뮤직모리 채널용 마케팅 자료 생성 AI 에이전트.
 * 유튜브, 틱톡, 해시태그, 썸네일 문구를 JSON 형식으로 일괄 생성합니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMarketingMaterialInputSchema = z.object({
  title: z.string().describe('노래 제목.'),
  lyrics: z.string().describe('노래 가사.'),
  style: z.string().describe('노래 스타일.'),
  apiKey: z.string().optional().describe('사용자 제공 API 키.'),
  model: z.enum(['Gemini', 'ChatGPT']).optional().describe('사용할 AI 모델.'),
});
export type GenerateMarketingMaterialInput = z.infer<
  typeof GenerateMarketingMaterialInputSchema
>;

const GenerateMarketingMaterialOutputSchema = z.object({
  youtubeDesc: z.string().describe('뮤직모리 채널용 YouTube 설명.'),
  tiktokDesc: z.string().describe('노래용 TikTok 설명.'),
  hashtags: z.string().describe('노래용 해시태그 목록 (#으로 시작, 콤마 구분).'),
  thumbnails: z.array(z.string()).describe('썸네일 문구 10개.'),
});
export type GenerateMarketingMaterialOutput = z.infer<
  typeof GenerateMarketingMaterialOutputSchema
>;

export async function generateMarketingMaterial(
  input: GenerateMarketingMaterialInput
): Promise<GenerateMarketingMaterialOutput> {
  return generateMarketingMaterialFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMarketingMaterialPrompt',
  input: {schema: GenerateMarketingMaterialInputSchema},
  output: {schema: GenerateMarketingMaterialOutputSchema},
  prompt: `당신은 '뮤직모리' 채널의 전문 음악 마케팅 전문가입니다. 다음 정보를 바탕으로 시청자의 감성을 자극하는 마케팅 콘텐츠를 한국어로 생성하세요.

=== 곡 정보 ===
제목: {{{title}}}
가사: {{{lyrics}}}
스타일: {{{style}}}

출력 지침 (JSON 형식으로만 응답):
1. youtubeDesc: '뮤직모리' 채널 특유의 감성적이고 따뜻한 톤으로 작성하세요. 이모지 및 관련 해시태그 포함, 200-500자.
2. tiktokDesc: 짧고 강렬한 틱톡용 설명, 50-150자.
3. hashtags: #뮤직모리 를 포함하여 관련성 높은 해시태그 20개를 콤마로 구분하여 생성하세요.
4. thumbnails: 클릭을 부르는 감성적인 썸네일 문구 10개를 배열로 생성하세요. 각 문구는 10-30자 내외.`,
});

const generateMarketingMaterialFlow = ai.defineFlow(
  {
    name: 'generateMarketingMaterialFlow',
    inputSchema: GenerateMarketingMaterialInputSchema,
    outputSchema: GenerateMarketingMaterialOutputSchema,
  },
  async input => {
    const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';

    if (!input.apiKey) {
      throw new Error("API 키가 누락되었습니다.");
    }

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
      console.error("Marketing Material Error:", error);
      throw new Error(error.message || "마케팅 자료 생성 중 오류가 발생했습니다.");
    }
  }
);
