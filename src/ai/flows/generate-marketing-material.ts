'use server';

/**
 * @fileOverview 마케팅 자료 생성 AI 에이전트.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMarketingMaterialInputSchema = z.object({
  title: z.string().describe('노래 제목.'),
  lyrics: z.string().describe('노래 가사.'),
  style: z.string().describe('노래 스타일.'),
  mvSetting: z.string().optional().describe('노래의 MV 설정.'),
});
export type GenerateMarketingMaterialInput = z.infer<
  typeof GenerateMarketingMaterialInputSchema
>;

const GenerateMarketingMaterialOutputSchema = z.object({
  youtubeDescription: z.string().describe('노래용 YouTube 설명.'),
  tiktokDescription: z.string().describe('노래용 TikTok 설명.'),
  hashtags: z.string().describe('노래용 해시태그.'),
  thumbnailIdeas: z.string().describe('노래용 썸네일 아이디어.'),
  mvPrompts: z.string().describe('노래용 MV 프롬프트.'),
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
  prompt: `당신은 노래 마케팅 전문가입니다. 노래 제목, 가사, 스타일 및 MV 설정을 바탕으로 YouTube 및 TikTok과 같은 플랫폼을 위한 마케팅 문구를 한국어로 생성하세요.

노래 제목: {{{title}}}
가사: {{{lyrics}}}
스타일: {{{style}}}
MV 설정: {{{mvSetting}}}

출력 항목 (모두 한국어로 작성):
YouTube 설명:
TikTok 설명:
해시태그:
썸네일 아이디어:
MV 프롬프트:`,
});

const generateMarketingMaterialFlow = ai.defineFlow(
  {
    name: 'generateMarketingMaterialFlow',
    inputSchema: GenerateMarketingMaterialInputSchema,
    outputSchema: GenerateMarketingMaterialOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
