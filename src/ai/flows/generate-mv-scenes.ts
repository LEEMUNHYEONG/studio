
'use server';

/**
 * @fileOverview 가사와 MV 설정을 바탕으로 씬별 미드저니 프롬프트를 생성하는 AI 플로우.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MVSceneSchema = z.object({
  time: z.string().describe('씬이 시작되는 시간 (00:00)'),
  scene: z.string().describe('장면 설명'),
  promptEn: z.string().describe('미드저니용 영문 프롬프트 (60단어 이상)'),
  promptKo: z.string().describe('프롬프트의 한글 해석 (60단어 이상)'),
  location: z.string().optional(),
  characterAction: z.string().optional(),
  mood: z.string().optional(),
});

const GenerateMVScenesInputSchema = z.object({
  lyrics: z.string(),
  stylePrompt: z.string(),
  settings: z.object({
    durationMin: z.string().optional(),
    durationSec: z.string().optional(),
    interval: z.string().optional(),
    era: z.string().optional(),
    country: z.string().optional(),
    locations: z.array(z.string()).optional(),
    characterCount: z.string().optional(),
    characters: z.array(z.object({
      gender: z.string(),
      age: z.string(),
      race: z.string(),
      style: z.string(),
    })).optional(),
    lighting: z.string().optional(),
    cameraWork: z.string().optional(),
    mood: z.string().optional(),
    customSettings: z.string().optional(),
  }),
  apiKey: z.string().optional(),
  model: z.enum(['Gemini', 'ChatGPT']).optional(),
});

const GenerateMVScenesOutputSchema = z.object({
  scenes: z.array(MVSceneSchema),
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
  input: {schema: GenerateMVScenesInputSchema},
  output: {schema: GenerateMVScenesOutputSchema},
  prompt: `당신은 전문 뮤직비디오 디렉터이자 미드저니(Midjourney) 프롬프트 전문가입니다. 제공된 가사와 MV 설정을 바탕으로 씬별 상세 프롬프트를 생성하세요.

【가사】
{{{cleanLyrics}}}

【음악 스타일】
{{{stylePrompt}}}

【MV 설정】
- 시대: {{{settings.era}}}
- 국가/지역: {{{settings.country}}}
- 선호 장소: {{#each settings.locations}}{{{this}}}, {{/each}}
- 인물 수: {{{settings.characterCount}}}
- 인물 상세:
{{#each settings.characters}}
  인물 {{@index}}: {{gender}}, {{age}}, {{race}}, 스타일: {{style}}
{{/each}}
- 조명: {{{settings.lighting}}}
- 카메라: {{{settings.cameraWork}}}
- 분위기: {{{settings.mood}}}
- 수기 설정: {{{settings.customSettings}}}

【생성 규칙】
1. 가사의 흐름을 분석하여 {{{sceneCount}}}개의 씬을 생성하세요. (간격: {{{settings.interval}}}초)
2. 각 씬마다 다음 필드를 포함하세요: time, scene, promptEn, promptKo.
3. promptEn: 고화질 실사 미드저니용 영어 프롬프트. 60단어 이상.
4. promptKo: promptEn의 정교한 한글 번역 및 보충 설명. 60단어 이상.
5. location & characterAction: 가사 내용을 기반으로 구체적인 묘사를 수행하세요.
6. 씬 간의 배경이 너무 반복되지 않도록 다양성을 확보하세요.`,
});

export async function generateMVScenes(input: z.infer<typeof GenerateMVScenesInputSchema>) {
  const modelId = input.model === 'ChatGPT' ? 'openai/gpt-4o-mini' : 'googleai/gemini-2.0-flash';
  
  const cleanLyrics = extractLyricsOnly(input.lyrics);
  const totalSeconds = (parseInt(input.settings.durationMin || "0") * 60) + parseInt(input.settings.durationSec || "0");
  const interval = parseInt(input.settings.interval || "8");
  const sceneCount = Math.ceil(totalSeconds / interval);

  try {
    const {output} = await prompt({
      ...input, 
      cleanLyrics, 
      sceneCount
    }, {
      model: modelId,
      config: { apiKey: input.apiKey }
    });
    return output!;
  } catch (error: any) {
    console.error("MV Scene Generation Error:", error);
    throw new Error(error.message || "MV 씬 생성 중 오류가 발생했습니다.");
  }
}
