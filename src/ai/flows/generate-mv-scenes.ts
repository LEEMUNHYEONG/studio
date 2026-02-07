
'use server';

/**
 * @fileOverview Gemini 2.0-flash 고정 모델을 사용하여 초정밀 MV 씬 및 에셋 프롬프트를 생성합니다.
 * 모든 'Ko' 접미사 필드는 반드시 풍부한 한국어로 작성되도록 언어 규칙이 강화되었습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('장면의 시간 구간 (예: 0:00-0:08)'),
  scene: z.string().describe('장면 요약(한글) - 반드시 [번호/총개수] 로 시작'),
  promptEn: z.string().describe('초정밀 영문 시각 프롬프트 (배경, 인물, 조명, 카메라 상세 묘사)'),
  promptKo: z.string().describe('장면의 상세 시각 묘사 한글 번역 (반드시 한국어로 작성)'),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema).describe('가사 흐름에 따른 순수 장면 배열'),
  thumbnailPromptEn: z.string().describe('썸네일용 초정밀 영문 프롬프트'),
  thumbnailPromptKo: z.string().describe('썸네일용 상세 한글 묘사 (반드시 한국어로 작성)'),
  backgroundPromptEn: z.string().describe('배경용 초정밀 영문 프롬프트'),
  backgroundPromptKo: z.string().describe('배경용 상세 한글 묘사 (반드시 한국어로 작성)'),
  characterPromptEn: z.string().describe('인물용 초정밀 영문 프롬프트'),
  characterPromptKo: z.string().describe('인물용 상세 한글 묘사 (반드시 한국어로 작성)'),
});

const prompt = ai.definePrompt({
  name: 'generateMVScenesPrompt',
  input: {
    schema: z.object({
      fullLyrics: z.string(),
      stylePrompt: z.string(),
      settings: z.any(),
      sceneCount: z.number(),
      interval: z.number(),
      intervalTwice: z.number(),
    })
  },
  output: {schema: GenerateMVScenesOutputSchema},
  prompt: `당신은 세계 최고의 비주얼 디렉터이자 실사 사진 프롬프트 전문가입니다.
가사의 서사, 음악적 스타일, 그리고 사용자의 상세 설정을 완벽하게 분석하여 **정확히 {{sceneCount}}개**의 장면과 3개의 핵심 에셋을 생성하십시오.

[언어 및 출력 규칙 - 절대 준수]
1. **언어**: 모든 'Ko' 접미사가 붙은 필드(promptKo, thumbnailPromptKo, backgroundPromptKo, characterPromptKo)와 'scene' 필드는 반드시 **상세한 한국어**로만 작성하십시오. 영문을 그대로 복사하거나 번역하지 않은 상태로 출력하는 것은 금지됩니다.
2. **scenes**: 배열 내 객체는 반드시 **정확히 {{sceneCount}}개**여야 합니다.
3. **에셋 분리**: 썸네일, 배경, 인물 프롬프트는 독립된 필드에만 작성하십시오.
4. **품질**: 한국어 묘사는 단순히 영문의 번역이 아니라, 한국어 특유의 감성적 형용사를 사용하여 장면의 분위기, 공기, 질감을 풍부하게 표현하십시오.

[시간 설정 지침]
- **time 필드**: 각 장면의 시작 시간과 종료 시간을 **정확히 {{interval}}초 간격**으로 표시하십시오.
- 형식: "분:초-분:초" (예: 0:00-0:{{interval}})

[인물 정밀 묘사]
인물 등장 시 표정, 외모, 의상 재질, 전신 동작, 그리고 손/발의 미세한 디테일을 사진 작가가 클로즈업한 것처럼 기술하십시오.

[장면 설정 가이드라인]
- 시대/국가: {{settings.era}} 시대의 {{settings.country}} 분위기 반영.
- 장소: {{#each settings.selectedLocations}}{{{this}}}, {{/each}}
- 인물 설정:
  {{#each settings.characters}}
  - 인물 정보: 성별({{gender}}), 나이({{age}}), 인종({{race}}), 외모 및 스타일({{appearance}})
  {{/each}}
- 기술 요소: 조명({{settings.lighting}}), 카메라({{settings.cameraWork}}), 분위기({{settings.mood}}).`,
});

export async function generateMVScenes(input: any) {
  const apiKey = input.apiKey;
  if (!apiKey) throw new Error("API 키가 누락되었습니다.");

  const modelId = 'googleai/gemini-2.0-flash';
  process.env.GOOGLE_GENAI_API_KEY = apiKey;

  try {
    const interval = parseInt(input.settings.interval) || 8;
    const {output} = await prompt({
      fullLyrics: input.lyrics,
      stylePrompt: input.stylePrompt,
      settings: input.settings,
      sceneCount: input.sceneCount,
      interval: interval,
      intervalTwice: interval * 2,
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

    if (output.scenes.length > input.sceneCount) {
      output.scenes = output.scenes.slice(0, input.sceneCount);
    }

    return output;
  } catch (error: any) {
    console.error("MV AI Error:", error);
    throw new Error(error.message || "서버 응답 오류가 발생했습니다.");
  }
}
