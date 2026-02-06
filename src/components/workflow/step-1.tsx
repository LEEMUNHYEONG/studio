
"use client";

import React, { useState, memo, useCallback, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { 
  Sparkles, 
  ArrowLeft, 
  Loader2, 
  PenTool,
  CheckCircle2,
  ChevronRight,
  History,
  Palette,
  Edit3,
  PlusCircle
} from 'lucide-react';
import { generateLyricsFromTheme } from '@/ai/flows/generate-lyrics-from-theme';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { storage } from '@/lib/storage';
import { ScrollArea } from "@/components/ui/scroll-area";
import { CATEGORIES, LYRICS_LENGTHS } from '@/lib/constants';

interface Step1Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: (updates?: Partial<Project>) => void;
  aiModel: 'Gemini' | 'ChatGPT';
  cloudKeys?: { gemini?: string; openai?: string };
}

const CategorySection = memo(({ 
  categoryKey, 
  label, 
  items, 
  selectedItems, 
  onToggle,
  customValue,
  onCustomChange,
  onCustomBlur
}: { 
  categoryKey: string; 
  label: string; 
  items: string[]; 
  selectedItems: string[]; 
  onToggle: (key: string, item: string) => void;
  customValue: string;
  onCustomChange: (val: string) => void;
  onCustomBlur: () => void;
}) => {
  const isOtherSelected = selectedItems.includes("➕ 기타(추가)");

  return (
    <div className="space-y-3 p-4 bg-slate-900/50 rounded-xl border border-white/5 h-fit flex flex-col">
      <Label className="text-[8px] font-black text-primary uppercase tracking-widest block border-b border-white/5 pb-2 mb-2">{label}</Label>
      <ScrollArea className="h-[140px] w-full flex-1">
        <div className="flex flex-wrap gap-1 pr-3">
          {items.map((item, index) => {
            const isSelected = selectedItems.includes(item);
            return (
              <button 
                key={`${categoryKey}-${item}-${index}`} 
                className={`h-6 px-2 text-[8px] font-black rounded-md transition-all border uppercase tracking-widest ${
                  isSelected 
                    ? 'bg-primary text-white border-transparent' 
                    : 'bg-black/20 text-slate-500 hover:text-slate-300 border-white/5'
                }`}
                onClick={() => onToggle(categoryKey, item)}
              >
                {item}
              </button>
            );
          })}
        </div>
      </ScrollArea>
      
      {isOtherSelected && (
        <div className="mt-3 pt-3 border-t border-white/5 animate-in slide-in-from-top-1 duration-200">
          <div className="relative">
            <PlusCircle className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-primary opacity-50" />
            <Input 
              placeholder="직접 입력..." 
              className="h-8 pl-8 pr-3 bg-black/40 border-primary/20 text-[9px] font-bold rounded-lg focus:ring-primary/30"
              value={customValue}
              onChange={(e) => onCustomChange(e.target.value)}
              onBlur={onCustomBlur}
            />
          </div>
        </div>
      )}
    </div>
  );
});
CategorySection.displayName = 'CategorySection';

export function Step1({ project, onUpdate, onNext, aiModel, cloudKeys }: Step1Props) {
  const [loading, setLoading] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const { toast } = useToast();

  // 한국어 입력 자소 분리 방지를 위한 로컬 상태
  const [localTitle, setLocalTitle] = useState(project.title || '');
  const [localManualStyle, setLocalManualStyle] = useState(project.data.manualStylePrompt || '');
  const [localOriginalLyrics, setLocalOriginalLyrics] = useState(project.data.originalLyrics || '');
  const [localAdditionalKeywords, setLocalAdditionalKeywords] = useState(project.data.additionalKeywords || '');
  const [localCustomTags, setLocalCustomTags] = useState<Record<string, string>>(project.data.customTags || {});

  // 프로젝트가 변경될 때 로컬 상태 동기화
  useEffect(() => {
    setLocalTitle(project.title || '');
    setLocalManualStyle(project.data.manualStylePrompt || '');
    setLocalOriginalLyrics(project.data.originalLyrics || '');
    setLocalAdditionalKeywords(project.data.additionalKeywords || '');
    setLocalCustomTags(project.data.customTags || {});
  }, [project.id]);

  const handleToggleTag = useCallback((categoryKey: string, item: string) => {
    const currentTags = project.data.step1Tags || {};
    const fieldKey = categoryKey as keyof typeof currentTags;
    const currentItems = (currentTags[fieldKey] as string[]) || [];
    const updatedItems = currentItems.includes(item)
      ? currentItems.filter(i => i !== item)
      : [...currentItems, item];
    onUpdate({ data: { ...project.data, step1Tags: { ...currentTags, [fieldKey]: updatedItems } } });
  }, [project.data, onUpdate]);

  const handleSyncUpdates = useCallback(() => {
    onUpdate({
      title: localTitle,
      data: {
        ...project.data,
        manualStylePrompt: localManualStyle,
        originalLyrics: localOriginalLyrics,
        additionalKeywords: localAdditionalKeywords,
        customTags: localCustomTags
      }
    });
  }, [localTitle, localManualStyle, localOriginalLyrics, localAdditionalKeywords, localCustomTags, project.data, onUpdate]);

  const handleGenerate = async () => {
    handleSyncUpdates(); // 최종 상태 동기화
    
    const keys = cloudKeys || storage.getApiKeys();
    const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;
    if (!apiKey) {
      toast({ variant: "destructive", title: "API Key missing", description: "Please set your API key in the admin menu." });
      return;
    }
    setLoading(true);
    try {
      const settings = storage.getSettings();
      const tags = project.data.step1Tags || {};
      
      // 태그와 커스텀 태그 결합
      const tagStrings = Object.entries(tags).map(([key, items]) => {
        let combined = [...(items as string[])];
        if (combined.includes("➕ 기타(추가)") && localCustomTags[key]) {
          combined = combined.filter(i => i !== "➕ 기타(추가)");
          combined.push(localCustomTags[key]);
        }
        return combined.join(", ");
      }).filter(s => s.length > 0);
      
      const themeString = tagStrings.join(" | ");
      
      const result = await generateLyricsFromTheme({
        theme: themeString || 'Free Theme',
        genre: (tags.genre || []).join(", ") || 'K-Pop',
        style: (tags.mood || []).join(", ") || 'Emotional',
        additionalKeywords: localAdditionalKeywords,
        lyricsLength: project.data.lyricsLength,
        referenceLyrics: project.data.referenceLyrics,
        instructionManual: settings.instructionBase,
        apiKey,
        model: aiModel,
      });
      onUpdate({ data: { ...project.data, lyricOptions: result.options } });
      setShowOptions(true);
      toast({ title: "Lyrics options generated" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Generation failed", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const selectLyrics = (lyrics: string) => {
    setLocalOriginalLyrics(lyrics);
    onUpdate({
      data: {
        ...project.data,
        originalLyrics: lyrics,
        sunoLyrics: lyrics,
        sunoStylePromptFull: project.data.sunoStylePromptFull || project.data.manualStylePrompt
      },
      currentStep: 2,
      lastStep: Math.max(project.lastStep || 1, 2)
    });
    setShowOptions(false);
  };

  if (showOptions && project.data.lyricOptions) {
    return (
      <div className="space-y-6 animate-in slide-in-from-right duration-500 pb-10 text-left">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-black text-white uppercase tracking-tight">Select Draft</h2>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest">Choose the best inspiration for your track</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {project.data.lyricOptions.map((opt, i) => (
            <Card key={i} className="bg-slate-900/50 border-white/5 hover:border-primary/40 transition-all cursor-pointer group rounded-xl overflow-hidden" onClick={() => selectLyrics(opt)}>
              <CardContent className="p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <Badge className="bg-primary/10 text-primary border-primary/20 font-black px-2 py-0.5 rounded-md text-[8px]">Draft {i + 1}</Badge>
                  <CheckCircle2 className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-all" />
                </div>
                <ScrollArea className="h-[240px] w-full rounded-lg bg-black/20 p-4 shadow-inner">
                  <pre className="text-[11px] font-mono whitespace-pre-wrap leading-relaxed text-slate-400 group-hover:text-slate-200 transition-colors">
                    {opt}
                  </pre>
                </ScrollArea>
                <Button className="w-full h-10 bg-white/5 border border-white/10 group-hover:bg-primary group-hover:text-white transition-all font-black text-[10px] uppercase tracking-widest rounded-lg">
                  Select Draft
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="flex justify-center pt-4">
          <Button variant="ghost" onClick={() => setShowOptions(false)} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white gap-2">
            <ArrowLeft className="h-3 w-3" /> Change Settings
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col gap-1 text-left">
        <h2 className="text-xl font-black text-white uppercase tracking-tight">Lyric Composition</h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">Create the soul of your song</p>
      </div>

      <div className="flex gap-1 p-1 bg-slate-900 rounded-lg border border-white/5 w-fit mx-auto shadow-xl">
        <Button 
          variant={project.data.isManualEntry ? "secondary" : "ghost"} 
          className={`h-8 px-6 rounded-md text-[9px] font-black uppercase tracking-widest transition-all gap-2 ${project.data.isManualEntry ? 'bg-white/10 text-white' : 'text-slate-500'}`}
          onClick={() => onUpdate({ data: { ...project.data, isManualEntry: true } })}
        >
          <PenTool className="h-3.5 w-3.5" /> Manual
        </Button>
        <Button 
          variant={!project.data.isManualEntry ? "secondary" : "ghost"} 
          className={`h-8 px-6 rounded-md text-[9px] font-black uppercase tracking-widest transition-all gap-2 ${!project.data.isManualEntry ? 'bg-primary text-white' : 'text-slate-500'}`}
          onClick={() => onUpdate({ data: { ...project.data, isManualEntry: false } })}
        >
          <Sparkles className="h-3.5 w-3.5" /> AI Draft
        </Button>
      </div>

      <Card className="bg-slate-950/50 border-white/5 rounded-xl overflow-hidden text-left relative">
        <CardContent className="p-6 space-y-8">
          {project.data.isManualEntry ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                    <History className="h-3 w-3" /> Song Title
                  </Label>
                  <Input 
                    placeholder="e.g., Starlight" 
                    className="h-10 bg-slate-900/50 border-white/5 text-[11px] rounded-lg px-4 font-bold"
                    value={localTitle} 
                    onChange={(e) => setLocalTitle(e.target.value)}
                    onBlur={handleSyncUpdates}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                    <Palette className="h-3 w-3" /> Style Hint
                  </Label>
                  <Textarea 
                    placeholder="Describe your musical style in detail..."
                    className="min-h-[150px] bg-slate-900/50 border-white/5 text-[11px] rounded-xl px-4 py-3 font-bold focus:ring-primary"
                    value={localManualStyle}
                    onChange={(e) => setLocalManualStyle(e.target.value)}
                    onBlur={handleSyncUpdates}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Lyrics Content</Label>
                <Textarea 
                  placeholder={`[Verse 1]\nEnter your lyrics here...`}
                  className="min-h-[600px] bg-slate-900/50 border-white/5 rounded-xl font-mono text-[13px] leading-relaxed p-6 focus:ring-primary"
                  value={localOriginalLyrics}
                  onChange={(e) => setLocalOriginalLyrics(e.target.value)}
                  onBlur={handleSyncUpdates}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(CATEGORIES).map(([key, cat]) => (
                  <CategorySection 
                    key={key}
                    categoryKey={key}
                    label={cat.label}
                    items={cat.items}
                    selectedItems={project.data.step1Tags?.[key as keyof typeof project.data.step1Tags] || []}
                    onToggle={handleToggleTag}
                    customValue={localCustomTags[key] || ''}
                    onCustomChange={(val) => {
                      setLocalCustomTags(prev => ({ ...prev, [key]: val }));
                    }}
                    onCustomBlur={handleSyncUpdates}
                  />
                ))}
              </div>

              <div className="space-y-6 p-6 bg-black/20 rounded-xl border border-white/5">
                <div className="space-y-3">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Edit3 className="h-3.5 w-3.5 text-primary" /> 📝 추가 키워드 (선택사항)
                  </Label>
                  <Textarea 
                    placeholder="예: 커피향, 창문, 오래된 노래... 가사에 반영하고 싶은 구체적인 상황이나 감정을 입력하세요."
                    className="min-h-[100px] bg-slate-900/50 border-white/5 rounded-xl text-[11px] p-4 font-bold focus:ring-primary"
                    value={localAdditionalKeywords}
                    onChange={(e) => setLocalAdditionalKeywords(e.target.value)}
                    onBlur={handleSyncUpdates}
                  />
                </div>
                
                <div className="space-y-3 border-t border-white/5 pt-6">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">📏 가사 길이 (선택사항)</Label>
                  <div className="flex flex-wrap gap-1.5">
                    {LYRICS_LENGTHS.map(len => (
                      <button
                        key={len.value}
                        className={`h-9 px-4 text-[9px] font-black rounded-lg border transition-all uppercase tracking-widest ${
                          project.data.lyricsLength === len.value 
                            ? 'bg-primary text-white border-transparent' 
                            : 'bg-slate-900/50 text-slate-500 border-white/10 hover:bg-slate-800'
                        }`}
                        onClick={() => onUpdate({ data: { ...project.data, lyricsLength: len.value } })}
                      >
                        {len.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <Button 
                onClick={handleGenerate} 
                disabled={loading} 
                className="w-full h-12 text-[11px] font-black uppercase tracking-widest bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg transition-all"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Generate AI Drafts
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-center pt-8">
        <Button 
          onClick={() => {
            handleSyncUpdates();
            if (!localOriginalLyrics.trim() && !showOptions) {
              toast({ variant: "destructive", title: "Lyrics Required", description: "Write or generate lyrics first." });
              return;
            }
            onNext({
              title: localTitle,
              data: {
                ...project.data,
                manualStylePrompt: localManualStyle,
                originalLyrics: localOriginalLyrics,
                additionalKeywords: localAdditionalKeywords,
                customTags: localCustomTags,
                sunoLyrics: localOriginalLyrics,
                sunoStylePromptFull: project.data.sunoStylePromptFull || localManualStyle
              }
            });
          }}
          className="h-12 px-16 rounded-xl bg-slate-100 hover:bg-white text-slate-950 font-black text-[11px] uppercase tracking-widest transition-all gap-2 shadow-2xl"
        >
          NEXT: SUNO CONVERSION <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
