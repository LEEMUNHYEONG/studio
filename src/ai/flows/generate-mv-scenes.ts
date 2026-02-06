
'use server';

/**
 * @fileOverview Gemini 2.0-flash 고정 모델을 사용하여 초정밀 MV 씬 및 에셋 프롬프트를 생성합니다.
 * 가사, 수노 스타일, 그리고 상세 설정(시대, 국가, 인물 디테일 등)을 완벽하게 통합하여 시각화합니다.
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
  scenes: z.array(MVSceneSchema).describe('가사 흐름에 따른 순수 장면 배열'),
  thumbnailPromptEn: z.string().describe('썸네일용 초정밀 영문 프롬프트'),
  thumbnailPromptKo: z.string().describe('썸네일용 상세 한글 묘사'),
  backgroundPromptEn: z.string().describe('배경용 초정밀 영문 프롬프트'),
  backgroundPromptKo: z.string().describe('배경용 상세 한글 묘사'),
  characterPromptEn: z.string().describe('인물용 초정밀 영문 프롬프트'),
  characterPromptKo: z.string().describe('인물용 상세 한글 묘사'),
});

const prompt = ai.definePrompt({
  name: 'generateMVScenesPrompt',
  input: {
    schema: z.object({
      fullLyrics: z.string(),
      stylePrompt: z.string(),
      settings: z.any(),
      sceneCount: z.number(),
    })
  },
  output: {schema: GenerateMVScenesOutputSchema},
  prompt: `당신은 세계 최고의 비주얼 디렉터이자 실사 사진 프롬프트 전문가입니다.
Gemini 2.0 Flash 엔진을 사용하여 **정확히 {{sceneCount}}개**의 장면(scenes 배열)을 생성하고, 독립된 필드에 핵심 에셋 3종을 생성하세요.

[필독: 수량 및 구조 엄수]
1. **장면(scenes) 수량**: 반드시 **정확히 {{sceneCount}}개**의 객체만 포함하십시오. 누락이나 초과는 치명적인 오류입니다.
2. **에셋 분리**: 썸네일, 배경, 인물 프롬프트는 scenes 배열에 넣지 말고 독립된 필드에만 작성하십시오.

[비주얼 작성 가이드라인 - 극사실주의]
1. **맥락 통합**: 가사의 서사, [Intro/Chorus] 지시어, 'Suno 스타일 프롬프트'의 음악적 질감을 시각적으로 해석하십시오.
2. **상세 설정 반영**:
   - **시대/국가**: {{settings.era}} 시대의 {{settings.country}} 분위기를 건축물, 소품, 공기에 반영하십시오.
   - **장소**: 선택된 장소들({{#each settings.selectedLocations}}{{{this}}}, {{/each}})을 씬별로 적절히 배분하십시오.
   - **인물 디테일 (중요)**: {{settings.characterCount}}명의 인물에 대해 다음을 상세히 기술하십시오.
     {{#each settings.characters}}
     - 인물 상세: 성별({{gender}}), 나이({{age}}), 인종({{race}}), 외모 스타일({{appearance}})
     {{/each}}
     위 정보를 바탕으로 표정, 의상 재질, 포즈, 손가락과 발의 세부 동작을 묘사하십시오.
   - **기술적 요소**: 조명({{settings.lighting}}), 카메라({{settings.cameraWork}}), 분위기({{settings.mood}}) 설정을 사진 작가의 관점에서 정의하십시오.
3. **기타 요청**: {{{settings.customSettings}}}

생성 규칙:
- scenes: 가사를 {{sceneCount}}개 구간으로 정확히 나누어 서사 흐름에 맞게 배치하세요.
- 금지: "Midjourney 6.1 최적화"와 같은 메타 텍스트는 제외하고 오직 시각 묘사만 작성하십시오.`,
});

export async function generateMVScenes(input: any) {
  const apiKey = input.apiKey;
  if (!apiKey) throw new Error("API 키가 누락되었습니다.");

  const modelId = 'googleai/gemini-2.0-flash';
  process.env.GOOGLE_GENAI_API_KEY = apiKey;

  try {
    const {output} = await prompt({
      fullLyrics: input.lyrics,
      stylePrompt: input.stylePrompt,
      settings: input.settings,
      sceneCount: input.sceneCount,
    }, {
      model: modelId,
      config: { 
        apiKey: apiKey,
        temperature: 0.5,
        maxOutputTokens: 8192 
      }
    });

    if (!output || !output.scenes || output.scenes.length === 0) {
      throw new Error("AI가 장면 생성에 실패했습니다.");
    }

    // Fail-safe: 수량 초과 시 요청 수량만큼 강제 조정
    if (output.scenes.length > input.sceneCount) {
      output.scenes = output.scenes.slice(0, input.sceneCount);
    }

    return output;
  } catch (error: any) {
    console.error("MV AI Error:", error);
    throw new Error(error.message || "서버 응답 오류가 발생했습니다.");
  }
}
