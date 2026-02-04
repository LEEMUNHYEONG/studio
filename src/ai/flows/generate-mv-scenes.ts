
'use server';

/**
 * @fileOverview 가사와 MV 설정을 바탕으로 씬별 미드저니 프롬프트와 핵심 프롬프트 3종을 생성합니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('씬이 시작되는 시간 (00:00)'),
  scene: z.string().describe('장면 요약 및 시놉시스 (한글)'),
  promptKo: z.string().describe('미드저니용 한글 상세 프롬프트 (약 60단어 이상)'),
  promptEn: z.string().describe('미드저니용 영문 상세 프롬프트 (약 60단어 이상)'),
  location: z.string().optional(),
  characterAction: z.string().optional(),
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
    sceneCount: z.number(),
    interval: z.number()
  })},
  output: {schema: GenerateMVScenesOutputSchema},
  prompt: `당신은 전문 MV 디렉터이자 미드저니 프롬프트 엔지니어입니다. 다음 가사와 설정을 분석하여 Midjourney 이미지 생성을 위한 고품질 프롬프트를 생성하세요.

【음악 정보】
가사: {{{cleanLyrics}}}
스타일: {{{stylePrompt}}}

【MV 설정】
시대: {{{settings.era}}}, 국가: {{{settings.country}}}, 조명: {{{settings.lighting}}}, 카메라: {{{settings.cameraWork}}}, 분위기: {{{settings.mood}}}
{{#if settings.locations}}선호장소: {{#each settings.locations}}{{{this}}}, {{/each}}{{/if}}
{{#if settings.characters}}인물상세: {{#each settings.characters}}인물{{@index}}({{gender}},{{age}},{{race}},{{style}}), {{/each}}{{/if}}
기타: {{{settings.customSettings}}}

【생성 요청】
1. **정확히 {{{sceneCount}}}개의 씬**을 시간 순서(간격: {{{interval}}}초)대로 설계하세요. (절대 생략 금지)
2. 각 씬의 'promptEn'과 'promptKo'는 미드저니 품질 키워드(photorealistic, 8k, cinematic lighting, highly detailed 등)를 포함하여 **60단어 이상의 매우 구체적인 묘사**를 포함해야 합니다.
3. 추가로 다음 3가지 핵심 프롬프트를 생성하세요:
   - **thumbnailPrompt**: 곡의 전체 주제를 상징하는 강렬한 이미지.
   - **backgroundPrompt**: 인물 없이 장소의 감성만 강조한 이미지.
   - **characterPrompt**: 설정된 인물의 외모와 분위기를 가장 잘 보여주는 포트레이트.

4. 모든 영문 프롬프트는 미드저니에서 최상의 결과를 낼 수 있도록 예술적이고 기술적인 단어를 사용하세요.
5. 순수 JSON 형식으로만 응답하세요.`,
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

    // 씬 개수가 부족할 경우 로그 남기기 (디버깅용)
    console.log(`Requested: ${sceneCount}, Generated: ${output.scenes.length}`);

    return output;
  } catch (error: any) {
    console.error("MV Scene Flow Error:", error);
    throw new Error(error.message || "서버 응답 오류가 발생했습니다. 설정을 조정하거나 잠시 후 다시 시도해 주세요.");
  }
}
