"use client";

import React, { useState } from 'react';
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
  Palette
} from 'lucide-react';
import { generateLyricsFromTheme } from '@/ai/flows/generate-lyrics-from-theme';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { storage } from '@/lib/storage';
import { ScrollArea } from "@/components/ui/scroll-area";
import { CATEGORIES } from '@/lib/constants';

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
    onUpdate({ data: { ...project.data, step1Tags: { ...currentTags, [fieldKey]: updatedItems } } });
  };

  const handleGenerate = async () => {
    const keys = storage.getApiKeys();
    const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;
    if (!apiKey) {
      toast({ variant: "destructive", title: "API Key missing", description: "Please set your API key in the admin menu." });
      return;
    }
    setLoading(true);
    try {
      const settings = storage.getSettings();
      const tags = project.data.step1Tags || {};
      const themeString = Object.values(tags).flat().join(", ");
      const result = await generateLyricsFromTheme({
        theme: themeString || 'Free Theme',
        genre: (tags.genre || []).join(", ") || 'K-Pop',
        style: (tags.mood || []).join(", ") || 'Emotional',
        additionalKeywords: project.data.additionalKeywords,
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
    onUpdate({ 
      data: { ...project.data, originalLyrics: lyrics, sunoLyrics: lyrics }
    });
    setShowOptions(false);
    onNext();
  };

  if (showOptions && project.data.lyricOptions) {
    return (
      <div className="space-y-8 animate-in slide-in-from-right duration-500 pb-20">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold text-white">Select your favorite lyrics</h2>
          <p className="text-sm text-slate-500">Pick one to refine in the next steps.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {project.data.lyricOptions.map((opt, i) => (
            <Card key={i} className="bg-slate-900 border-white/5 hover:border-primary/50 transition-all cursor-pointer group rounded-2xl overflow-hidden" onClick={() => selectLyrics(opt)}>
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <Badge className="bg-primary/10 text-primary border-primary/20 font-bold px-3 py-1 rounded-lg text-[10px]">Option {i + 1}</Badge>
                  <CheckCircle2 className="h-5 w-5 text-primary opacity-0 group-hover:opacity-100 transition-all" />
                </div>
                <ScrollArea className="h-[300px] w-full rounded-xl bg-black/20 p-6 shadow-inner">
                  <pre className="text-xs font-mono whitespace-pre-wrap leading-relaxed text-slate-400 group-hover:text-slate-200 transition-colors">
                    {opt}
                  </pre>
                </ScrollArea>
                <Button className="w-full h-11 bg-white/5 border border-white/10 group-hover:bg-primary group-hover:text-white transition-all font-bold text-xs rounded-xl">
                  Select this draft
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="flex justify-center pt-8">
          <Button variant="ghost" onClick={() => setShowOptions(false)} className="text-slate-500 hover:text-white gap-2">
            <ArrowLeft className="h-4 w-4" /> Change generation options
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-24">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold text-white">Step 1: Lyric Composition</h2>
        <p className="text-sm text-slate-500">Start by creating the soul of your song.</p>
      </div>

      <div className="flex gap-2 p-1 bg-slate-900 rounded-xl border border-white/5 w-fit mx-auto shadow-xl">
        <Button 
          variant={project.data.isManualEntry ? "secondary" : "ghost"} 
          className={`h-10 px-8 rounded-lg text-xs font-bold transition-all gap-2 ${project.data.isManualEntry ? 'bg-white/10 text-white' : 'text-slate-500'}`}
          onClick={() => onUpdate({ data: { ...project.data, isManualEntry: true } })}
        >
          <PenTool className="h-4 w-4" /> Manual Entry
        </Button>
        <Button 
          variant={!project.data.isManualEntry ? "secondary" : "ghost"} 
          className={`h-10 px-8 rounded-lg text-xs font-bold transition-all gap-2 ${!project.data.isManualEntry ? 'bg-primary text-white' : 'text-slate-500'}`}
          onClick={() => onUpdate({ data: { ...project.data, isManualEntry: false } })}
        >
          <Sparkles className="h-4 w-4" /> AI Generation
        </Button>
      </div>

      <Card className="bg-slate-950/50 border-white/5 rounded-2xl overflow-hidden text-left relative">
        <CardContent className="p-8 space-y-10">
          {project.data.isManualEntry ? (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <History className="h-3 w-3" /> Song Title
                  </Label>
                  <Input 
                    placeholder="e.g., Under the Starlight (별빛 아래서)" 
                    className="h-12 bg-slate-900/50 border-white/10 text-sm rounded-xl px-5 font-medium"
                    value={project.title} 
                    onChange={(e) => onUpdate({ title: e.target.value })}
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Palette className="h-3 w-3" /> Style Prompt (Optional)
                  </Label>
                  <Input 
                    placeholder="e.g., K-Pop Ballad, emotional, 72 BPM"
                    className="h-12 bg-slate-900/50 border-white/10 text-sm rounded-xl px-5 font-medium"
                    value={project.data.manualStylePrompt || ''}
                    onChange={(e) => onUpdate({ data: { ...project.data, manualStylePrompt: e.target.value } })}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Lyrics Content</Label>
                <Textarea 
                  placeholder={`[Verse 1]\nYour eyes are like the sea...\n\n[Chorus]\nOh, let's dance together...`}
                  className="min-h-[400px] bg-slate-900/50 border-white/10 rounded-2xl font-mono text-base leading-relaxed p-8 transition-all scrollbar-hide"
                  value={project.data.originalLyrics || ''}
                  onChange={(e) => onUpdate({ data: { ...project.data, originalLyrics: e.target.value, sunoLyrics: e.target.value } })}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-10 animate-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Object.entries(CATEGORIES).map(([key, cat]) => (
                  <div key={key} className="space-y-4 p-6 bg-slate-900/50 rounded-2xl border border-white/5 shadow-inner">
                    <Label className="text-[10px] font-bold text-primary uppercase tracking-widest block border-b border-white/10 pb-3">{cat.label}</Label>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {cat.items.slice(0, 8).map(item => {
                        const isSelected = (project.data.step1Tags?.[key as keyof typeof project.data.step1Tags] || []).includes(item);
                        return (
                          <button 
                            key={item} 
                            className={`h-7 px-3 text-[10px] font-bold rounded-lg transition-all border ${
                              isSelected 
                                ? 'bg-primary text-white border-transparent' 
                                : 'bg-black/20 text-slate-500 hover:text-slate-300 border-white/5'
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-black/20 rounded-2xl border border-white/5">
                <div className="space-y-4">
                  <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Lyrics Length</Label>
                  <div className="flex gap-2">
                    {['short', 'medium', 'long'].map(len => (
                      <button
                        key={len}
                        className={`h-10 flex-1 text-[10px] font-bold rounded-xl border transition-all uppercase tracking-widest ${
                          project.data.lyricsLength === len 
                            ? 'bg-primary text-white border-transparent' 
                            : 'bg-slate-900/50 text-slate-500 border-white/10 hover:bg-slate-800'
                        }`}
                        onClick={() => onUpdate({ data: { ...project.data, lyricsLength: len } })}
                      >
                        {len}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Additional Keywords</Label>
                  <Input 
                    placeholder="e.g., Summer night, Coffee, Memories"
                    className="h-10 bg-slate-900/50 border-white/10 rounded-xl text-xs px-5 font-medium"
                    value={project.data.additionalKeywords || ''}
                    onChange={(e) => onUpdate({ data: { ...project.data, additionalKeywords: e.target.value } })}
                  />
                </div>
              </div>

              <Button 
                onClick={handleGenerate} 
                disabled={loading} 
                className="w-full h-16 text-lg font-bold bg-primary hover:bg-primary/90 text-white rounded-2xl shadow-xl shadow-primary/20 gap-3 transition-all"
              >
                {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Sparkles className="h-6 w-6" />}
                {loading ? "Generating inspiration..." : "Generate 4 High-Quality Drafts"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-center pt-8">
        <Button 
          onClick={() => {
            if (!project.data.originalLyrics?.trim() && !showOptions) {
              toast({ variant: "destructive", title: "Missing lyrics", description: "Please enter or generate lyrics first." });
              return;
            }
            onNext();
          }}
          className="h-14 px-24 rounded-xl bg-slate-100 hover:bg-white text-slate-950 font-bold text-base transition-all gap-3 shadow-2xl"
        >
          Proceed to Suno Conversion <ChevronRight className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}