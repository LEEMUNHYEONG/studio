"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { 
  Megaphone, 
  Copy, 
  ChevronLeft, 
  Sparkles, 
  Youtube, 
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
    const min = parseInt(mvSettings.durationMin || "0", 10);
    const sec = parseInt(mvSettings.durationSec || "0", 10);
    const interval = parseInt(mvSettings.interval || "8", 10);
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
      onUpdate({ 
        data: { 
          ...project.data, 
          marketing: { 
            ...(project.data.marketing || {}), 
            mvScenes: result.scenes, 
            thumbnailPromptEn: result.thumbnailPromptEn, 
            backgroundPromptEn: result.backgroundPromptEn, 
            characterPromptEn: result.characterPromptEn 
          } 
        } 
      });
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
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 text-left max-w-5xl mx-auto">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-black text-white flex items-center gap-3">
          <Megaphone className="h-6 w-6 text-primary" /> Music Video & Marketing
        </h2>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-widest">Designing visual assets and distribution strategy</p>
      </div>

      <Tabs defaultValue="mv" className="w-full">
        <div className="bg-slate-900/50 p-1.5 rounded-xl mb-8 border border-white/5 w-fit">
          <TabsList className="bg-transparent border-none flex gap-1 h-9 p-0">
            <TabsTrigger value="mv" className="data-[state=active]:bg-primary px-6 rounded-lg text-[11px] font-black uppercase tracking-wider">MV Prompts</TabsTrigger>
            <TabsTrigger value="youtube" className="data-[state=active]:bg-primary px-6 rounded-lg text-[11px] font-black uppercase tracking-wider">Marketing</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="mv" className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <Card className="lg:col-span-4 bg-slate-950/80 border-white/5 rounded-2xl shadow-2xl backdrop-blur-xl">
              <CardContent className="p-8 space-y-8">
                <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <MonitorPlay className="h-5 w-5 text-primary" />
                  <span className="font-black text-sm text-white uppercase tracking-tight">MV Configuration</span>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Duration (M:S)</Label>
                      <div className="flex items-center gap-2">
                        <Input type="number" value={mvSettings.durationMin} onChange={(e) => handleUpdateMvSettings({ durationMin: e.target.value })} className="h-10 text-center rounded-xl text-xs font-bold" />
                        <span className="text-white/20">:</span>
                        <Input type="number" value={mvSettings.durationSec} onChange={(e) => handleUpdateMvSettings({ durationSec: e.target.value })} className="h-10 text-center rounded-xl text-xs font-bold" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Interval (S)</Label>
                      <Select value={mvSettings.interval} onValueChange={(val) => handleUpdateMvSettings({ interval: val })}>
                        <SelectTrigger className="h-10 rounded-xl text-xs font-bold"><SelectValue /></SelectTrigger>
                        <SelectContent>{["4", "6", "8", "10", "12"].map(s => <SelectItem key={s} value={s}>{s}s</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="p-5 bg-primary/10 rounded-2xl border border-primary/20 flex justify-between items-center shadow-inner">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Prompts</span>
                    <span className="text-2xl font-black text-primary">{totalExpectedScenes} <span className="text-[10px] opacity-60">IMG</span></span>
                  </div>

                  <div className="space-y-4">
                    {[
                      { label: "Era", value: mvSettings.era, options: MV_ERAS, field: "era" },
                      { label: "Country", value: mvSettings.country, options: MV_COUNTRIES, field: "country" },
                      { label: "Lighting", value: mvSettings.lighting, options: MV_LIGHTING, field: "lighting" }
                    ].map((item) => (
                      <div key={item.field} className="space-y-2">
                        <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{item.label}</Label>
                        <Select value={item.value} onValueChange={(val) => handleUpdateMvSettings({ [item.field]: val })}>
                          <SelectTrigger className="h-10 rounded-xl text-xs font-bold"><SelectValue /></SelectTrigger>
                          <SelectContent>{item.options.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Characters</Label>
                    <Select value={mvSettings.characterCount} onValueChange={handleCharacterCountChange}>
                      <SelectTrigger className="h-10 rounded-xl text-xs font-bold"><SelectValue /></SelectTrigger>
                      <SelectContent>{["0", "1", "2"].map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>

                <Button onClick={handleGenerateMV} disabled={mvLoading} className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-black rounded-xl gap-3 text-xs uppercase tracking-widest shadow-xl shadow-primary/20 transition-all">
                  {mvLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  Generate Scenes
                </Button>
              </CardContent>
            </Card>

            <div className="lg:col-span-8 space-y-6">
              {project.data.marketing?.thumbnailPromptEn && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { label: "Thumbnail", en: project.data.marketing.thumbnailPromptEn, icon: ImageIcon, color: "text-amber-400", bg: "bg-amber-400/10" },
                    { label: "Background", en: project.data.marketing.backgroundPromptEn, icon: Palmtree, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                    { label: "Character", en: project.data.marketing.characterPromptEn, icon: User, color: "text-blue-400", bg: "bg-blue-400/10" }
                  ].map((item, idx) => (
                    <Card key={idx} className="bg-slate-900/50 border-white/5 rounded-2xl shadow-lg hover:border-white/20 transition-all group">
                      <CardContent className="p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${item.color}`}>
                            <div className={`p-1.5 ${item.bg} rounded-lg`}><item.icon className="h-3.5 w-3.5" /></div> {item.label}
                          </span>
                          <button onClick={() => copyToClipboard(item.en || '')} className="text-slate-500 hover:text-white transition-colors"><Copy className="h-3.5 w-3.5" /></button>
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 leading-relaxed h-20 overflow-y-auto scrollbar-hide">{item.en}</div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              <div className="space-y-4">
                {(project.data.marketing?.mvScenes || []).map((scene, i) => (
                  <Card key={i} className="bg-slate-900/30 border-white/5 rounded-2xl overflow-hidden shadow-xl group hover:bg-slate-900/50 transition-all border-l-4 border-l-primary/30">
                    <CardContent className="p-0 flex flex-col md:flex-row">
                      <div className="md:w-28 bg-black/40 p-6 flex flex-col items-center justify-center gap-2 border-r border-white/5">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        <span className="text-sm font-black text-white tabular-nums">{scene.time}</span>
                        <Badge variant="outline" className="text-[8px] border-white/10 uppercase tracking-tighter px-1.5">SCENE {i + 1}</Badge>
                      </div>
                      <div className="flex-1 p-6 space-y-3">
                        <p className="text-xs font-black text-slate-200 tracking-tight">{scene.scene}</p>
                        <div className="bg-black/30 p-4 rounded-xl text-[10px] font-mono text-slate-400 relative border border-white/5">
                          <button onClick={() => copyToClipboard(scene.promptEn || '')} className="absolute top-3 right-3 p-1.5 bg-white/5 hover:bg-white/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"><Copy className="h-3.5 w-3.5" /></button>
                          {scene.promptEn}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {!(project.data.marketing?.mvScenes?.length) && !mvLoading && (
                  <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-3xl gap-4 bg-slate-900/20">
                    <History className="h-8 w-8 text-slate-800" />
                    <p className="text-[11px] font-black text-slate-700 uppercase tracking-widest">No scenes generated yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="youtube" className="animate-in fade-in duration-500">
          <Card className="bg-slate-950/80 border-white/5 rounded-2xl shadow-2xl backdrop-blur-xl">
            <CardContent className="p-8 space-y-6">
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <Label className="text-xs font-black flex items-center gap-3 text-red-400 uppercase tracking-widest"><Youtube className="h-5 w-5" /> Distribution Asset</Label>
                <Button onClick={() => copyToClipboard(project.data.marketing?.youtubeDescription || '')} variant="secondary" size="sm" className="gap-2 h-9 text-[10px] font-black uppercase tracking-widest rounded-lg">
                  <Copy className="h-3.5 w-3.5" /> Copy Asset
                </Button>
              </div>
              <Textarea value={project.data.marketing?.youtubeDescription || ''} readOnly className="min-h-[400px] bg-black/40 border-white/5 rounded-2xl p-6 text-xs text-slate-300 leading-relaxed scrollbar-hide font-medium" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center gap-4 mt-12 pt-10 border-t border-white/5">
        <Button variant="ghost" onClick={onPrev} className="h-12 px-10 rounded-xl font-black text-xs uppercase tracking-widest text-slate-500 hover:text-white transition-all">Previous</Button>
        <Button onClick={onRestart} variant="outline" className="h-12 px-10 rounded-xl font-black text-xs uppercase tracking-widest gap-2 border-primary/20 text-primary hover:bg-primary/5 transition-all">
          <RotateCcw className="h-4 w-4" /> Start New
        </Button>
      </div>
    </div>
  );
}