'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating song lyrics based on a theme, genre, and style.
 *
 * - generateLyricsFromTheme - A function that takes a theme, genre, and style as input and returns generated lyrics.
 * - GenerateLyricsFromThemeInput - The input type for the generateLyricsFromTheme function.
 * - GenerateLyricsFromThemeOutput - The return type for the generateLyricsFromTheme function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLyricsFromThemeInputSchema = z.object({
  theme: z.string().describe('The theme of the song.'),
  genre: z.string().describe('The genre of the song.'),
  style: z.string().describe('The style of the song.'),
});

export type GenerateLyricsFromThemeInput = z.infer<typeof GenerateLyricsFromThemeInputSchema>;

const GenerateLyricsFromThemeOutputSchema = z.object({
  lyrics: z.string().describe('The generated lyrics for the song.'),
  progress: z.string().describe('A short summary of the lyrics generation.'),
});

export type GenerateLyricsFromThemeOutput = z.infer<typeof GenerateLyricsFromThemeOutputSchema>;

export async function generateLyricsFromTheme(input: GenerateLyricsFromThemeInput): Promise<GenerateLyricsFromThemeOutput> {
  return generateLyricsFromThemeFlow(input);
}

const generateLyricsPrompt = ai.definePrompt({
  name: 'generateLyricsPrompt',
  input: {schema: GenerateLyricsFromThemeInputSchema},
  output: {schema: GenerateLyricsFromThemeOutputSchema},
  prompt: `You are an AI lyricist. Generate song lyrics based on the following criteria:

Theme: {{{theme}}}
Genre: {{{genre}}}
Style: {{{style}}}

Write lyrics appropriate for the theme, genre and style provided. Add a progress field that contains a one sentence description of the generated lyrics.
`,
});

const generateLyricsFromThemeFlow = ai.defineFlow(
  {
    name: 'generateLyricsFromThemeFlow',
    inputSchema: GenerateLyricsFromThemeInputSchema,
    outputSchema: GenerateLyricsFromThemeOutputSchema,
  },
  async input => {
    const {output} = await generateLyricsPrompt(input);
    return output!;
  }
);
