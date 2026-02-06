
"use client";

import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { 
  Search, 
  ChevronRight, 
  Sparkles, 
  Lightbulb, 
  ClipboardCheck, 
  Bot,
  Music,
  Palette,
  Loader2,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { analyzeLyricsForImprovements } from '@/ai/flows/analyze-lyrics-for-improvements';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { storage } from '@/lib/storage';

interface Step3Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: (updates?: Partial<Project>) => void;
  onPrev: (updates?: Partial<Project>) => void;
  aiModel: 'Gemini' | 'ChatGPT';
  cloudKeys?: { gemini?: string; openai?: string };
}

export function Step3({ project, onUpdate, onNext, onPrev, aiModel, cloudKeys }: Step3Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleAnalyze = async () => {
    const lyricsToAnalyze = project.data.sunoLyrics || project.data.originalLyrics;
    if (!lyricsToAnalyze) {
      toast({ variant: "destructive", title: "데이터 부족", description: "분석할 가사가 없습니다. 1단계로 돌아가 가사를 작성해 주세요." });
      return;
    }

    setLoading(true);
    try {
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;
      
      if (!apiKey) {
        toast({ variant: "destructive", title: "API 키 누락", description: "관리자 메뉴에서 API 키를 먼저 설정해 주세요." });
        setLoading(false);
        return;
      }

      const result = await analyzeLyricsForImprovements({
        lyrics: lyricsToAnalyze,
        stylePrompt: project.data.sunoStylePromptFull || '',
        apiKey,
        model: aiModel,
      });

      onUpdate({ data: { ...project.data, analysisResults: result } });
      toast({ title: "정밀 분석 완료", description: "곡의 완성도를 항목별로 채점했습니다." });
    } catch (error: any) {
      console.error("Step 3 Analysis Error:", error);
      toast({ 
        variant: "destructive", 
        title: "분석 실패", 
        description: error.message === 'Failed to fetch' 
          ? "서버와의 연결이 일시적으로 끊겼습니다. 잠시 후 다시 시도해 주세요." 
          : error.message 
      });
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: 'structure', label: '곡 구조', data: project.data.analysisResults?.structure },
    { id: 'emotion', label: '감정 표현', data: project.data.analysisResults?.emotion },
    { id: 'rhythm', label: '운율/리듬', data: project.data.analysisResults?.rhythm },
    { id: 'creativity', label: '창의성', data: project.data.analysisResults?.creativity },
    { id: 'delivery', label: '전달력', data: project.data.analysisResults?.delivery },
    { id: 'styleMatch', label: '스타일 적합성', data: project.data.analysisResults?.styleMatch },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col items-center gap-1 text-center">
        <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
          <Search className="h-5 w-5 text-primary" /> AI 항목별 정밀 분석
        </h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">100점 만점 기준 채점 및 취약점 보완 가이드</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-950/50 border-white/5 rounded-3xl text-left overflow-hidden h-fit">
          <CardContent className="p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><ClipboardCheck className="h-4 w-4" /> 분석 대상</span>
              {project.data.analysisResults && (
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black text-slate-500 uppercase">종합 점수</span>
                  <div className="h-10 w-10 rounded-full border-2 border-primary flex items-center justify-center bg-primary/10">
                    <span className="text-sm font-black text-primary">{project.data.analysisResults.overallScore}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <ScrollArea className="h-[250px] w-full rounded-2xl border border-white/5 bg-black/20 p-5">
                <div className="text-[12px] font-mono leading-relaxed text-slate-300 whitespace-pre-wrap">{project.data.sunoLyrics || project.data.originalLyrics}</div>
              </ScrollArea>
              <div className="bg-black/20 border border-white/5 p-4 rounded-xl text-[10px] font-mono text-slate-400 truncate">{project.data.sunoStylePromptFull}</div>
            </div>

            <Button onClick={handleAnalyze} disabled={loading} className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl gap-3 shadow-2xl text-[11px] uppercase tracking-widest transition-all">
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  분석 중... (최대 1분 소요)
                </>
              ) : (
                <>
                  <TrendingUp className="h-5 w-5" />
                  AI 분석 및 채점 시작
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {categories.map((cat) => (
            <Card key={cat.id} className="bg-slate-950/50 border-white/5 rounded-2xl text-left overflow-hidden group hover:border-primary/30 transition-all">
              <CardContent className="p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded-lg ${cat.data && cat.data.score < 70 ? 'bg-red-500/10 text-red-400' : 'bg-primary/10 text-primary'}`}>
                      <Lightbulb className="h-4 w-4" />
                    </div>
                    <span className="text-[11px] font-black text-white uppercase tracking-widest">{cat.label}</span>
                  </div>
                  {cat.data && (
                    <Badge variant={cat.data.score < 70 ? "destructive" : "default"} className="h-6 text-[10px] font-black rounded-md">{cat.data.score}점</Badge>
                  )}
                </div>
                {cat.data ? (
                  <div className="space-y-3">
                    <Progress value={cat.data.score} className={`h-1 ${cat.data.score < 70 ? 'bg-red-950' : 'bg-slate-900'}`} />
                    <p className="text-[11px] text-slate-400 leading-relaxed">{cat.data.analysis}</p>
                    {cat.data.score < 100 && cat.data.improvements.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {cat.data.improvements.slice(0, 2).map((imp, idx) => (
                          <Badge key={idx} variant="outline" className="text-[8px] border-white/5 bg-white/5 text-slate-500 font-bold px-2 py-0.5">💡 {imp.slice(0, 30)}...</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-10 flex items-center justify-center border border-dashed border-white/5 rounded-xl text-[9px] font-black text-slate-600 uppercase tracking-widest">
                    {loading ? "AI가 데이터를 검토 중입니다..." : "분석 시작 버튼을 눌러주세요."}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {project.data.analysisResults?.summary && (
        <Card className="bg-primary/5 border-primary/20 rounded-2xl p-6 text-center">
          <p className="text-[11px] text-slate-300 font-medium italic">“ {project.data.analysisResults.summary} ”</p>
        </Card>
      )}

      <div className="flex justify-center gap-4 pt-10 border-t border-white/5">
        <Button variant="ghost" onClick={() => onPrev()} className="h-12 px-12 rounded-xl text-[11px] font-black uppercase text-slate-500 hover:text-white transition-all">이전</Button>
        <Button onClick={() => onNext()} disabled={!project.data.analysisResults || loading} className="h-12 px-20 bg-slate-100 hover:bg-white text-slate-900 rounded-xl text-[11px] font-black uppercase tracking-widest shadow-2xl transition-all gap-2">개선안 선택 및 반영 <ChevronRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}
