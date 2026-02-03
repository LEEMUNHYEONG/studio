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
            4단계: 가사 수정 및 확정
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted/30 p-4 rounded-lg border">
            <p className="text-sm text-muted-foreground italic">
              이전 단계의 분석 내용을 참고하여 가사를 완벽하게 다듬어 보세요. 아래에서 가사를 편집하여 최종 버전을 만들 수 있습니다.
            </p>
          </div>

          <div className="flex justify-start gap-2">
            <Button variant="outline" size="sm" onClick={handleApplyBase}>
              <RefreshCw className="mr-2 h-3 w-3" /> 원본 가사로 시작하기
            </Button>
          </div>

          <div className="space-y-2">
            <Label>최종 가사</Label>
            <Textarea 
              className="min-h-[450px] font-mono text-sm leading-relaxed" 
              placeholder="최종 출력을 위해 가사를 여기서 다듬으세요..."
              value={project.finalizedLyrics || ''}
              onChange={(e) => onUpdate({ finalizedLyrics: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button onClick={onNext} className="bg-secondary text-secondary-foreground">
              최종 결과 확인 <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
