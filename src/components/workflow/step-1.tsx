"use client";

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { Sparkles, Save, ArrowRight } from 'lucide-react';
import { generateLyricsFromTheme } from '@/ai/flows/generate-lyrics-from-theme';
import { useToast } from '@/hooks/use-toast';

interface Step1Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
}

export function Step1({ project, onUpdate, onNext }: Step1Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!project.theme || !project.genre) {
      toast({ title: "Incomplete details", description: "Please provide a theme and genre." });
      return;
    }

    setLoading(true);
    try {
      const result = await generateLyricsFromTheme({
        theme: project.theme || '',
        genre: project.genre || '',
        style: project.style || 'modern'
      });
      onUpdate({ originalLyrics: result.lyrics });
      toast({ title: "Lyrics Generated", description: "Your song lyrics are ready." });
    } catch (error) {
      toast({ variant: "destructive", title: "Generation failed", description: "Could not generate lyrics. Please check your API configuration." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Step 1: Initial Lyric Creation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Project Title</Label>
              <Input 
                placeholder="Enter song title..." 
                value={project.title} 
                onChange={(e) => onUpdate({ title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Genre</Label>
              <Input 
                placeholder="Pop, Rock, K-Pop..." 
                value={project.genre || ''} 
                onChange={(e) => onUpdate({ genre: e.target.value })}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label>Theme / Concept</Label>
            <Input 
              placeholder="e.g., A rainy day in Seoul, lost love..." 
              value={project.theme || ''} 
              onChange={(e) => onUpdate({ theme: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Style / Mood</Label>
            <Input 
              placeholder="Sad, Energetic, Melancholic..." 
              value={project.style || ''} 
              onChange={(e) => onUpdate({ style: e.target.value })}
            />
          </div>

          <div className="pt-4 flex gap-4">
            <Button 
              onClick={handleGenerate} 
              disabled={loading} 
              className="w-full bg-primary hover:bg-primary/90"
            >
              {loading ? "Generating..." : "Generate Lyrics with AI"}
              <Sparkles className="ml-2 h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2 pt-4">
            <Label>Lyrics Editor</Label>
            <Textarea 
              className="min-h-[300px] font-mono text-sm leading-relaxed" 
              placeholder="Your lyrics will appear here or you can type them directly..."
              value={project.originalLyrics || ''}
              onChange={(e) => onUpdate({ originalLyrics: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => onUpdate({})}>
              <Save className="mr-2 h-4 w-4" /> Save Draft
            </Button>
            <Button onClick={onNext} className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
              Next Step <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}