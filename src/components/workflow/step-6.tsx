"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project, MVCharacter } from '@/lib/types';
import { 
  Megaphone, 
  Copy, 
  ChevronLeft, 
  Sparkles, 
  Youtube, 
  Video, 
  Clock,
  Loader2,
  MonitorPlay,
  Image as ImageIcon,
  User,
  Palmtree,
  History,
  RotateCcw
} from 'lucide-react';
import { generateMarketingMaterial } from '@/ai/flows/generate-marketing-material';
import { generateMVScenes } from '@/ai/flows/generate-mv-scenes';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { storage } from '@/lib/storage';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MV_ERAS, MV_COUNTRIES, MV_LIGHTING } from '@/lib/constants';

interface Step6Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onPrev: () => void;
  onRestart: () => void;
  aiModel: 'Gemini' | 'ChatGPT';
}

export function Step6({ project, onUpdate, onPrev, onRestart, aiModel }: Step6Props) {
  const [mvLoading, setMvLoading] = useState(false);
  const { toast } = useToast();

  const [mvSettings, setMvSettings] = useState(project.data.mvSettings || {
    durationMin: "3",
    durationSec: "52",
    interval: "8",
    era: "Modern",
    country: "Korea",
    locations: [],
    characterCount: "1",
    characters: [{ gender: "Female", age: "20s", race: "Asian", style: "Casual" }],
    lighting: "Natural",
    cameraWork: "Cinematic",
    mood: "Emotional",
    customSettings: ""
  });

  const totalExpectedScenes = useMemo(() => {
    const min = Number(mvSettings.durationMin) || 0;
    const sec = Number(mvSettings.durationSec) || 0;
    const interval = Number(mvSettings.interval) || 8;
    if (interval <= 0) return 3;
    const totalSeconds = (min * 60) + sec;
    const baseScenes = Math.ceil(totalSeconds / interval);
    return baseScenes + 3; // Base scenes + Thumbnail, Background, Character
  }, [mvSettings.durationMin, mvSettings.durationSec, mvSettings.interval]);

  const handleUpdateMvSettings = (updates: Partial<typeof mvSettings>) => {
    const updated = { ...mvSettings, ...updates };
    setMvSettings(updated);
    onUpdate({ data: { ...project.data, mvSettings: updated } });
  };

  const handleCharacterCountChange = (count: string) => {
    const num = parseInt(count) || 0;
    const chars = [...(mvSettings.characters || [])];
    if (chars.length < num) {
      for (let i = chars.length; i < num; i++) {
        chars.push({ gender: "Female", age: "20s", race: "Asian", style: "Casual" });
      }
    } else {
      chars.splice(num);
    }
    handleUpdateMvSettings({ characterCount: count, characters: chars });
  };

  const handleGenerateMV = async () => {
    setMvLoading(true);
    try {
      const keys = storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;
      const result = await generateMVScenes({
        lyrics: project.data.finalizedLyrics || project.data.originalLyrics || '',
        stylePrompt: project.data.finalizedStylePrompt || project.data.sunoStylePromptFull || '',
        settings: { ...mvSettings },
        apiKey,
        model: aiModel,
      });
      onUpdate({ data: { ...project.data, marketing: { ...(project.data.marketing || {}), mvScenes: result.scenes, thumbnailPromptEn: result.thumbnailPromptEn, backgroundPromptEn: result.backgroundPromptEn, characterPromptEn: result.characterPromptEn } } });
      toast({ title: "MV Scenes designed", description: `Created ${result.scenes.length + 3} total prompts.` });
    } catch (error: any) {
      toast({ variant: "destructive", title: "MV design failed", description: error.message });
    } finally {
      setMvLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 text-left max-w-6xl mx-auto">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-primary" /> Assets & MV Design
        </h2>
        <p className="text-xs text-slate-500">영상 제작을 위한 비주얼 및 마케팅 자산을 설계합니다.</p>
      </div>

      <Tabs defaultValue="mv" className="w-full">
        <div className="bg-slate-900/50 p-1 rounded-lg mb-6 border border-white/5 w-fit">
          <TabsList className="bg-transparent border-none flex gap-1 h-8 p-0">
            <TabsTrigger value="mv" className="data-[state=active]:bg-primary px-4 rounded-md text-[11px] font-bold">MV Prompts</TabsTrigger>
            <TabsTrigger value="youtube" className="data-[state=active]:bg-primary px-4 rounded-md text-[11px] font-bold">YouTube</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="mv" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-4 bg-slate-950/50 border-white/5 rounded-xl shadow-xl">
              <CardContent className="p-5 space-y-6">
                <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                  <MonitorPlay className="h-4 w-4 text-primary" />
                  <span className="font-bold text-xs text-white">MV Configuration</span>
                </div>

                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase">Duration (M:S)</Label>
                      <div className="flex items-center gap-1.5">
                        <Input type="number" value={mvSettings.durationMin} onChange={(e) => handleUpdateMvSettings({ durationMin: e.target.value })} className="h-8 text-center rounded-md text-xs" />
                        <span className="opacity-30">:</span>
                        <Input type="number" value={mvSettings.durationSec} onChange={(e) => handleUpdateMvSettings({ durationSec: e.target.value })} className="h-8 text-center rounded-md text-xs" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase">Interval (S)</Label>
                      <Select value={mvSettings.interval} onValueChange={(val) => handleUpdateMvSettings({ interval: val })}>
                        <SelectTrigger className="h-8 rounded-md text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>{["4", "6", "8", "10", "12"].map(s => <SelectItem key={s} value={s}>{s}s</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="p-3 bg-primary/10 rounded-lg border border-primary/20 flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400">Total Image Count</span>
                    <span className="text-lg font-black text-primary">{totalExpectedScenes} <span className="text-[9px] opacity-60">PROMPTS</span></span>
                  </div>

                  {[
                    { label: "Era", value: mvSettings.era, options: MV_ERAS, field: "era" },
                    { label: "Country", value: mvSettings.country, options: MV_COUNTRIES, field: "country" },
                    { label: "Lighting", value: mvSettings.lighting, options: MV_LIGHTING, field: "lighting" }
                  ].map((item) => (
                    <div key={item.field} className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase">{item.label}</Label>
                      <Select value={item.value} onValueChange={(val) => handleUpdateMvSettings({ [item.field]: val })}>
                        <SelectTrigger className="h-8 rounded-md text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>{item.options.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  ))}

                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold text-slate-500 uppercase">Character Count</Label>
                    <Select value={mvSettings.characterCount} onValueChange={handleCharacterCountChange}>
                      <SelectTrigger className="h-8 rounded-md text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>{["0", "1", "2"].map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>

                <Button onClick={handleGenerateMV} disabled={mvLoading} className="w-full h-10 bg-primary hover:bg-primary/90 text-white font-bold rounded-lg gap-2 text-xs">
                  {mvLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  Generate MV Prompts
                </Button>
              </CardContent>
            </Card>

            <div className="lg:col-span-8 space-y-5">
              {project.data.marketing?.thumbnailPromptEn && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    { label: "Thumbnail", en: project.data.marketing.thumbnailPromptEn, icon: ImageIcon, color: "text-amber-400" },
                    { label: "Background", en: project.data.marketing.backgroundPromptEn, icon: Palmtree, color: "text-emerald-400" },
                    { label: "Character", en: project.data.marketing.characterPromptEn, icon: User, color: "text-blue-400" }
                  ].map((item, idx) => (
                    <Card key={idx} className="bg-slate-900/50 border-white/5 rounded-lg shadow-lg">
                      <CardContent className="p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className={`text-[9px] font-bold flex items-center gap-1.5 ${item.color}`}><item.icon className="h-3 w-3" /> {item.label}</span>
                          <button onClick={() => copyToClipboard(item.en || '')} className="text-slate-500 hover:text-white transition-colors"><Copy className="h-3 w-3" /></button>
                        </div>
                        <div className="text-[9px] font-mono text-slate-400 line-clamp-3 h-10 leading-relaxed">{item.en}</div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                {(project.data.marketing?.mvScenes || []).map((scene, i) => (
                  <Card key={i} className="bg-slate-900/30 border-white/5 rounded-lg overflow-hidden shadow-md group hover:bg-slate-900/50 transition-all">
                    <CardContent className="p-0 flex flex-col md:flex-row">
                      <div className="md:w-24 bg-black/20 p-4 flex flex-col items-center justify-center gap-1 border-r border-white/5">
                        <Clock className="h-3 w-3 text-primary opacity-50" />
                        <span className="text-sm font-bold text-white tabular-nums">{scene.time}</span>
                        <span className="text-[8px] font-bold text-slate-500 uppercase tracking-tight">Scene {i + 1}</span>
                      </div>
                      <div className="flex-1 p-4 space-y-2">
                        <p className="text-[11px] font-bold text-slate-200">{scene.scene}</p>
                        <div className="bg-black/20 p-3 rounded-md text-[9px] font-mono text-slate-400 relative">
                          <button onClick={() => copyToClipboard(scene.promptEn || '')} className="absolute top-1.5 right-1.5 p-1 bg-white/5 hover:bg-white/10 rounded transition-all opacity-0 group-hover:opacity-100"><Copy className="h-3 w-3" /></button>
                          {scene.promptEn}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {!(project.data.marketing?.mvScenes?.length) && !mvLoading && (
                  <div className="h-48 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-xl gap-3">
                    <History className="h-6 w-6 text-slate-700" />
                    <p className="text-[10px] font-medium text-slate-600 uppercase tracking-widest">No scenes generated yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="youtube" className="space-y-4">
          <Card className="bg-slate-950/50 border-white/5 rounded-xl shadow-2xl">
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-xs font-bold flex items-center gap-2 text-red-400"><Youtube className="h-4 w-4" /> YouTube Video Description</Label>
                <Button onClick={() => copyToClipboard(project.data.marketing?.youtubeDescription || '')} variant="secondary" size="sm" className="gap-1.5 h-7 text-[10px] font-bold">
                  <Copy className="h-3 w-3" /> Copy All
                </Button>
              </div>
              <Textarea value={project.data.marketing?.youtubeDescription || ''} readOnly className="min-h-[300px] bg-slate-900/50 border-white/5 rounded-lg p-5 text-xs text-slate-300 leading-relaxed scrollbar-hide" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center gap-3 mt-8 pt-8 border-t border-white/5">
        <Button variant="ghost" onClick={onPrev} className="h-10 px-8 rounded-lg font-bold text-xs">Back</Button>
        <Button onClick={onRestart} variant="outline" className="h-10 px-8 rounded-lg font-bold text-xs gap-2 border-primary/20 text-primary">
          <RotateCcw className="h-3.5 w-3.5" /> Start New
        </Button>
      </div>
    </div>
  );
}
