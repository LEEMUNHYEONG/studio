
'use server';

/**
 * @fileOverview 뮤직비디오 씬 프롬프트를 생성하는 AI 플로우입니다.
 * 정밀한 씬 구성과 고품질 미드저니 프롬프트 생성을 보장합니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('씬 시작-종료 시간 (MM:SS-MM:SS)'),
  scene: z.string().describe('장면 요약 (한글)'),
  promptKo: z.string().describe('미드저니용 한글 상세 프롬프트'),
  promptEn: z.string().describe('미드저니용 영문 상세 프롬프트 (80단어 이상)'),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema).describe('가사 기반 장면들'),
  thumbnailPromptEn: z.string().describe('썸네일용 상세 영문 프롬프트'),
  backgroundPromptEn: z.string().describe('배경 전용 상세 영문 프롬프트'),
  characterPromptEn: z.string().describe('인물 전용 상세 영문 프롬프트'),
});

function extractLyricsOnly(lyrics: string) {
  if (!lyrics) return '';
  return lyrics
    .split('\n')
    .filter(line => !line.trim().startsWith('[') || !line.trim().endsWith(']'))
    .join('\n')
    .trim();
}

const prompt = ai.definePrompt({
  name: 'generateMVScenesPrompt',
  input: {
    schema: z.object({
      cleanLyrics: z.string(),
      stylePrompt: z.string(),
      settings: z.any(),
      baseSceneCount: z.number(),
      interval: z.number()
    })
  },
  output: {schema: GenerateMVScenesOutputSchema},
  prompt: `당신은 전문 뮤직비디오 감독이자 미드저니 프롬프트 엔지니어입니다.

[절대 규칙: 반드시 준수]
1. 가사의 흐름에 맞게 정확히 **{{{baseSceneCount}}}개**의 장면을 'scenes' 배열에 생성하세요. 
2. 시간 구간은 00:00부터 시작하여 {{{interval}}}초 간격으로 설정하세요.
3. 각 장면은 가사의 서사를 시각적으로 완벽하게 묘사해야 합니다.

【곡 정보】
가사: {{{cleanLyrics}}}
스타일: {{{stylePrompt}}}

【MV 설정】
시대: {{{settings.era}}}, 국가: {{{settings.country}}}, 장소: {{#each settings.selectedLocations}}{{{this}}}, {{/each}}
조명: {{{settings.lighting}}}, 카메라: {{{settings.cameraWork}}}, 분위기: {{{settings.mood}}}

【생성 가이드】
1. 'scenes' 배열에 정확히 {{{baseSceneCount}}}개의 객체를 채우세요.
2. 각 'promptEn'은 미드저니 최적화 80단어 이상의 영문 묘사여야 합니다. (photorealistic, 8k, cinematic lighting, shot type 포함)
3. 'thumbnailPromptEn': 곡의 주제를 관통하는 가장 강렬한 썸네일용 이미지 묘사.
4. 'backgroundPromptEn': 인물 없이 배경의 질감과 분위기만 강조한 묘사.
5. 'characterPromptEn': 인물의 외양, 표정, 의상을 극도로 상세하게 묘사.`,
});

export async function generateMVScenes(input: any) {
  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  const cleanLyrics = extractLyricsOnly(input.lyrics);
  
  const baseSceneCount = input.settings.calculation?.base || 10;
  const interval = parseInt(input.settings.interval || "8");

  if (!input.apiKey) {
    throw new Error("API 키가 유효하지 않습니다. 관리자 메뉴에서 키를 설정해주세요.");
  }

  // OpenAI 인증 오류 해결을 위해 환경 변수 강제 주입
  if (input.model === 'ChatGPT') {
    process.env.OPENAI_API_KEY = input.apiKey;
  }

  try {
    const {output} = await prompt({
      cleanLyrics,
      stylePrompt: input.stylePrompt,
      settings: input.settings,
      baseSceneCount: baseSceneCount,
      interval: interval
    }, {
      model: modelId,
      config: { 
        apiKey: input.apiKey,
        temperature: 0.7
      }
    });

    if (!output) throw new Error("AI 생성 데이터가 유효하지 않습니다.");
    return output;
  } catch (error: any) {
    console.error("MV Scene Flow Error:", error);
    throw new Error(error.message || "서버 통신 오류가 발생했습니다.");
  }
}
