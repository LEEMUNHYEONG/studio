'use server';

/**
 * @fileOverview 뮤직비디오 씬 프롬프트를 생성하는 고도화된 AI 플로우입니다.
 * 타임아웃 및 출력 누락 방지를 위해 출력 토큰을 최대치로 상향하고 지시어를 강화했습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('씬 시간 구간 (예: 0:00-0:08)'),
  scene: z.string().describe('장면 요약 (한글)'),
  location: z.string().describe('장소 영어 상세 (20단어 이상)'),
  characterAction: z.string().describe('동작 영어 상세 (15단어 이상)'),
  promptKo: z.string().describe('미드저니용 한글 프롬프트 (60단어 이상)'),
  promptEn: z.string().describe('미드저니용 영어 프롬프트 (60단어 이상)'),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema).describe('가사 기반 장면들'),
  thumbnailPromptEn: z.string().describe('썸네일용 영어 프롬프트'),
  thumbnailPromptKo: z.string().describe('썸네일용 한글 프롬프트'),
  backgroundPromptEn: z.string().describe('배경용 영어 프롬프트'),
  backgroundPromptKo: z.string().describe('배경용 한글 프롬프트'),
  characterPromptEn: z.string().describe('인물용 영어 프롬프트'),
  characterPromptKo: z.string().describe('인물용 한글 프롬프트'),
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
      interval: z.number(),
      instructionManual: z.string().optional()
    })
  },
  output: {schema: GenerateMVScenesOutputSchema},
  prompt: `당신은 전문 MV 감독이자 미드저니 프롬프트 엔지니어입니다.

[절대 준수 규칙 - 누락 방지]
1. 가사의 처음부터 끝까지 모든 흐름을 반영하여 **정확히 {{{sceneCount}}}개**의 장면을 생성하세요. 
2. **중요: 절대로 20개 내외에서 멈추거나 생략하지 마세요. 반드시 배열의 요소 개수가 {{{sceneCount}}}개가 되어야 합니다.**
3. 시간 구간은 0:00부터 {{{interval}}}초 간격으로 설정하세요. (예: 0:00-0:08, 0:08-0:16...)
4. promptKo/promptEn: 미드저니 고화질 실사(Photorealistic, 8k, Cinematic, Unreal Engine 5) 키워드를 포함한 60단어 이상의 매우 상세한 프롬프트.
5. 인물({{{settings.characterCount}}}명)과 장소({{{settings.selectedLocations}}}) 설정을 모든 장면에 일관되게 적용하세요.

【곡 정보】
가사: {{{cleanLyrics}}}
스타일: {{{stylePrompt}}}

【MV 설정】
시대: {{{settings.era}}}, 국가: {{{settings.country}}}, 조명: {{{settings.lighting}}}, 카메라: {{{settings.cameraWork}}}, 분위기: {{{settings.mood}}}

반드시 요청한 개수만큼의 JSON 데이터를 끝까지 생성하세요.`,
});

export async function generateMVScenes(input: any) {
  if (!input.apiKey) {
    throw new Error("API 키가 누락되었습니다. 관리자 메뉴에서 설정해 주세요.");
  }

  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  
  // 실행 시점에 API 키 강제 주입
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
      interval: input.interval,
      instructionManual: input.instructionManual
    }, {
      model: modelId,
      config: { 
        apiKey: input.apiKey,
        temperature: 0.7,
        maxOutputTokens: 8192, // 출력 제한을 최대치로 상향하여 긴 응답 보장
      }
    });

    if (!output || !output.scenes || output.scenes.length === 0) {
      throw new Error("AI가 장면 데이터를 생성하지 못했습니다.");
    }

    // 요청한 개수와 생성된 개수 비교 (로그용)
    console.log(`Requested: ${input.sceneCount}, Generated: ${output.scenes.length}`);

    return output;
  } catch (error: any) {
    console.error("MV Scene Generation Error:", error);
    throw new Error(error.message || "MV 프롬프트 생성 중 오류가 발생했습니다.");
  }
}
