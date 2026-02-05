
'use server';

/**
 * @fileOverview 뮤직비디오 씬 프롬프트를 생성하는 AI 플로우입니다.
 * 가사 기반의 씬 상세 정보와 미드저니 프롬프트를 일괄 생성합니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('씬 시간 구간 (예: 0:00-0:08)'),
  scene: z.string().describe('장면 요약 설명 (한글)'),
  location: z.string().describe('장소에 대한 상세 영문 묘사 (20단어 이상)'),
  characterAction: z.string().describe('인물의 동작 및 외양 영문 묘사 (15단어 이상)'),
  promptKo: z.string().describe('미드저니용 한글 상세 프롬프트 (60단어 이상)'),
  promptEn: z.string().describe('미드저니용 영문 상세 프롬프트 (60단어 이상)'),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema).describe('가사 기반 장면들'),
  thumbnailPromptEn: z.string().describe('썸네일용 상세 영문 프롬프트'),
  thumbnailPromptKo: z.string().describe('썸네일용 상세 한글 프롬프트'),
  backgroundPromptEn: z.string().describe('배경 전용 상세 영문 프롬프트'),
  backgroundPromptKo: z.string().describe('배경 전용 상세 한글 프롬프트'),
  characterPromptEn: z.string().describe('인물 전용 상세 영문 프롬프트'),
  characterPromptKo: z.string().describe('인물 전용 상세 한글 프롬프트'),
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
  prompt: `당신은 전문 뮤직비디오 감독이자 미드저니 프롬프트 엔지니어입니다.

[절대 규칙]
1. 가사의 흐름에 맞게 정확히 **{{{sceneCount}}}개**의 장면을 'scenes' 배열에 생성하세요. 
2. 시간 구간은 0:00부터 시작하여 {{{interval}}}초 간격으로 설정하세요. (예: 0:00-0:08, 0:08-0:16...)
3. 각 장면은 가사의 서사를 시각적으로 완벽하게 묘사해야 합니다.

【곡 정보】
가사: {{{cleanLyrics}}}
스타일: {{{stylePrompt}}}

【MV 설정】
시대: {{{settings.era}}}, 국가: {{{settings.country}}}, 장소 유형: {{#each settings.selectedLocations}}{{{this}}}, {{/each}}
조명: {{{settings.lighting}}}, 카메라: {{{settings.cameraWork}}}, 분위기: {{{settings.mood}}}

【출력 지침】
1. 'scenes' 배열에 정확히 {{{sceneCount}}}개의 객체를 포함하세요. (중간 생략 금지)
2. location: 장면의 배경을 20단어 이상의 영어로 아주 상세히 묘사하세요.
3. characterAction: 인물의 행동, 표정, 의상을 15단어 이상의 영어로 묘사하세요.
4. promptKo: 미드저니 고화질 실사(Photorealistic, 8k) 키워드를 포함한 60단어 이상의 한글 프롬프트.
5. promptEn: promptKo의 내용을 완벽하게 번역한 60단어 이상의 영문 프롬프트.
6. thumbnail/background/character 프롬프트도 각각 영문과 한글로 상세히 생성하세요.`,
});

export async function generateMVScenes(input: any) {
  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  const cleanLyrics = extractLyricsOnly(input.lyrics);
  
  if (!input.apiKey) {
    throw new Error("API 키가 설정되지 않았습니다. 관리자 메뉴에서 설정해주세요.");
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
      interval: input.interval
    }, {
      model: modelId,
      config: { 
        apiKey: input.apiKey,
        temperature: 0.8
      }
    });

    if (!output) throw new Error("AI가 유효한 데이터를 생성하지 못했습니다.");
    return output;
  } catch (error: any) {
    console.error("MV Scene Flow Error:", error);
    throw new Error(error.message || "MV 프롬프트 생성 중 오류가 발생했습니다.");
  }
}
