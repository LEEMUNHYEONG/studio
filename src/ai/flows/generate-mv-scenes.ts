'use server';

/**
 * @fileOverview 가사와 MV 설정을 바탕으로 씬별 미드저니 프롬프트와 핵심 프롬프트 3종을 생성합니다.
 * 서버 타임아웃 방지를 위한 최적화 및 JSON 파싱 안정성 강화 버전.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('씬 시작 시간 (00:00)'),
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
    sceneCount: z.number(),
    interval: z.number()
  })},
  output: {schema: GenerateMVScenesOutputSchema},
  prompt: `You are a professional MV director and Midjourney prompt engineer.
Analyze the lyrics and settings to generate high-quality image prompts.

【MUSIC INFO】
Lyrics: {{{cleanLyrics}}}
Style: {{{stylePrompt}}}

【MV SETTINGS】
Era: {{{settings.era}}}, Country: {{{settings.country}}}, Lighting: {{{settings.lighting}}}, Camera: {{{settings.cameraWork}}}, Mood: {{{settings.mood}}}
Locations: {{#each settings.locations}}{{{this}}}, {{/each}}
Characters: {{#each settings.characters}}Person(gender:{{gender}}, age:{{age}}, style:{{style}}), {{/each}}
Others: {{{settings.customSettings}}}

【REQUEST】
1. Generate EXACTLY {{{sceneCount}}} scenes in chronological order ({{{interval}}}s intervals).
2. Each 'promptEn' must be a detailed Midjourney prompt (60+ words) including quality keywords: photorealistic, 8k, cinematic lighting, highly detailed.
3. Also generate 3 CORE prompts:
   - thumbnailPrompt: Striking image representing the whole song.
   - backgroundPrompt: Artistic location-only image (no people).
   - characterPrompt: Best portrait showing the character's look.
4. Output MUST be pure JSON matching the schema. NO extra text.`,
});

export async function generateMVScenes(input: any) {
  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  
  const cleanLyrics = extractLyricsOnly(input.lyrics);
  const totalSeconds = (parseInt(input.settings.durationMin || "0") * 60) + parseInt(input.settings.durationSec || "0");
  const interval = parseInt(input.settings.interval || "8");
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
      sceneCount: baseSceneCount,
      interval
    }, {
      model: modelId,
      config: { 
        apiKey: input.apiKey,
        temperature: 0.7
      }
    });

    if (!output || !output.scenes) {
      throw new Error("AI가 유효한 씬 데이터를 생성하지 못했습니다.");
    }

    return output;
  } catch (error: any) {
    console.error("MV Scene Flow Error:", error);
    throw new Error(error.message || "서버 응답 오류가 발생했습니다. 생성을 다시 시도해 주세요.");
  }
}
