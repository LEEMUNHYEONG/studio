
'use server';

/**
 * @fileOverview 가사와 MV 설정을 바탕으로 씬별 미드저니 프롬프트를 생성하는 AI 플로우.
 * Gemini 2.0 Flash를 사용하여 씬을 설계하고 필요시 번역 로직을 수행합니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('씬이 시작되는 시간 (00:00)'),
  lyrics: z.string().optional().describe('해당 구간의 가사'),
  emotion: z.string().optional().describe('해당 구간의 감정'),
  location: z.string().describe('장소 설명 (영문 20단어 이상)'),
  characterAction: z.string().describe('인물 동작 (영문 15단어 이상)'),
  mood: z.string().optional().describe('분위기'),
  lighting: z.string().optional().describe('조명'),
  cameraWork: z.string().optional().describe('카메라 워크'),
  promptKo: z.string().describe('미드저니용 한글 상세 프롬프트 (60단어 이상)'),
  promptEn: z.string().describe('미드저니용 영문 상세 프롬프트 (60단어 이상)'),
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

/**
 * 씬 중복 배경 보정 로직
 */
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
  prompt: `당신은 전문 뮤직비디오 디렉터이자 미드저니(Midjourney) 프롬프트 전문가입니다. 제공된 가사와 MV 설정을 바탕으로 씬별 상세 프롬프트를 생성하세요.

【가사】
{{{cleanLyrics}}}

【음악 스타일】
{{{stylePrompt}}}

【MV 설정】
- 시대: {{{settings.era}}}
- 국가/지역: {{{settings.country}}}
- 선호 장소: {{#each settings.locations}}{{{this}}}, {{/each}}
- 인물 수: {{{settings.characterCount}}}
- 인물 상세:
{{#each settings.characters}}
  인물 {{@index}}: {{gender}}, {{age}}, {{race}}, 스타일: {{style}}
{{/each}}
- 조명: {{{settings.lighting}}}
- camera: {{{settings.cameraWork}}}
- 분위기: {{{settings.mood}}}
- 수기 설정: {{{settings.customSettings}}}

【생성 규칙】
1. 가사의 흐름을 분석하여 정확히 {{{sceneCount}}}개의 씬을 생성하세요. (간격: {{{interval}}}초 단위)
2. 각 씬마다 다음 필드를 포함하는 JSON 배열을 반환하세요: time, lyrics, emotion, location, characterAction, mood, lighting, cameraWork, promptKo, promptEn.
3. location: 가사 기반 20단어 이상 영어.
4. characterAction: 가사 기반 15단어 이상 영어.
5. promptKo: 가사+장면 종합, 60단어 이상 한글, 미드저니 고화질 실사 키워드(photorealistic, 8k, highly detailed 등) 포함.
6. promptEn: promptKo의 영문 번역, 60단어 이상, 동일 품질 키워드 포함.
7. 씬 간의 배경이 너무 반복되지 않도록 다양성을 확보하세요.`,
});

export async function generateMVScenes(input: z.infer<typeof GenerateMVScenesInputSchema>) {
  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  
  const cleanLyrics = extractLyricsOnly(input.lyrics);
  const totalSeconds = (parseInt(input.settings.durationMin || "0") * 60) + parseInt(input.settings.durationSec || "0");
  const interval = parseInt(input.settings.interval || "8");
  const sceneCount = Math.ceil(totalSeconds / interval);

  try {
    // OpenAI 모델인 경우 API 키 명시적 주입
    if (input.model === 'ChatGPT' && input.apiKey) {
      process.env.OPENAI_API_KEY = input.apiKey;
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
        temperature: 0.8
      }
    });

    if (!output || !output.scenes) {
      throw new Error("씬 생성 결과가 없습니다.");
    }

    const diverseScenes = ensureSceneDiversity(output.scenes);
    return { scenes: diverseScenes };
  } catch (error: any) {
    console.error("MV Scene Generation Error:", error);
    // 504/500 에러를 방지하기 위해 구체적인 오류 메시지 반환
    throw new Error(error.message || "MV 씬 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
  }
}
