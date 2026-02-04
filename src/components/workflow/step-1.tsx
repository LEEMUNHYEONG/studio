
"use client";

import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { 
  ChevronDown, 
  Sparkles, 
  Check, 
  ArrowLeft, 
  Loader2, 
  Music2,
  PenTool,
  Palette,
  CheckCircle2,
  Save,
  Info,
  ChevronUp,
  ChevronRight,
  Wand2,
  History
} from 'lucide-react';
import { generateLyricsFromTheme } from '@/ai/flows/generate-lyrics-from-theme';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { storage } from '@/lib/storage';
import { ScrollArea } from "@/components/ui/scroll-area";
import { CATEGORIES } from '@/lib/constants';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface Step1Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
  aiModel: 'Gemini' | 'ChatGPT';
}

export function Step1({ project, onUpdate, onNext, aiModel }: Step1Props) {
  const [loading, setLoading] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [isReferenceOpen, setIsReferenceOpen] = useState(false);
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
      const themeString = Object.values(tags).flat().join(", ");

      const result = await generateLyricsFromTheme({
        theme: themeString || '자유 주제',
        genre: (tags.genre || []).join(", ") || 'K-Pop',
        style: (tags.mood || []).join(", ") || '감성적',
        additionalKeywords: project.data.additionalKeywords,
        lyricsLength: project.data.lyricsLength,
        referenceLyrics: project.data.referenceLyrics,
        instructionManual: settings.instructionBase,
        apiKey,
        model: aiModel,
      });
      
      onUpdate({ data: { ...project.data, lyricOptions: result.options } });
      setShowOptions(true);
      toast({ title: "가사 생성 완료" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "생성 실패", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const selectLyrics = (lyrics: string) => {
    onUpdate({ 
      data: { 
        ...project.data, 
        originalLyrics: lyrics,
        sunoLyrics: lyrics,
        sunoStylePromptFull: project.data.manualStylePrompt || project.data.sunoStylePromptFull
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
        sunoLyrics: project.data.originalLyrics,
        sunoStylePromptFull: project.data.manualStylePrompt || project.data.sunoStylePromptFull
      }
    });
    onNext();
  };

  const addStyleTag = (tag: string) => {
    const current = project.data.manualStylePrompt || '';
    const updated = current ? `${current}, ${tag}` : tag;
    onUpdate({ data: { ...project.data, manualStylePrompt: updated } });
  };

  if (showOptions && project.data.lyricOptions) {
    return (
      <div className="space-y-8 animate-in slide-in-from-right duration-500 max-w-7xl mx-auto pb-20 text-left">
        <div className="flex flex-col items-center gap-4 text-center mb-8">
          <Badge variant="outline" className="px-4 py-1 text-[#a855f7] border-[#a855f7]/30 bg-[#a855f7]/5 font-bold uppercase tracking-widest text-[10px]">AI 가사 생성 완료</Badge>
          <h2 className="text-3xl font-bold tracking-tight">생성된 가사 중 하나를 선택하세요</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {project.data.lyricOptions.map((opt, i) => (
            <Card key={i} className="bg-[#0f172a] border-white/5 hover:border-[#a855f7]/50 transition-all cursor-pointer group shadow-xl rounded-2xl overflow-hidden" onClick={() => selectLyrics(opt)}>
              <CardContent className="p-8 space-y-6">
                <div className="flex justify-between items-center">
                  <Badge className="bg-[#a855f7] text-white font-bold px-3 py-1 rounded-lg text-[10px]">가사 시안 {i + 1}</Badge>
                  <CheckCircle2 className="h-5 w-5 text-[#a855f7] opacity-20 group-hover:opacity-100 transition-all" />
                </div>
                <ScrollArea className="h-[300px] w-full rounded-xl border border-white/5 bg-black/20 p-6">
                  <pre className="text-xs font-mono whitespace-pre-wrap leading-relaxed text-muted-foreground group-hover:text-purple-100 transition-colors">
                    {opt}
                  </pre>
                </ScrollArea>
                <Button className="w-full h-12 bg-white/5 border border-white/10 group-hover:bg-[#a855f7] group-hover:text-white transition-all font-bold text-xs rounded-xl">
                  이 가사로 결정하기
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-center pt-10">
          <Button variant="ghost" onClick={() => setShowOptions(false)} className="h-10 px-8 gap-2 text-muted-foreground hover:text-white rounded-xl font-bold text-xs transition-all">
            <ArrowLeft className="h-4 w-4" /> 가사 생성 옵션 다시 선택하기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-24 max-w-7xl mx-auto">
      <div className="flex flex-col items-center gap-3 text-center mb-8">
        <div className="p-4 bg-purple-500/10 rounded-full mb-2">
          <Wand2 className="h-10 w-10 text-[#a855f7]" />
        </div>
        <h2 className="text-4xl font-black tracking-tight">1단계: 가사 작성</h2>
        <p className="text-sm text-muted-foreground font-medium opacity-60">직접 작성하거나 AI를 활용하여 창의적인 가사를 완성하세요</p>
      </div>

      <div className="flex gap-2 p-1.5 bg-[#1e293b]/50 rounded-2xl border border-white/5 w-fit mx-auto mb-10 shadow-inner">
        <Button 
          variant={project.data.isManualEntry ? "default" : "ghost"} 
          className={`h-11 px-10 rounded-xl text-xs font-bold transition-all gap-2 ${project.data.isManualEntry ? 'bg-[#ff9d00] text-black shadow-lg hover:bg-[#ff9d00]/90' : 'text-muted-foreground hover:bg-white/5'}`}
          onClick={() => onUpdate({ data: { ...project.data, isManualEntry: true } })}
        >
          <PenTool className="h-4 w-4" /> 직접 작성
        </Button>
        <Button 
          variant={!project.data.isManualEntry ? "default" : "ghost"} 
          className={`h-11 px-10 rounded-xl text-xs font-bold transition-all gap-2 ${!project.data.isManualEntry ? 'bg-[#a855f7] text-white shadow-lg' : 'text-muted-foreground hover:bg-white/5'}`}
          onClick={() => onUpdate({ data: { ...project.data, isManualEntry: false } })}
        >
          <Sparkles className="h-4 w-4" /> AI 생성
        </Button>
      </div>

      <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-[2.5rem] overflow-hidden text-left border-t-0">
        <div className="h-2 w-full bg-gradient-to-r from-[#a855f7] via-[#6366f1] to-[#3b82f6]"></div>
        <CardContent className="p-12 space-y-12">
          {project.data.isManualEntry ? (
            <div className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <Label className="text-[14px] font-bold text-muted-foreground flex items-center gap-2">
                    <History className="h-4 w-4" /> 곡 제목 (한글/영어)
                  </Label>
                  <Input 
                    placeholder="예: 별빛 아래서 (Under the Starlight)" 
                    className="h-14 bg-black/40 border-white/10 text-base rounded-2xl focus:ring-[#ff9d00] px-6 transition-all"
                    value={project.title} 
                    onChange={(e) => onUpdate({ title: e.target.value })}
                  />
                </div>
                <div className="space-y-4">
                  <Label className="text-[14px] font-bold text-muted-foreground flex items-center gap-2">
                    <Palette className="h-4 w-4" /> 수노 스타일 프롬프트 (선택사항)
                  </Label>
                  <Input 
                    placeholder="예: K-Pop Ballad, emotional, 72 BPM..."
                    className="h-14 bg-black/40 border-white/10 text-base rounded-2xl focus:ring-[#ff9d00] px-6 transition-all"
                    value={project.data.manualStylePrompt || ''}
                    onChange={(e) => onUpdate({ data: { ...project.data, manualStylePrompt: e.target.value } })}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-[14px] font-bold text-muted-foreground flex items-center gap-2">
                  가사 내용 <span className="text-[11px] font-medium opacity-50">(지시어 포함 가능)</span>
                </Label>
                <Textarea 
                  placeholder={`[Verse 1]\n너의 눈을 보며 말해\n이 밤이 영원하길 바래`}
                  className="min-h-[450px] bg-black/40 border-white/10 rounded-[2rem] font-mono text-base leading-relaxed text-purple-100 p-10 shadow-inner transition-all scrollbar-hide"
                  value={project.data.originalLyrics || ''}
                  onChange={(e) => onUpdate({ data: { ...project.data, originalLyrics: e.target.value, sunoLyrics: e.target.value } })}
                />
              </div>
              
              <div className="space-y-6 pt-6 border-t border-white/5">
                <div className="flex items-center gap-2">
                  <Music2 className="h-5 w-5 text-[#ff9d00]" />
                  <Label className="text-[14px] font-bold text-muted-foreground">스타일 퀵 태그</Label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {["발라드", "팝", "R&B", "K-Pop", "어쿠스틱", "재즈", "힙합", "록"].map(tag => (
                    <button 
                      key={tag} 
                      className="h-10 px-5 rounded-xl bg-[#1e293b] text-white/70 hover:bg-white/10 text-xs font-bold transition-all border border-white/5"
                      onClick={() => addStyleTag(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <Collapsible open={isReferenceOpen} onOpenChange={setIsReferenceOpen} className="w-full">
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" className="w-full flex justify-between items-center h-16 bg-black/20 hover:bg-black/30 rounded-2xl px-8 border border-white/5 group transition-all">
                    <div className="flex items-center gap-3 text-sm font-bold text-muted-foreground group-hover:text-white">
                      <Palette className="h-5 w-5" /> 참고 가사 (선택사항)
                    </div>
                    {isReferenceOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-8 space-y-8 animate-in slide-in-from-top-4 duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label className="text-xs font-bold text-muted-foreground ml-2">참고 곡 제목</Label>
                      <Input 
                        placeholder="제목을 입력하세요"
                        className="h-12 bg-black/40 border-white/10 rounded-xl text-sm px-5"
                        value={project.data.referenceLyrics?.title || ''}
                        onChange={(e) => onUpdate({ data: { ...project.data, referenceLyrics: { ...project.data.referenceLyrics, title: e.target.value } } })}
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-xs font-bold text-muted-foreground ml-2">아티스트</Label>
                      <Input 
                        placeholder="가수를 입력하세요"
                        className="h-12 bg-black/40 border-white/10 rounded-xl text-sm px-5"
                        value={project.data.referenceLyrics?.artist || ''}
                        onChange={(e) => onUpdate({ data: { ...project.data, referenceLyrics: { ...project.data.referenceLyrics, artist: e.target.value } } })}
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-xs font-bold text-muted-foreground ml-2">참고 가사 내용</Label>
                    <Textarea 
                      placeholder="학습할 가사 내용을 입력하세요..."
                      className="min-h-[220px] bg-black/40 border-white/10 rounded-2xl font-mono text-sm p-6 scrollbar-hide"
                      value={project.data.referenceLyrics?.content || ''}
                      onChange={(e) => onUpdate({ data: { ...project.data, referenceLyrics: { ...project.data.referenceLyrics, content: e.target.value } } })}
                    />
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </div>
          ) : (
            <div className="space-y-12 animate-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Object.entries(CATEGORIES).map(([key, cat]) => (
                  <div key={key} className="space-y-5 p-8 bg-white/5 rounded-[2rem] border border-white/5 hover:bg-white/10 transition-all shadow-xl group">
                    <Label className="text-[11px] font-black text-[#a855f7] uppercase tracking-widest block border-b border-white/10 pb-4 group-hover:text-white transition-colors">{cat.label}</Label>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {cat.items.map(item => {
                        const isSelected = (project.data.step1Tags?.[key as keyof typeof project.data.step1Tags] || []).includes(item);
                        return (
                          <button 
                            key={item} 
                            className={`h-8 px-4 text-[10px] font-bold rounded-xl transition-all ${
                              isSelected 
                                ? 'bg-[#a855f7] text-white shadow-lg' 
                                : 'bg-black/40 text-muted-foreground hover:text-white hover:bg-white/5 border border-white/5'
                            }`}
                            onClick={() => handleToggleTag(key, item)}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="w-full space-y-4">
                <div className="p-10 bg-black/40 rounded-[2.5rem] border border-white/5 space-y-8 shadow-inner">
                  <div className="flex items-center gap-3 mb-2">
                    <Palette className="h-6 w-6 text-[#a855f7]" />
                    <Label className="text-sm font-black text-muted-foreground uppercase tracking-wider">추가 옵션</Label>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-4">
                      <Label className="text-xs font-bold text-muted-foreground ml-1">가사 길이</Label>
                      <div className="flex gap-3">
                        {['short', 'medium', 'long'].map(len => (
                          <button
                            key={len}
                            className={`h-12 flex-1 text-xs font-bold rounded-2xl border transition-all ${
                              project.data.lyricsLength === len 
                                ? 'bg-[#a855f7] text-white border-transparent shadow-lg' 
                                : 'bg-black/40 text-muted-foreground border-white/5 hover:bg-white/5'
                            }`}
                            onClick={() => onUpdate({ data: { ...project.data, lyricsLength: len } })}
                          >
                            {len === 'short' ? '짧음' : len === 'medium' ? '보통' : '긺'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-4">
                      <Label className="text-xs font-bold text-muted-foreground ml-1">추가 키워드</Label>
                      <Input 
                        placeholder="예: 눈물, 여름밤, 자전거"
                        className="h-12 bg-black/40 border-white/10 rounded-2xl text-sm px-5 transition-all"
                        value={project.data.additionalKeywords || ''}
                        onChange={(e) => onUpdate({ data: { ...project.data, additionalKeywords: e.target.value } })}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-8">
                <Button 
                  onClick={handleGenerate} 
                  disabled={loading} 
                  className="w-full h-20 text-xl font-black bg-[#a855f7] hover:bg-[#9333ea] text-white rounded-[1.5rem] shadow-2xl gap-4 transition-all hover:scale-[1.01] active:scale-[0.99]"
                >
                  {loading ? <Loader2 className="h-8 w-8 animate-spin" /> : <Sparkles className="h-8 w-8" />}
                  {loading ? "AI 가사 창작 중..." : "AI로 4가지 가사 생성하기"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-center pt-10 border-t border-white/10">
        <Button 
          onClick={handleManualNext}
          className="h-16 px-24 rounded-2xl bg-[#6366f1] hover:bg-[#4f46e5] text-white font-black text-xl shadow-2xl shadow-blue-500/20 transition-all gap-3 hover:scale-105"
        >
          다음 단계로 <ChevronRight className="h-6 w-6" />
        </Button>
      </div>
    </div>
  );
}
