'use server';

/**
 * @fileOverview 뮤직비디오 씬 프롬프트를 생성하는 고도화된 AI 플로우입니다.
 * 32개 이상의 대규모 씬 생성 시 출력 누락 및 타임아웃을 방지하기 위해 응답 구조를 최적화했습니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('0:00-0:08 형식'),
  scene: z.string().describe('장면 요약(한글)'),
  promptKo: z.string().describe('미드저니용 한글 프롬프트(상세)'),
  promptEn: z.string().describe('미드저니용 영어 프롬프트(상세)'),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema).describe('가사 흐름에 따른 장면 배열'),
  thumbnailPromptEn: z.string().describe('썸네일용 영어 프롬프트'),
  backgroundPromptEn: z.string().describe('배경용 영어 프롬프트'),
  characterPromptEn: z.string().describe('인물용 영어 프롬프트'),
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
  prompt: `당신은 전문 MV 감독이자 미드저니 프롬프트 엔지니어입니다.

[절대 준수 규칙]
1. 가사의 서사 흐름에 맞춰 **정확히 {{sceneCount}}개**의 장면을 생성하세요. 
2. **중요: 중간에 생략하거나 20개 내외에서 멈추지 마세요. 반드시 배열의 길이가 {{sceneCount}}여야 합니다.**
3. 시간 구간은 0:00부터 {{interval}}초 간격으로 설정하세요.
4. promptKo/promptEn: 8k, Photorealistic 키워드를 포함한 매우 상세한 미드저니 실사 프롬프트.
5. 모든 장면에서 인물({{settings.characterCount}}명)과 장소({{settings.selectedLocations}})의 일관성을 유지하세요.

【곡 정보】
가사: {{{cleanLyrics}}}
스타일: {{{stylePrompt}}}

【MV 설정】
시대: {{settings.era}}, 국가: {{settings.country}}, 조명: {{settings.lighting}}, 분위기: {{settings.mood}}

반드시 요청한 개수만큼의 JSON 데이터를 끝까지 생성하세요.`,
});

export async function generateMVScenes(input: any) {
  if (!input.apiKey) throw new Error("API 키가 없습니다.");

  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  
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
      interval: input.interval
    }, {
      model: modelId,
      config: { 
        apiKey: input.apiKey,
        temperature: 0.7,
        maxOutputTokens: 8192 // 최대 출력 허용
      }
    });

    if (!output || !output.scenes || output.scenes.length === 0) {
      throw new Error("AI가 장면 생성에 실패했습니다. 다시 시도해 주세요.");
    }

    return output;
  } catch (error: any) {
    console.error("MV Action Error:", error);
    throw new Error(error.message || "서버 응답 오류가 발생했습니다.");
  }
}
