'use server';

/**
 * @fileOverview 뮤직비디오 씬 프롬프트를 생성하는 AI 플로우입니다.
 * 씬 누락 방지 및 정확한 갯수(Base + 3) 생성을 위해 로직을 강화했습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('씬 시작 시간 (MM:SS)'),
  scene: z.string().describe('장면 요약 (한글)'),
  promptKo: z.string().describe('미드저니용 한글 상세 프롬프트'),
  promptEn: z.string().describe('미드저니용 영문 상세 프롬프트 (60단어 이상)'),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema).describe('가사 기반 장면들'),
  thumbnailPromptEn: z.string().describe('썸네일용 상세 영문 프롬프트'),
  backgroundPromptEn: z.string().describe('배경 전용 상세 영문 프롬프트'),
  characterPromptEn: z.string().describe('인물 전용 상세 영문 프롬프트'),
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
      baseSceneCount: z.number()
    })
  },
  output: {schema: GenerateMVScenesOutputSchema},
  prompt: `당신은 전문 뮤직비디오 감독이자 미드저니 프롬프트 엔지니어입니다.

[절대 규칙: 반드시 준수]
1. 가사의 흐름에 맞게 정확히 **{{{baseSceneCount}}}개**의 장면을 'scenes' 배열에 생성하세요. 
2. 절대로 중간에 생략하거나 갯수를 줄이지 마세요.

【곡 정보】
가사: {{{cleanLyrics}}}
스타일: {{{stylePrompt}}}

【MV 설정】
시대: {{{settings.era}}}, 조명: {{{settings.lighting}}}, 카메라: {{{settings.cameraWork}}}, 분위기: {{{settings.mood}}}

【생성 규칙】
1. 'scenes' 배열에 정확히 {{{baseSceneCount}}}개의 객체를 채우세요.
2. 각 'promptEn'은 미드저니 최적화 60단어 이상의 영문 묘사여야 합니다. (photorealistic, 8k, cinematic lighting 포함)
3. 추가로 thumbnailPromptEn, backgroundPromptEn, characterPromptEn을 상세히 작성하세요. (이 3개는 scenes 배열 외에 별도 필드입니다.)`,
});

export async function generateMVScenes(input: any) {
  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  const cleanLyrics = extractLyricsOnly(input.lyrics);
  
  const min = parseInt(String(input.settings.durationMin || '0'), 10);
  const sec = parseInt(String(input.settings.durationSec || '0'), 10);
  const interval = parseInt(String(input.settings.interval || '8'), 10);
  const baseSceneCount = Math.ceil(((min * 60) + sec) / interval);

  if (!input.apiKey) {
    throw new Error("API 키가 유효하지 않습니다. 관리자 메뉴에서 키를 설정해주세요.");
  }

  try {
    const {output} = await prompt({
      cleanLyrics,
      stylePrompt: input.stylePrompt,
      settings: input.settings,
      baseSceneCount: baseSceneCount
    }, {
      model: modelId,
      config: { 
        apiKey: input.apiKey,
        temperature: 0.7
      }
    });

    if (!output) throw new Error("AI 생성 데이터가 유효하지 않습니다.");
    return output;
  } catch (error: any) {
    console.error("MV Scene Flow Error:", error);
    throw new Error(error.message || "서버 통신 오류가 발생했습니다.");
  }
}
