'use server';

/**
 * @fileOverview 가사와 MV 설정을 바탕으로 씬별 미드저니 프롬프트와 핵심 프롬프트 3종을 생성합니다.
 * 504 타임아웃 방지를 위해 응답 품질은 유지하면서 프롬프트 로직을 최적화한 버전입니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('씬 시작 시간 (MM:SS)'),
  scene: z.string().describe('장면 요약 (한글)'),
  promptKo: z.string().describe('미드저니용 한글 상세 프롬프트 (60단어 이상)'),
  promptEn: z.string().describe('미드저니용 영문 상세 프롬프트 (60단어 이상)'),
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
  prompt: `You are a professional MV director and Midjourney expert. 
Generate detailed image prompts based on the lyrics and settings.

【MUSIC INFO】
Lyrics: {{{cleanLyrics}}}
Style: {{{stylePrompt}}}

【MV SETTINGS】
Era: {{{settings.era}}}, Country: {{{settings.country}}}, Lighting: {{{settings.lighting}}}, Camera: {{{settings.cameraWork}}}, Mood: {{{settings.mood}}}
Locations: {{#if settings.locations}}{{#each settings.locations}}{{{this}}}, {{/each}}{{/if}}
Characters: {{#if settings.characters}}{{#each settings.characters}}Person(gender:{{gender}}, age:{{age}}, style:{{style}}), {{/each}}{{/if}}

【REQUIRED OUTPUT】
1. Generate exactly {{{sceneCount}}} chronological scenes for the timeline.
2. Each 'promptEn' must be a detailed Midjourney prompt (60+ words): "photorealistic, 8k, cinematic lighting, hyper-detailed, etc."
3. Each 'promptKo' is the Korean translation of 'promptEn'.
4. Also generate 3 Core Prompts:
   - thumbnailPrompt: A striking hero image representing the song's soul.
   - backgroundPrompt: Atmospheric location-only shot (no people).
   - characterPrompt: Detailed portrait focusing on the main character's style and emotion.

Output MUST be a pure JSON object matching the schema. No extra text.`,
});

export async function generateMVScenes(input: any) {
  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  
  const cleanLyrics = extractLyricsOnly(input.lyrics);
  const min = Number(input.settings.durationMin) || 0;
  const sec = Number(input.settings.durationSec) || 0;
  const interval = Number(input.settings.interval) || 8;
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
      throw new Error("AI가 유효한 데이터를 생성하지 못했습니다. 응답 형식을 확인해 주세요.");
    }

    return output;
  } catch (error: any) {
    console.error("MV Scene Flow Error:", error);
    // 504 Timeout 방지를 위한 간단한 안내
    if (error.message?.includes('timeout') || error.message?.includes('504')) {
      throw new Error("생성 시간이 너무 길어져 타임아웃이 발생했습니다. 씬 간격을 늘리거나 가사 길이를 조정해 주세요.");
    }
    throw new Error(error.message || "서버 응답 오류가 발생했습니다. 설정을 확인하고 다시 시도해 주세요.");
  }
}
