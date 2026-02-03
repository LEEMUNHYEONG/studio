'use server';

/**
 * @fileOverview Analyzes song lyrics and suggests improvements based on themes, rhyme schemes, and emotional impact.
 *
 * - analyzeLyricsForImprovements - A function that handles the lyrics analysis and improvement suggestion process.
 * - AnalyzeLyricsForImprovementsInput - The input type for the analyzeLyricsForImprovements function.
 * - AnalyzeLyricsForImprovementsOutput - The return type for the analyzeLyricsForImprovements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeLyricsForImprovementsInputSchema = z.object({
  lyrics: z.string().describe('The lyrics of the song to be analyzed.'),
  style: z.string().describe('The style of the song lyrics.'),
});
export type AnalyzeLyricsForImprovementsInput = z.infer<
  typeof AnalyzeLyricsForImprovementsInputSchema
>;

const AnalyzeLyricsForImprovementsOutputSchema = z.object({
  analysis: z.string().describe('The AI analysis of the lyrics.'),
  feedbacks: z.string().describe('Suggestions for improving the lyrics.'),
});
export type AnalyzeLyricsForImprovementsOutput = z.infer<
  typeof AnalyzeLyricsForImprovementsOutputSchema
>;

export async function analyzeLyricsForImprovements(
  input: AnalyzeLyricsForImprovementsInput
): Promise<AnalyzeLyricsForImprovementsOutput> {
  return analyzeLyricsForImprovementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeLyricsForImprovementsPrompt',
  input: {schema: AnalyzeLyricsForImprovementsInputSchema},
  output: {schema: AnalyzeLyricsForImprovementsOutputSchema},
  prompt: `You are an AI expert in song lyric analysis and improvement.
  Analyze the following lyrics and suggest improvements based on themes, rhyme schemes, and emotional impact.

  Lyrics: {{{lyrics}}}
  Style: {{{style}}}

  Provide detailed analysis and specific feedback to enhance the quality of the song.
  `,
});

const analyzeLyricsForImprovementsFlow = ai.defineFlow(
  {
    name: 'analyzeLyricsForImprovementsFlow',
    inputSchema: AnalyzeLyricsForImprovementsInputSchema,
    outputSchema: AnalyzeLyricsForImprovementsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
