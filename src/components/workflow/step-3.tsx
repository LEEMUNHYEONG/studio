"use client";

import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Save
} from 'lucide-react';
import { analyzeLyricsForImprovements } from '@/ai/flows/analyze-lyrics-for-improvements';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

interface Step3Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
  onPrev?: () => void;
}

export function Step3({ project, onUpdate, onNext, onPrev }: Step3Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (!project.sunoLyrics) {
      toast({ variant: "destructive", title: "가사 없음", description: "2단계를 먼저 완료하여 가사를 생성해 주세요." });
      return;
    }

    setLoading(true);
    try {
      const result = await analyzeLyricsForImprovements({
        lyrics: project.sunoLyrics,
        stylePrompt: project.sunoStylePromptFull || ''
      });
      onUpdate({ analysisResults: result });
      toast({ title: "분석 완료", description: "Gemini가 정밀 분석을 마쳤습니다." });
    } catch (error) {
      toast({ variant: "destructive", title: "분석 실패", description: "일시적인 오류가 발생했습니다. 다시 시도해 주세요." });
    } finally {
      setLoading(false);
    }
  };

  const analysisItems = [
    { id: 'structure', label: '구조', content: project.analysisResults?.structure },
    { id: 'emotion', label: '감정 표현', content: project.analysisResults?.emotion },
    { id: 'rhythm', label: '운율 및 리듬', content: project.analysisResults?.rhythm },
    { id: 'creativity', label: '창의성', content: project.analysisResults?.creativity },
    { id: 'delivery', label: '전달력', content: project.analysisResults?.delivery },
    { id: 'styleMatch', label: '스타일 프롬프트 적합성', content: project.analysisResults?.styleMatch },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-full mx-auto">
      <div className="flex flex-col items-center gap-2 text-center mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <Search className="h-6 w-6 text-primary" />
          Gemini 정밀 분석 <span className="text-muted-foreground font-normal">💬 Gemini</span>
        </h2>
        <p className="text-sm text-muted-foreground">2단계에서 생성된 가사와 스타일 프롬프트를 정밀 분석하고 개선 사항을 제안합니다.</p>
      </div>

      <div className="flex justify-center mb-8">
        <Button 
          onClick={handleAnalyze} 
          disabled={loading} 
          className="h-14 px-12 bg-white text-black hover:bg-white/90 font-bold rounded-2xl shadow-xl gap-3 text-lg"
        >
          {loading ? (
            <>
              <Activity className="h-5 w-5 animate-spin" />
              분석 중...
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5 text-purple-600" />
              분석 시작
            </>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 분석 대상 영역 */}
        <div className="space-y-6">
          <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden">
            <CardContent className="p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="h-5 w-5 text-primary" />
                  <span className="font-bold">📋 분석 대상</span>
                </div>
                <Button variant="ghost" size="sm" className="h-8 text-xs"><Save className="h-3 w-3 mr-1" /> 저장</Button>
              </div>

              <div className="space-y-4">
                <Label className="text-[13px] font-semibold text-muted-foreground flex items-center gap-2">
                  📝 수노 가사 (지시어 포함)
                </Label>
                <div className="bg-[#1e293b]/40 border border-white/5 p-4 rounded-xl text-xs font-mono leading-relaxed h-[400px] overflow-y-auto scrollbar-hide text-purple-200">
                  {project.sunoLyrics || "2단계 가사가 여기에 나타납니다."}
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-[13px] font-semibold text-muted-foreground flex items-center gap-2">
                  🎨 스타일 프롬프트
                </Label>
                <div className="bg-[#1e293b]/40 border border-white/5 p-4 rounded-xl text-xs font-mono leading-relaxed min-h-[100px] text-muted-foreground">
                  {project.sunoStylePromptFull || "2단계 프롬프트가 여기에 나타납니다."}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 분석 결과 영역 */}
        <div className="space-y-6">
          <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden">
            <CardContent className="p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <div className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-purple-400" />
                  <span className="font-bold">🤖 Gemini 분석 결과</span>
                </div>
                <Badge variant="outline" className="border-purple-500/30 text-purple-300 text-[10px]">정밀 분석 중...</Badge>
              </div>

              <div className="space-y-4">
                {analysisItems.map((item) => (
                  <div key={item.id} className="space-y-2 p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors">
                    <div className="flex items-center gap-2 mb-1">
                      <Lightbulb className="h-4 w-4 text-yellow-400" />
                      <span className="text-[13px] font-bold text-foreground/90">{item.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {item.content || "분석 시작 버튼을 눌러 피드백을 받아보세요."}
                    </p>
                  </div>
                ))}
              </div>

              {!project.analysisResults && !loading && (
                <div className="flex flex-col items-center justify-center py-12 text-center space-y-3 opacity-50">
                  <Search className="h-10 w-10 text-muted-foreground" />
                  <p className="text-sm">데이터가 준비되었습니다.<br/>분석 시작을 눌러주세요.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 하단 내비게이션 */}
      <div className="flex justify-center gap-4 mt-12">
        <Button variant="outline" onClick={onPrev} className="h-14 px-10 rounded-xl border-white/10 hover:bg-white/5 gap-2 font-bold">
          <ChevronLeft className="h-5 w-5" /> 이전 단계로
        </Button>
        <Button onClick={onNext} className="h-14 px-16 rounded-xl bg-[#6366f1] text-white hover:bg-[#4f46e5] shadow-lg gap-2 font-bold text-lg">
          개선안 반영 <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      <footer className="text-center space-y-2 py-10 opacity-60">
        <p className="text-sm font-medium">🎵 Music Creator - AI 가사 & 수노 프롬프트 & 마케팅 자료 생성기</p>
        <p className="text-xs text-muted-foreground">Powered by Google Gemini AI & ChatGPT ✨ | 뮤직모리 채널</p>
      </footer>
    </div>
  );
}
