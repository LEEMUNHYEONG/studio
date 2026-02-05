'use server';

/**
 * @fileOverview 뮤직비디오 씬 및 핵심 에셋 프롬프트를 생성하는 고부하 AI 플로우입니다.
 * 32개 이상의 대규모 씬 생성 시 AI의 생략(Laziness)을 방지하고 한글 번역본을 포함하도록 최적화되었습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('0:00-0:08 형식의 시간 구간'),
  scene: z.string().describe('장면 요약(한글)'),
  promptKo: z.string().describe('상세 시각 묘사(한글 번역본)'),
  promptEn: z.string().describe('Midjourney용 상세 시각 프롬프트(영어)'),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema).describe('가사 흐름에 따른 전체 장면 배열'),
  thumbnailPromptEn: z.string().describe('썸네일용 영문 프롬프트'),
  thumbnailPromptKo: z.string().describe('썸네일용 한글 번역본'),
  backgroundPromptEn: z.string().describe('배경용 영문 프롬프트'),
  backgroundPromptKo: z.string().describe('배경용 한글 번역본'),
  characterPromptEn: z.string().describe('인물용 영문 프롬프트'),
  characterPromptKo: z.string().describe('인물용 한글 번역본'),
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
      sceneCount: z.number(),
      interval: z.number()
    })
  },
  output: {schema: GenerateMVScenesOutputSchema},
  prompt: `당신은 전문 뮤직비디오 감독이자 미드저니(Midjourney) 프롬프트 전문가입니다.

[치명적 지시: 데이터 완전성 보장]
1. 당신은 가사를 분석하여 **정확히 {{sceneCount}}개**의 장면(scenes)을 생성해야 합니다.
2. **중요: 절대로 20개 내외에서 멈추거나 생략(etc...)하지 마세요. 끝까지 {{sceneCount}}개를 채우는 것이 당신의 최우선 임무입니다.**
3. 데이터 양이 많으므로 미사여구를 줄이고, 각 장면의 시각적 핵심 정보와 미드저니 프롬프트 작성에 집중하세요.
4. 모든 영문 프롬프트는 8k, Photorealistic, Cinematic, Unreal Engine 5 키워드를 포함하세요.
5. 각 영문 프롬프트에 대응하는 **정확한 한글 번역본**을 함께 제공하세요.

【곡 정보】
가사: {{{cleanLyrics}}}
음악 스타일: {{{stylePrompt}}}

【비주얼 설정】
시대: {{settings.era}}, 국가: {{settings.country}}, 인물 수: {{settings.characterCount}}, 조명: {{settings.lighting}}, 분위기: {{settings.mood}}, 카메라: {{settings.cameraWork}}
추가 요청: {{{settings.customSettings}}}

반드시 {{sceneCount}}개의 장면을 포함한 JSON 데이터를 끝까지 완벽하게 반환하세요.`,
});

export async function generateMVScenes(input: any) {
  if (!input.apiKey) throw new Error("API 키가 누락되었습니다.");

  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  
  if (input.model === 'ChatGPT') {
    process.env.OPENAI_API_KEY = input.apiKey;
  } else {
    process.env.GOOGLE_GENAI_API_KEY = input.apiKey;
  }

  const cleanLyrics = extractLyricsOnly(input.lyrics);

  try {
    const {output} = await prompt({
      cleanLyrics,
      stylePrompt: input.stylePrompt,
      settings: input.settings,
      sceneCount: input.sceneCount,
      interval: input.interval
    }, {
      model: modelId,
      config: { 
        apiKey: input.apiKey,
        temperature: 0.7,
        maxOutputTokens: 8192 // 대규모 데이터 출력을 위해 토큰 최대화
      }
    });

    if (!output || !output.scenes || output.scenes.length === 0) {
      throw new Error("AI가 장면 생성에 실패했습니다. 다시 시도해 주세요.");
    }

    return output;
  } catch (error: any) {
    console.error("MV AI Error:", error);
    throw new Error(error.message || "서버 응답 오류가 발생했습니다.");
  }
}
