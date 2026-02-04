'use server';

/**
 * @fileOverview 뮤직비디오 씬 프롬프트를 생성하는 AI 플로우입니다.
 * 타임아웃을 방지하고 요청한 씬 개수를 정확히 생성하도록 최적화되었습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('씬 시작 시간 (MM:SS)'),
  scene: z.string().describe('장면 요약 (한글)'),
  promptKo: z.string().describe('미드저니용 한글 상세 프롬프트'),
  promptEn: z.string().describe('미드저니용 영문 상세 프롬프트 (반드시 영문으로 60단어 이상 작성)'),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema),
  thumbnailPromptEn: z.string().describe('전체 컨셉을 담은 썸네일용 영문 프롬프트'),
  thumbnailPromptKo: z.string().describe('썸네일용 한글 프롬프트'),
  backgroundPromptEn: z.string().describe('장소의 분위기를 극대화한 배경 전용 영문 프롬프트'),
  backgroundPromptKo: z.string().describe('배경 전용 한글 프롬프트'),
  characterPromptEn: z.string().describe('등장인물의 특징을 살린 인물 전용 영문 프롬프트'),
  characterPromptKo: z.string().describe('인물 전용 한글 프롬프트'),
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
  prompt: `당신은 전문 뮤직비디오 감독이자 미드저니 프롬프트 엔지니어입니다. 제공된 가사와 설정을 분석하여 완벽한 시각적 타임라인을 설계하세요.

중요: 당신은 반드시 가사의 흐름에 따라 정확히 {{{sceneCount}}}개의 장면(scenes)을 순서대로 생성해야 합니다. 
생략하거나 중간에 멈추지 마세요. 각 씬의 'promptEn'은 미드저니 최적화 상세 영문 프롬프트(60단어 이상)여야 합니다.

【곡 정보】
가사: {{{cleanLyrics}}}
스타일: {{{stylePrompt}}}

【MV 상세 설정】
시대: {{{settings.era}}}, 국가: {{{settings.country}}}, 조명: {{{settings.lighting}}}, 카메라: {{{settings.cameraWork}}}, 분위기: {{{settings.mood}}}
장소 목록: {{#if settings.locations}}{{#each settings.locations}}{{{this}}}, {{/each}}{{/if}}
등장인물: {{#if settings.characters}}{{#each settings.characters}}성별:{{gender}}, 연령:{{age}}, 스타일:{{style}}; {{/each}}{{/if}}

【생성 요구사항】
1. 'scenes' 배열에 정확히 {{{sceneCount}}}개의 객체를 포함하세요. (매우 중요, 10개에서 멈추지 말고 끝까지 생성하세요)
2. 각 씬의 'promptEn'에는 "photorealistic, 8k, cinematic lighting, unreal engine 5, masterwork"와 같은 고화질 키워드를 포함하세요.
3. 씬 타임라인 외에 다음 3대 핵심 프롬프트를 별도로 생성하세요:
   - thumbnailPrompt: 곡의 전체 감성을 상징하는 강렬한 썸네일용.
   - backgroundPrompt: 인물 없이 장소의 공간감과 분위기에만 집중한 배경용.
   - characterPrompt: 등장인물의 외모, 표정, 의상 등 디테일에 집중한 인물용.

결과는 반드시 유효한 JSON 형식이어야 하며, 모든 필드를 풍부하게 채우세요.`,
});

export async function generateMVScenes(input: any) {
  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  
  const cleanLyrics = extractLyricsOnly(input.lyrics);
  const min = parseInt(String(input.settings.durationMin || '0'), 10);
  const sec = parseInt(String(input.settings.durationSec || '0'), 10);
  const interval = parseInt(String(input.settings.interval || '8'), 10);
  const totalSeconds = (min * 60) + sec;
  const baseSceneCount = Math.ceil(totalSeconds / interval);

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
      throw new Error("AI가 유효한 데이터를 생성하지 못했습니다. 다시 시도해 주세요.");
    }

    return output;
  } catch (error: any) {
    console.error("MV Scene Flow Error:", error);
    throw new Error(error.message || "서버 응답 오류가 발생했습니다. (데이터량이 많아 타임아웃되었을 수 있습니다.)");
  }
}
