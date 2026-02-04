'use server';

/**
 * @fileOverview 가사와 MV 설정을 바탕으로 씬별 미드저니 프롬프트를 생성하는 AI 플로우.
 * 효율적인 프롬프트 구성을 통해 생성 속도를 높이고 타임아웃을 방지합니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('씬이 시작되는 시간 (00:00)'),
  lyrics: z.string().optional().describe('해당 구간의 가사'),
  emotion: z.string().optional().describe('해당 구간의 감정'),
  location: z.string().describe('장소 설명 (English)'),
  characterAction: z.string().describe('인물 동작 (English)'),
  mood: z.string().optional().describe('분위기'),
  lighting: z.string().optional().describe('조명'),
  cameraWork: z.string().optional().describe('카메라 워크'),
  promptKo: z.string().describe('미드저니용 한글 상세 프롬프트 (약 40~50단어)'),
  promptEn: z.string().describe('미드저니용 영문 상세 프롬프트 (약 40~50단어)'),
});

const GenerateMVScenesInputSchema = z.object({
  lyrics: z.string(),
  stylePrompt: z.string(),
  settings: z.object({
    durationMin: z.string().optional(),
    durationSec: z.string().optional(),
    interval: z.string().optional(),
    era: z.string().optional(),
    country: z.string().optional(),
    locations: z.array(z.string()).optional(),
    characterCount: z.string().optional(),
    characters: z.array(z.object({
      gender: z.string(),
      age: z.string(),
      race: z.string(),
      style: z.string(),
    })).optional(),
    lighting: z.string().optional(),
    cameraWork: z.string().optional(),
    mood: z.string().optional(),
    customSettings: z.string().optional(),
  }),
  apiKey: z.string().optional(),
  model: z.enum(['Gemini', 'ChatGPT']).optional(),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema),
});

function extractLyricsOnly(lyrics: string) {
  if (!lyrics) return '';
  return lyrics
    .split('\n')
    .filter(line => !line.trim().startsWith('[') || !line.trim().endsWith(']'))
    .join('\n')
    .trim();
}

function ensureSceneDiversity(scenes: any[]) {
  const usedLocations = new Set();
  const locationAlternatives: Record<string, string[]> = {
    '도시 거리': ['도시 야경', '도시 공원', '도시 카페'],
    '도시 야경': ['도시 거리', '옥상', '야경 전망대'],
    '해변': ['강변', '호수', '바다 전망대'],
    '숲': ['공원', '정원', '나무 아래'],
  };

  return scenes.map((scene, index) => {
    const loc = scene.location || '';
    if (usedLocations.has(loc) && index > 0) {
      const alternatives = locationAlternatives[loc] || [];
      const available = alternatives.filter(alt => !usedLocations.has(alt));
      if (available.length > 0) {
        scene.location = available[0];
      }
    }
    usedLocations.add(scene.location);
    return scene;
  });
}

const prompt = ai.definePrompt({
  name: 'generateMVScenesPrompt',
  input: {schema: z.object({
    cleanLyrics: z.string(),
    stylePrompt: z.string(),
    settings: z.any(),
    sceneCount: z.number(),
    interval: z.number()
  })},
  output: {schema: GenerateMVScenesOutputSchema},
  prompt: `당신은 전문 MV 디렉터입니다. 다음 가사와 설정을 분석하여 Midjourney 이미지 생성을 위한 {{{sceneCount}}}개의 씬을 설계하세요.

【음악 정보】
가사: {{{cleanLyrics}}}
스타일: {{{stylePrompt}}}

【MV 설정】
시대: {{{settings.era}}}, 국가: {{{settings.country}}}, 조명: {{{settings.lighting}}}, 카메라: {{{settings.cameraWork}}}
{{#if settings.locations}}선호장소: {{#each settings.locations}}{{{this}}}, {{/each}}{{/if}}
{{#if settings.characters}}인물상세: {{#each settings.characters}}인물{{@index}}({{gender}},{{age}},{{race}},{{style}}), {{/each}}{{/if}}
기타: {{{settings.customSettings}}}

【지침】
1. 정확히 {{{sceneCount}}}개의 씬을 시간 순서(간격: {{{interval}}}초)대로 생성하세요.
2. 각 씬은 가사의 감정과 서사를 시각적으로 구체화해야 합니다.
3. promptKo/promptEn에는 미드저니 품질 키워드(photorealistic, 8k, cinematic lighting 등)를 포함하되, 생성 시간 단축을 위해 핵심 묘사 위주로 작성하세요.
4. 순수 JSON 배열만 반환하세요.`,
});

export async function generateMVScenes(input: z.infer<typeof GenerateMVScenesInputSchema>) {
  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  
  const cleanLyrics = extractLyricsOnly(input.lyrics);
  const totalSeconds = (parseInt(input.settings.durationMin || "0") * 60) + parseInt(input.settings.durationSec || "0");
  const interval = parseInt(input.settings.interval || "8");
  const sceneCount = Math.ceil(totalSeconds / interval);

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
      sceneCount,
      interval
    }, {
      model: modelId,
      config: { 
        apiKey: input.apiKey,
        temperature: 0.7
      }
    });

    if (!output || !output.scenes) {
      throw new Error("AI가 씬 데이터를 생성하지 못했습니다.");
    }

    const diverseScenes = ensureSceneDiversity(output.scenes);
    return { scenes: diverseScenes };
  } catch (error: any) {
    console.error("MV Scene Flow Error:", error);
    throw new Error(error.message || "서버 응답 오류가 발생했습니다. 설정을 조정하거나 잠시 후 다시 시도해 주세요.");
  }
}