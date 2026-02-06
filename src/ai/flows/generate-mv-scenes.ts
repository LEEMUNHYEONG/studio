'use server';

/**
 * @fileOverview Gemini 2.0-flash 고정 모델을 사용하여 초정밀 MV 씬 및 에셋 프롬프트를 생성합니다.
 * 장면(scenes) 배열과 핵심 에셋(3 Assets)을 엄격히 분리하여 수량 오차를 원천 차단합니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('0:00-0:08 형식의 시간 구간'),
  scene: z.string().describe('장면 요약(한글) - 반드시 [번호/총개수] 로 시작'),
  promptEn: z.string().describe('초정밀 영문 시각 프롬프트 (배경, 인물, 조명, 카메라 상세 묘사)'),
  promptKo: z.string().describe('장면의 상세 시각 묘사 한글 번역'),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema).describe('가사 흐름에 따른 순수 장면 배열 (Assets 미포함)'),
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
  prompt: `당신은 세계 최고의 비주얼 디렉터이자 실사 사진 프롬프트 전문가입니다.
Gemini 2.0 Flash 엔진을 사용하여 **정확히 {{sceneCount}}개**의 장면(scenes 배열)을 생성하고, 별도의 독립된 필드에 핵심 에셋 3종(썸네일, 배경, 인물)을 생성하세요.

[필독: 수량 엄수 원칙 - 위반 시 시스템 장애 발생]
1. **장면(scenes) 배열 수량**: 반드시 **정확히 {{sceneCount}}개**의 객체만 포함해야 합니다. 
   - 가사 내용을 먼저 {{sceneCount}}개의 의미 단위로 균등하게 나누세요.
   - 나뉜 각 단위마다 1개의 장면 객체를 생성하여 총 {{sceneCount}}개를 맞추세요.
   - **절대로** 30개나 {{sceneCount}} 이외의 숫자가 되어서는 안 됩니다.
2. **핵심 에셋(Assets) 분리**: 썸네일, 배경, 인물 프롬프트는 scenes 배열에 포함시키지 말고, 각각 독립된 필드(thumbnailPromptEn 등)에만 작성하세요. 
3. **번호 매기기 스스로 체크**: 각 장면의 'scene' 필드 시작 부분에 [1/{{sceneCount}}], [2/{{sceneCount}}] 와 같이 번호를 명시하여 스스로 수량을 검증하세요.
4. **생략 및 추가 금지**: 마지막에 임의로 'Outro' 장면을 추가하지 마십시오. 오직 요청된 {{sceneCount}}개만 생성하세요.

[비주얼 작성 가이드라인]
1. 모든 영문 프롬프트는 'Photorealistic', 'Ultra-high definition', '8k', 'Cinematic lighting'을 기본으로 포함합니다.
2. 배경(Environment): 질감, 날씨, 세부 사물, 원근감을 극도로 상세히 묘사하세요.
3. 인물(Character): 피부 질감, 눈동자, 표정, 의상의 재질, 머리카락의 디테일을 실사처럼 묘사하세요.
4. 조명(Lighting): 빛의 방향(Rim light, Volumetric light), 색온도, 그림자의 깊이를 정의하세요.
5. 카메라(Camera): 렌즈 종류(35mm, 85mm), 앵글(Low angle, Bird's eye view), 피사체와의 거리를 명시하세요.
6. **"Midjourney 6.1 최적화"** 또는 이와 유사한 텍스트 문구는 프롬프트 내용에 절대 포함하지 마십시오. 오직 시각적 묘사만 작성하세요.

【비주얼 가이드라인 (설정값)】
- 시대: {{settings.era}}, 국가: {{settings.country}}, 인물 수: {{settings.characterCount}}명
- 조명: {{settings.lighting}}, 분위기: {{settings.mood}}, 카메라워크: {{settings.cameraWork}}
- 상세 요청: {{{settings.customSettings}}}

【가사 서사】
{{{cleanLyrics}}}

생성 규칙:
- scenes: 가사를 {{sceneCount}}개 구간으로 정확히 나누어 서사 흐름에 맞게 배치하세요.
- promptEn: 위 원칙에 따라 배경, 인물, 조명, 카메라가 통합된 초정밀 영문 실사 프롬프트를 작성하세요.`,
});

export async function generateMVScenes(input: any) {
  const apiKey = input.apiKey;
  if (!apiKey) throw new Error("API 키가 누락되었습니다.");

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
        temperature: 0.5, // 수량 정확도를 위해 온도를 약간 낮춤
        maxOutputTokens: 8192 
      }
    });

    if (!output || !output.scenes || output.scenes.length === 0) {
      throw new Error("AI가 장면 생성에 실패했습니다.");
    }

    // AI가 요청된 개수보다 많이 생성했을 경우 안전하게 자름 (Fail-safe)
    if (output.scenes.length > input.sceneCount) {
      console.warn(`수량 초과 감지: 요청(${input.sceneCount}) vs 생성(${output.scenes.length}). 강제 보정합니다.`);
      output.scenes = output.scenes.slice(0, input.sceneCount);
    }

    return output;
  } catch (error: any) {
    console.error("MV AI Error:", error);
    throw new Error(error.message || "서버 응답 오류가 발생했습니다.");
  }
}
