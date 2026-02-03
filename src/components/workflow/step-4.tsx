"use client";

import React, { useState, useEffect } from 'react';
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
  RefreshCw,
  Copy,
  Edit,
  Bot,
  Info,
  Check,
  History,
  Save,
  Wand2
} from 'lucide-react';
import { applyImprovements } from '@/ai/flows/apply-improvements';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

interface Step4Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step4({ project, onUpdate, onNext, onPrev }: Step4Props) {
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(project.selectedImprovementIds || []);
  const { toast } = useToast();

  const improvementItems = [
    { id: 'structure', label: '구조', description: project.analysisResults?.structure || 'Bridge 섹션을 강화하여 곡의 흐름에 변화를 주고, 긴장감을 높여야 합니다.' },
    { id: 'emotion', label: '감정 표현', description: project.analysisResults?.emotion || '가사의 어휘를 다양화하고, 감정의 변화를 세밀하게 묘사하여 더욱 풍부한 감정을 전달해야 합니다.' },
    { id: 'rhythm', label: '운율 및 리듬', description: project.analysisResults?.rhythm || '가사의 운율과 리듬을 다양화하여 곡의 활력을 높여야 합니다.' },
    { id: 'creativity', label: '창의성', description: project.analysisResults?.creativity || '독특한 비유나 상징을 사용하여 가사의 내용을 더욱 참신하게 만들어야 합니다.' },
    { id: 'delivery', label: '전달력', description: project.analysisResults?.delivery || '가사에 구체적인 상황이나 감정을 묘사하여 메시지를 더욱 명확하게 전달해야 합니다.' },
    { id: 'styleMatch', label: '스타일 프롬프트 적합성', description: project.analysisResults?.styleMatch || '스타일 프롬프트 중 일부 요소를 가사에 반영하거나, 음악적인 편곡을 통해 스타일의 다양성을 확보해야 합니다.' },
  ];

  const handleToggleId = (id: string) => {
    const updated = selectedIds.includes(id)
      ? selectedIds.filter(i => i !== id)
      : [...selectedIds, id];
    setSelectedIds(updated);
    onUpdate({ selectedImprovementIds: updated });
  };

  const handleSelectAll = () => {
    const allIds = improvementItems.map(item => item.id);
    setSelectedIds(allIds);
    onUpdate({ selectedImprovementIds: allIds });
  };

  const handleClearAll = () => {
    setSelectedIds([]);
    onUpdate({ selectedImprovementIds: [] });
  };

  const handleApply = async (isAll = false) => {
    const targets = isAll ? improvementItems.map(i => i.description) : improvementItems.filter(i => selectedIds.includes(i.id)).map(i => i.description);
    
    if (targets.length === 0) {
      toast({ variant: "destructive", title: "선택 항목 없음", description: "적용할 개선 사항을 선택해 주세요." });
      return;
    }

    setLoading(true);
    try {
      const result = await applyImprovements({
        lyrics: project.sunoLyrics || '',
        stylePrompt: project.sunoStylePromptFull || '',
        selectedImprovements: targets
      });
      
      onUpdate({ 
        finalizedLyrics: result.refinedLyrics,
        finalizedStylePrompt: result.refinedStylePrompt
      });
      toast({ title: "최종 확정 완료", description: "개선 사항이 반영된 최종 버전이 생성되었습니다." });
    } catch (error) {
      toast({ variant: "destructive", title: "생성 실패", description: "다시 시도해 주세요." });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: "복사됨!" });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-full mx-auto">
      <div className="flex flex-col items-center gap-2 text-center mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <CheckCircle2 className="h-6 w-6 text-primary" />
          최종 확정 <span className="text-muted-foreground font-normal">💬 ChatGPT</span>
        </h2>
        <p className="text-sm text-muted-foreground">Gemini의 개선안이 반영된 최종 가사와 스타일 프롬프트</p>
      </div>

      <div className="flex justify-end gap-2 mb-4">
        <Button variant="outline" size="sm" className="h-10 px-4 bg-[#1e293b]/50 border-white/5 rounded-xl text-xs gap-2">
          <Save className="h-3.5 w-3.5" /> 저장
        </Button>
      </div>

      <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden">
        <CardContent className="p-8 space-y-10">
          {/* 개선 사항 선택 영역 */}
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-purple-400" />
                <span className="font-bold text-lg">🤖 Gemini 제안 사항</span>
                <span className="text-xs text-muted-foreground ml-2">3단계에서 분석된 개선 사항 - 적용할 항목을 선택하세요</span>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={handleSelectAll} className="h-8 text-[11px] hover:bg-white/5">전체 선택</Button>
                <Button variant="ghost" size="sm" onClick={handleClearAll} className="h-8 text-[11px] hover:bg-white/5">전체 해제</Button>
              </div>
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
                  <Checkbox 
                    checked={selectedIds.includes(item.id)} 
                    onCheckedChange={() => handleToggleId(item.id)}
                    className="mt-1"
                  />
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
                <p className="text-[11px] text-muted-foreground/60 flex items-center gap-1">
                  <Info className="h-3 w-3" /> 개선안을 선택한 후 버튼을 클릭하여 AI에 반영하세요.
                </p>
              </div>
              <div className="flex gap-3">
                <Button 
                  onClick={() => handleApply(false)} 
                  disabled={loading || selectedIds.length === 0}
                  className="bg-[#6366f1] hover:bg-[#4f46e5] h-10 px-6 font-bold rounded-xl text-xs"
                >
                  <Check className="h-3.5 w-3.5 mr-2" /> 선택한 항목만 적용
                </Button>
                <Button 
                  onClick={() => handleApply(true)} 
                  disabled={loading}
                  className="bg-primary hover:bg-primary/90 h-10 px-6 font-bold rounded-xl text-xs"
                >
                  <Sparkles className="h-3.5 w-3.5 mr-2" /> 전체 적용
                </Button>
              </div>
            </div>
          </div>

          {/* 최종 가사 영역 */}
          <div className="space-y-4 pt-10 border-t border-white/5">
            <div className="flex justify-between items-center">
              <div className="flex flex-col">
                <Label className="text-[15px] font-bold flex items-center gap-2">
                  <Wand2 className="h-4 w-4 text-primary" /> 📝 확정된 가사 (지시어 포함)
                </Label>
                <span className="text-[11px] text-muted-foreground mt-1">ChatGPT가 개선안을 반영하여 확정한 최종 가사</span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => copyToClipboard(project.finalizedLyrics || '')} className="h-8 text-xs gap-2 rounded-lg bg-black/20 border-white/10">
                  <Copy className="h-3 w-3" /> 가사 복사
                </Button>
                <Button variant="outline" size="sm" className="h-8 text-xs gap-2 rounded-lg bg-black/20 border-white/10">
                  <Edit className="h-3 w-3" /> 수정하기
                </Button>
              </div>
            </div>
            <Textarea 
              value={project.finalizedLyrics || ''}
              onChange={(e) => onUpdate({ finalizedLyrics: e.target.value })}
              className="bg-black/30 border-white/5 min-h-[400px] text-sm font-mono leading-relaxed text-purple-200 rounded-xl scrollbar-hide"
              placeholder="개선안을 적용하면 여기에 최종 가사가 나타납니다..."
            />
          </div>

          {/* 최종 프롬프트 영역 */}
          <div className="space-y-4 pt-10 border-t border-white/5">
            <div className="flex justify-between items-center">
              <div className="flex flex-col">
                <Label className="text-[15px] font-bold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-purple-400" /> 🎨 확정된 스타일 프롬프트
                </Label>
                <span className="text-[11px] text-muted-foreground mt-1">ChatGPT가 개선안을 반영하여 확정한 최종 스타일 프롬프트</span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => copyToClipboard(project.finalizedStylePrompt || '')} className="h-8 text-xs gap-2 rounded-lg bg-black/20 border-white/10">
                  <Copy className="h-3 w-3" /> 스타일 복사
                </Button>
                <Button variant="outline" size="sm" className="h-8 text-xs gap-2 rounded-lg bg-black/20 border-white/10">
                  <Edit className="h-3 w-3" /> 수정하기
                </Button>
              </div>
            </div>
            <Textarea 
              value={project.finalizedStylePrompt || ''}
              onChange={(e) => onUpdate({ finalizedStylePrompt: e.target.value })}
              className="bg-black/30 border-white/5 min-h-[120px] text-xs font-mono leading-relaxed text-muted-foreground rounded-xl scrollbar-hide"
              placeholder="개선안을 적용하면 여기에 최종 스타일 프롬프트가 나타납니다..."
            />
          </div>

          {/* 재생성 및 이력 */}
          <div className="space-y-4 pt-10 border-t border-white/5">
            <Label className="text-[13px] font-bold flex items-center gap-2">
              <History className="h-4 w-4 text-muted-foreground" /> 🔄 재생성 옵션
            </Label>
            <div className="flex gap-3">
              <Button variant="outline" className="h-10 px-6 text-xs bg-black/20 border-white/5 rounded-xl gap-2">
                <RefreshCw className="h-3.5 w-3.5" /> 다시 생성
              </Button>
              <Button variant="outline" className="h-10 px-6 text-xs bg-black/20 border-white/5 rounded-xl gap-2">
                <History className="h-3.5 w-3.5" /> 생성 이력 보기
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 하단 내비게이션 */}
      <div className="flex justify-center gap-4 mt-12">
        <Button variant="outline" onClick={onPrev} className="h-12 px-10 rounded-xl border-white/10 hover:bg-white/5 gap-2 font-bold bg-[#1e293b]/50">
          <ChevronLeft className="h-5 w-5" /> 이전
        </Button>
        <Button onClick={onNext} className="h-12 px-16 rounded-xl bg-[#6366f1] text-white hover:bg-[#4f46e5] shadow-lg gap-2 font-bold text-base">
          ✅ 확정 완료 <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      <footer className="text-center space-y-2 py-10 opacity-60 mt-10 border-t border-white/5">
        <p className="text-sm font-medium">🎵 Music Creator - AI 가사 & 수노 프롬프트 & 마케팅 자료 생성기</p>
        <p className="text-xs text-muted-foreground">Powered by Google Gemini AI & ChatGPT ✨ | 뮤직모리 채널</p>
      </footer>
    </div>
  );
}
