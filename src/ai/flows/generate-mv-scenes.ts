'use server';

/**
 * @fileOverview 뮤직비디오 씬 프롬프트를 생성하는 AI 플로우입니다.
 * 타임아웃 방지 및 정확한 씬 개수 생성(Base + 3)을 보장합니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('씬 시작 시간 (MM:SS)'),
  scene: z.string().describe('장면 요약 (한글)'),
  promptKo: z.string().describe('미드저니용 한글 상세 프롬프트'),
  promptEn: z.string().describe('미드저니용 영문 상세 프롬프트 (최소 60단어 이상의 풍부한 묘사)'),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema),
  thumbnailPromptEn: z.string().describe('썸네일용 상세 영문 프롬프트'),
  thumbnailPromptKo: z.string().describe('썸네일용 한글 설명'),
  backgroundPromptEn: z.string().describe('배경 전용 상세 영문 프롬프트'),
  backgroundPromptKo: z.string().describe('배경 전용 한글 설명'),
  characterPromptEn: z.string().describe('인물 전용 상세 영문 프롬프트'),
  characterPromptKo: z.string().describe('인물 전용 한글 설명'),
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
  input: {schema: z.object({
    cleanLyrics: z.string(),
    stylePrompt: z.string(),
    settings: z.any(),
    sceneCount: z.number()
  })},
  output: {schema: GenerateMVScenesOutputSchema},
  prompt: `당신은 전문 뮤직비디오 감독이자 미드저니 프롬프트 엔지니어입니다.

[강력한 지시사항 - 절대 준수]
당신은 반드시 제공된 가사의 흐름에 따라 정확히 {{{sceneCount}}}개의 장면(scenes)을 생성해야 합니다. 
중간에 생략하거나 내용을 줄이지 마세요. 반드시 {{{sceneCount}}}개의 객체를 'scenes' 배열에 채우세요.

【곡 정보】
가사: {{{cleanLyrics}}}
스타일: {{{stylePrompt}}}

【MV 설정】
시대: {{{settings.era}}}, 국가: {{{settings.country}}}, 조명: {{{settings.lighting}}}, 카메라: {{{settings.cameraWork}}}, 분위기: {{{settings.mood}}}
장소: {{#if settings.locations}}{{#each settings.locations}}{{{this}}}, {{/each}}{{/if}}
인물: {{#if settings.characters}}{{#each settings.characters}}성별:{{gender}}, 연령:{{age}}, 스타일:{{style}}; {{/each}}{{/if}}

【생성 규칙】
1. 'scenes' 배열에 가사의 감정 선을 따라 정확히 {{{sceneCount}}}개의 장면을 설계하세요. (요청된 개수를 절대 누락하지 마세요)
2. 각 장면의 'promptEn'은 미드저니에 최적화된 60단어 이상의 아주 상세한 영문 묘사여야 합니다. 절대 공백으로 두지 마세요.
3. photorealistic, 8k, cinematic lighting, masterpiece 키워드를 필수로 포함하세요.
4. 별도로 다음 3대 핵심 영문 프롬프트를 반드시 생성하세요:
   - thumbnailPromptEn: 곡의 전체 감성을 상징하는 이미지.
   - backgroundPromptEn: 인물 없이 장소의 분위기만 극대화한 이미지.
   - characterPromptEn: 등장인물의 특징과 의상 디테일에 집중한 이미지.

결과는 반드시 유효한 JSON 형식이어야 합니다.`,
});

export async function generateMVScenes(input: any) {
  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  const cleanLyrics = extractLyricsOnly(input.lyrics);
  
  // 실제 씬 개수 계산 (Base)
  const min = parseInt(String(input.settings.durationMin || '0'), 10);
  const sec = parseInt(String(input.settings.durationSec || '0'), 10);
  const interval = parseInt(String(input.settings.interval || '8'), 10);
  const baseSceneCount = Math.ceil(((min * 60) + sec) / interval);

  try {
    if (input.model === 'ChatGPT' && input.apiKey) {
      process.env.OPENAI_API_KEY = input.apiKey;
    } else if (input.apiKey) {
      process.env.GEMINI_API_KEY = input.apiKey;
    }

    const {output} = await prompt({
      cleanLyrics,
      stylePrompt: input.stylePrompt,
      settings: input.settings,
      sceneCount: baseSceneCount
    }, {
      model: modelId,
      config: { 
        apiKey: input.apiKey,
        temperature: 0.7
      }
    });

    if (!output || !output.scenes) {
      throw new Error("AI failed to generate valid scene data.");
    }

    return output;
  } catch (error: any) {
    console.error("MV Scene Flow Error:", error);
    throw new Error(error.message || "Server timeout or communication error.");
  }
}