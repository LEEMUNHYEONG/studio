'use server';

/**
 * @fileOverview Converts lyrics into a detailed prompt including musical style for Suno.
 *
 * - convertLyricsToSunoPrompt - A function that converts lyrics to a Suno prompt.
 * - ConvertLyricsToSunoPromptInput - The input type for the convertLyricsToSunoPrompt function.
 * - ConvertLyricsToSunoPromptOutput - The return type for the convertLyricsToSunoPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConvertLyricsToSunoPromptInputSchema = z.object({
  lyrics: z.string().describe('The lyrics to convert into a Suno prompt.'),
  stylePrompt: z.string().describe('The desired musical style for the song.'),
  tempo: z.string().describe('The tempo of the song.'),
  tags: z.string().describe('The tags for the song.'),
});
export type ConvertLyricsToSunoPromptInput = z.infer<
  typeof ConvertLyricsToSunoPromptInputSchema
>;

const ConvertLyricsToSunoPromptOutputSchema = z.object({
  sunoPrompt: z
    .string()
    .describe('The detailed Suno prompt including lyrics and style.'),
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
  prompt: `Convert the following lyrics into a detailed prompt for Suno, including the specified musical style, tempo and tags.\n\nLyrics: {{{lyrics}}}\nStyle: {{{stylePrompt}}}\nTempo: {{{tempo}}}\nTags: {{{tags}}}\n\nSuno Prompt:`, // Removed Handlebars helper and unnecessary double curly braces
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
