
"use client";

import React, { useState, useMemo, useEffect } from 'react';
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
  Loader2,
  ImageIcon,
  User,
  Palmtree,
  RotateCcw,
  FileText,
  Settings,
  Apple,
  Youtube,
  Hash,
  Info,
  Video,
  Music,
  Check,
  Languages,
  Plus,
  Trash2,
  Monitor
} from 'lucide-react';
import { generateMVScenes } from '@/ai/flows/generate-mv-scenes';
import { generateMarketingMaterial } from '@/ai/flows/generate-marketing-material';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { storage } from '@/lib/storage';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  MV_ERAS, 
  MV_MOODS, 
  MV_COUNTRIES
} from '@/lib/constants';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface Step6Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onPrev: () => void;
  onRestart: () => void;
  aiModel: 'Gemini' | 'ChatGPT';
  cloudKeys?: { gemini?: string; openai?: string };
}

export function Step6({ project, onUpdate, onPrev, onRestart, aiModel, cloudKeys }: Step6Props) {
  const [mvLoading, setMvLoading] = useState(false);
  const [marketLoading, setMarketLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("mv");
  const [mvStage, setMvStage] = useState<'setup' | 'overview'>(
    project.data.marketing?.mvScenes && project.data.marketing.mvScenes.length > 0 ? 'overview' : 'setup'
  );
  const [srtContent, setSrtContent] = useState<string>(project.data.marketing?.srtSubtitles || "");
  const { toast } = useToast();

  const [mvSettings, setMvSettings] = useState({
    durationMin: project.data.mvSettings?.durationMin || "3",
    durationSec: project.data.mvSettings?.durationSec || "30",
    interval: project.data.mvSettings?.interval || "8",
    era: project.data.mvSettings?.era || "modern",
    country: project.data.mvSettings?.country || "korea",
    selectedLocations: project.data.mvSettings?.selectedLocations || [],
    characterCount: project.data.mvSettings?.characterCount || "1",
    lighting: project.data.mvSettings?.lighting || "natural",
    cameraWork: project.data.mvSettings?.cameraWork || "medium-shot",
    mood: project.data.mvSettings?.mood || "peaceful",
    customSettings: project.data.mvSettings?.customSettings || "",
    characters: project.data.mvSettings?.characters || [{ gender: "female", age: "20s", race: "asian", appearance: "" }]
  });

  useEffect(() => {
    if (project.data.mvSettings) {
      setMvSettings(prev => ({
        ...prev,
        ...project.data.mvSettings,
        selectedLocations: project.data.mvSettings?.selectedLocations || [],
        characters: project.data.mvSettings?.characters || [{ gender: "female", age: "20s", race: "asian", appearance: "" }]
      }));
    }
    if (project.data.marketing?.mvScenes && project.data.marketing.mvScenes.length > 0) {
      setMvStage('overview');
    }
  }, [project.id, project.data.marketing?.mvScenes]);

  const calculation = useMemo(() => {
    const min = parseInt(mvSettings.durationMin) || 0;
    const sec = parseInt(mvSettings.durationSec) || 0;
    const interval = parseInt(mvSettings.interval) || 8;
    const totalSec = (min * 60) + sec;
    const baseScenes = Math.ceil(totalSec / interval);
    return { totalSeconds: totalSec, base: baseScenes, total: baseScenes + 3 };
  }, [mvSettings.durationMin, mvSettings.durationSec, mvSettings.interval]);

  const handleAddCharacter = () => {
    setMvSettings({
      ...mvSettings,
      characters: [...mvSettings.characters, { gender: "female", age: "20s", race: "asian", appearance: "" }]
    });
  };

  const handleRemoveCharacter = (index: number) => {
    const updated = mvSettings.characters.filter((_, i) => i !== index);
    setMvSettings({ ...mvSettings, characters: updated });
  };

  const handleUpdateCharacter = (index: number, field: string, value: string) => {
    const updated = [...mvSettings.characters];
    updated[index] = { ...updated[index], [field]: value };
    setMvSettings({ ...mvSettings, characters: updated });
  };

  const handleGenerateMV = async () => {
    setMvLoading(true);
    try {
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = keys.gemini;
      if (!apiKey) throw new Error("Gemini API key is required for MV generation.");

      const result = await generateMVScenes({
        lyrics: project.data.finalizedLyrics || project.data.sunoLyrics || '',
        stylePrompt: project.data.finalizedStylePrompt || project.data.sunoStylePromptFull || '',
        settings: mvSettings,
        sceneCount: calculation.base,
        apiKey,
      });

      onUpdate({
        data: {
          ...project.data,
          mvSettings,
          marketing: {
            ...(project.data.marketing || {}),
            mvScenes: result.scenes,
            thumbnailPromptEn: result.thumbnailPromptEn,
            thumbnailPromptKo: result.thumbnailPromptKo,
            backgroundPromptEn: result.backgroundPromptEn,
            backgroundPromptKo: result.backgroundPromptKo,
            characterPromptEn: result.characterPromptEn,
            characterPromptKo: result.characterPromptKo,
          }
        }
      });
      setMvStage('overview');
      toast({ title: `MV prompts generated` });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Generation failed", description: error.message });
    } finally {
      setMvLoading(false);
    }
  };

  const handleGenerateMarketing = async () => {
    setMarketLoading(true);
    try {
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = keys.gemini;
      if (!apiKey) throw new Error("Gemini API key is required.");

      const result = await generateMarketingMaterial({
        title: project.title,
        lyrics: project.data.finalizedLyrics || project.data.sunoLyrics || '',
        style: project.data.finalizedStylePrompt || project.data.sunoStylePromptFull || '',
        apiKey,
      });

      onUpdate({
        data: {
          ...project.data,
          marketing: {
            ...(project.data.marketing || {}),
            youtubeDescription: result.youtubeDesc,
            tiktokDescription: result.tiktokDesc,
            hashtags: result.hashtags,
            thumbnails: result.thumbnails,
            uploadGuide: result.uploadGuide,
          }
        }
      });
      toast({ title: "Marketing material generated" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Generation failed", description: error.message });
    } finally {
      setMarketLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: `${label} copied` });
  };

  const handleGenerateSRT = () => {
    const rawLyrics = project.data.finalizedLyrics || project.data.sunoLyrics || '';
    if (!rawLyrics) {
      toast({ variant: "destructive", title: "No lyrics", description: "Please finalize lyrics first." });
      return;
    }
    const lines = rawLyrics.split('\n').map(l => l.replace(/\[[^\]]*\]/g, '').trim()).filter(l => l.length > 0);
    let srt = "";
    let time = 0;
    const dur = parseInt(mvSettings.interval);
    for (let i = 0; i < lines.length; i += 2) {
      const subLines = lines.slice(i, i + 2);
      const format = (s: number) => {
        const h = Math.floor(s/3600); const m = Math.floor((s%3600)/60); const sc = s%60;
        return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sc).padStart(2,'0')},000`;
      };
      srt += `${Math.floor(i/2)+1}\n${format(time)} --> ${format(time+dur)}\n${subLines.join('\n')}\n\n`;
      time += dur;
    }
    setSrtContent(srt);
    onUpdate({ data: { ...project.data, marketing: { ...(project.data.marketing || {}), srtSubtitles: srt } } });
    toast({ title: "SRT subtitles generated" });
  };

  const handleDownloadSRT = (platform: 'mac' | 'windows') => {
    if (!srtContent) return;
    let content = srtContent;
    if (platform === 'windows') {
      content = srtContent.replace(/\n/g, '\r\n');
    }
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.title || 'subtitle'}_${platform}.srt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 text-left">
      <div className="flex flex-col items-center gap-1 text-center">
        <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-primary" /> MARKETING MATERIALS
        </h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">Generate promotional content and MV assets</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="bg-slate-900/50 p-1.5 rounded-2xl mb-8 border border-white/5 w-full overflow-hidden shadow-2xl">
          <ScrollArea className="w-full">
            <TabsList className="bg-transparent border-none h-11 p-0 flex gap-1.5 w-max">
              <TabsTrigger value="mv" className="data-[state=active]:bg-primary data-[state=active]:text-white px-6 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2.5 transition-all">
                <Video className="h-3.5 w-3.5" /> MV PROMPTS
              </TabsTrigger>
              <TabsTrigger value="srt" className="data-[state=active]:bg-primary data-[state=active]:text-white px-6 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2.5 transition-all">
                <FileText className="h-3.5 w-3.5" /> SRT SUBTITLES
              </TabsTrigger>
              <TabsTrigger value="youtube" className="data-[state=active]:bg-primary data-[state=active]:text-white px-6 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2.5 transition-all">
                <Youtube className="h-3.5 w-3.5" /> YOUTUBE DESC
              </TabsTrigger>
              <TabsTrigger value="tiktok" className="data-[state=active]:bg-primary data-[state=active]:text-white px-6 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2.5 transition-all">
                <Music className="h-3.5 w-3.5" /> TIKTOK DESC
              </TabsTrigger>
              <TabsTrigger value="thumbnails" className="data-[state=active]:bg-primary data-[state=active]:text-white px-6 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2.5 transition-all">
                <ImageIcon className="h-3.5 w-3.5" /> THUMBNAILS
              </TabsTrigger>
              <TabsTrigger value="hashtags" className="data-[state=active]:bg-primary data-[state=active]:text-white px-6 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2.5 transition-all">
                <Hash className="h-3.5 w-3.5" /> HASHTAGS
              </TabsTrigger>
              <TabsTrigger value="guide" className="data-[state=active]:bg-primary data-[state=active]:text-white px-6 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2.5 transition-all">
                <Info className="h-3.5 w-3.5" /> UPLOAD GUIDE
              </TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" className="h-1.5" />
          </ScrollArea>
        </div>

        <TabsContent value="mv">
          {mvStage === 'setup' ? (
            <Card className="bg-slate-950/50 border-white/5 rounded-3xl p-8 space-y-10 shadow-2xl text-left animate-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between border-b border-white/5 pb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-primary/10 rounded-xl border border-primary/20"><Settings className="h-5 w-5 text-primary" /></div>
                  <span className="font-black text-[13px] text-white uppercase tracking-widest">MV CONFIGURATION</span>
                </div>
                <Button onClick={handleGenerateMarketing} disabled={marketLoading} variant="ghost" className="h-11 px-6 text-[10px] font-black uppercase tracking-widest bg-white/5 hover:bg-white/10 text-slate-300 gap-2.5 rounded-xl border border-white/5">
                  {marketLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-primary" />}
                  GENERATE MARKETING TEXT
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-4">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">DURATION (MIN:SEC)</Label>
                  <div className="flex items-center gap-2">
                    <Input type="number" value={mvSettings.durationMin} onChange={(e) => setMvSettings({...mvSettings, durationMin: e.target.value})} className="h-12 bg-slate-900/60 border-white/5 text-center rounded-xl font-black text-lg focus:ring-primary/40 text-white" />
                    <span className="text-white/20 font-black text-xl">:</span>
                    <Input type="number" value={mvSettings.durationSec} onChange={(e) => setMvSettings({...mvSettings, durationSec: e.target.value})} className="h-12 bg-slate-900/60 border-white/5 text-center rounded-xl font-black text-lg focus:ring-primary/40 text-white" />
                  </div>
                </div>
                <div className="space-y-4">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">INTERVAL (SEC)</Label>
                  <Select value={mvSettings.interval} onValueChange={(val) => setMvSettings({...mvSettings, interval: val})}>
                    <SelectTrigger className="h-12 bg-slate-900/60 border-white/5 rounded-xl text-[12px] font-black px-4 focus:ring-primary/40 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white">
                      {["2", "4", "5", "6", "8", "10", "15"].map(s => <SelectItem key={s} value={s}>{s}S INTERVAL</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-4">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">LIGHTING</Label>
                  <Select value={mvSettings.lighting} onValueChange={(val) => setMvSettings({...mvSettings, lighting: val})}>
                    <SelectTrigger className="h-12 bg-slate-900/60 border-white/5 rounded-xl text-[12px] font-black px-4 focus:ring-primary/40 text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white">
                      <SelectItem value="natural">NATURAL LIGHT</SelectItem>
                      <SelectItem value="cinematic">CINEMATIC</SelectItem>
                      <SelectItem value="neon">NEON / GLOW</SelectItem>
                      <SelectItem value="soft">SOFT / WARM</SelectItem>
                      <SelectItem value="dark">DARK / MOODY</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-4">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">CAMERA WORK</Label>
                  <Select value={mvSettings.cameraWork} onValueChange={(val) => setMvSettings({...mvSettings, cameraWork: val})}>
                    <SelectTrigger className="h-12 bg-slate-900/60 border-white/5 rounded-xl text-[12px] font-black px-4 focus:ring-primary/40 text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white">
                      <SelectItem value="medium-shot">MEDIUM SHOT</SelectItem>
                      <SelectItem value="close-up">CLOSE UP</SelectItem>
                      <SelectItem value="wide-angle">WIDE ANGLE</SelectItem>
                      <SelectItem value="dynamic">DYNAMIC MOVING</SelectItem>
                      <SelectItem value="static">STATIC PHOTOGRAPHY</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">ERA</Label>
                  <Select value={mvSettings.era} onValueChange={(val) => setMvSettings({...mvSettings, era: val})}>
                    <SelectTrigger className="h-12 bg-slate-900/60 border-white/5 text-[11px] rounded-xl font-bold text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white border-white/10">{MV_ERAS.map(e => <SelectItem key={e.value} value={e.value}>{e.label.toUpperCase()}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">COUNTRY</Label>
                  <Select value={mvSettings.country} onValueChange={(val) => setMvSettings({...mvSettings, country: val})}>
                    <SelectTrigger className="h-12 bg-slate-900/60 border-white/5 text-[11px] rounded-xl font-bold text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white border-white/10">{MV_COUNTRIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label.toUpperCase()}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">MOOD</Label>
                  <Select value={mvSettings.mood} onValueChange={(val) => setMvSettings({...mvSettings, mood: val})}>
                    <SelectTrigger className="h-12 bg-slate-900/60 border-white/5 text-[11px] rounded-xl font-bold text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white border-white/10">{MV_MOODS.map(m => <SelectItem key={m.value} value={m.value}>{m.label.toUpperCase()}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">CHARACTER SETTINGS ({mvSettings.characters.length})</Label>
                  <Button onClick={handleAddCharacter} size="sm" variant="outline" className="h-8 text-[9px] font-black uppercase border-primary/20 text-primary hover:bg-primary/10 rounded-lg gap-2">
                    <Plus className="h-3 w-3" /> ADD CHARACTER
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mvSettings.characters.map((char, idx) => (
                    <Card key={idx} className="bg-black/30 border-white/5 p-4 rounded-2xl relative shadow-xl">
                      <button onClick={() => handleRemoveCharacter(idx)} className="absolute top-4 right-4 text-slate-600 hover:text-red-400 transition-all"><Trash2 className="h-4 w-4" /></button>
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div className="space-y-1.5">
                          <Label className="text-[8px] font-black text-slate-500 uppercase tracking-widest">GENDER</Label>
                          <Select value={char.gender} onValueChange={(v) => handleUpdateCharacter(idx, 'gender', v)}>
                            <SelectTrigger className="h-9 bg-slate-900 border-none text-[10px] font-bold text-white"><SelectValue /></SelectTrigger>
                            <SelectContent className="bg-slate-900 text-white"><SelectItem value="female">FEMALE</SelectItem><SelectItem value="male">MALE</SelectItem><SelectItem value="neutral">NEUTRAL</SelectItem></SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-[8px] font-black text-slate-500 uppercase tracking-widest">AGE</Label>
                          <Select value={char.age} onValueChange={(v) => handleUpdateCharacter(idx, 'age', v)}>
                            <SelectTrigger className="h-9 bg-slate-900 border-none text-[10px] font-bold text-white"><SelectValue /></SelectTrigger>
                            <SelectContent className="bg-slate-900 text-white"><SelectItem value="10s">10S</SelectItem><SelectItem value="20s">20S</SelectItem><SelectItem value="30s">30S</SelectItem><SelectItem value="older">OLDER</SelectItem></SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[8px] font-black text-slate-500 uppercase tracking-widest">APPEARANCE DETAIL</Label>
                        <Input value={char.appearance} onChange={(e) => handleUpdateCharacter(idx, 'appearance', e.target.value)} placeholder="Long hair, wearing white dress..." className="h-9 bg-slate-900 border-none text-[10px] font-bold text-white" />
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">CUSTOM SCENE SETTINGS (MIDJOURNEY STYLE)</Label>
                <Textarea 
                  value={mvSettings.customSettings} 
                  onChange={(e) => setMvSettings({...mvSettings, customSettings: e.target.value})} 
                  placeholder="Cinematic, 8k, highly detailed photography, soft lighting..." 
                  className="min-h-[100px] bg-slate-900/60 border-white/5 rounded-2xl p-5 text-[12px] font-bold focus:ring-primary/40 text-white"
                />
              </div>

              <Button onClick={handleGenerateMV} disabled={mvLoading} className="w-full h-16 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl gap-3.5 text-[13px] uppercase tracking-widest shadow-2xl shadow-primary/20 transition-all">
                {mvLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Sparkles className="h-6 w-6" />}
                GENERATE MV PROMPTS ({calculation.total} ASSETS)
              </Button>
            </Card>
          ) : (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  { label: "Thumbnail Prompt", en: project.data.marketing?.thumbnailPromptEn, ko: project.data.marketing?.thumbnailPromptKo, icon: ImageIcon },
                  { label: "Background Prompt", en: project.data.marketing?.backgroundPromptEn, ko: project.data.marketing?.backgroundPromptKo, icon: Palmtree },
                  { label: "Character Prompt", en: project.data.marketing?.characterPromptEn, ko: project.data.marketing?.characterPromptKo, icon: User }
                ].map((item, idx) => (
                  <Card key={idx} className="bg-slate-950/60 border-white/5 rounded-3xl text-left shadow-xl">
                    <CardContent className="p-6 space-y-4">
                      <div className="flex justify-between items-center border-b border-white/5 pb-3">
                        <span className="text-[10px] font-black uppercase text-primary flex items-center gap-2.5"><item.icon className="h-4 w-4" /> {item.label}</span>
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(item.en || '', item.label)} className="h-8 px-3 text-[9px] font-black bg-white/5 hover:bg-white/10 rounded-lg">COPY</Button>
                      </div>
                      <div className="space-y-3">
                        <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2"><Languages className="h-3 w-3" /> Korean Guide</div>
                        <div className="text-[11px] font-bold text-slate-300 bg-white/5 p-4 rounded-xl border border-white/5 leading-relaxed">{item.ko || "번역 생성 중..."}</div>
                        <div className="text-[9px] font-black text-primary uppercase tracking-widest">English Prompt</div>
                        <div className="text-[10px] font-mono text-slate-400 bg-black/30 p-4 rounded-xl border border-white/5 h-32 overflow-y-auto scrollbar-hide leading-relaxed">{item.en}</div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-5">
                {(project.data.marketing?.mvScenes || []).map((scene, i) => (
                  <Card key={i} className="bg-slate-950/60 border-white/5 rounded-3xl overflow-hidden text-left shadow-xl group hover:border-primary/20 transition-all">
                    <CardContent className="p-6 flex flex-col md:flex-row gap-8">
                      <div className="w-full md:w-24 bg-primary/10 rounded-2xl border border-primary/20 flex flex-col items-center justify-center p-4 h-fit shadow-inner">
                        <span className="text-[12px] font-black text-primary">{scene.time}</span>
                      </div>
                      <div className="flex-1 space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-[14px] font-black text-slate-100 flex items-center gap-2">
                            <Check className="h-4 w-4 text-emerald-500" />
                            {scene.scene}
                          </span>
                          <Button variant="ghost" size="sm" onClick={() => copyToClipboard(scene.promptEn, "Scene Prompt")} className="h-9 px-5 bg-white/5 hover:bg-white/10 text-[10px] font-black uppercase tracking-widest rounded-xl border border-white/5">COPY PROMPT</Button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2"><Languages className="h-3 w-3" /> Scene Description (Korean)</div>
                            <div className="text-[11px] font-bold text-slate-300 bg-white/5 p-4 rounded-xl border border-white/5 leading-relaxed">{scene.promptKo}</div>
                          </div>
                          <div className="space-y-2">
                            <div className="text-[9px] font-black text-primary uppercase tracking-widest">Visual Prompt (English)</div>
                            <div className="text-[11px] font-mono text-slate-400 bg-black/40 p-4 rounded-xl border border-white/5 leading-relaxed">{scene.promptEn}</div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Button variant="ghost" onClick={() => setMvStage('setup')} className="w-full h-14 text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-white gap-3 rounded-2xl transition-all">
                <RotateCcw className="h-5 w-5" /> RESET & RECONFIGURE MV
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="srt">
          <Card className="bg-slate-950/50 border-white/5 rounded-3xl p-10 space-y-10 shadow-2xl text-left">
            <div className="flex flex-col items-center gap-6">
              <Button onClick={handleGenerateSRT} className="h-16 px-16 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl text-[12px] uppercase tracking-widest shadow-2xl shadow-indigo-500/20 transition-all">
                GENERATE SRT SUBTITLES
              </Button>
              {srtContent && (
                <div className="w-full space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                  <ScrollArea className="h-[450px] bg-black/50 border border-white/10 rounded-2xl p-10 shadow-inner">
                    <pre className="text-[13px] font-mono text-slate-300 leading-relaxed">{srtContent}</pre>
                  </ScrollArea>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <Button onClick={() => copyToClipboard(srtContent, "SRT")} variant="secondary" className="h-14 rounded-2xl text-[11px] font-black uppercase tracking-widest bg-white/10 hover:bg-white/20 text-white">COPY TO CLIPBOARD</Button>
                    <Button onClick={() => handleDownloadSRT('mac')} variant="outline" className="h-14 rounded-2xl text-[11px] font-black uppercase tracking-widest gap-3 border-white/10 hover:bg-white/5 text-slate-300"><Apple className="h-5 w-5" /> DOWNLOAD (MAC)</Button>
                    <Button onClick={() => handleDownloadSRT('windows')} variant="outline" className="h-14 rounded-2xl text-[11px] font-black uppercase tracking-widest gap-3 border-white/10 hover:bg-white/5 text-slate-300"><Monitor className="h-5 w-5" /> DOWNLOAD (WIN)</Button>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="youtube">
          <Card className="bg-slate-950/50 border-white/5 rounded-3xl overflow-hidden p-10 shadow-2xl text-left">
            <div className="flex justify-between items-center border-b border-white/5 pb-6 mb-8">
              <Label className="text-[12px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3.5">
                <Youtube className="h-6 w-6 text-red-500" /> YOUTUBE DESCRIPTION
              </Label>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.youtubeDescription || '', 'YouTube Desc')} className="h-9 px-5 text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 rounded-xl border border-white/5">COPY</Button>
            </div>
            <Textarea value={project.data.marketing?.youtubeDescription || ''} readOnly className="min-h-[500px] bg-black/30 border-white/5 text-[14px] leading-relaxed text-slate-300 rounded-2xl p-8 focus:ring-0 scrollbar-hide text-white" />
          </Card>
        </TabsContent>

        <TabsContent value="tiktok">
          <Card className="bg-slate-950/50 border-white/5 rounded-3xl overflow-hidden p-10 shadow-2xl text-left">
            <div className="flex justify-between items-center border-b border-white/5 pb-6 mb-8">
              <Label className="text-[12px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3.5">
                <Music className="h-6 w-6 text-pink-500" /> TIKTOK DESCRIPTION
              </Label>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.tiktokDescription || '', 'TikTok Desc')} className="h-9 px-5 text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 rounded-xl border border-white/5">COPY</Button>
            </div>
            <Textarea value={project.data.marketing?.tiktokDescription || ''} readOnly className="min-h-[250px] bg-black/30 border-white/5 text-[14px] leading-relaxed text-slate-300 rounded-2xl p-8 focus:ring-0 scrollbar-hide text-white" />
          </Card>
        </TabsContent>

        <TabsContent value="thumbnails">
          <Card className="bg-slate-950/50 border-white/5 rounded-3xl overflow-hidden p-10 shadow-2xl text-left">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(project.data.marketing?.thumbnails || []).map((t, i) => (
                <div key={i} className="flex items-center justify-between p-5 bg-white/5 rounded-2xl border border-white/5 group hover:border-primary/30 transition-all">
                  <span className="text-[13px] font-black text-slate-200 uppercase tracking-tight">{t}</span>
                  <Button variant="ghost" size="icon" onClick={() => copyToClipboard(t, "Thumbnail")} className="h-10 w-10 hover:bg-primary/20 hover:text-primary transition-all rounded-xl"><Copy className="h-4 w-4" /></Button>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="hashtags">
          <Card className="bg-slate-950/50 border-white/5 rounded-3xl overflow-hidden p-10 shadow-2xl text-left">
            <div className="flex justify-between items-center border-b border-white/5 pb-6 mb-8">
              <Label className="text-[12px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3.5">
                <Hash className="h-6 w-6 text-blue-500" /> HASHTAGS
              </Label>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.hashtags || '', 'Hashtags')} className="h-9 px-5 text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 rounded-xl border border-white/5">COPY</Button>
            </div>
            <div className="p-10 bg-black/30 rounded-2xl border border-white/5 text-[16px] font-mono text-blue-400/90 min-h-[180px] flex items-center justify-center text-center leading-loose">
              {project.data.marketing?.hashtags || "NO HASHTAGS GENERATED."}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="guide">
          <Card className="bg-slate-950/50 border-white/5 rounded-3xl overflow-hidden p-10 shadow-2xl text-left">
            <div className="p-10 bg-amber-500/5 rounded-2xl border border-amber-500/10 text-[14px] leading-relaxed text-slate-400 min-h-[350px] whitespace-pre-wrap font-medium">
              {project.data.marketing?.uploadGuide || "UPLOAD STRATEGY GUIDE WILL APPEAR HERE."}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center gap-6 mt-16 border-t border-white/5 pt-12">
        <Button 
          variant="ghost" 
          onClick={onPrev} 
          className="h-14 px-12 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all bg-white/5"
        >
          <ChevronLeft className="h-5 w-5 mr-3" /> PREVIOUS STEP
        </Button>
        <Button 
          onClick={onRestart} 
          className="h-14 px-20 rounded-2xl bg-white hover:bg-slate-200 text-slate-950 font-black text-[11px] uppercase tracking-widest transition-all gap-3 shadow-2xl border-none"
        >
          <RotateCcw className="h-5 w-5" /> RESTART NEW PROJECT
        </Button>
      </div>
    </div>
  );
}
