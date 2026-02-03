'use server';

/**
 * @fileOverview 가사를 Suno를 위한 상세 프롬프트(음악 스타일 포함)로 변환합니다.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConvertLyricsToSunoPromptInputSchema = z.object({
  lyrics: z.string().describe('Suno 프롬프트로 변환할 가사.'),
  stylePrompt: z.string().describe('노래의 원하는 음악 스타일.'),
  tempo: z.string().describe('노래의 템포.'),
  tags: z.string().describe('노래의 태그.'),
});
export type ConvertLyricsToSunoPromptInput = z.infer<
  typeof ConvertLyricsToSunoPromptInputSchema
>;

const ConvertLyricsToSunoPromptOutputSchema = z.object({
  sunoPrompt: z
    .string()
    .describe('가사와 스타일을 포함한 상세한 Suno 프롬프트.'),
});
export type ConvertLyricsToSunoPromptOutput = z.infer<
  typeof ConvertLyricsToSunoPromptOutputSchema
>;

export async function convertLyricsToSunoPrompt(
  input: ConvertLyricsToSunoPromptInput
): Promise<ConvertLyricsToSunoPromptOutput> {
  return convertLyricsToSunoPromptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'convertToSunoPrompt',
  input: {schema: ConvertLyricsToSunoPromptInputSchema},
  output: {schema: ConvertLyricsToSunoPromptOutputSchema},
  prompt: `다음 가사를 Suno AI를 위한 상세한 프롬프트로 변환하세요. 지정된 음악 스타일, 템포 및 태그를 포함해야 합니다. 프롬프트는 Suno의 형식에 맞춰 구조화하세요.

가사: {{{lyrics}}}
스타일: {{{stylePrompt}}}
템포: {{{tempo}}}
태그: {{{tags}}}

Suno 프롬프트:`,
});

const convertLyricsToSunoPromptFlow = ai.defineFlow(
  {
    name: 'convertLyricsToSunoPromptFlow',
    inputSchema: ConvertLyricsToSunoPromptInputSchema,
    outputSchema: ConvertLyricsToSunoPromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
