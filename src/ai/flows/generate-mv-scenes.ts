
'use server';

/**
 * @fileOverview 뮤직비디오 씬 프롬프트를 생성하는 고도화된 AI 플로우입니다.
 * 가사 기반의 씬 상세 정보와 미드저니 프롬프트를 정확한 개수만큼 일괄 생성합니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('씬 시간 구간 (예: 0:00-0:08)'),
  scene: z.string().describe('장면 요약 설명 (한글)'),
  location: z.string().describe('장소 상세 영문 묘사 (20단어 이상)'),
  characterAction: z.string().describe('인물 동작/표정 영문 묘사 (15단어 이상)'),
  promptKo: z.string().describe('미드저니용 한글 상세 프롬프트 (60단어 이상)'),
  promptEn: z.string().describe('미드저니용 영문 상세 프롬프트 (60단어 이상)'),
  emotion: z.string().optional(),
  mood: z.string().optional(),
  lighting: z.string().optional(),
  cameraWork: z.string().optional(),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema).describe('가사 기반 장면들'),
  thumbnailPromptEn: z.string().describe('썸네일용 영문 프롬프트'),
  thumbnailPromptKo: z.string().describe('썸네일용 한글 프롬프트'),
  backgroundPromptEn: z.string().describe('배경 전용 영문 프롬프트'),
  backgroundPromptKo: z.string().describe('배경 전용 한글 프롬프트'),
  characterPromptEn: z.string().describe('인물 전용 영문 프롬프트'),
  characterPromptKo: z.string().describe('인물 전용 한글 프롬프트'),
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
  prompt: `당신은 전문 뮤직비디오 감독이자 미드저니 프롬프트 엔지니어입니다.

[절대 준수 규칙]
1. 가사의 흐름에 맞게 정확히 **{{{sceneCount}}}개**의 장면을 'scenes' 배열에 생성하세요. (하나라도 누락하면 안 됩니다)
2. 시간 구간은 0:00부터 시작하여 {{{interval}}}초 간격으로 설정하세요. (예: 0:00-0:08, 0:08-0:16...)
3. location: 장면 배경을 20단어 이상의 영어로 상세히 묘사하세요. 장소 유형({{{settings.selectedLocations}}})을 골고루 활용하세요.
4. characterAction: 인물의 동작, 표정, 외양({{{settings.characterCount}}}명 기준)을 15단어 이상의 영어로 묘사하세요.
5. promptKo: 미드저니 고화질 실사(Photorealistic, 8k, Cinematic) 키워드를 포함한 60단어 이상의 한글 프롬프트.
6. promptEn: promptKo를 완벽하게 영문으로 번역한 60단어 이상의 프롬프트.

【곡 정보】
가사: {{{cleanLyrics}}}
스타일: {{{stylePrompt}}}

【MV 설정】
시대: {{{settings.era}}}, 국가: {{{settings.country}}}, 조명: {{{settings.lighting}}}, 카메라: {{{settings.cameraWork}}}, 분위기: {{{settings.mood}}}
기타 설정: {{{settings.customSettings}}}

【지침서 내용】
{{{instructionManual}}}

출력 형식: 순수 JSON 데이터만 반환하세요.`,
});

export async function generateMVScenes(input: any) {
  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  const cleanLyrics = extractLyricsOnly(input.lyrics);
  
  if (!input.apiKey) {
    throw new Error("API 키가 누락되었습니다.");
  }

  // API 인증 오류 해결을 위해 강제 주입
  if (input.model === 'ChatGPT') {
    process.env.OPENAI_API_KEY = input.apiKey;
  } else {
    process.env.GOOGLE_GENAI_API_KEY = input.apiKey;
  }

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
        temperature: 0.8
      }
    });

    if (!output || !output.scenes) throw new Error("AI 응답 데이터가 유효하지 않습니다.");
    return output;
  } catch (error: any) {
    console.error("MV Scene Flow Error:", error);
    throw new Error(error.message || "MV 프롬프트 생성 중 오류가 발생했습니다.");
  }
}
