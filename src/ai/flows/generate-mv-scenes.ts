'use server';

/**
 * @fileOverview 뮤직비디오 씬 및 핵심 에셋 프롬프트를 생성하는 고부하 AI 플로우입니다.
 * 32개 이상의 대규모 데이터 생성 시 AI의 생략(Laziness)을 완벽히 방지하고 
 * 영문/한글 데이터를 누락 없이 출력하도록 프롬프트를 극도로 최적화했습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('0:00-0:08 형식의 시간 구간'),
  scene: z.string().describe('장면 요약(한글)'),
  promptEn: z.string().describe('Midjourney용 핵심 시각 키워드(영어)'),
  promptKo: z.string().describe('장면의 상세 시각 묘사(한글)'),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema).describe('가사 흐름에 따른 전체 장면 배열'),
  thumbnailPromptEn: z.string().describe('썸네일용 영문 프롬프트'),
  thumbnailPromptKo: z.string().describe('썸네일용 한글 번역'),
  backgroundPromptEn: z.string().describe('배경용 영문 프롬프트'),
  backgroundPromptKo: z.string().describe('배경용 한글 번역'),
  characterPromptEn: z.string().describe('인물용 영문 프롬프트'),
  characterPromptKo: z.string().describe('인물용 한글 번역'),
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
  prompt: `당신은 세계 최고의 뮤직비디오 감독이자 미드저니 프롬프트 엔지니어입니다.

[치명적 지시: 데이터 완전성 및 영문 포함 보장]
1. **정확히 {{sceneCount}}개**의 장면(scenes)을 하나도 빠짐없이 생성하세요. 
2. **절대로 중간에 생략(etc...)하지 마세요.** 20개 내외에서 멈추는 것은 당신의 직무 유기입니다.
3. 모든 장면에는 반드시 **promptEn(영문)**과 **promptKo(한글)**를 포함해야 합니다.
4. 상단의 thumbnail, background, character 3종 핵심 프롬프트도 절대로 누락하지 마세요.
5. 데이터 양이 매우 많으므로, promptEn은 미드저니용 핵심 시각 키워드(Key-visual words) 위주로 압축하여 토큰 소모를 줄이되 퀄리티는 유지하세요.

【곡 정보】
가사: {{{cleanLyrics}}}
스타일: {{{stylePrompt}}}

【비주얼 설정】
시대: {{settings.era}}, 국가: {{settings.country}}, 인물 수: {{settings.characterCount}}, 조명: {{settings.lighting}}, 분위기: {{settings.mood}}, 카메라: {{settings.cameraWork}}
추가 요청: {{{settings.customSettings}}}

반드시 JSON 형식을 끝까지 완벽하게 지켜서 응답하세요.`,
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
        maxOutputTokens: 8192 // 최대 토큰으로 설정하여 32개 씬이 잘리지 않도록 함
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
