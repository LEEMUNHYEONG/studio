"use client";

import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { ChevronDown, Sparkles, Check, ArrowLeft, Loader2, Wand2 } from 'lucide-react';
import { generateLyricsFromTheme } from '@/ai/flows/generate-lyrics-from-theme';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { CATEGORIES } from '@/lib/constants';
import { storage } from '@/lib/storage';
import { ScrollArea } from "@/components/ui/scroll-area";

interface Step1Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
  aiModel: 'Gemini' | 'ChatGPT';
}

export function Step1({ project, onUpdate, onNext, aiModel }: Step1Props) {
  const [loading, setLoading] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const { toast } = useToast();

  const handleToggleTag = (categoryKey: string, item: string) => {
    const currentTags = project.data.step1Tags || {};
    const fieldKey = categoryKey as keyof typeof currentTags;
    const currentItems = (currentTags[fieldKey] as string[]) || [];
    
    const updatedItems = currentItems.includes(item)
      ? currentItems.filter(i => i !== item)
      : [...currentItems, item];
    
    onUpdate({ 
      data: { 
        ...project.data, 
        step1Tags: { ...currentTags, [fieldKey]: updatedItems } 
      } 
    });
  };

  const handleGenerate = async () => {
    const keys = storage.getApiKeys();
    const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;
    
    if (!apiKey) {
      toast({ variant: "destructive", title: "API 키 누락", description: "관리자 메뉴에서 API 키를 먼저 설정해 주세요." });
      return;
    }

    setLoading(true);
    try {
      const settings = storage.getSettings();
      const tags = project.data.step1Tags || {};
      const themeString = [
        ...(tags.era || []),
        ...(tags.theme || []),
        ...(tags.perspective || []),
        ...(tags.timeframe || []),
        ...(tags.element || []),
        ...(tags.location || []),
      ].join(", ");

      const result = await generateLyricsFromTheme({
        theme: themeString || '자유 주제',
        genre: (tags.genre || []).join(", ") || 'K-Pop',
        style: (tags.mood || []).join(", ") || '감성적',
        instructionManual: settings.instructionBase,
        apiKey,
        model: aiModel,
      });
      
      onUpdate({ data: { ...project.data, lyricOptions: result.options } });
      setShowOptions(true);
      toast({ title: "가사 생성 완료", description: "4가지 스타일의 가사가 생성되었습니다." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "생성 실패", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const selectLyrics = (lyrics: string) => {
    // 가사 첫 줄에서 제목 추출 시도
    const lines = lyrics.split('\n').filter(l => l.trim() !== '');
    const titleLine = lines[0] || "";
    const title = titleLine.replace(/[\[\]]/g, '').trim() || "제목 없는 노래";
    
    onUpdate({ 
      title: title,
      data: { 
        ...project.data, 
        originalLyrics: lyrics,
        sunoLyrics: lyrics // 2단계 자동 연동
      }
    });
    setShowOptions(false);
    onNext();
  };

  const handleManualNext = () => {
    if (!project.data.originalLyrics?.trim()) {
      toast({ variant: "destructive", title: "가사 누락", description: "가사를 입력하거나 AI로 생성해 주세요." });
      return;
    }
    onUpdate({
      data: { 
        ...project.data, 
        sunoLyrics: project.data.originalLyrics 
      }
    });
    onNext();
  };

  if (showOptions && project.data.lyricOptions) {
    return (
      <div className="space-y-8 animate-in slide-in-from-right duration-500 max-w-7xl mx-auto pb-20 text-left">
        <div className="flex flex-col items-center gap-4 text-center mb-8">
          <Badge variant="outline" className="px-4 py-1 text-primary border-primary/30 bg-primary/5">AI 선택지 생성 완료</Badge>
          <h2 className="text-3xl font-black tracking-tight">마음에 드는 가사를 선택하세요</h2>
          <p className="text-muted-foreground text-sm">각 가사는 서로 다른 감성과 서사를 담고 있습니다.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {project.data.lyricOptions.map((opt, i) => (
            <Card key={i} className="bg-[#0f172a] border-white/5 hover:border-primary/50 transition-all cursor-pointer group shadow-xl relative overflow-hidden" onClick={() => selectLyrics(opt)}>
              <div className="absolute top-0 left-0 w-1 h-full bg-primary/30 group-hover:bg-primary transition-colors"></div>
              <CardContent className="p-8 space-y-6">
                <div className="flex justify-between items-center">
                  <Badge className="bg-[#a855f7] text-white font-bold px-3">Option {i + 1}</Badge>
                  <div className="h-10 w-10 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-[#a855f7] group-hover:border-[#a855f7] transition-all">
                    <Check className="h-5 w-5 text-white opacity-40 group-hover:opacity-100" />
                  </div>
                </div>
                <ScrollArea className="h-[350px] w-full rounded-xl border border-white/5 bg-black/40 p-6">
                  <pre className="text-[13px] font-mono whitespace-pre-wrap leading-relaxed text-muted-foreground group-hover:text-purple-100 transition-colors">
                    {opt}
                  </pre>
                </ScrollArea>
                <Button className="w-full h-12 bg-white/5 border border-white/10 group-hover:bg-primary group-hover:text-white transition-all font-bold text-xs uppercase tracking-widest">
                  이 가사로 결정하기
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-center pt-10">
          <Button variant="ghost" onClick={() => setShowOptions(false)} className="gap-2 text-muted-foreground hover:text-white">
            <ArrowLeft className="h-4 w-4" /> 다시 태그 선택하기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-7xl mx-auto">
      <div className="flex flex-col items-center gap-2 text-center mb-8">
        <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
          <Wand2 className="h-6 w-6 text-[#a855f7]" />
          1단계: 가사 작성
        </h2>
        <p className="text-sm text-muted-foreground font-medium">직접 작성하거나 AI 태그 조합으로 가사를 생성하세요</p>
      </div>

      <div className="flex gap-2 p-1 bg-[#1e293b]/50 rounded-xl border border-white/5 w-fit mx-auto mb-10 shadow-inner">
        <Button 
          variant={project.data.isManualEntry ? "default" : "ghost"} 
          className={`h-11 px-10 rounded-lg text-xs font-black transition-all ${project.data.isManualEntry ? 'bg-[#a855f7] text-white shadow-lg' : 'text-muted-foreground hover:bg-white/5'}`}
          onClick={() => onUpdate({ data: { ...project.data, isManualEntry: true } })}
        >✍️ 직접 작성</Button>
        <Button 
          variant={!project.data.isManualEntry ? "default" : "ghost"} 
          className={`h-11 px-10 rounded-lg text-xs font-black transition-all ${!project.data.isManualEntry ? 'bg-[#a855f7] text-white shadow-lg' : 'text-muted-foreground hover:bg-white/5'}`}
          onClick={() => onUpdate({ data: { ...project.data, isManualEntry: false } })}
        >🤖 AI 생성</Button>
      </div>

      <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden text-left border-t-0">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#a855f7] via-[#6366f1] to-[#3b82f6]"></div>
        <CardContent className="p-8 space-y-10">
          {project.data.isManualEntry ? (
            <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-3">
                <Label className="text-[14px] font-black text-muted-foreground flex items-center gap-2 uppercase tracking-tighter">
                  <span className="w-1 h-4 bg-[#a855f7] rounded-full"></span> 곡 제목
                </Label>
                <Input 
                  placeholder="제목을 입력하세요 (예: 봄날의 기억(Spring Memory))" 
                  className="h-14 text-lg bg-black/20 border-white/10 rounded-xl focus:ring-[#a855f7] font-bold"
                  value={project.title} 
                  onChange={(e) => onUpdate({ title: e.target.value })}
                />
              </div>
              <div className="space-y-3">
                <Label className="text-[14px] font-black text-muted-foreground flex items-center gap-2 uppercase tracking-tighter">
                  <span className="w-1 h-4 bg-[#a855f7] rounded-full"></span> 가사 내용
                </Label>
                <Textarea 
                  placeholder="가사를 입력하세요. [Intro], [Chorus] 등의 태그를 포함하면 더 좋습니다."
                  className="min-h-[450px] bg-black/20 border-white/10 rounded-xl font-mono leading-relaxed text-purple-100 scrollbar-hide focus:ring-[#a855f7]"
                  value={project.data.originalLyrics || ''}
                  onChange={(e) => {
                    const lyrics = e.target.value;
                    onUpdate({ 
                      data: { 
                        ...project.data, 
                        originalLyrics: lyrics,
                        sunoLyrics: lyrics 
                      } 
                    });
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-10 animate-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Object.entries(CATEGORIES).map(([key, cat]) => (
                  <div key={key} className="space-y-4 p-5 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                    <Label className="text-[11px] font-black text-[#a855f7] uppercase tracking-widest block border-b border-white/5 pb-2">{cat.label}</Label>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {cat.items.map(item => {
                        const isSelected = (project.data.step1Tags?.[key as keyof typeof project.data.step1Tags] || []).includes(item);
                        return (
                          <Badge 
                            key={item} 
                            variant={isSelected ? "default" : "secondary"}
                            className={`cursor-pointer transition-all h-7 px-3 text-[11px] font-bold rounded-lg ${isSelected ? 'bg-[#a855f7] text-white shadow-lg scale-105' : 'bg-black/20 text-muted-foreground hover:bg-white/10 hover:text-white border-none'}`}
                            onClick={() => handleToggleTag(key, item)}
                          >{item}</Badge>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="pt-4">
                <Button 
                  onClick={handleGenerate} 
                  disabled={loading} 
                  className="w-full h-16 text-lg font-black bg-white text-black hover:bg-gray-200 rounded-2xl shadow-2xl gap-3 transition-all transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70"
                >
                  {loading ? <Loader2 className="h-6 w-6 animate-spin text-[#a855f7]" /> : <Sparkles className="h-6 w-6 text-[#a855f7]" />}
                  {loading ? "AI가 가사를 작곡하는 중..." : "AI로 4가지 가사 생성하기"}
                </Button>
                <p className="text-center text-[11px] text-muted-foreground mt-4 font-bold uppercase tracking-tighter opacity-50">
                  OpenAI gpt-4o-mini 모델과 제작 지침서를 기반으로 생성됩니다
                </p>
              </div>
            </div>
          )}

          <div className="flex justify-center pt-8 border-t border-white/5">
            <Button onClick={handleManualNext} className="h-14 px-20 text-base font-black rounded-xl bg-[#6366f1] hover:bg-[#4f46e5] text-white shadow-xl transition-all gap-2 group">
              다음 단계로 이동 <ChevronDown className="h-5 w-5 opacity-50 group-hover:translate-y-1 transition-transform" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
