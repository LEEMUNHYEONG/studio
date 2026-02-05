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
      toast({ variant: "destructive", title: "Lyrics missing", description: "Return to Step 1 and provide lyrics." });
      return;
    }

    setLoading(true);
    try {
      const settings = storage.getSettings();
      const keys = cloudKeys || storage.getApiKeys();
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
      toast({ title: "AI Prompt Created" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "AI Error", description: error.message });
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-950/50 border-white/5 rounded-xl text-left">
          <CardContent className="p-5 space-y-4">
            <div className="space-y-2">
              <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Title</Label>
              <Input 
                value={project.title} 
                onChange={(e) => onUpdate({ title: e.target.value })} 
                className="bg-slate-900/50 border-white/5 h-10 text-[11px] font-bold"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Optimized Lyrics</Label>
              <Textarea 
                value={project.data.sunoLyrics || ''} 
                onChange={(e) => onUpdate({ data: { ...project.data, sunoLyrics: e.target.value } })} 
                className="bg-slate-900/50 border-white/5 min-h-[400px] text-[13px] font-mono leading-relaxed text-slate-300"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-950/50 border-white/5 rounded-xl text-left">
          <CardContent className="p-5 space-y-6">
            <div className="space-y-2">
              <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                <Palette className="h-3.5 w-3.5 text-primary" /> Style Prompt
              </Label>
              <Textarea 
                value={project.data.sunoStylePromptFull || ''} 
                onChange={(e) => onUpdate({ data: { ...project.data, sunoStylePromptFull: e.target.value } })} 
                className="bg-slate-900/50 border-white/5 min-h-[100px] text-[11px] font-mono leading-relaxed text-slate-400"
              />
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Sound Setting</Label>
                <div className="flex flex-wrap gap-1">
                  {SOUND_SETTINGS.map(item => (
                    <Badge key={item} variant={project.data.soundSetting === item ? "default" : "secondary"} className="cursor-pointer text-[8px] px-2 py-0.5 rounded-md" onClick={() => onUpdate({ data: { ...project.data, soundSetting: item } })}>{item}</Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Instruments</Label>
                <ScrollArea className="h-32 bg-black/20 p-2 rounded-lg border border-white/5">
                  <div className="flex flex-wrap gap-1">
                    {INSTRUMENTS.map(item => (
                      <Badge key={item} variant={project.data.selectedInstruments?.includes(item) ? "default" : "secondary"} className="cursor-pointer text-[8px] px-2 py-0.5 rounded-md" onClick={() => handleToggleTag('selectedInstruments', item)}>{item}</Badge>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>

            <Button onClick={handleGenerateAI} disabled={loading} className="w-full h-12 bg-primary hover:bg-primary/90 font-black rounded-xl gap-2 shadow-lg text-[10px] uppercase tracking-widest text-white transition-all">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Apply Style & Build Prompt
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center gap-2 pt-4">
        <Button variant="ghost" onClick={onPrev} className="h-10 px-8 rounded-lg text-[10px] font-black uppercase tracking-widest">Back</Button>
        <Button onClick={onNext} className="h-10 px-12 bg-primary text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg">Next <ChevronRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}