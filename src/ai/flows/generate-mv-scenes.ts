'use server';

/**
 * @fileOverview 뮤직비디오 씬 프롬프트를 생성하는 고부하 AI 플로우입니다.
 * 대규모 데이터(32개 이상의 씬) 생성 시 응답 누락 및 타임아웃을 방지하기 위해 최적화되었습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('0:00-0:08 형식'),
  scene: z.string().describe('장면 요약(한글)'),
  promptKo: z.string().describe('상세 묘사(한글)'),
  promptEn: z.string().describe('Midjourney 상세 프롬프트(영어)'),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema).describe('가사 흐름에 따른 장면 배열'),
  thumbnailPromptEn: z.string().describe('썸네일용 영어 프롬프트'),
  backgroundPromptEn: z.string().describe('배경용 영어 프롬프트'),
  characterPromptEn: z.string().describe('인물용 영어 프롬프트'),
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
  prompt: `당신은 전문 MV 감독이자 미드저니 프롬프트 전문가입니다.

[시스템 긴급 지시: 데이터 무결성 보장]
1. 가사 전체를 분석하여 **정확히 {{sceneCount}}개**의 장면 배열을 생성하세요.
2. **중요: 데이터 양이 많으므로 절대 중간에 생략(etc, ...)하거나 20개 내외에서 멈추지 마세요.**
3. 0:00부터 {{interval}}초 간격으로 끝까지 모든 구간을 채워야 합니다.
4. 모든 프롬프트는 8k, Photorealistic, Unreal Engine 5 키워드를 포함한 실사 스타일로 작성하세요.
5. 인물 수({{settings.characterCount}}명)와 시대({{settings.era}}), 분위기({{settings.mood}})의 일관성을 철저히 유지하세요.

【곡 및 가사 정보】
가사: {{{cleanLyrics}}}
스타일: {{{stylePrompt}}}

【비주얼 설정】
시대: {{settings.era}}, 국가: {{settings.country}}, 조명: {{settings.lighting}}, 분위기: {{settings.mood}}

반드시 요청한 {{sceneCount}}개의 JSON 데이터를 끝까지 완벽하게 반환하세요.`,
});

export async function generateMVScenes(input: any) {
  if (!input.apiKey) throw new Error("API 키가 누락되었습니다.");

  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  
  // API 인증 강제 주입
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
        maxOutputTokens: 8192 // 대규모 씬 생성을 위해 출력 토큰 최대화
      }
    });

    if (!output || !output.scenes || output.scenes.length === 0) {
      throw new Error("AI가 장면을 생성하지 못했습니다. 다시 시도해 주세요.");
    }

    return output;
  } catch (error: any) {
    console.error("MV Server Action Error:", error);
    throw new Error(error.message || "서버 응답 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
  }
}
