"use client";

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { PenTool, ArrowRight, RefreshCw } from 'lucide-react';

interface Step4Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
}

export function Step4({ project, onUpdate, onNext }: Step4Props) {
  const handleApplyBase = () => {
    onUpdate({ finalizedLyrics: project.originalLyrics });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <PenTool className="h-5 w-5 text-primary" />
            Step 4: Refine & Finalize Lyrics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted/30 p-4 rounded-lg border">
            <p className="text-sm text-muted-foreground italic">
              Use the analysis from the previous step to perfect your lyrics. You can edit the lyrics below to create your final version.
            </p>
          </div>

          <div className="flex justify-start gap-2">
            <Button variant="outline" size="sm" onClick={handleApplyBase}>
              <RefreshCw className="mr-2 h-3 w-3" /> Start with original lyrics
            </Button>
          </div>

          <div className="space-y-2">
            <Label>Finalized Lyrics</Label>
            <Textarea 
              className="min-h-[450px] font-mono text-sm leading-relaxed" 
              placeholder="Refine your lyrics here for the final output..."
              value={project.finalizedLyrics || ''}
              onChange={(e) => onUpdate({ finalizedLyrics: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button onClick={onNext} className="bg-secondary text-secondary-foreground">
              Review Final Output <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}