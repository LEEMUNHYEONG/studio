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
        mvSetting: "시네마틱, 네온 조명"
      });
      onUpdate({ marketing: result });
      toast({ title: "마케팅 자료 생성됨", description: "설명 및 태그가 준비되었습니다." });
    } catch (error) {
      toast({ variant: "destructive", title: "생성 실패" });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "복사됨!" });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Rocket className="h-5 w-5 text-primary" />
            6단계: 마케팅 자료
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Button 
            onClick={handleGenerateMarketing} 
            disabled={loading} 
            className="w-full bg-primary"
          >
            {loading ? "홍보 자료 생성 중..." : "마케팅 문구 생성하기"}
            <Layout className="ml-2 h-4 w-4" />
          </Button>

          {project.marketing && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>YouTube 설명</Label>
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.marketing?.youtubeDescription || '')}>
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                  <Textarea readOnly className="min-h-[150px] text-xs" value={project.marketing.youtubeDescription} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>TikTok 설명</Label>
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.marketing?.tiktokDescription || '')}>
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                  <Textarea readOnly className="min-h-[150px] text-xs" value={project.marketing.tiktokDescription} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>해시태그</Label>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.marketing?.hashtags || '')}>
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                <Textarea readOnly className="min-h-[80px] text-xs" value={project.marketing.hashtags} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>썸네일 아이디어</Label>
                  <Textarea readOnly className="min-h-[120px] text-xs" value={project.marketing.thumbnailIdeas} />
                </div>
                <div className="space-y-2">
                  <Label>MV / 비주얼 프롬프트</Label>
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
