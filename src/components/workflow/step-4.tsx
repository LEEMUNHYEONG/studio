"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { 
  CheckCircle2, 
  ChevronRight, 
  Sparkles, 
  Bot,
  Check,
  Wand2,
  TrendingUp,
  Loader2
} from 'lucide-react';
import { applyImprovements } from '@/ai/flows/apply-improvements';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from "@/components/ui/checkbox";
import { storage } from '@/lib/storage';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from "@/components/ui/scroll-area";

interface Step4Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: (updates?: Partial<Project>) => void;
  onPrev: (updates?: Partial<Project>) => void;
  aiModel: 'Gemini' | 'ChatGPT';
  cloudKeys?: { gemini?: string; openai?: string };
}

export function Step4({ project, onUpdate, onNext, onPrev, aiModel, cloudKeys }: Step4Props) {
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(project.data.selectedImprovementIds || []);
  const { toast } = useToast();

  const improvementItems = useMemo(() => {
    if (!project.data.analysisResults) return [];
    const results = project.data.analysisResults;
    const items: { id: string; category: string; content: string }[] = [];
    
    const categories = ['structure', 'emotion', 'rhythm', 'creativity', 'delivery', 'styleMatch'] as const;
    categories.forEach(cat => {
      const data = results[cat];
      if (data && data.score < 100) {
        data.improvements.forEach((imp, idx) => {
          items.push({ id: `${cat}-${idx}`, category: cat, content: imp });
        });
      }
    });
    return items;
  }, [project.data.analysisResults]);

  const beforeScore = project.data.analysisResults?.overallScore || 0;
  const estimatedBoost = selectedIds.length * 3; // 가상의 향상 점수
  const afterScore = Math.min(100, beforeScore + estimatedBoost);

  const handleToggleId = (id: string) => {
    const updated = selectedIds.includes(id)
      ? selectedIds.filter(i => i !== id)
      : [...selectedIds, id];
    setSelectedIds(updated);
    onUpdate({ data: { ...project.data, selectedImprovementIds: updated } });
  };

  const handleApply = async (isAll = false) => {
    const targets = isAll 
      ? improvementItems.map(i => i.content) 
      : improvementItems.filter(i => selectedIds.includes(i.id)).map(i => i.content);
    
    if (targets.length === 0) {
      toast({ variant: "destructive", title: "선택 항목 없음", description: "반영할 개선 사항을 선택해 주세요." });
      return;
    }

    setLoading(true);
    try {
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;

      const result = await applyImprovements({
        lyrics: project.data.sunoLyrics || '',
        stylePrompt: project.data.sunoStylePromptFull || '',
        selectedImprovements: targets,
        apiKey,
        model: aiModel,
      });
      
      onUpdate({ 
        data: {
          ...project.data,
          finalizedLyrics: result.refinedLyrics,
          finalizedStylePrompt: result.refinedStylePrompt
        }
      });
      toast({ title: "개선 사항 반영 및 확정 완료" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "생성 실패", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col items-center gap-1 text-center">
        <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-primary" /> 개선안 선택 및 확정
        </h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">3단계 분석 결과를 바탕으로 원하는 요소만 골라 적용</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 bg-slate-950/50 border-white/5 rounded-3xl text-left overflow-hidden">
          <CardContent className="p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Bot className="h-4 w-4 text-primary" /> AI 제안 개선 목록</span>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])} className="h-8 text-[9px] font-black uppercase text-slate-500">Deselect All</Button>
                <Button size="sm" variant="ghost" onClick={() => setSelectedIds(improvementItems.map(i => i.id))} className="h-8 text-[9px] font-black uppercase text-primary">Select All</Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {improvementItems.length > 0 ? (
                improvementItems.map((item) => (
                  <div 
                    key={item.id} 
                    onClick={() => handleToggleId(item.id)}
                    className={`flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer ${
                      selectedIds.includes(item.id) 
                        ? 'bg-primary/10 border-primary/30' 
                        : 'bg-white/5 border-white/5 hover:bg-white/10'
                    }`}
                  >
                    <Checkbox checked={selectedIds.includes(item.id)} onCheckedChange={() => handleToggleId(item.id)} className="mt-1" />
                    <div className="space-y-1">
                      <span className="text-[8px] font-black text-primary uppercase tracking-widest">{item.category}</span>
                      <p className="text-[11px] text-slate-300 leading-relaxed font-bold">{item.content}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-20 text-slate-600 text-[10px] font-black uppercase tracking-widest border border-dashed border-white/5 rounded-2xl">
                  개선이 필요한 항목이 없습니다. (모두 100점!)
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-slate-950/50 border-white/5 rounded-3xl p-8 space-y-8 h-fit text-left">
            <div className="space-y-6">
              <div className="flex items-center gap-2 border-b border-white/5 pb-4">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quality Forecast</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="text-[9px] font-black text-slate-500 uppercase">Before</span>
                  <div className="text-2xl font-black text-slate-400">{beforeScore}점</div>
                </div>
                <div className="space-y-2">
                  <span className="text-[9px] font-black text-primary uppercase">Predicted</span>
                  <div className="text-2xl font-black text-primary">{afterScore}점</div>
                </div>
              </div>
              
              <Progress value={afterScore} className="h-1 bg-slate-900" />
              
              <p className="text-[10px] text-slate-500 leading-relaxed">
                {selectedIds.length}개의 개선안을 반영할 준비가 되었습니다. AI가 이 제안들을 바탕으로 가사와 스타일 프롬프트를 정교하게 수정합니다.
              </p>

              <Button 
                onClick={() => handleApply(false)} 
                disabled={loading || selectedIds.length === 0} 
                className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl gap-3 shadow-2xl text-[11px] uppercase tracking-widest transition-all"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                선택 항목 가사에 반영
              </Button>
            </div>
          </Card>

          {project.data.finalizedLyrics && (
            <Card className="bg-emerald-500/5 border-emerald-500/20 rounded-3xl p-6 text-center animate-in zoom-in-95 duration-500">
              <Check className="h-8 w-8 text-emerald-500 mx-auto mb-3" />
              <h4 className="text-[11px] font-black text-emerald-400 uppercase tracking-widest mb-1">Finalized!</h4>
              <p className="text-[10px] text-slate-400">가사와 스타일이 최종 확정되었습니다.</p>
            </Card>
          )}
        </div>
      </div>

      {project.data.finalizedLyrics && (
        <Card className="bg-slate-950 border-white/10 rounded-3xl overflow-hidden animate-in slide-in-from-bottom-4 duration-700 text-left">
          <CardContent className="p-8 space-y-6">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4">
              <Wand2 className="h-5 w-5 text-primary" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Preview Final Output</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Final Lyrics</Label>
                <ScrollArea className="h-[300px] w-full rounded-2xl bg-black/40 p-6">
                  <pre className="text-[12px] font-mono text-slate-300 leading-relaxed whitespace-pre-wrap">{project.data.finalizedLyrics}</pre>
                </ScrollArea>
              </div>
              <div className="space-y-3">
                <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Final Style Prompt</Label>
                <div className="bg-black/40 p-5 rounded-2xl border border-white/5 text-[11px] font-mono text-slate-400 leading-relaxed min-h-[120px]">
                  {project.data.finalizedStylePrompt}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-center gap-4 pt-10 border-t border-white/5">
        <Button variant="ghost" onClick={() => onPrev()} className="h-12 px-12 rounded-xl text-[11px] font-black uppercase text-slate-500 hover:text-white transition-all">이전</Button>
        <Button onClick={() => onNext()} disabled={!project.data.finalizedLyrics} className="h-12 px-20 bg-slate-100 hover:bg-white text-slate-900 rounded-xl text-[11px] font-black uppercase tracking-widest shadow-2xl transition-all gap-2">최종 결과 확인 <ChevronRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}
