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
  History,
  LayoutGrid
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
      <div className="space-y-10 animate-in slide-in-from-right duration-500 max-w-7xl mx-auto pb-20">
        <div className="flex flex-col items-center gap-4 text-center mb-8">
          <Badge variant="outline" className="px-5 py-1.5 text-[#a855f7] border-[#a855f7]/30 bg-[#a855f7]/5 font-black uppercase tracking-widest text-[11px]">AI 가사 생성 완료</Badge>
          <h2 className="text-4xl font-black tracking-tight text-white">생성된 가사 중 하나를 선택하세요</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {project.data.lyricOptions.map((opt, i) => (
            <Card key={i} className="bg-[#0f172a] border-white/5 hover:border-[#a855f7]/50 transition-all cursor-pointer group shadow-2xl rounded-[2rem] overflow-hidden" onClick={() => selectLyrics(opt)}>
              <CardContent className="p-10 space-y-8">
                <div className="flex justify-between items-center">
                  <Badge className="bg-[#a855f7] text-white font-black px-4 py-1.5 rounded-xl text-[11px]">가사 시안 {i + 1}</Badge>
                  <CheckCircle2 className="h-6 w-6 text-[#a855f7] opacity-20 group-hover:opacity-100 transition-all" />
                </div>
                <ScrollArea className="h-[350px] w-full rounded-2xl border border-white/5 bg-black/40 p-8 shadow-inner">
                  <pre className="text-sm font-mono whitespace-pre-wrap leading-relaxed text-muted-foreground group-hover:text-purple-100 transition-colors">
                    {opt}
                  </pre>
                </ScrollArea>
                <Button className="w-full h-14 bg-white/5 border border-white/10 group-hover:bg-[#a855f7] group-hover:text-white transition-all font-black text-sm rounded-2xl">
                  이 가사로 결정하기
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-center pt-12">
          <Button variant="ghost" onClick={() => setShowOptions(false)} className="h-12 px-10 gap-2 text-muted-foreground hover:text-white rounded-2xl font-black text-xs transition-all border border-transparent hover:border-white/10">
            <ArrowLeft className="h-4 w-4" /> 가사 생성 옵션 다시 선택하기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-24 max-w-7xl mx-auto">
      <div className="flex flex-col items-center gap-4 text-center mb-8">
        <div className="p-5 bg-[#a855f7]/10 rounded-[2rem] border border-[#a855f7]/20 shadow-2xl mb-2">
          <Wand2 className="h-12 w-12 text-[#a855f7]" />
        </div>
        <h2 className="text-5xl font-black tracking-tighter text-white">1단계: 가사 작성</h2>
        <p className="text-base text-muted-foreground/80 font-bold max-w-2xl leading-relaxed">직접 작성하거나 AI의 도움을 받아 음악의 영혼이 되는 가사를 완성하세요</p>
      </div>

      <div className="flex gap-3 p-2 bg-[#1e293b]/50 rounded-[2.5rem] border border-white/5 w-fit mx-auto mb-12 shadow-2xl backdrop-blur-xl">
        <Button 
          variant={project.data.isManualEntry ? "default" : "ghost"} 
          className={`h-14 px-12 rounded-[2rem] text-sm font-black transition-all gap-2.5 ${project.data.isManualEntry ? 'bg-[#ff9d00] text-black shadow-xl hover:bg-[#ff9d00]/90' : 'text-muted-foreground hover:bg-white/5'}`}
          onClick={() => onUpdate({ data: { ...project.data, isManualEntry: true } })}
        >
          <PenTool className="h-5 w-5" /> 직접 작성
        </Button>
        <Button 
          variant={!project.data.isManualEntry ? "default" : "ghost"} 
          className={`h-14 px-12 rounded-[2rem] text-sm font-black transition-all gap-2.5 ${!project.data.isManualEntry ? 'bg-[#a855f7] text-white shadow-xl shadow-purple-500/20' : 'text-muted-foreground hover:bg-white/5'}`}
          onClick={() => onUpdate({ data: { ...project.data, isManualEntry: false } })}
        >
          <Sparkles className="h-5 w-5" /> AI 생성
        </Button>
      </div>

      <Card className="bg-[#0f172a] border-white/5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-[3rem] overflow-hidden text-left border-t-0 relative">
        <div className="h-2 w-full bg-gradient-to-r from-[#a855f7] via-[#6366f1] to-[#3b82f6]"></div>
        <CardContent className="p-14 space-y-14">
          {project.data.isManualEntry ? (
            <div className="space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                  <Label className="text-[14px] font-black text-muted-foreground flex items-center gap-2 uppercase tracking-widest opacity-60">
                    <History className="h-4 w-4" /> 곡 제목 (한글/영어)
                  </Label>
                  <Input 
                    placeholder="예: 별빛 아래서 (Under the Starlight)" 
                    className="h-16 bg-black/40 border-white/10 text-lg rounded-2xl focus:ring-[#ff9d00] px-8 transition-all font-bold shadow-inner"
                    value={project.title} 
                    onChange={(e) => onUpdate({ title: e.target.value })}
                  />
                </div>
                <div className="space-y-4">
                  <Label className="text-[14px] font-black text-muted-foreground flex items-center gap-2 uppercase tracking-widest opacity-60">
                    <Palette className="h-4 w-4" /> 수노 스타일 프롬프트 (선택사항)
                  </Label>
                  <Input 
                    placeholder="예: K-Pop Ballad, emotional, 72 BPM..."
                    className="h-16 bg-black/40 border-white/10 text-lg rounded-2xl focus:ring-[#ff9d00] px-8 transition-all font-bold shadow-inner"
                    value={project.data.manualStylePrompt || ''}
                    onChange={(e) => onUpdate({ data: { ...project.data, manualStylePrompt: e.target.value } })}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-[14px] font-black text-muted-foreground flex items-center gap-2 uppercase tracking-widest opacity-60">
                  가사 내용 <span className="text-[11px] font-bold opacity-40 ml-2">(지시어 포함 가능)</span>
                </Label>
                <Textarea 
                  placeholder={`[Verse 1]\n너의 눈을 보며 말해\n이 밤이 영원하길 바래\n\n[Chorus]\n오 우리 함께 춤을 춰요`}
                  className="min-h-[500px] bg-black/40 border-white/10 rounded-[2.5rem] font-mono text-lg leading-relaxed text-purple-100 p-12 shadow-[inset_0_2px_20px_rgba(0,0,0,0.5)] transition-all scrollbar-hide border-none"
                  value={project.data.originalLyrics || ''}
                  onChange={(e) => onUpdate({ data: { ...project.data, originalLyrics: e.target.value, sunoLyrics: e.target.value } })}
                />
              </div>
              
              <div className="space-y-8 pt-8 border-t border-white/5">
                <div className="flex items-center gap-3">
                  <Music2 className="h-6 w-6 text-[#ff9d00]" />
                  <Label className="text-[14px] font-black text-muted-foreground uppercase tracking-widest">스타일 퀵 태그</Label>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {["발라드", "팝", "R&B", "K-Pop", "어쿠스틱", "재즈", "힙합", "록", "시티팝", "뉴잭스윙"].map(tag => (
                    <button 
                      key={tag} 
                      className="h-11 px-7 rounded-2xl bg-white/5 text-white/60 hover:bg-white/10 hover:text-white text-[13px] font-black transition-all border border-white/5 hover:border-white/20 active:scale-95 shadow-sm"
                      onClick={() => addStyleTag(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <Collapsible open={isReferenceOpen} onOpenChange={setIsReferenceOpen} className="w-full">
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" className="w-full flex justify-between items-center h-20 bg-white/5 hover:bg-white/10 rounded-[1.5rem] px-10 border border-white/5 group transition-all shadow-lg">
                    <div className="flex items-center gap-4 text-base font-black text-muted-foreground group-hover:text-white">
                      <Palette className="h-6 w-6 text-purple-400" /> 참고 가사 스타일 학습 (선택사항)
                    </div>
                    {isReferenceOpen ? <ChevronUp className="h-6 w-6" /> : <ChevronDown className="h-6 w-6" />}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-10 space-y-10 animate-in slide-in-from-top-6 duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <Label className="text-xs font-black text-muted-foreground ml-3 uppercase tracking-tighter opacity-50">참고 곡 제목</Label>
                      <Input 
                        placeholder="제목을 입력하세요"
                        className="h-14 bg-black/40 border-white/10 rounded-2xl text-base px-6 font-bold"
                        value={project.data.referenceLyrics?.title || ''}
                        onChange={(e) => onUpdate({ data: { ...project.data, referenceLyrics: { ...project.data.referenceLyrics, title: e.target.value } } })}
                      />
                    </div>
                    <div className="space-y-4">
                      <Label className="text-xs font-black text-muted-foreground ml-3 uppercase tracking-tighter opacity-50">아티스트</Label>
                      <Input 
                        placeholder="가수를 입력하세요"
                        className="h-14 bg-black/40 border-white/10 rounded-2xl text-base px-6 font-bold"
                        value={project.data.referenceLyrics?.artist || ''}
                        onChange={(e) => onUpdate({ data: { ...project.data, referenceLyrics: { ...project.data.referenceLyrics, artist: e.target.value } } })}
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <Label className="text-xs font-black text-muted-foreground ml-3 uppercase tracking-tighter opacity-50">참고 가사 내용</Label>
                    <Textarea 
                      placeholder="학습할 가사 내용을 입력하세요..."
                      className="min-h-[250px] bg-black/40 border-white/10 rounded-3xl font-mono text-sm p-8 scrollbar-hide border-none shadow-inner"
                      value={project.data.referenceLyrics?.content || ''}
                      onChange={(e) => onUpdate({ data: { ...project.data, referenceLyrics: { ...project.data.referenceLyrics, content: e.target.value } } })}
                    />
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </div>
          ) : (
            <div className="space-y-14 animate-in slide-in-from-bottom-8 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {Object.entries(CATEGORIES).map(([key, cat]) => (
                  <div key={key} className="space-y-6 p-10 bg-white/5 rounded-[3rem] border border-white/5 hover:bg-white/10 transition-all shadow-2xl group relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-[#a855f7] opacity-20 group-hover:opacity-100 transition-opacity"></div>
                    <Label className="text-[12px] font-black text-[#a855f7] uppercase tracking-[0.2em] block border-b border-white/10 pb-5 group-hover:text-white transition-colors">{cat.label}</Label>
                    <div className="flex flex-wrap gap-2.5 pt-2">
                      {cat.items.map(item => {
                        const isSelected = (project.data.step1Tags?.[key as keyof typeof project.data.step1Tags] || []).includes(item);
                        return (
                          <button 
                            key={item} 
                            className={`h-9 px-5 text-[11px] font-black rounded-xl transition-all border ${
                              isSelected 
                                ? 'bg-[#a855f7] text-white border-transparent shadow-[0_5px_15px_rgba(168,85,247,0.3)] scale-105' 
                                : 'bg-black/40 text-muted-foreground hover:text-white hover:bg-white/5 border-white/5'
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

              <div className="w-full">
                <div className="p-12 bg-black/40 rounded-[3.5rem] border border-white/5 space-y-10 shadow-[inset_0_2px_30px_rgba(0,0,0,0.5)]">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="p-3 bg-blue-500/10 rounded-2xl">
                      <LayoutGrid className="h-6 w-6 text-blue-400" />
                    </div>
                    <Label className="text-sm font-black text-muted-foreground uppercase tracking-[0.3em]">생성 상세 옵션</Label>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-5">
                      <Label className="text-[11px] font-black text-muted-foreground ml-3 uppercase tracking-widest opacity-40">목표 가사 길이</Label>
                      <div className="flex gap-4">
                        {['short', 'medium', 'long'].map(len => (
                          <button
                            key={len}
                            className={`h-14 flex-1 text-xs font-black rounded-2xl border transition-all uppercase tracking-widest ${
                              project.data.lyricsLength === len 
                                ? 'bg-[#a855f7] text-white border-transparent shadow-[0_5px_20px_rgba(168,85,247,0.3)] scale-105' 
                                : 'bg-black/40 text-muted-foreground border-white/10 hover:bg-white/5'
                            }`}
                            onClick={() => onUpdate({ data: { ...project.data, lyricsLength: len } })}
                          >
                            {len === 'short' ? '짧음' : len === 'medium' ? '보통' : '긺'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-5">
                      <Label className="text-[11px] font-black text-muted-foreground ml-3 uppercase tracking-widest opacity-40">추가 검색 키워드</Label>
                      <Input 
                        placeholder="예: 눈물, 여름밤, 자전거"
                        className="h-14 bg-black/40 border-white/10 rounded-2xl text-base px-8 transition-all font-bold shadow-inner"
                        value={project.data.additionalKeywords || ''}
                        onChange={(e) => onUpdate({ data: { ...project.data, additionalKeywords: e.target.value } })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-10">
                <Button 
                  onClick={handleGenerate} 
                  disabled={loading} 
                  className="w-full h-24 text-2xl font-black bg-[#a855f7] hover:bg-[#9333ea] text-white rounded-[2.5rem] shadow-[0_20px_60px_rgba(168,85,247,0.3)] gap-5 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  {loading ? <Loader2 className="h-10 w-10 animate-spin" /> : <Sparkles className="h-10 w-10" />}
                  {loading ? "AI 가사 영감을 내려받는 중..." : "AI로 4가지 고품질 가사 생성하기"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-center pt-14 border-t border-white/10">
        <Button 
          onClick={handleManualNext}
          className="h-20 px-32 rounded-[2rem] bg-[#6366f1] hover:bg-[#4f46e5] text-white font-black text-2xl shadow-[0_20px_50px_rgba(99,102,241,0.25)] transition-all gap-5 hover:scale-105 active:scale-95"
        >
          다음 단계로 진행 <ChevronRight className="h-8 w-8" />
        </Button>
      </div>
    </div>
  );
}