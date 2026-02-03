"use client";

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { Rocket, Copy, Layout } from 'lucide-react';
import { generateMarketingMaterial } from '@/ai/flows/generate-marketing-material';
import { useToast } from '@/hooks/use-toast';

interface Step6Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
}

export function Step6({ project, onUpdate }: Step6Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerateMarketing = async () => {
    setLoading(true);
    try {
      const result = await generateMarketingMaterial({
        title: project.title,
        lyrics: project.finalizedLyrics || project.originalLyrics || '',
        style: project.style || '',
        mvSetting: "Cinematic, neon lighting"
      });
      onUpdate({ marketing: result });
      toast({ title: "Marketing Material Created", description: "Descriptions and tags are ready." });
    } catch (error) {
      toast({ variant: "destructive", title: "Generation failed" });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!" });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Rocket className="h-5 w-5 text-primary" />
            Step 6: Marketing Materials
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Button 
            onClick={handleGenerateMarketing} 
            disabled={loading} 
            className="w-full bg-primary"
          >
            {loading ? "Generating Promo Materials..." : "Generate Marketing Copy"}
            <Layout className="ml-2 h-4 w-4" />
          </Button>

          {project.marketing && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>YouTube Description</Label>
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.marketing?.youtubeDescription || '')}>
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                  <Textarea readOnly className="min-h-[150px] text-xs" value={project.marketing.youtubeDescription} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>TikTok Description</Label>
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.marketing?.tiktokDescription || '')}>
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                  <Textarea readOnly className="min-h-[150px] text-xs" value={project.marketing.tiktokDescription} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Hashtags</Label>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.marketing?.hashtags || '')}>
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                <Textarea readOnly className="min-h-[80px] text-xs" value={project.marketing.hashtags} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Thumbnail Ideas</Label>
                  <Textarea readOnly className="min-h-[120px] text-xs" value={project.marketing.thumbnailIdeas} />
                </div>
                <div className="space-y-2">
                  <Label>MV / Visual Prompts</Label>
                  <Textarea readOnly className="min-h-[120px] text-xs" value={project.marketing.mvPrompts} />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}