
"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { 
  Target, 
  Copy, 
  ChevronLeft, 
  ChevronRight, 
  RefreshCw, 
  FileAudio, 
  CheckCircle2, 
  ExternalLink,
  Save,
  Info,
  Zap,
  BarChart3,
  Bot,
  Music
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface Step5Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step5({ project, onUpdate, onNext, onPrev }: Step5Props) {
  const { toast } = useToast();
  const [analyzing, setAnalyzing] = useState(false);

  // 설계도에 따른 등급 계산기
  const getGrade = (score: number) => {
    if (score >= 95) return 'S';
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    return 'C';
  };

  const copyToClipboard = (text: string, title: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: `${title} 복사됨` });
  };

  const scoreBefore = project.analysisResults?.overallScore || 70;
  const scoreAfter = Math.min(100, scoreBefore + (project.selectedImprovementIds?.length || 0) * 5);
  const grade = getGrade(scoreAfter);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-full mx-auto">
      <div className="flex flex-col items-center gap-2 text-center mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <Target className="h-6 w-6 text-primary" />
          5단계: 최종 출력 및 평가
        </h2>
        <p className="text-sm text-muted-foreground">개선된 결과물과 AI의 최종 성능 평가를 확인하세요.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-[#0f172a] border-white/5 rounded-2xl overflow-hidden shadow-xl">
          <CardContent className="p-6 space-y-6">
            <div className="flex justify-between items-center">
              <Label className="text-[15px] font-bold flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" /> 📝 최종 가사 (확정)
              </Label>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.finalizedLyrics || '', '최종 가사')} className="h-8 text-xs bg-white/5">복사</Button>
            </div>
            <Textarea 
              value={project.finalizedLyrics || ''}
              readOnly
              className="bg-black/40 border-white/5 min-h-[450px] text-sm font-mono leading-relaxed text-purple-200 rounded-xl scrollbar-hide"
            />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-[#0f172a] border-white/5 rounded-2xl overflow-hidden shadow-xl">
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-[15px] font-bold flex items-center gap-2">
                  <Zap className="h-4 w-4 text-yellow-400" /> 🎨 최종 스타일 프롬프트
                </Label>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.finalizedStylePrompt || '', '최종 스타일')} className="h-8 text-xs bg-white/5">복사</Button>
              </div>
              <Textarea 
                value={project.finalizedStylePrompt || ''}
                readOnly
                className="bg-black/40 border-white/5 min-h-[120px] text-xs font-mono text-muted-foreground rounded-xl scrollbar-hide"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#0f172a] border-primary/20 rounded-2xl overflow-hidden shadow-xl border">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center gap-2 border-b border-white/5 pb-4">
                <BarChart3 className="h-5 w-5 text-primary" />
                <span className="font-bold text-lg">🤖 AI 최종 성능 평가</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-3">
                  <span className="text-[11px] text-muted-foreground uppercase font-bold tracking-wider">개선 전 점수</span>
                  <div className="flex justify-between items-end">
                    <span className="text-2xl font-black">{scoreBefore}<span className="text-[10px] ml-1">점</span></span>
                  </div>
                  <Progress value={scoreBefore} className="h-1.5" />
                </div>
                <div className="p-4 bg-primary/10 rounded-2xl border border-primary/30 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] text-primary font-bold uppercase tracking-wider">개선 후 점수</span>
                    <Badge className="bg-green-500 text-white border-none text-[10px] font-bold">{grade}</Badge>
                  </div>
                  <div className="flex justify-between items-end">
                    <span className="text-2xl font-black text-primary">{scoreAfter}<span className="text-[10px] ml-1">점</span></span>
                  </div>
                  <Progress value={scoreAfter} className="h-1.5" />
                </div>
              </div>

              <div className="p-5 bg-secondary/20 rounded-2xl border border-white/5 flex gap-4">
                <Bot className="h-6 w-6 text-purple-400 shrink-0" />
                <div className="space-y-1">
                  <span className="text-[13px] font-bold">AI 총평</span>
                  <p className="text-[12px] text-muted-foreground leading-relaxed">
                    선택하신 개선 사항이 반영되어 곡의 서사와 구조적 완성도가 크게 향상되었습니다. 
                    {grade === 'S' || grade === 'A+' ? " 특히 감정선이 매우 풍부해져 Suno AI에서 깊이 있는 표현이 가능할 것입니다." : " 전반적인 밸런스가 잡혔으며, 수노에서 바로 사용하기에 적합한 상태입니다."}
                  </p>
                </div>
              </div>

              <Button className="w-full h-12 bg-primary hover:bg-primary/90 font-bold rounded-xl gap-2" onClick={() => copyToClipboard(`${project.finalizedLyrics}\n\n${project.finalizedStylePrompt}`, '전체 내용')}>
                <Copy className="h-4 w-4" /> 수노용 전체 내용 복사
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-center gap-4 mt-12">
        <Button variant="outline" onClick={onPrev} className="h-12 px-10 rounded-xl border-white/10 hover:bg-white/5 font-bold">
          이전 단계
        </Button>
        <Button onClick={onNext} className="h-12 px-16 rounded-xl bg-[#6366f1] text-white hover:bg-[#4f46e5] shadow-lg font-bold text-base">
          6단계 마케팅 자료 생성 <ChevronRight className="h-5 w-5 ml-2" />
        </Button>
      </div>
    </div>
  );
}
