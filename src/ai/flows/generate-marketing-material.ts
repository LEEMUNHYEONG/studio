'use server';

/**
 * @fileOverview 뮤직모리 채널용 마케팅 자료 생성 AI 에이전트.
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
  youtubeDescription: z.string().describe('뮤직모리 채널용 YouTube 설명.'),
  tiktokDescription: z.string().describe('노래용 TikTok 설명.'),
  hashtags: z.string().describe('노래용 해시태그 목록.'),
  thumbnailIdeas: z.string().describe('유튜브 썸네일 문구 10개 (줄바꿈으로 구분).'),
  mvPrompts: z.string().describe('뮤직비디오/비주얼 생성을 위한 AI 프롬프트.'),
  srtSubtitles: z.string().describe('노래 가사 기반의 SRT 자막 형식.'),
  uploadGuide: z.string().describe('플랫폼별 최적의 업로드 설정 가이드.'),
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
  prompt: `당신은 '뮤직모리' 채널의 전문 음악 마케팅 전문가입니다. 노래 제목, 가사, 스타일을 바탕으로 시청자의 감성을 자극하는 마케팅 콘텐츠를 한국어로 생성하세요.

노래 제목: {{{title}}}
가사: {{{lyrics}}}
스타일: {{{style}}}

출력 지침:
1. youtubeDescription: '뮤직모리' 채널 특유의 감성적이고 따뜻한 톤으로 작성하세요. 이모지를 적절히 사용하고 채널 구독을 유도하는 문구를 포함하세요.
2. tiktokDescription: 짧고 강렬하며 트렌디한 문구로 작성하세요.
3. hashtags: #뮤직모리 를 포함하여 관련성 높은 해시태그 15개를 생성하세요.
4. thumbnailIdeas: 클릭을 부르는 감성적인 썸네일 문구 10개를 작성하세요. 각 문구는 한 줄씩 줄바꿈으로 구분해 주세요.
5. mvPrompts: 이 노래의 분위기를 시각적으로 표현할 수 있는 영상 생성 AI용 프롬프트를 영어로 작성하세요.
6. srtSubtitles: 제공된 가사를 타임코드 형식([00:00.00])과 함께 SRT 스타일로 재구성하세요.
7. uploadGuide: 해당 장르에 맞는 추천 업로드 시간대와 태그 전략을 제공하세요.`,
});

const generateMarketingMaterialFlow = ai.defineFlow(
  {
    name: 'generateMarketingMaterialFlow',
    inputSchema: GenerateMarketingMaterialInputSchema,
    outputSchema: GenerateMarketingMaterialOutputSchema,
  },
  async input => {
    const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';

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
