"use client";

import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Activity, 
  Lightbulb, 
  ClipboardCheck, 
  Bot,
  Music,
  Palette
} from 'lucide-react';
import { analyzeLyricsForImprovements } from '@/ai/flows/analyze-lyrics-for-improvements';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { storage } from '@/lib/storage';

interface Step3Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: (updates?: Partial<Project>) => void;
  onPrev: (updates?: Partial<Project>) => void;
  aiModel: 'Gemini' | 'ChatGPT';
}

export function Step3({ project, onUpdate, onNext, onPrev, aiModel }: Step3Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (!project.data.sunoLyrics) {
      toast({ variant: "destructive", title: "가사 없음", description: "2단계를 먼저 완료하여 가사를 생성해 주세요." });
      return;
    }

    setLoading(true);
    try {
      const keys = storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;

      const result = await analyzeLyricsForImprovements({
        lyrics: project.data.sunoLyrics,
        stylePrompt: project.data.sunoStylePromptFull || '',
        apiKey,
        model: aiModel,
      });
      onUpdate({ data: { ...project.data, analysisResults: result } });
      toast({ title: "분석 완료", description: "AI가 정밀 분석을 마쳤습니다." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "분석 실패", description: error.message || "분석 중 오류가 발생했습니다." });
    } finally {
      setLoading(false);
    }
  };

  const analysisItems = [
    { id: 'structure', label: '구조', content: project.data.analysisResults?.structure },
    { id: 'emotion', label: '감정 표현', content: project.data.analysisResults?.emotion },
    { id: 'rhythm', label: '운율 및 리듬', content: project.data.analysisResults?.rhythm },
    { id: 'creativity', label: '창의성', content: project.data.analysisResults?.creativity },
    { id: 'delivery', label: '전달력', content: project.data.analysisResults?.delivery },
    { id: 'styleMatch', label: '스타일 프롬프트 적합성', content: project.data.analysisResults?.styleMatch },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-7xl mx-auto">
      <div className="flex flex-col items-center gap-2 text-center mb-4">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <Search className="h-6 w-6 text-primary" />
          AI 정밀 분석
        </h2>
        <p className="text-sm text-muted-foreground">2단계에서 생성된 가사와 스타일 프롬프트를 정밀 분석하고 개선 사항을 제안합니다.</p>
      </div>

      <div className="flex justify-end gap-2 mb-4">
        <Button 
          onClick={handleAnalyze} 
          disabled={loading} 
          className="h-10 px-6 bg-[#6366f1] text-white hover:bg-[#4f46e5] font-bold rounded-xl shadow-lg gap-2 text-sm"
        >
          {loading ? (
            <>
              <Activity className="h-4 w-4 animate-spin" />
              분석 중...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              분석 시작
            </>
          )}
        </Button>
      </div>

      <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden mb-8 text-left">
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-white/5 pb-4">
            <ClipboardCheck className="h-5 w-5 text-primary" />
            <span className="font-bold text-lg">📋 분석 대상</span>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <div className="space-y-3">
              <Label className="text-[13px] font-semibold text-muted-foreground flex items-center gap-2">
                <Music className="h-3.5 w-3.5" /> 📝 수노 가사
              </Label>
              <ScrollArea className="h-[300px] w-full rounded-xl border border-white/5 bg-black/20 p-4">
                <div className="text-xs font-mono leading-relaxed text-purple-200 whitespace-pre-wrap">
                  {project.data.sunoLyrics || "2단계 가사가 여기에 나타납니다."}
                </div>
              </ScrollArea>
            </div>

            <div className="space-y-3">
              <Label className="text-[13px] font-semibold text-muted-foreground flex items-center gap-2">
                <Palette className="h-3.5 w-3.5" /> 🎨 스타일 프롬프트
              </Label>
              <div className="bg-black/20 border border-white/5 p-4 rounded-xl text-xs font-mono leading-relaxed text-muted-foreground break-words">
                {project.data.sunoStylePromptFull || "2단계 프롬프트가 여기에 나타납니다."}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden text-left">
        <CardContent className="p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-purple-400" />
              <span className="font-bold text-lg">🤖 AI 분석 결과 ({aiModel})</span>
            </div>
            {loading && <Badge variant="outline" className="border-purple-500/30 text-purple-300 animate-pulse text-[10px]">분석 중...</Badge>}
          </div>

          <div className="space-y-3">
            {analysisItems.map((item) => (
              <div key={item.id} className="flex gap-4 p-5 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-all group">
                <div className="mt-1 shrink-0">
                  <div className="p-2 bg-yellow-400/10 rounded-lg group-hover:bg-yellow-400/20 transition-colors">
                    <Lightbulb className="h-5 w-5 text-yellow-400" />
                  </div>
                </div>
                <div className="space-y-1.5 text-left">
                  <span className="text-[14px] font-bold text-foreground/90">{item.label}</span>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.content || (loading ? "분석 중..." : "분석 시작 버튼을 눌러 피드백을 받아보세요.")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center gap-4 mt-12">
        <Button variant="outline" onClick={() => onPrev()} className="h-12 px-10 rounded-xl border-white/10 hover:bg-white/5 gap-2 font-bold bg-[#1e293b]/50">
          <ChevronLeft className="h-5 w-5" /> 이전
        </Button>
        <Button onClick={() => onNext()} className="h-12 px-16 rounded-xl bg-[#6366f1] text-white hover:bg-[#4f46e5] shadow-lg gap-2 font-bold text-base">
          🔧 개선안 반영 <ChevronRight className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
