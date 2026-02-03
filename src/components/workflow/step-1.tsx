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
      toast({ title: "정보 부족", description: "주제와 장르를 입력해 주세요." });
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
      toast({ title: "가사 생성됨", description: "노래 가사가 준비되었습니다." });
    } catch (error) {
      toast({ variant: "destructive", title: "생성 실패", description: "가사를 생성할 수 없습니다. API 설정을 확인해 주세요." });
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
            1단계: 가사 초안 작성
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>프로젝트 제목</Label>
              <Input 
                placeholder="노래 제목을 입력하세요..." 
                value={project.title} 
                onChange={(e) => onUpdate({ title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>장르</Label>
              <Input 
                placeholder="팝, 락, K-Pop..." 
                value={project.genre || ''} 
                onChange={(e) => onUpdate({ genre: e.target.value })}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label>주제 / 컨셉</Label>
            <Input 
              placeholder="예: 서울의 비 오는 날, 잃어버린 사랑..." 
              value={project.theme || ''} 
              onChange={(e) => onUpdate({ theme: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>스타일 / 분위기</Label>
            <Input 
              placeholder="슬픈, 에너지 넘치는, 우울한..." 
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
              {loading ? "생성 중..." : "AI로 가사 생성하기"}
              <Sparkles className="ml-2 h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2 pt-4">
            <Label>가사 에디터</Label>
            <Textarea 
              className="min-h-[300px] font-mono text-sm leading-relaxed" 
              placeholder="생성된 가사가 여기에 나타나며 직접 입력할 수도 있습니다..."
              value={project.originalLyrics || ''}
              onChange={(e) => onUpdate({ originalLyrics: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => onUpdate({})}>
              <Save className="mr-2 h-4 w-4" /> 임시 저장
            </Button>
            <Button onClick={onNext} className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
              다음 단계 <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
