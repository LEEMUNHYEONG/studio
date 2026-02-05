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
  Palette,
  Wand2
} from 'lucide-react';
import { convertLyricsToSunoPrompt } from '@/ai/flows/convert-lyrics-to-suno-prompt';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SOUND_SETTINGS, INSTRUMENTS } from '@/lib/constants';
import { storage } from '@/lib/storage';

interface Step2Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
  onPrev: () => void;
  aiModel: 'Gemini' | 'ChatGPT';
  cloudKeys?: { gemini?: string; openai?: string };
}

export function Step2({ project, onUpdate, onNext, onPrev, aiModel, cloudKeys }: Step2Props) {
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
      toast({ variant: "destructive", title: "가사 없음", description: "1단계에서 가사를 먼저 작성해 주세요." });
      return;
    }

    setLoading(true);
    try {
      const settings = storage.getSettings();
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? (keys.openai || '') : (keys.gemini || '');

      if (!apiKey) {
        throw new Error("API 키가 없습니다. 관리자 메뉴에서 키를 설정해 주세요.");
      }

      const result = await convertLyricsToSunoPrompt({
        lyrics: lyricsToUse,
        genre: (project.data.step1Tags?.genre || []).join(", "),
        mood: (project.data.step1Tags?.mood || []).join(", "),
        tempo: project.data.tempo || "82 BPM",
        soundSetting: project.data.soundSetting,
        instruments: project.data.selectedInstruments,
        manualStylePrompt: project.data.manualStylePrompt, // 1단계 수동 스타일 반영
        currentStylePrompt: project.data.sunoStylePromptFull, // 2단계 현재 스타일 반영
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
      toast({ title: "스타일 프롬프트 빌드 완료", description: "설정값이 반영된 새로운 프롬프트가 생성되었습니다." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "AI 생성 실패", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col gap-1 items-center text-center">
        <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
          <Music className="h-5 w-5 text-primary" /> Suno AI Conversion
        </h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">수노용 가사 구조화 및 스타일 빌드</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-950/50 border-white/5 rounded-xl text-left">
          <CardContent className="p-5 space-y-4">
            <div className="space-y-2">
              <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Title</Label>
              <Input 
                value={project.title} 
                onChange={(e) => onUpdate({ title: e.target.value })} 
                className="bg-slate-900/50 border-white/5 h-10 text-[11px] font-bold rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Optimized Lyrics (Suno Format)</Label>
              <Textarea 
                value={project.data.sunoLyrics || ''} 
                onChange={(e) => onUpdate({ data: { ...project.data, sunoLyrics: e.target.value } })} 
                className="bg-slate-900/50 border-white/5 min-h-[400px] text-[12px] font-mono leading-relaxed text-slate-300 rounded-xl scrollbar-hide"
                placeholder="[Intro], [Chorus] 등의 태그가 포함된 가사입니다."
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-950/50 border-white/5 rounded-xl text-left">
          <CardContent className="p-5 space-y-6">
            <div className="space-y-2">
              <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                <Palette className="h-3.5 w-3.5 text-primary" /> Suno Style Prompt
              </Label>
              <Textarea 
                value={project.data.sunoStylePromptFull || ''} 
                onChange={(e) => onUpdate({ data: { ...project.data, sunoStylePromptFull: e.target.value } })} 
                className="bg-slate-900/50 border-white/5 min-h-[120px] text-[11px] font-mono leading-relaxed text-slate-400 rounded-xl scrollbar-hide"
                placeholder="Suno에 입력할 영문 스타일 프롬프트입니다."
              />
              {project.data.sunoStylePromptTranslation && (
                <div className="p-3 bg-white/5 rounded-lg border border-white/5 text-[10px] text-slate-500 leading-relaxed italic">
                  💡 {project.data.sunoStylePromptTranslation}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Sound Setting</Label>
                <div className="flex flex-wrap gap-1">
                  {SOUND_SETTINGS.map(item => (
                    <Badge 
                      key={item} 
                      variant={project.data.soundSetting === item ? "default" : "secondary"} 
                      className={`cursor-pointer text-[8px] px-2 py-0.5 rounded-md transition-all ${project.data.soundSetting === item ? 'bg-primary text-white' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                      onClick={() => onUpdate({ data: { ...project.data, soundSetting: item } })}
                    >
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Instruments</Label>
                <ScrollArea className="h-32 bg-black/20 p-2 rounded-lg border border-white/5">
                  <div className="flex flex-wrap gap-1">
                    {INSTRUMENTS.map(item => (
                      <Badge 
                        key={item} 
                        variant={project.data.selectedInstruments?.includes(item) ? "default" : "secondary"} 
                        className={`cursor-pointer text-[8px] px-2 py-0.5 rounded-md transition-all ${project.data.selectedInstruments?.includes(item) ? 'bg-primary text-white' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                        onClick={() => handleToggleTag('selectedInstruments', item)}
                      >
                        {item}
                      </Badge>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>

            <Button 
              onClick={handleGenerateAI} 
              disabled={loading} 
              className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-black rounded-xl gap-2 shadow-lg text-[10px] uppercase tracking-widest transition-all"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              Apply Style & Build Prompt
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center gap-3 pt-6 border-t border-white/5">
        <Button variant="ghost" onClick={onPrev} className="h-10 px-8 rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all">이전 단계</Button>
        <Button onClick={onNext} className="h-10 px-12 bg-slate-100 hover:bg-white text-slate-900 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg transition-all">다음 단계 <ChevronRight className="h-4 w-4 ml-1" /></Button>
      </div>
    </div>
  );
}
