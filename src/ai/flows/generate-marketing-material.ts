'use server';

/**
 * @fileOverview A marketing material AI agent.
 *
 * - generateMarketingMaterial - A function that handles the marketing generation process.
 * - GenerateMarketingMaterialInput - The input type for the generateMarketingMaterial function.
 * - GenerateMarketingMaterialOutput - The return type for the generateMarketingMaterial function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMarketingMaterialInputSchema = z.object({
  title: z.string().describe('The title of the song.'),
  lyrics: z.string().describe('The lyrics of the song.'),
  style: z.string().describe('The style of the song.'),
  mvSetting: z.string().optional().describe('MV settings for the song.'),
});
export type GenerateMarketingMaterialInput = z.infer<
  typeof GenerateMarketingMaterialInputSchema
>;

const GenerateMarketingMaterialOutputSchema = z.object({
  youtubeDescription: z.string().describe('YouTube description for the song.'),
  tiktokDescription: z.string().describe('TikTok description for the song.'),
  hashtags: z.string().describe('Hashtags for the song.'),
  thumbnailIdeas: z.string().describe('Thumbnail ideas for the song.'),
  mvPrompts: z.string().describe('MV prompts for the song.'),
});
export type GenerateMarketingMaterialOutput = z.infer<
  typeof GenerateMarketingMaterialOutputSchema
>;

export async function generateMarketingMaterial(
  input: GenerateMarketingMaterialInput
): Promise<GenerateMarketingMaterialOutput> {
  return generateMarketingMaterialFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMarketingMaterialPrompt',
  input: {schema: GenerateMarketingMaterialInputSchema},
  output: {schema: GenerateMarketingMaterialOutputSchema},
  prompt: `You are a marketing expert specializing in creating marketing materials for songs.

  Based on the song title, lyrics, style, and MV settings, you will generate marketing copy for platforms like YouTube and TikTok, including descriptions, hashtags, and thumbnail ideas.

  Song Title: {{{title}}}
  Lyrics: {{{lyrics}}}
  Style: {{{style}}}
  MV Settings: {{{mvSetting}}}

  Output:
  YouTube Description:
  TikTok Description:
  Hashtags:
  Thumbnail Ideas:
  MV Prompts:`,
});

const generateMarketingMaterialFlow = ai.defineFlow(
  {
    name: 'generateMarketingMaterialFlow',
    inputSchema: GenerateMarketingMaterialInputSchema,
    outputSchema: GenerateMarketingMaterialOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
