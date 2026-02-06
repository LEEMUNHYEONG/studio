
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
  Palette,
  Loader2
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
  cloudKeys?: { gemini?: string; openai?: string };
}

export function Step3({ project, onUpdate, onNext, onPrev, aiModel, cloudKeys }: Step3Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleAnalyze = async () => {
    // 1. 데이터 존재 유무 확인
    const lyricsToAnalyze = project.data.sunoLyrics || project.data.originalLyrics;
    if (!lyricsToAnalyze) {
      toast({ 
        variant: "destructive", 
        title: "데이터 부족", 
        description: "가사가 작성되지 않았습니다. 1~2단계를 먼저 완료해 주세요." 
      });
      return;
    }

    // 2. 인증 정보 및 설정 준비
    setLoading(true);
    try {
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;

      if (!apiKey) {
        throw new Error("API 키가 설정되지 않았습니다. 관리자 메뉴를 확인해 주세요.");
      }

      // 3. AI 분석 플로우 호출
      const result = await analyzeLyricsForImprovements({
        lyrics: lyricsToAnalyze,
        stylePrompt: project.data.sunoStylePromptFull || '',
        apiKey,
        model: aiModel,
      });

      // 4. 결과 저장 및 동기화
      onUpdate({ 
        data: { 
          ...project.data, 
          analysisResults: result 
        } 
      });
      
      toast({ title: "분석 완료", description: "AI 프로듀서의 정밀 분석이 완료되었습니다." });
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "분석 실패", 
        description: error.message || "AI 서버와 통신 중 오류가 발생했습니다." 
      });
    } finally {
      setLoading(false);
    }
  };

  const analysisItems = [
    { id: 'structure', label: '곡 구조 (Structure)', content: project.data.analysisResults?.structure },
    { id: 'emotion', label: '감정 선 (Emotion)', content: project.data.analysisResults?.emotion },
    { id: 'rhythm', label: '운율 및 리듬 (Rhythm)', content: project.data.analysisResults?.rhythm },
    { id: 'creativity', label: '창의적 표현 (Creativity)', content: project.data.analysisResults?.creativity },
    { id: 'delivery', label: '메시지 전달력 (Delivery)', content: project.data.analysisResults?.delivery },
    { id: 'styleMatch', label: '스타일 적합성 (Style Match)', content: project.data.analysisResults?.styleMatch },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col items-center gap-1 text-center">
        <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
          <Search className="h-5 w-5 text-primary" /> AI Precision Analysis
        </h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">가사와 스타일의 완성도를 6가지 항목으로 정밀 분석</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 왼쪽: 분석 대상 데이터 요약 */}
        <Card className="bg-slate-950/50 border-white/5 rounded-3xl text-left overflow-hidden">
          <CardContent className="p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-primary" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Analysis Target</span>
              </div>
              {project.data.analysisResults && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-slate-500 uppercase">Score:</span>
                  <span className="text-xl font-black text-primary">{project.data.analysisResults.overallScore}</span>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Music className="h-3 w-3" /> Lyrics Draft
                </Label>
                <ScrollArea className="h-[300px] w-full rounded-2xl border border-white/5 bg-black/20 p-6">
                  <div className="text-[12px] font-mono leading-relaxed text-slate-300 whitespace-pre-wrap">
                    {project.data.sunoLyrics || project.data.originalLyrics || "분석할 가사가 없습니다."}
                  </div>
                </ScrollArea>
              </div>

              <div className="space-y-3">
                <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Palette className="h-3 w-3" /> Suno Style Prompt
                </Label>
                <div className="bg-black/20 border border-white/5 p-5 rounded-2xl text-[11px] font-mono leading-relaxed text-slate-400 break-words">
                  {project.data.sunoStylePromptFull || "설정된 스타일 프롬프트가 없습니다."}
                </div>
              </div>
            </div>

            <Button 
              onClick={handleAnalyze} 
              disabled={loading} 
              className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl gap-3 shadow-2xl text-[11px] uppercase tracking-widest transition-all"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
              AI 분석 시작하기
            </Button>
          </CardContent>
        </Card>

        {/* 오른쪽: AI 분석 결과 레포트 */}
        <Card className="bg-slate-950/50 border-white/5 rounded-3xl text-left overflow-hidden">
          <CardContent className="p-8 space-y-6">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4">
              <Bot className="h-5 w-5 text-primary" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">AI Producer Review ({aiModel})</span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {analysisItems.map((item) => (
                <div key={item.id} className="flex gap-4 p-5 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all group">
                  <div className="mt-1">
                    <div className="p-2 bg-primary/10 rounded-xl group-hover:bg-primary/20 transition-colors">
                      <Lightbulb className="h-4 w-4 text-primary" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] font-black text-white uppercase tracking-widest">{item.label}</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {item.content || (loading ? "분석 리포트를 생성하는 중입니다..." : "분석 시작 버튼을 눌러 피드백을 받아보세요.")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            
            {project.data.analysisResults?.summary && (
              <div className="p-5 bg-primary/5 rounded-2xl border border-primary/10 text-[10px] text-slate-400 leading-relaxed italic">
                💡 {project.data.analysisResults.summary}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center gap-4 pt-10 border-t border-white/5">
        <Button variant="ghost" onClick={() => onPrev()} className="h-12 px-12 rounded-xl text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all">이전 단계</Button>
        <Button onClick={() => onNext()} className="h-12 px-20 bg-slate-100 hover:bg-white text-slate-900 rounded-xl text-[11px] font-black uppercase tracking-widest shadow-2xl transition-all gap-2">개선안 반영하기 <ChevronRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}
