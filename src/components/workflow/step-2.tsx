"use client";

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { Music, Copy, ArrowRight, Wand2 } from 'lucide-react';
import { convertLyricsToSunoPrompt } from '@/ai/flows/convert-lyrics-to-suno-prompt';
import { useToast } from '@/hooks/use-toast';

interface Step2Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
}

export function Step2({ project, onUpdate, onNext }: Step2Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleConvert = async () => {
    if (!project.originalLyrics) {
      toast({ title: "No lyrics", description: "Please complete Step 1 first." });
      return;
    }

    setLoading(true);
    try {
      const result = await convertLyricsToSunoPrompt({
        lyrics: project.originalLyrics,
        stylePrompt: project.style || 'Pop',
        tempo: project.tempo || '120 BPM',
        tags: project.step2Tags || 'Emotional, Male Vocals'
      });
      onUpdate({ sunoLyrics: result.sunoPrompt });
      toast({ title: "Suno Prompt Ready", description: "Lyrics converted for Suno AI." });
    } catch (error) {
      toast({ variant: "destructive", title: "Conversion failed" });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(project.sunoLyrics || '');
    toast({ title: "Copied!", description: "Suno prompt copied to clipboard." });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Music className="h-5 w-5 text-primary" />
            Step 2: Suno Prompt Conversion
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Tempo / BPM</Label>
              <Input 
                placeholder="e.g., 128 BPM, Fast, Slow..." 
                value={project.tempo || ''} 
                onChange={(e) => onUpdate({ tempo: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Music Tags</Label>
              <Input 
                placeholder="Acoustic, Synthesizer, Female Vocals..." 
                value={project.step2Tags || ''} 
                onChange={(e) => onUpdate({ step2Tags: e.target.value })}
              />
            </div>
          </div>

          <Button 
            onClick={handleConvert} 
            disabled={loading} 
            className="w-full bg-primary"
          >
            {loading ? "Converting..." : "Convert to Suno Prompt"}
            <Wand2 className="ml-2 h-4 w-4" />
          </Button>

          <div className="space-y-2 pt-4">
            <div className="flex justify-between items-center">
              <Label>Suno-Ready Lyrics & Style</Label>
              <Button variant="ghost" size="sm" onClick={copyToClipboard}>
                <Copy className="h-4 w-4 mr-1" /> Copy
              </Button>
            </div>
            <Textarea 
              className="min-h-[400px] font-mono text-sm" 
              placeholder="Conversion results will appear here..."
              value={project.sunoLyrics || ''}
              onChange={(e) => onUpdate({ sunoLyrics: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button onClick={onNext} className="bg-secondary text-secondary-foreground">
              Analyze Lyrics <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}