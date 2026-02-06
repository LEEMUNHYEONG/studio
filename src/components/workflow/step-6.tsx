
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
  ChevronRight,
  Sparkles, 
  Loader2,
  ImageIcon,
  User,
  Palmtree,
  RotateCcw,
  FileText,
  Settings,
  Monitor,
  Apple,
  Youtube,
  Hash,
  Info,
  CheckCircle2,
  Users,
  Video,
  Music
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
  MV_LIGHTING, 
  MV_CAMERA, 
  MV_MOODS, 
  MV_COUNTRIES, 
  MV_LOCATION_MAP 
} from '@/lib/constants';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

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
    project.data.marketing?.mvScenes && (project.data.marketing?.mvScenes?.length || 0) > 0 ? 'overview' : 'setup'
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
      setMvSettings({
        ...mvSettings,
        ...project.data.mvSettings,
        selectedLocations: project.data.mvSettings.selectedLocations || [],
        characters: project.data.mvSettings.characters || [{ gender: "female", age: "20s", race: "asian", appearance: "" }]
      });
    }
  }, [project.id]);

  useEffect(() => {
    const count = parseInt(mvSettings.characterCount) || 1;
    const currentChars = [...(mvSettings.characters || [])];
    if (currentChars.length < count) {
      for (let i = currentChars.length; i < count; i++) {
        currentChars.push({ gender: "none", age: "none", race: "none", appearance: "" });
      }
    } else if (currentChars.length > count) {
      currentChars.splice(count);
    }
    if (JSON.stringify(currentChars) !== JSON.stringify(mvSettings.characters)) {
      setMvSettings(prev => ({ ...prev, characters: currentChars }));
    }
  }, [mvSettings.characterCount]);

  const calculation = useMemo(() => {
    const min = parseInt(mvSettings.durationMin) || 0;
    const sec = parseInt(mvSettings.durationSec) || 0;
    const interval = parseInt(mvSettings.interval) || 8;
    const totalSec = (min * 60) + sec;
    const baseScenes = Math.ceil(totalSec / interval);
    return { totalSeconds: totalSec, base: baseScenes, total: baseScenes + 3 };
  }, [mvSettings.durationMin, mvSettings.durationSec, mvSettings.interval]);

  const handleToggleLocation = (locKey: string) => {
    const current = mvSettings.selectedLocations || [];
    const updated = current.includes(locKey)
      ? current.filter(k => k !== locKey)
      : [...current, locKey];
    setMvSettings({ ...mvSettings, selectedLocations: updated });
  };

  const handleGenerateMV = async () => {
    setMvLoading(true);
    try {
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = keys.gemini;
      if (!apiKey) throw new Error("Gemini API key is required.");

      onUpdate({ data: { ...project.data, mvSettings } });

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

  const marketingTabs = ["youtube", "tiktok", "thumbnails", "hashtags", "guide"];
  const isMarketingTab = marketingTabs.includes(activeTab);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 text-left">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="bg-slate-900/50 p-1 rounded-xl mb-8 border border-white/5 w-full overflow-hidden">
          <ScrollArea className="w-full">
            <TabsList className="bg-transparent border-none h-10 p-0 flex gap-1 w-max">
              <TabsTrigger value="mv" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
                <Video className="h-3 w-3" /> MV Prompts
              </TabsTrigger>
              <TabsTrigger value="srt" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
                <FileText className="h-3 w-3" /> SRT Subtitles
              </TabsTrigger>
              <TabsTrigger value="youtube" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
                <Youtube className="h-3 w-3" /> YouTube Desc
              </TabsTrigger>
              <TabsTrigger value="tiktok" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
                <Music className="h-3 w-3" /> TikTok Desc
              </TabsTrigger>
              <TabsTrigger value="thumbnails" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
                <ImageIcon className="h-3 w-3" /> Thumbnails
              </TabsTrigger>
              <TabsTrigger value="hashtags" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
                <Hash className="h-3 w-3" /> Hashtags
              </TabsTrigger>
              <TabsTrigger value="guide" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
                <Info className="h-3 w-3" /> Upload Guide
              </TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>

        {isMarketingTab && (
          <div className="flex justify-end mb-6">
            <Button onClick={handleGenerateMarketing} disabled={marketLoading} className="h-11 px-8 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl gap-2 shadow-lg text-[10px] uppercase tracking-widest transition-all">
              {marketLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Generate All Materials
            </Button>
          </div>
        )}

        <TabsContent value="mv">
          {mvStage === 'setup' ? (
            <Card className="bg-slate-950 border-white/5 rounded-3xl p-8 space-y-10">
              <div className="flex items-center justify-between border-b border-white/5 pb-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-xl"><Settings className="h-5 w-5 text-primary" /></div>
                  <span className="font-black text-sm text-white uppercase tracking-widest">MV Configuration</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Total Duration (Min:Sec)</Label>
                  <div className="flex items-center gap-2">
                    <Input type="number" value={mvSettings.durationMin} onChange={(e) => setMvSettings({...mvSettings, durationMin: e.target.value})} className="h-12 bg-slate-900 border-none text-center rounded-xl font-black text-xl" />
                    <span className="text-white/20 font-black">:</span>
                    <Input type="number" value={mvSettings.durationSec} onChange={(e) => setMvSettings({...mvSettings, durationSec: e.target.value})} className="h-12 bg-slate-900 border-none text-center rounded-xl font-black text-xl" />
                  </div>
                </div>
                <div className="space-y-4">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Scene Interval (Sec)</Label>
                  <Select value={mvSettings.interval} onValueChange={(val) => setMvSettings({...mvSettings, interval: val})}>
                    <SelectTrigger className="h-12 bg-slate-900 border-none rounded-xl text-[12px] font-black px-4">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white">
                      {["2", "4", "5", "6", "8", "10", "15"].map(s => <SelectItem key={s} value={s}>{s}s interval</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10 flex justify-between items-center">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Expected Assets: {calculation.total}</span>
                  <span className="text-[8px] text-slate-500">Includes {calculation.base} Scenes + 3 Core Assets</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Era</Label>
                  <Select value={mvSettings.era} onValueChange={(val) => setMvSettings({...mvSettings, era: val})}>
                    <SelectTrigger className="h-11 bg-slate-900 border-none text-[11px] rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white">{MV_ERAS.map(e => <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Country</Label>
                  <Select value={mvSettings.country} onValueChange={(val) => setMvSettings({...mvSettings, country: val})}>
                    <SelectTrigger className="h-11 bg-slate-900 border-none text-[11px] rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white">{MV_COUNTRIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Mood</Label>
                  <Select value={mvSettings.mood} onValueChange={(val) => setMvSettings({...mvSettings, mood: val})}>
                    <SelectTrigger className="h-11 bg-slate-900 border-none text-[11px] rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white">{MV_MOODS.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={handleGenerateMV} disabled={mvLoading} className="w-full h-16 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl gap-3 text-sm uppercase tracking-widest shadow-2xl transition-all">
                {mvLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Sparkles className="h-6 w-6" />}
                Generate MV Prompts ({calculation.total} Assets)
              </Button>
            </Card>
          ) : (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: "Thumbnail Prompt", en: project.data.marketing?.thumbnailPromptEn, icon: ImageIcon },
                  { label: "Background Prompt", en: project.data.marketing?.backgroundPromptEn, icon: Palmtree },
                  { label: "Character Prompt", en: project.data.marketing?.characterPromptEn, icon: User }
                ].map((item, idx) => (
                  <Card key={idx} className="bg-slate-950 border-white/5 rounded-2xl text-left">
                    <CardContent className="p-5 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-black uppercase text-primary flex items-center gap-2"><item.icon className="h-3.5 w-3.5" /> {item.label}</span>
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(item.en || '', item.label)} className="h-7 text-[8px] font-black bg-white/5">Copy</Button>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 bg-black/20 p-3 rounded-lg border border-white/5 h-32 overflow-y-auto scrollbar-hide">{item.en}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-4">
                {(project.data.marketing?.mvScenes || []).map((scene, i) => (
                  <Card key={i} className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden text-left">
                    <CardContent className="p-5 flex gap-6">
                      <div className="w-20 bg-black/20 rounded-xl border border-white/5 flex flex-col items-center justify-center p-3 h-fit">
                        <span className="text-[11px] font-black text-primary">{scene.time}</span>
                      </div>
                      <div className="flex-1 space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-[13px] font-black text-slate-200">{scene.scene}</span>
                          <Button variant="ghost" size="sm" onClick={() => copyToClipboard(scene.promptEn, "Scene Prompt")} className="h-8 px-4 bg-white/5 text-[9px] font-black uppercase tracking-widest">Copy Prompt</Button>
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 bg-black/40 p-4 rounded-xl border border-white/5">{scene.promptEn}</div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="srt">
          <Card className="bg-slate-950 border-white/5 rounded-3xl p-8 space-y-8">
            <Button onClick={handleGenerateSRT} className="h-14 px-12 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl text-[11px] uppercase tracking-widest shadow-xl">Generate SRT Subtitles</Button>
            {srtContent && (
              <div className="space-y-4">
                <ScrollArea className="h-96 bg-black/40 border border-white/5 rounded-2xl p-8">
                  <pre className="text-[12px] font-mono text-slate-400 leading-relaxed">{srtContent}</pre>
                </ScrollArea>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button onClick={() => copyToClipboard(srtContent, "SRT")} variant="secondary" className="h-12 rounded-xl text-[10px] font-black uppercase">Copy to Clipboard</Button>
                  <Button onClick={() => handleDownloadSRT('mac')} variant="outline" className="h-12 rounded-xl text-[10px] font-black uppercase gap-3"><Apple className="h-4 w-4" /> Download .srt</Button>
                </div>
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="youtube">
          <Card className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden p-8">
            <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-6">
              <Label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3">
                <Youtube className="h-5 w-5 text-red-500" /> YouTube Description
              </Label>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.youtubeDescription || '', 'YouTube Desc')} className="h-8 text-[9px] font-black uppercase bg-white/5">Copy</Button>
            </div>
            <Textarea value={project.data.marketing?.youtubeDescription || ''} readOnly className="min-h-[400px] bg-black/20 border-white/5 text-sm leading-relaxed text-slate-300 rounded-xl" />
          </Card>
        </TabsContent>

        <TabsContent value="tiktok">
          <Card className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden p-8">
            <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-6">
              <Label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3">
                <Music className="h-5 w-5 text-pink-500" /> TikTok Description
              </Label>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.tiktokDescription || '', 'TikTok Desc')} className="h-8 text-[9px] font-black uppercase bg-white/5">Copy</Button>
            </div>
            <Textarea value={project.data.marketing?.tiktokDescription || ''} readOnly className="min-h-[200px] bg-black/20 border-white/5 text-sm leading-relaxed text-slate-300 rounded-xl" />
          </Card>
        </TabsContent>

        <TabsContent value="thumbnails">
          <Card className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(project.data.marketing?.thumbnails || []).map((t, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                  <span className="text-sm font-bold text-slate-200">{t}</span>
                  <Button variant="ghost" size="icon" onClick={() => copyToClipboard(t, "Thumbnail")} className="h-8 w-8"><Copy className="h-3.5 w-3.5" /></Button>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="hashtags">
          <Card className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden p-8">
            <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-6">
              <Label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3">
                <Hash className="h-5 w-5 text-blue-500" /> Hashtags
              </Label>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.hashtags || '', 'Hashtags')} className="h-8 text-[9px] font-black uppercase bg-white/5">Copy</Button>
            </div>
            <div className="p-8 bg-black/20 rounded-xl border border-white/5 text-base font-mono text-blue-400/80 min-h-[150px] flex items-center justify-center">
              {project.data.marketing?.hashtags || "No hashtags generated."}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="guide">
          <Card className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden p-8">
            <div className="p-8 bg-amber-500/5 rounded-2xl border border-amber-500/10 text-sm leading-relaxed text-slate-400 min-h-[300px] whitespace-pre-wrap">
              {project.data.marketing?.uploadGuide || "Upload strategy guide will appear here."}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center gap-4 mt-12 border-t border-white/5 pt-10">
        <Button 
          variant="ghost" 
          onClick={onPrev} 
          className="h-12 px-10 rounded-xl text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all"
        >
          <ChevronLeft className="h-4 w-4 mr-2" /> Previous Step
        </Button>
        <Button 
          onClick={onRestart} 
          className="h-12 px-16 rounded-xl bg-slate-100 hover:bg-white text-slate-950 font-black text-[11px] uppercase tracking-widest transition-all gap-2 shadow-2xl"
        >
          <RotateCcw className="h-4 w-4" /> Restart New Project
        </Button>
      </div>
    </div>
  );
}
