'use server';

/**
 * @fileOverview Gemini 2.0-flash 고정 모델을 사용하여 MV 씬 및 에셋 프롬프트를 생성합니다.
 * MV Configuration, 전체 가사, 각 장면의 맥락을 통합하여 극도로 상세한 미드저니 프롬프트를 생성하며,
 * 32개 이상의 대규모 데이터 생성 시 AI의 생략을 방지하도록 프롬프트를 최적화했습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('0:00-0:08 형식의 시간 구간'),
  scene: z.string().describe('장면 요약(한글)'),
  promptEn: z.string().describe('미드저니용 극도로 상세한 영문 시각 프롬프트'),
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
당신의 임무는 제공된 '곡 정보'와 '비주얼 설정'을 완벽하게 분석하여 한 편의 영화 같은 스토리보드를 설계하는 것입니다.

[필독: 모델 고정 및 성능 최적화 지침]
이 작업은 대규모 데이터를 생성하므로, Gemini 2.0 Flash의 능력을 극대화하여 **정확히 {{sceneCount}}개**의 장면을 하나도 빠짐없이 생성하세요. 
절대로 '중간 생략'이나 '반복'을 하지 마세요.

【비주얼 설정 (반드시 모든 장면에 반영)】
- 시대: {{settings.era}}
- 국가/장소: {{settings.country}}
- 인물 수: {{settings.characterCount}}
- 주요 조명: {{settings.lighting}}
- 전체 분위기: {{settings.mood}}
- 카메라 워크: {{settings.cameraWork}}
- 추가 상세 요청: {{{settings.customSettings}}}

【가사 내용】
{{{cleanLyrics}}}

【생성 규칙】
1. **promptEn (미드저니용)**: 
   - 각 장면의 가사 맥락을 시각적으로 해석하여 8K 실사 스타일의 프롬프트를 작성하세요.
   - 설정된 시대, 국가, 조명, 카메라 앵글을 구체적인 영문 키워드로 포함하세요.
   - 예: "Cinematic 8k, photorealistic, {{settings.lighting}}, shot on 35mm lens, {{settings.cameraWork}}, highly detailed texture..."
2. **장면의 수**: 가사 전체를 {{sceneCount}}개로 등분하여 서사 흐름에 맞게 배치하세요.
3. **핵심 에셋**: 상단의 썸네일, 배경, 인물 프롬프트는 이 뮤직비디오의 상징이 되는 가장 화려한 묘사를 포함해야 합니다.

모든 데이터는 영문과 한글 번역을 쌍으로 포함하여 누락 없이 출력하세요.`,
});

export async function generateMVScenes(input: any) {
  // API 키 확인 (클라우드 또는 로컬)
  const apiKey = input.apiKey;
  if (!apiKey) throw new Error("API 키가 누락되었습니다. 관리자 메뉴에서 설정해 주세요.");

  // 요청 모델과 상관없이 이 작업은 대규모 처리에 강한 Gemini 2.0 Flash로 고정합니다.
  const modelId = 'googleai/gemini-2.0-flash';
  process.env.GOOGLE_GENAI_API_KEY = apiKey;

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
        apiKey: apiKey,
        temperature: 0.7,
        maxOutputTokens: 8192 // 32개 이상의 장면 생성을 위한 최대 토큰 확보
      }
    });

    if (!output || !output.scenes || output.scenes.length === 0) {
      throw new Error("AI가 장면 생성에 실패했습니다. 다시 시도해 주세요.");
    }

    return output;
  } catch (error: any) {
    console.error("MV AI Error (Gemini Fixed):", error);
    throw new Error(error.message || "서버 응답 오류가 발생했습니다. (타임아웃 또는 데이터 초과)");
  }
}
