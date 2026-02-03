"use client";

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { Search, ArrowRight, Activity } from 'lucide-react';
import { analyzeLyricsForImprovements } from '@/ai/flows/analyze-lyrics-for-improvements';
import { useToast } from '@/hooks/use-toast';

interface Step3Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
}

export function Step3({ project, onUpdate, onNext }: Step3Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (!project.originalLyrics) {
      toast({ title: "No lyrics", description: "Please complete Step 1 first." });
      return;
    }

    setLoading(true);
    try {
      const result = await analyzeLyricsForImprovements({
        lyrics: project.originalLyrics,
        style: project.style || 'modern'
      });
      onUpdate({ analysis: result.analysis, feedbacks: result.feedbacks });
      toast({ title: "Analysis Complete", description: "AI has reviewed your lyrics." });
    } catch (error) {
      toast({ variant: "destructive", title: "Analysis failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Search className="h-5 w-5 text-primary" />
            Step 3: AI Analysis & Feedback
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={handleAnalyze} 
            disabled={loading} 
            className="w-full bg-primary"
          >
            {loading ? "Analyzing..." : "Analyze with Gemini AI"}
            <Activity className="ml-2 h-4 w-4" />
          </Button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <div className="space-y-2">
              <Label>Structural Analysis</Label>
              <Textarea 
                readOnly
                className="min-h-[300px] bg-muted/50" 
                placeholder="Structural feedback will appear here..."
                value={project.analysis || ''}
              />
            </div>
            <div className="space-y-2">
              <Label>Specific Improvements</Label>
              <Textarea 
                readOnly
                className="min-h-[300px] bg-muted/50 border-primary/20" 
                placeholder="Detailed feedback and rhyme suggestions..."
                value={project.feedbacks || ''}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button onClick={onNext} className="bg-secondary text-secondary-foreground">
              Refine Lyrics <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}