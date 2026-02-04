
"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Project } from '@/lib/types';
import { 
  Music, 
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Palette
} from 'lucide-react';
import { convertLyricsToSunoPrompt } from '@/ai/flows/convert-lyrics-to-suno-prompt';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SOUND_SETTINGS, LOCATIONS, INSTRUMENTS } from '@/lib/constants';
import { storage } from '@/lib/storage';

interface Step2Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
  onPrev: () => void;
  aiModel: 'Gemini' | 'ChatGPT';
}

export function Step2({ project, onUpdate, onNext, onPrev, aiModel }: Step2Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!project.data.sunoLyrics && project.data.originalLyrics) {
      onUpdate({
        data: {
          ...project.data,
          sunoLyrics: project.data.originalLyrics
        }
      });
    }
  }, [project.data.originalLyrics, project.data.sunoLyrics, onUpdate]);

  const handleToggleTag = (field: keyof Project['data'], item: string) => {
    const current = (project.data[field] as string[]) || [];
    const updated = current.includes(item)
      ? current.filter(i => i !== item)
      : [...current, item];
    onUpdate({ data: { ...project.data, [field]: updated } });
  };

  const handleGenerateAI = async () => {
    const lyricsToUse = project.data.sunoLyrics || project.data.originalLyrics;
    
    if (!lyricsToUse) {
      toast({ variant: "destructive", title: "원본 가사 없음", description: "1단계에서 가사를 먼저 작성해 주세요." });
      return;
    }

    setLoading(true);
    try {
      const settings = storage.getSettings();
      const keys = storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;

      const result = await convertLyricsToSunoPrompt({
        lyrics: lyricsToUse,
        genre: (project.data.step1Tags?.genre || []).join(", "),
        mood: (project.data.step1Tags?.mood || []).join(", "),
        tempo: project.data.tempo || "82 BPM",
        soundSetting: project.data.soundSetting,
        locations: project.data.performanceLocations,
        vocalStyles: project.data.vocalStyles,
        instruments: project.data.selectedInstruments,
        instructionManual: settings.instructionBase,
        apiKey,
        model: aiModel,
      });
      
      onUpdate({ 
        data: {
          ...project.data,
          sunoLyrics: result.sunoLyrics,
          sunoStylePromptFull: result.sunoStylePrompt,
          sunoStylePromptTranslation: result.translation
        }
      });
      toast({ title: "AI 프롬프트 생성 완료", description: "지침서 규칙이 가사에 반영되었습니다." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "AI 생성 실패", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-full">
      <div className="flex flex-col items-center gap-2 text-center mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <Music className="h-6 w-6 text-[#a855f7]" />
          수노 AI 가사 변환
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6 text-left">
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
                  value={project.data.sunoLyrics || ''} 
                  onChange={(e) => onUpdate({ data: { ...project.data, sunoLyrics: e.target.value } })} 
                  className="bg-[#1e293b]/40 border-white/10 min-h-[600px] text-sm font-mono leading-relaxed text-purple-200" 
                  placeholder="지침서에 따른 [ ] 태그와 지시어가 포함됩니다."
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 text-left">
          <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden">
            <CardContent className="p-6 space-y-8">
              <div className="space-y-3">
                <Label className="text-[14px] font-bold flex items-center gap-2">
                  <Palette className="h-4 w-4 text-[#a855f7]" /> 스타일 프롬프트
                </Label>
                <Textarea 
                  value={project.data.sunoStylePromptFull || ''} 
                  onChange={(e) => onUpdate({ data: { ...project.data, sunoStylePromptFull: e.target.value } })} 
                  className="bg-black/40 border-white/10 min-h-[120px] text-xs font-mono leading-relaxed text-muted-foreground" 
                  placeholder="Suno AI에 입력할 스타일 프롬프트입니다."
                />
              </div>

              <div className="space-y-4">
                <Label className="text-[13px] font-bold">🔊 음향 설정</Label>
                <div className="flex flex-wrap gap-1.5">
                  {SOUND_SETTINGS.map(item => (
                    <Badge key={item} variant={project.data.soundSetting === item ? "default" : "secondary"} className="cursor-pointer" onClick={() => onUpdate({ data: { ...project.data, soundSetting: item } })}>{item}</Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <Label className="text-[13px] font-bold">🎵 연주 장소</Label>
                <div className="flex flex-wrap gap-1.5">
                  {LOCATIONS.map(item => (
                    <Badge key={item} variant={project.data.performanceLocations?.includes(item) ? "default" : "secondary"} className="cursor-pointer" onClick={() => handleToggleTag('performanceLocations', item)}>{item}</Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <Label className="text-[13px] font-bold">🎸 악기 구성</Label>
                <ScrollArea className="h-40 bg-black/20 p-3 rounded-xl border border-white/5">
                  <div className="flex flex-wrap gap-1.5">
                    {INSTRUMENTS.map(item => (
                      <Badge key={item} variant={project.data.selectedInstruments?.includes(item) ? "default" : "secondary"} className="cursor-pointer" onClick={() => handleToggleTag('selectedInstruments', item)}>{item}</Badge>
                    ))}
                  </div>
                </ScrollArea>
              </div>
              <Button onClick={handleGenerateAI} disabled={loading} className="w-full h-14 bg-[#a855f7] hover:bg-[#9333ea] font-bold rounded-xl gap-2 shadow-xl shadow-purple-500/20 transition-all text-white">
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                AI 프롬프트 생성 (지침서 반영)
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-center gap-4 mt-8">
        <Button variant="outline" onClick={onPrev} className="h-12 px-10 rounded-xl gap-2"><ChevronLeft className="h-4 w-4" /> 이전</Button>
        <Button onClick={onNext} className="h-12 px-16 bg-[#6366f1] text-white rounded-xl gap-2">다음 단계로 <ChevronRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}
