'use server';

/**
 * @fileOverview Gemini 2.0-flash 고정 모델을 사용하여 초정밀 MV 씬 및 에셋 프롬프트를 생성합니다.
 * 설정값(Configuration), 전체 가사 서사, 각 장면의 가사 맥락을 100% 통합합니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('0:00-0:08 형식의 시간 구간'),
  scene: z.string().describe('장면 요약(한글)'),
  promptEn: z.string().describe('미드저니용 초정밀 영문 시각 프롬프트 (설정값 및 가사 반영)'),
  promptKo: z.string().describe('장면의 상세 시각 묘사 한글 번역'),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema).describe('가사 흐름에 따른 전체 장면 배열'),
  thumbnailPromptEn: z.string().describe('썸네일용 초정밀 영문 프롬프트'),
  thumbnailPromptKo: z.string().describe('썸네일용 상세 한글 묘사'),
  backgroundPromptEn: z.string().describe('배경용 초정밀 영문 프롬프트'),
  backgroundPromptKo: z.string().describe('배경용 상세 한글 묘사'),
  characterPromptEn: z.string().describe('인물용 초정밀 영문 프롬프트'),
  characterPromptKo: z.string().describe('인물용 상세 한글 묘사'),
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
    })
  },
  output: {schema: GenerateMVScenesOutputSchema},
  prompt: `당신은 세계 최고의 뮤직비디오 감독이자 미드저니 프롬프트 전문가입니다. 
Gemini 2.0 Flash 엔진을 사용하여 **정확히 {{sceneCount}}개**의 장면과 핵심 에셋 3종을 생성하세요.

[중요: 누락 방지 지침]
- 반드시 1번부터 {{sceneCount}}번까지 배열을 가득 채워야 합니다. 중간에 생략(etc...)하는 것은 시스템 오류입니다.
- 데이터가 많으므로 영문 프롬프트는 핵심 키워드(Midjourney 6.1 최적화) 위주로 압축하되 매우 상세하게 작성하세요.

【비주얼 가이드라인 (반드시 모든 프롬프트에 반영)】
- 시대: {{settings.era}}, 국가: {{settings.country}}, 인물 수: {{settings.characterCount}}명
- 조명: {{settings.lighting}}, 분위기: {{settings.mood}}, 카메라워크: {{settings.cameraWork}}
- 상세 요청: {{{settings.customSettings}}}

【가사 서사 및 맥락】
전체 가사:
{{{cleanLyrics}}}

생성 규칙:
1. scenes: 가사 전체를 {{sceneCount}}개 구간으로 나누어 서사 흐름에 맞게 배치하세요.
2. promptEn: 설정값과 해당 구간의 가사 맥락이 녹아든 미드저니용 영문 실사 프롬프트를 작성하세요 (8K, Photorealistic, Cinematic 등 포함).
3. 썸네일, 배경, 인물용 핵심 에셋 3종도 설정값에 맞춰 영문/한글 쌍으로 생성하세요.`,
});

export async function generateMVScenes(input: any) {
  const apiKey = input.apiKey;
  if (!apiKey) throw new Error("API 키가 누락되었습니다.");

  // 대규모 처리를 위해 Gemini 2.0 Flash로 엔진 고정
  const modelId = 'googleai/gemini-2.0-flash';
  process.env.GOOGLE_GENAI_API_KEY = apiKey;

  const cleanLyrics = extractLyricsOnly(input.lyrics);

  try {
    const {output} = await prompt({
      cleanLyrics,
      stylePrompt: input.stylePrompt,
      settings: input.settings,
      sceneCount: input.sceneCount,
    }, {
      model: modelId,
      config: { 
        apiKey: apiKey,
        temperature: 0.7,
        maxOutputTokens: 8192 
      }
    });

    if (!output || !output.scenes || output.scenes.length === 0) {
      throw new Error("AI가 장면 생성에 실패했습니다.");
    }

    return output;
  } catch (error: any) {
    console.error("MV AI Error:", error);
    throw new Error(error.message || "서버 응답 오류가 발생했습니다.");
  }
}
