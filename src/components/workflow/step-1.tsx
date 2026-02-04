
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
  Wand2,
  BookOpen,
  Hash,
  Ruler,
  Music2
} from 'lucide-react';
import { generateLyricsFromTheme } from '@/ai/flows/generate-lyrics-from-theme';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { CATEGORIES, LYRICS_LENGTHS } from '@/lib/constants';
import { storage } from '@/lib/storage';
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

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
        additionalKeywords: project.data.additionalKeywords,
        lyricsLength: project.data.lyricsLength,
        referenceLyrics: project.data.referenceLyrics,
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
    const lines = lyrics.split('\n').filter(l => l.trim() !== '');
    const titleLine = lines[0] || "";
    const title = titleLine.replace(/[\[\]]/g, '').trim() || "제목 없는 노래";
    
    onUpdate({ 
      title: title,
      data: { 
        ...project.data, 
        originalLyrics: lyrics,
        sunoLyrics: lyrics 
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
          <Badge variant="outline" className="px-4 py-1 text-[#a855f7] border-[#a855f7]/30 bg-[#a855f7]/5">AI 선택지 생성 완료</Badge>
          <h2 className="text-3xl font-black tracking-tight">마음에 드는 가사를 선택하세요</h2>
          <p className="text-muted-foreground text-sm">레거시 로직과 지침서가 반영된 4가지 결과물입니다.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {project.data.lyricOptions.map((opt, i) => (
            <Card key={i} className="bg-[#0f172a] border-white/5 hover:border-[#a855f7]/50 transition-all cursor-pointer group shadow-xl relative overflow-hidden" onClick={() => selectLyrics(opt)}>
              <div className="absolute top-0 left-0 w-1.5 h-full bg-[#a855f7]/20 group-hover:bg-[#a855f7] transition-colors"></div>
              <CardContent className="p-8 space-y-6">
                <div className="flex justify-between items-center">
                  <Badge className="bg-[#a855f7] text-white font-bold px-3 py-1 rounded-lg">Option {i + 1}</Badge>
                  <div className="h-10 w-10 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-[#a855f7] group-hover:border-[#a855f7] transition-all">
                    <Check className="h-5 w-5 text-white opacity-40 group-hover:opacity-100" />
                  </div>
                </div>
                <ScrollArea className="h-[350px] w-full rounded-2xl border border-white/5 bg-black/40 p-6">
                  <pre className="text-[13px] font-mono whitespace-pre-wrap leading-relaxed text-muted-foreground group-hover:text-purple-100 transition-colors">
                    {opt}
                  </pre>
                </ScrollArea>
                <Button className="w-full h-12 bg-white/5 border border-white/10 group-hover:bg-[#a855f7] group-hover:text-white transition-all font-bold text-xs uppercase tracking-widest rounded-xl">
                  이 가사로 결정하기
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-center pt-10">
          <Button variant="ghost" onClick={() => setShowOptions(false)} className="gap-2 text-muted-foreground hover:text-white rounded-xl">
            <ArrowLeft className="h-4 w-4" /> 다시 옵션 선택하기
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

      <div className="flex gap-2 p-1.5 bg-[#1e293b]/50 rounded-2xl border border-white/5 w-fit mx-auto mb-10 shadow-inner">
        <Button 
          variant={project.data.isManualEntry ? "default" : "ghost"} 
          className={`h-11 px-10 rounded-xl text-xs font-black transition-all ${project.data.isManualEntry ? 'bg-[#a855f7] text-white shadow-lg' : 'text-muted-foreground hover:bg-white/5'}`}
          onClick={() => onUpdate({ data: { ...project.data, isManualEntry: true } })}
        >✍️ 직접 작성</Button>
        <Button 
          variant={!project.data.isManualEntry ? "default" : "ghost"} 
          className={`h-11 px-10 rounded-xl text-xs font-black transition-all ${!project.data.isManualEntry ? 'bg-[#a855f7] text-white shadow-lg' : 'text-muted-foreground hover:bg-white/5'}`}
          onClick={() => onUpdate({ data: { ...project.data, isManualEntry: false } })}
        >🤖 AI 생성</Button>
      </div>

      <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-3xl overflow-hidden text-left border-t-0">
        <div className="h-2 w-full bg-gradient-to-r from-[#a855f7] via-[#6366f1] to-[#3b82f6]"></div>
        <CardContent className="p-10 space-y-12">
          {project.data.isManualEntry ? (
            <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-4">
                <Label className="text-[14px] font-black text-muted-foreground flex items-center gap-2 uppercase tracking-tighter">
                  <span className="w-1.5 h-5 bg-[#a855f7] rounded-full"></span> 곡 제목
                </Label>
                <Input 
                  placeholder="제목을 입력하세요 (예: 봄날의 기억(Spring Memory))" 
                  className="h-14 text-lg bg-black/20 border-white/10 rounded-2xl focus:ring-[#a855f7] font-bold px-6 shadow-inner"
                  value={project.title} 
                  onChange={(e) => onUpdate({ title: e.target.value })}
                />
              </div>
              <div className="space-y-4">
                <Label className="text-[14px] font-black text-muted-foreground flex items-center gap-2 uppercase tracking-tighter">
                  <span className="w-1.5 h-5 bg-[#a855f7] rounded-full"></span> 가사 내용
                </Label>
                <Textarea 
                  placeholder="가사를 입력하세요. [Intro], [Chorus] 등의 태그를 포함하면 더 좋습니다."
                  className="min-h-[500px] bg-black/20 border-white/10 rounded-2xl font-mono leading-relaxed text-purple-100 scrollbar-hide focus:ring-[#a855f7] p-8 shadow-inner"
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
            <div className="space-y-12 animate-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Object.entries(CATEGORIES).map(([key, cat]) => (
                  <div key={key} className="space-y-5 p-6 bg-white/5 rounded-3xl border border-white/5 hover:bg-white/10 transition-all shadow-lg">
                    <Label className="text-[11px] font-black text-[#a855f7] uppercase tracking-widest block border-b border-white/10 pb-3">{cat.label}</Label>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {cat.items.map(item => {
                        const isSelected = (project.data.step1Tags?.[key as keyof typeof project.data.step1Tags] || []).includes(item);
                        return (
                          <Badge 
                            key={item} 
                            variant={isSelected ? "default" : "secondary"}
                            className={`cursor-pointer transition-all h-8 px-4 text-[11px] font-bold rounded-xl ${isSelected ? 'bg-[#a855f7] text-white shadow-xl scale-105' : 'bg-black/30 text-muted-foreground hover:bg-white/10 hover:text-white border-none'}`}
                            onClick={() => handleToggleTag(key, item)}
                          >{item}</Badge>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <Accordion type="single" collapsible className="w-full space-y-4">
                <AccordionItem value="options" className="border-white/10 bg-black/20 rounded-3xl px-8 shadow-inner border">
                  <AccordionTrigger className="hover:no-underline py-6">
                    <div className="flex items-center gap-3 text-[#a855f7] font-black text-sm uppercase tracking-tighter">
                      <Sparkles className="h-5 w-5" /> 가사 상세 설정 (선택 사항)
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-8 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <Label className="text-[12px] font-bold text-muted-foreground flex items-center gap-2">
                          <Hash className="h-4 w-4" /> 추가 키워드
                        </Label>
                        <Input 
                          placeholder="예: 벚꽃, 기차역, 비오는 오후"
                          className="bg-black/30 border-white/10 rounded-xl"
                          value={project.data.additionalKeywords || ''}
                          onChange={(e) => onUpdate({ data: { ...project.data, additionalKeywords: e.target.value } })}
                        />
                      </div>
                      <div className="space-y-4">
                        <Label className="text-[12px] font-bold text-muted-foreground flex items-center gap-2">
                          <Ruler className="h-4 w-4" /> 가사 길이
                        </Label>
                        <div className="flex gap-2">
                          {LYRICS_LENGTHS.map((len) => (
                            <Button
                              key={len.value}
                              variant={project.data.lyricsLength === len.value ? "default" : "outline"}
                              className={`flex-1 rounded-xl font-bold text-xs h-10 ${project.data.lyricsLength === len.value ? 'bg-[#a855f7]' : 'border-white/10'}`}
                              onClick={() => onUpdate({ data: { ...project.data, lyricsLength: len.value } })}
                            >
                              {len.label}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-white/5">
                      <Label className="text-[12px] font-bold text-muted-foreground flex items-center gap-2">
                        <BookOpen className="h-4 w-4" /> 참고 가사 (스타일 학습용)
                      </Label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input 
                          placeholder="곡 제목"
                          className="bg-black/30 border-white/10 rounded-xl"
                          value={project.data.referenceLyrics?.title || ''}
                          onChange={(e) => onUpdate({ data: { ...project.data, referenceLyrics: { ...project.data.referenceLyrics, title: e.target.value } } })}
                        />
                        <Input 
                          placeholder="아티스트"
                          className="bg-black/30 border-white/10 rounded-xl"
                          value={project.data.referenceLyrics?.artist || ''}
                          onChange={(e) => onUpdate({ data: { ...project.data, referenceLyrics: { ...project.data.referenceLyrics, artist: e.target.value } } })}
                        />
                      </div>
                      <Textarea 
                        placeholder="참고할 가사 내용을 붙여넣으세요. AI가 이 문체를 학습합니다."
                        className="min-h-[150px] bg-black/30 border-white/10 rounded-xl font-mono text-xs"
                        value={project.data.referenceLyrics?.content || ''}
                        onChange={(e) => onUpdate({ data: { ...project.data, referenceLyrics: { ...project.data.referenceLyrics, content: e.target.value } } })}
                      />
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
              
              <div className="pt-6">
                <Button 
                  onClick={handleGenerate} 
                  disabled={loading} 
                  className="w-full h-20 text-xl font-black bg-white text-black hover:bg-gray-200 rounded-3xl shadow-2xl gap-4 transition-all transform hover:scale-[1.01] active:scale-[0.98] disabled:opacity-70"
                >
                  {loading ? <Loader2 className="h-7 w-7 animate-spin text-[#a855f7]" /> : <Music2 className="h-7 w-7 text-[#a855f7]" />}
                  {loading ? "AI가 가사를 작곡하는 중..." : "AI로 4가지 가사 생성하기"}
                </Button>
                <p className="text-center text-[11px] text-muted-foreground mt-5 font-bold uppercase tracking-widest opacity-60">
                  OpenAI gpt-4o-mini 모델과 제작 지침서를 기반으로 4개의 시안을 생성합니다
                </p>
              </div>
            </div>
          )}

          <div className="flex justify-center pt-10 border-t border-white/10">
            <Button onClick={handleManualNext} className="h-16 px-24 text-base font-black rounded-2xl bg-[#6366f1] hover:bg-[#4f46e5] text-white shadow-2xl transition-all gap-3 group">
              다음 단계로 이동 <ChevronDown className="h-5 w-5 opacity-60 group-hover:translate-y-1 transition-transform" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
