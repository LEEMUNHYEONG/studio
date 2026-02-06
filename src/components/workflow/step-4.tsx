"use client";

import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Copy,
  Bot,
  Info,
  Check,
  Wand2
} from 'lucide-react';
import { applyImprovements } from '@/ai/flows/apply-improvements';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from "@/components/ui/checkbox";
import { storage } from '@/lib/storage';

interface Step4Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: (updates?: Partial<Project>) => void;
  onPrev: (updates?: Partial<Project>) => void;
  aiModel: 'Gemini' | 'ChatGPT';
}

export function Step4({ project, onUpdate, onNext, onPrev, aiModel }: Step4Props) {
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(project.data.selectedImprovementIds || []);
  const { toast } = useToast();

  const improvementItems = [
    { id: 'structure', label: '구조', description: project.data.analysisResults?.structure || '구조적 개선 사항이 없습니다.' },
    { id: 'emotion', label: '감정 표현', description: project.data.analysisResults?.emotion || '감정적 개선 사항이 없습니다.' },
    { id: 'rhythm', label: '운율 및 리듬', description: project.data.analysisResults?.rhythm || '운율적 개선 사항이 없습니다.' },
    { id: 'creativity', label: '창의성', description: project.data.analysisResults?.creativity || '창의적 개선 사항이 없습니다.' },
    { id: 'delivery', label: '전달력', description: project.data.analysisResults?.delivery || '전달력 개선 사항이 없습니다.' },
    { id: 'styleMatch', label: '스타일 프롬프트 적합성', description: project.data.analysisResults?.styleMatch || '스타일 적합성 개선 사항이 없습니다.' },
  ];

  const handleToggleId = (id: string) => {
    const updated = selectedIds.includes(id)
      ? selectedIds.filter(i => i !== id)
      : [...selectedIds, id];
    setSelectedIds(updated);
    onUpdate({ data: { ...project.data, selectedImprovementIds: updated } });
  };

  const handleApply = async (isAll = false) => {
    const targets = isAll ? improvementItems.map(i => i.description) : improvementItems.filter(i => selectedIds.includes(i.id)).map(i => i.description);
    
    if (targets.length === 0) {
      toast({ variant: "destructive", title: "선택 항목 없음", description: "적용할 개선 사항을 선택해 주세요." });
      return;
    }

    setLoading(true);
    try {
      const keys = storage.getApiKeys();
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
      toast({ title: "최종 확정 완료" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "생성 실패", description: error.message || "개선안 적용 중 오류가 발생했습니다." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-full mx-auto">
      <div className="flex flex-col items-center gap-2 text-center mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <CheckCircle2 className="h-6 w-6 text-primary" />
          최종 확정
        </h2>
      </div>

      <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden text-left">
        <CardContent className="p-8 space-y-10">
          <div className="space-y-6">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4">
              <Bot className="h-5 w-5 text-purple-400" />
              <span className="font-bold text-lg">🤖 AI 제안 사항 선택 ({aiModel})</span>
            </div>

            <div className="space-y-2">
              {improvementItems.map((item) => (
                <div 
                  key={item.id} 
                  onClick={() => handleToggleId(item.id)}
                  className={`flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer ${
                    selectedIds.includes(item.id) 
                      ? 'bg-primary/10 border-primary/30 ring-1 ring-primary/20' 
                      : 'bg-white/5 border-white/5 hover:bg-white/10'
                  }`}
                >
                  <Checkbox checked={selectedIds.includes(item.id)} onCheckedChange={() => handleToggleId(item.id)} className="mt-1" />
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-primary-foreground/90">{item.label}</span>
                    <p className="text-[13px] text-muted-foreground leading-relaxed">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl border border-white/5">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-muted-foreground">선택된 개선안: <span className="text-primary">{selectedIds.length}개</span></span>
              </div>
              <div className="flex gap-3">
                <Button onClick={() => handleApply(false)} disabled={loading || selectedIds.length === 0} className="bg-[#6366f1] h-10 px-6 font-bold rounded-xl text-xs">
                  <Check className="h-3.5 w-3.5 mr-2" /> 선택 적용
                </Button>
                <Button onClick={() => handleApply(true)} disabled={loading} className="bg-primary h-10 px-6 font-bold rounded-xl text-xs">
                  <Sparkles className="h-3.5 w-3.5 mr-2" /> 전체 적용
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-10 border-t border-white/5">
            <Label className="text-[15px] font-bold flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-primary" /> 📝 확정된 가사
            </Label>
            <Textarea 
              value={project.data.finalizedLyrics || ''}
              onChange={(e) => onUpdate({ data: { ...project.data, finalizedLyrics: e.target.value } })}
              className="bg-black/30 border-white/5 min-h-[400px] text-sm font-mono leading-relaxed text-purple-200 rounded-xl scrollbar-hide"
            />
          </div>

          <div className="space-y-4 pt-10 border-t border-white/5">
            <Label className="text-[15px] font-bold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-400" /> 🎨 확정된 스타일 프롬프트
            </Label>
            <Textarea 
              value={project.data.finalizedStylePrompt || ''}
              onChange={(e) => onUpdate({ data: { ...project.data, finalizedStylePrompt: e.target.value } })}
              className="bg-black/30 border-white/5 min-h-[120px] text-xs font-mono leading-relaxed text-muted-foreground rounded-xl scrollbar-hide"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center gap-4 mt-12">
        <Button variant="outline" onClick={() => onPrev()} className="h-12 px-10 rounded-xl">이전</Button>
        <Button onClick={() => onNext()} className="h-12 px-16 rounded-xl bg-[#6366f1] text-white font-bold text-base">✅ 확정 완료 <ChevronRight className="h-5 w-5 ml-2" /></Button>
      </div>
    </div>
  );
}
