
"use client";

import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Project } from '@/lib/types';
import { 
  Music, 
  Copy, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  RefreshCw,
  Sparkles,
  Info,
  Mic,
  Trash2
} from 'lucide-react';
import { convertLyricsToSunoPrompt } from '@/ai/flows/convert-lyrics-to-suno-prompt';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SOUND_SETTINGS, LOCATIONS, VOCAL_STYLES, TEMPOS, INSTRUMENTS } from '@/lib/constants';
import { storage } from '@/lib/storage';

interface Step2Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step2({ project, onUpdate, onNext, onPrev }: Step2Props) {
  const [loading, setLoading] = useState(false);
  const [selectedPart, setSelectedPart] = useState<string>("");
  const [selectedPartStyle, setSelectedPartStyle] = useState<string>("");
  const { toast } = useToast();

  const handleToggleTag = (field: keyof Project, item: string) => {
    const current = (project[field] as string[]) || [];
    const updated = current.includes(item)
      ? current.filter(i => i !== item)
      : [...current, item];
    onUpdate({ [field]: updated });
  };

  const handleAddPartStyle = () => {
    if (!selectedPart || !selectedPartStyle) return;
    const current = project.partVocalStyles || [];
    onUpdate({ 
      partVocalStyles: [...current, { part: selectedPart, style: selectedPartStyle }] 
    });
    setSelectedPart("");
    setSelectedPartStyle("");
  };

  const handleRemovePartStyle = (index: number) => {
    const current = project.partVocalStyles || [];
    onUpdate({ 
      partVocalStyles: current.filter((_, i) => i !== index) 
    });
  };

  const handleGenerateAI = async () => {
    setLoading(true);
    try {
      const settings = storage.getSettings();
      const result = await convertLyricsToSunoPrompt({
        lyrics: project.originalLyrics || '',
        genre: (project.selectedGenres || []).join(", "),
        mood: (project.selectedMoods || []).join(", "),
        tempo: project.tempo || "82 BPM",
        soundSetting: project.soundSetting,
        locations: project.performanceLocations,
        vocalStyles: project.vocalStyles,
        instruments: project.selectedInstruments,
        instructionManual: settings.instructionBase
      });
      
      onUpdate({ 
        sunoLyrics: result.sunoLyrics,
        sunoStylePromptFull: result.sunoStylePrompt,
        sunoStylePromptTranslation: result.translation
      });
      toast({ title: "AI 프롬프트 생성 완료" });
    } catch (error) {
      toast({ variant: "destructive", title: "생성 실패", description: "오류가 발생했습니다." });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: "클립보드에 복사되었습니다." });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-full">
      <div className="flex flex-col items-center gap-2 text-center mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <Music className="h-6 w-6 text-primary" />
          수노 AI 가사 변환 <span className="text-muted-foreground font-normal">💬 ChatGPT</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden">
            <CardContent className="p-6 space-y-6">
              <div className="space-y-3">
                <Label className="text-[14px] font-semibold text-muted-foreground">제목</Label>
                <Input 
                  value={project.title} 
                  onChange={(e) => onUpdate({ title: e.target.value })} 
                  className="bg-[#1e293b]/40 border-white/10 h-12"
                  placeholder="제목(English) 형식으로 입력"
                />
              </div>
              <div className="space-y-3">
                <Label className="text-[14px] font-semibold text-muted-foreground">수노용 가사 (지시어 포함)</Label>
                <Textarea 
                  value={project.sunoLyrics || ''} 
                  onChange={(e) => onUpdate({ sunoLyrics: e.target.value })} 
                  className="bg-[#1e293b]/40 border-white/10 min-h-[600px] text-sm font-mono leading-relaxed" 
                  placeholder="지침서에 따른 [ ] 태그와 지시어가 포함됩니다."
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden">
            <CardContent className="p-6 space-y-8">
              <div className="space-y-4">
                <Label className="text-[13px] font-bold">🔊 음향 설정</Label>
                <div className="flex flex-wrap gap-1.5">
                  {SOUND_SETTINGS.map(item => (
                    <Badge key={item} variant={project.soundSetting === item ? "default" : "secondary"} className="cursor-pointer" onClick={() => onUpdate({ soundSetting: item })}>{item}</Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <Label className="text-[13px] font-bold">🎵 연주 장소</Label>
                <div className="flex flex-wrap gap-1.5">
                  {LOCATIONS.map(item => (
                    <Badge key={item} variant={project.performanceLocations?.includes(item) ? "default" : "secondary"} className="cursor-pointer" onClick={() => handleToggleTag('performanceLocations', item)}>{item}</Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <Label className="text-[13px] font-bold">🎸 악기 구성</Label>
                <ScrollArea className="h-40 bg-black/20 p-3 rounded-xl border border-white/5">
                  <div className="flex flex-wrap gap-1.5">
                    {INSTRUMENTS.map(item => (
                      <Badge key={item} variant={project.selectedInstruments?.includes(item) ? "default" : "secondary"} className="cursor-pointer" onClick={() => handleToggleTag('selectedInstruments', item)}>{item}</Badge>
                    ))}
                  </div>
                </ScrollArea>
              </div>
              <Button onClick={handleGenerateAI} disabled={loading} className="w-full h-14 bg-primary font-bold rounded-xl gap-2 shadow-xl shadow-primary/20">
                <Sparkles className="h-5 w-5" /> AI로 프롬프트 생성 (지침서 반영)
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-center gap-4 mt-8">
        <Button variant="outline" onClick={onPrev} className="h-12 px-10 rounded-xl">이전</Button>
        <Button onClick={onNext} className="h-12 px-16 bg-[#6366f1] text-white rounded-xl">다음 단계로</Button>
      </div>
    </div>
  );
}
