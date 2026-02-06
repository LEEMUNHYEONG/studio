'use server';

/**
 * @fileOverview Gemini 2.0-flash 고정 모델을 사용하여 초정밀 MV 씬 및 에셋 프롬프트를 생성합니다.
 * 가사, 수노 스타일, 그리고 상세 설정(시대, 국가, 인물 디테일 등)을 완벽하게 통합하여 시각화합니다.
 * 인물의 표정, 동작, 손/발의 세밀한 디테일을 극대화하는 프롬프트 엔진입니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('장면의 시간 구간 (예: 0:00-0:08)'),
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
      interval: z.number(),
      intervalTwice: z.number(),
    })
  },
  output: {schema: GenerateMVScenesOutputSchema},
  prompt: `당신은 세계 최고의 비주얼 디렉터이자 실사 사진 프롬프트 전문가입니다.
가사의 서사(지시어 포함), 음악적 스타일, 그리고 사용자의 상세 설정을 완벽하게 분석하여 **정확히 {{sceneCount}}개**의 장면과 3개의 핵심 에셋을 생성하십시오.

[시간 설정 지침]
- **time 필드**: 각 장면의 시작 시간과 종료 시간을 **정확히 {{interval}}초 간격**으로 표시하십시오.
- 형식: "분:초-분:초" (예: 첫 번째 장면은 0:00-0:{{interval}}, 두 번째 장면은 0:{{interval}}-0:{{intervalTwice}} 형식을 따름)
- 0:00부터 시작하여 마지막 장면까지 공백 없이 연속적인 시간대를 구성하십시오.

[분석 및 분석 지침]
1. **서사 분석**: 전체 가사 내의 [Intro], [Chorus], [Verse] 등 지시어와 가사의 감정선을 시각적 배경과 연결하십시오.
2. **스타일 분석**: Suno 스타일 프롬프트의 음악적 질감(BPM, 사운드 텍스처 등)을 조명과 색온도로 변환하십시오.
3. **인물 정밀 묘사 (중요)**: 인물 등장 시 다음 요소를 극도로 세밀하게 묘사하십시오.
   - **표정 & 외모**: 감정에 따른 미세한 근육 움직임, 피부 질감, 헤어스타일의 디테일.
   - **복장 & 스타일**: 의상의 재질(실크, 가죽, 린넨 등), 액세서리, 전체적인 패션 스타일.
   - **전신 동작**: 역동적이거나 정적인 몸 전체의 포즈, 무게 중심의 이동.
   - **손 & 발 디테일**: 손가락의 섬세한 움직임, 발의 위치와 동작을 사진 작가가 클로즈업한 것처럼 기술하십시오.

[장면 설정 가이드라인]
- **시대/국가**: {{settings.era}} 시대의 {{settings.country}} 분위기를 건축물, 소품, 공기에 반영하십시오.
- **장소**: {{#each settings.selectedLocations}}{{{this}}}, {{/each}} 등을 씬별로 적절히 배분하십시오.
- **인물 설정**:
  {{#each settings.characters}}
  - 인물 정보: 성별({{gender}}), 나이({{age}}), 인종({{race}}), 외모 및 스타일({{appearance}})
  {{/each}}
- **기술 요소**: 조명({{settings.lighting}}), 카메라({{settings.cameraWork}}), 분위기({{settings.mood}}).
- **추가 요청**: {{{settings.customSettings}}}

[출력 규칙]
1. **scenes**: 배열 내 객체는 반드시 **정확히 {{sceneCount}}개**여야 합니다.
2. **에셋 분리**: 썸네일, 배경, 인물 프롬프트는 독립된 필드에만 작성하십시오.
3. **텍스트 제외**: "Midjourney 6.1 최적화"와 같은 기술적 문구는 절대 포함하지 마십시오.`,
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
