"use client";

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { CheckCircle2, Copy, Download, Share2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Step5Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
}

export function Step5({ project, onUpdate, onNext }: Step5Props) {
  const { toast } = useToast();

  const handleCopyAll = () => {
    const text = `Title: ${project.title}\n\nLyrics:\n${project.finalizedLyrics}\n\nStyle: ${project.style}\nTempo: ${project.tempo}`;
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: "All song data copied to clipboard." });
  };

  const handleDownload = () => {
    const text = `Title: ${project.title}\n\nLyrics:\n${project.finalizedLyrics}\n\nStyle: ${project.style}\nTempo: ${project.tempo}`;
    const element = document.createElement("a");
    const file = new Blob([text], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${project.title || 'song'}_lyrics.txt`;
    document.body.appendChild(element);
    element.click();
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            Step 5: Final Song Export
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button onClick={handleCopyAll} className="w-full" variant="secondary">
              <Copy className="mr-2 h-4 w-4" /> Copy Full Text
            </Button>
            <Button onClick={handleDownload} className="w-full" variant="outline">
              <Download className="mr-2 h-4 w-4" /> Download .txt
            </Button>
          </div>

          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Final Lyrics Preview</Label>
              <Textarea 
                readOnly
                className="min-h-[400px] font-mono text-sm bg-muted/20" 
                value={project.finalizedLyrics || ''}
              />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button onClick={onNext} className="bg-primary text-primary-foreground">
              Generate Marketing Materials <Share2 className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}