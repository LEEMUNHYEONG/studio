"use client";

import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { ChevronDown, Sparkles, Check, ArrowLeft, Loader2 } from 'lucide-react';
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
    const titleMatch = lyrics.match(/^[^\n]+/);
    const title = titleMatch ? titleMatch[0].replace(/[\[\]]/g, '').trim() : "제목 없는 노래";
    
    onUpdate({ 
      title: title,
      data: { 
        ...project.data, 
        originalLyrics: lyrics,
        sunoLyrics: lyrics // 2단계로 즉시 연동
      }
    });
    setShowOptions(false);
    onNext();
  };

  const handleManualNext = () => {
    onUpdate({
      data: { 
        ...project.data, 
        sunoLyrics: project.data.originalLyrics || project.data.sunoLyrics 
      }
    });
    onNext();
  };

  if (showOptions && project.data.lyricOptions) {
    return (
      <div className="space-y-8 animate-in slide-in-from-right duration-500 max-w-7xl mx-auto pb-20 text-left">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => setShowOptions(false)} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> 뒤로가기
          </Button>
          <h2 className="text-xl font-bold">마음에 드는 가사를 선택하세요</h2>
          <div className="w-24" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {project.data.lyricOptions.map((opt, i) => (
            <Card key={i} className="bg-[#0f172a] border-white/10 hover:border-primary/50 transition-all cursor-pointer group" onClick={() => selectLyrics(opt)}>
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <Badge className="bg-primary/20 text-primary">옵션 {i + 1}</Badge>
                  <div className="h-8 w-8 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-primary transition-colors">
                    <Check className="h-4 w-4 text-white opacity-0 group-hover:opacity-100" />
                  </div>
                </div>
                <ScrollArea className="h-[300px] w-full rounded-md border border-white/5 bg-black/20 p-4">
                  <pre className="text-xs font-mono whitespace-pre-wrap leading-relaxed text-muted-foreground">
                    {opt}
                  </pre>
                </ScrollArea>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-7xl mx-auto">
      <div className="flex flex-col items-center gap-2 text-center mb-8">
        <h2 className="text-2xl font-bold">1단계: 가사 작성</h2>
        <p className="text-sm text-muted-foreground">직접 작성하거나 AI로 가사를 생성하세요</p>
      </div>

      <div className="flex gap-2 p-1 bg-[#1e293b]/50 rounded-xl border border-white/5 w-fit mx-auto mb-10">
        <Button 
          variant={project.data.isManualEntry ? "default" : "ghost"} 
          className={`h-10 px-8 rounded-lg ${project.data.isManualEntry ? 'bg-[#facc15] text-black font-bold' : 'text-muted-foreground'}`}
          onClick={() => onUpdate({ data: { ...project.data, isManualEntry: true } })}
        >✍️ 직접 작성</Button>
        <Button 
          variant={!project.data.isManualEntry ? "default" : "ghost"} 
          className={`h-10 px-8 rounded-lg ${!project.data.isManualEntry ? 'bg-[#facc15] text-black font-bold' : 'text-muted-foreground'}`}
          onClick={() => onUpdate({ data: { ...project.data, isManualEntry: false } })}
        >🤖 AI 생성</Button>
      </div>

      <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden text-left">
        <CardContent className="p-8 space-y-10">
          {project.data.isManualEntry ? (
            <div className="space-y-8">
              <div className="space-y-3">
                <Label className="text-[15px] font-bold">곡 제목</Label>
                <Input 
                  placeholder="제목을 입력하세요" 
                  className="h-14 text-lg bg-black/20 border-white/10 rounded-xl"
                  value={project.title} 
                  onChange={(e) => onUpdate({ title: e.target.value })}
                />
              </div>
              <div className="space-y-3">
                <Label className="text-[15px] font-bold">가사 내용</Label>
                <Textarea 
                  placeholder="가사를 입력하세요"
                  className="min-h-[400px] bg-black/20 border-white/10 rounded-xl font-mono leading-relaxed"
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
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {Object.entries(CATEGORIES).map(([key, cat]) => (
                  <div key={key} className="space-y-3">
                    <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{cat.label}</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.items.map(item => {
                        const isSelected = (project.data.step1Tags?.[key as keyof typeof project.data.step1Tags] || []).includes(item);
                        return (
                          <Badge 
                            key={item} 
                            variant={isSelected ? "default" : "secondary"}
                            className={`cursor-pointer transition-all ${isSelected ? 'bg-primary shadow-lg scale-105' : 'bg-white/5 text-muted-foreground hover:bg-white/10'}`}
                            onClick={() => handleToggleTag(key, item)}
                          >{item}</Badge>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <Button onClick={handleGenerate} disabled={loading} className="w-full h-16 text-lg font-bold bg-white text-black hover:bg-white/90 rounded-2xl shadow-xl gap-3 transition-all">
                {loading ? <Loader2 className="h-6 w-6 animate-spin text-purple-600" /> : <Sparkles className="h-6 w-6 text-purple-600" />}
                {loading ? "AI가 가사를 짓는 중..." : "AI로 4가지 가사 생성"}
              </Button>
            </div>
          )}

          <div className="flex justify-center pt-6">
            <Button onClick={handleManualNext} className="h-12 px-16 text-base font-bold rounded-xl bg-[#6366f1] hover:bg-[#4f46e5] text-white shadow-lg transition-all">
              다음 단계로 <ChevronDown className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
