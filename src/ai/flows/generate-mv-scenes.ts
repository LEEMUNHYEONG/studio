'use server';

/**
 * @fileOverview 뮤직비디오 씬 프롬프트를 생성하는 AI 플로우입니다.
 * 타임아웃을 방지하기 위해 생성 로직과 프롬프트를 대폭 최적화했습니다.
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
  prompt: `당신은 전문 MV 감독이자 미드저니 전문가입니다. 가사를 분석하여 뮤직비디오용 이미지 생성 프롬프트를 생성하세요. 

중요: 출력은 반드시 순수 JSON 객체여야 하며, 타임아웃 방지를 위해 핵심 데이터 위주로 신속하게 응답하세요.
'promptEn' 필드는 절대 공백이어서는 안 되며, 미드저니 최적화 상세 영문 프롬프트(60단어 내외)를 작성하세요.

【곡 정보】
가사: {{{cleanLyrics}}}
스타일: {{{stylePrompt}}}

【MV 상세 설정】
시대: {{{settings.era}}}, 국가: {{{settings.country}}}, 조명: {{{settings.lighting}}}, 카메라: {{{settings.cameraWork}}}, 분위기: {{{settings.mood}}}
장소 목록: {{#if settings.locations}}{{#each settings.locations}}{{{this}}}, {{/each}}{{/if}}
등장인물: {{#if settings.characters}}{{#each settings.characters}}성별:{{gender}}, 연령:{{age}}, 스타일:{{style}}; {{/each}}{{/if}}

【생성 요구사항】
1. 가사의 흐름에 따라 정확히 {{{sceneCount}}}개의 장면(scenes)을 순서대로 생성하세요.
2. 각 씬마다 'promptEn'은 미드저니 최적화 상세 영문 프롬프트(60단어 이상)를, 'promptKo'는 그에 대한 상세 한글 해석을 작성하세요.
3. 영문 프롬프트에는 반드시 다음 고품질 키워드를 포함하세요: "photorealistic, 8k, cinematic lighting, hyper-detailed, unreal engine 5, masterwork".
4. 마지막으로 다음 3대 핵심 프롬프트를 별도로 생성하세요:
   - thumbnailPrompt: 곡의 영혼을 담은 썸네일용.
   - backgroundPrompt: 인물 없이 장소의 분위기만 극대화한 배경용.
   - characterPrompt: 인물의 감정과 특징에 집중한 인물 상세용.`,
});

export async function generateMVScenes(input: any) {
  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  
  const cleanLyrics = extractLyricsOnly(input.lyrics);
  const min = parseInt(input.settings.durationMin || '0', 10);
  const sec = parseInt(input.settings.durationSec || '0', 10);
  const interval = parseInt(input.settings.interval || '8', 10);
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
    throw new Error(error.message || "서버 응답 오류가 발생했습니다. (타임아웃 가능성)");
  }
}