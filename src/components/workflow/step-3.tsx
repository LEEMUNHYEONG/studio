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
      toast({ title: "가사 없음", description: "1단계를 먼저 완료해 주세요." });
      return;
    }

    setLoading(true);
    try {
      const result = await analyzeLyricsForImprovements({
        lyrics: project.originalLyrics,
        style: project.style || 'modern'
      });
      onUpdate({ analysis: result.analysis, feedbacks: result.feedbacks });
      toast({ title: "분석 완료", description: "AI가 가사를 검토했습니다." });
    } catch (error) {
      toast({ variant: "destructive", title: "분석 실패" });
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
            3단계: AI 분석 및 피드백
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={handleAnalyze} 
            disabled={loading} 
            className="w-full bg-primary"
          >
            {loading ? "분석 중..." : "Gemini AI로 분석하기"}
            <Activity className="ml-2 h-4 w-4" />
          </Button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <div className="space-y-2">
              <Label>구조적 분석</Label>
              <Textarea 
                readOnly
                className="min-h-[300px] bg-muted/50" 
                placeholder="구조적 피드백이 여기에 나타납니다..."
                value={project.analysis || ''}
              />
            </div>
            <div className="space-y-2">
              <Label>구체적인 개선 제안</Label>
              <Textarea 
                readOnly
                className="min-h-[300px] bg-muted/50 border-primary/20" 
                placeholder="상세한 피드백과 라임 제안..."
                value={project.feedbacks || ''}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button onClick={onNext} className="bg-secondary text-secondary-foreground">
              가사 수정 <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
