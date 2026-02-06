'use server';

/**
 * @fileOverview Gemini 2.0-flash 고정 모델을 사용하여 초정밀 MV 씬 및 에셋 프롬프트를 생성합니다.
 * 가사 지시어와 수노 스타일을 통합 분석하며, 인물의 전신 및 세부 디테일(손, 발 등)을 극도로 상세히 묘사합니다.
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
Gemini 2.0 Flash 엔진을 사용하여 **정확히 {{sceneCount}}개**의 장면(scenes 배열)을 생성하고, 별도의 독립된 필드에 핵심 에셋 3종(썸네일, 배경, 인물)을 생성하세요.

[필독: 수량 엄수 원칙]
1. **장면(scenes) 배열 수량**: 반드시 **정확히 {{sceneCount}}개**의 객체만 포함해야 합니다. 
2. **핵심 에셋(Assets) 분리**: 썸네일, 배경, 인물 프롬프트는 scenes 배열에 절대 포함시키지 말고, 독립된 필드에만 작성하세요. 

[비주얼 작성 가이드라인 - 극사실주의 지향]
1. **맥락 통합 분석**: 전체 가사의 서사, [Intro/Chorus] 등의 지시어가 암시하는 에너지, 그리고 'Suno 스타일 프롬프트'의 음악적 질감을 시각적으로 해석하여 반영하십시오.
2. **인물(Character) 극정밀 묘사**: 인물이 등장하는 모든 장면에서 다음 항목을 상세히 기술하십시오.
   - **표정 및 감정**: 미세한 눈 떨림, 입술의 모양, 현재의 감정 상태(슬픔, 환희, 고독 등).
   - **외모 및 스타일**: 피부의 질감(땀방울, 모공), 헤어스타일의 흐름, 메이크업의 디테일.
   - **복장 및 재질**: 의상의 브랜드 스타일, 섬유의 질감(실크의 광택, 가죽의 주름), 액세서리.
   - **전신 동작 및 구도**: 몸 전체의 포즈, 무게 중심, 역동적인 움직임의 궤적.
   - **손과 발의 디테일**: 손가락의 섬세한 동작, 손등의 핏줄, 신발의 디자인과 지면에 닿은 발의 각도.
3. **배경 및 조명**: 질감, 날씨, 빛의 방향(Rim light, Volumetric), 색온도, 피사계 심도를 사진 작가의 관점에서 정의하십시오.
4. **금지 사항**: "Midjourney 6.1 최적화"와 같은 기술적 메타 텍스트는 프롬프트에 절대 포함하지 마십시오. 오직 시각적 묘사만 작성하십시오.

【참조 데이터】
- 곡 스타일: {{{stylePrompt}}}
- 비주얼 설정: 시대({{settings.era}}), 국가({{settings.country}}), 조명({{settings.lighting}}), 분위기({{settings.mood}}), 카메라({{settings.cameraWork}})
- 상세 요청: {{{settings.customSettings}}}

【전체 가사 (지시어 포함)】
{{{fullLyrics}}}

생성 규칙:
- scenes: 가사를 {{sceneCount}}개 구간으로 정확히 나누어 서사 흐름에 맞게 배치하세요.`,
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
