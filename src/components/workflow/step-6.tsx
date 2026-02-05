
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project, MVScene } from '@/lib/types';
import { 
  Megaphone, 
  Copy, 
  ChevronLeft, 
  Sparkles, 
  Youtube, 
  Clock,
  Loader2,
  MonitorPlay,
  ImageIcon,
  User,
  Palmtree,
  RotateCcw,
  Music,
  FileText,
  Hash,
  Share2,
  Download,
  Settings2,
  Check
} from 'lucide-react';
import { generateMarketingMaterial } from '@/ai/flows/generate-marketing-material';
import { generateMVScenes } from '@/ai/flows/generate-mv-scenes';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { storage } from '@/lib/storage';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MV_ERAS, MV_LIGHTING, MV_CAMERA, MV_MOODS, MV_COUNTRIES, MV_LOCATIONS } from '@/lib/constants';
import { ScrollArea } from '@/components/ui/scroll-area';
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
  const [loading, setLoading] = useState(false);
  const [mvLoading, setMvLoading] = useState(false);
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState("youtube");

  // MV Settings
  const [mvSettings, setMvSettings] = useState(project.data.mvSettings || {
    durationMin: "3",
    durationSec: "30",
    interval: "8",
    era: "Modern",
    country: "Korea",
    selectedLocations: [],
    lighting: "Natural",
    cameraWork: "Cinematic",
    mood: "Emotional",
    customSettings: "",
  });

  // SRT Settings
  const [srtSettings, setSrtSettings] = useState(project.data.srtSettings || {
    displayDuration: "16",
    linesPerSubtitle: "2"
  });

  const calculation = useMemo(() => {
    const min = Number(mvSettings.durationMin || 0);
    const sec = Number(mvSettings.durationSec || 0);
    const interval = Number(mvSettings.interval || 8);
    const totalSec = (min * 60) + sec;
    const baseScenes = Math.ceil(totalSec / interval);
    return {
      totalSeconds: totalSec,
      base: baseScenes,
      total: baseScenes + 3 // 썸네일, 배경, 인물 포함
    };
  }, [mvSettings.durationMin, mvSettings.durationSec, mvSettings.interval]);

  const handleUpdateMvSettings = (updates: Partial<typeof mvSettings>) => {
    const updated = { ...mvSettings, ...updates };
    setMvSettings(updated);
    onUpdate({ data: { ...project.data, mvSettings: updated } });
  };

  const handleToggleLocation = (loc: string) => {
    const current = mvSettings.selectedLocations || [];
    const updated = current.includes(loc) 
      ? current.filter(l => l !== loc)
      : [...current, loc];
    handleUpdateMvSettings({ selectedLocations: updated });
  };

  const handleGenerateMarketing = async () => {
    setLoading(true);
    try {
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;
      
      const result = await generateMarketingMaterial({
        title: project.title,
        lyrics: project.data.finalizedLyrics || project.data.originalLyrics || '',
        style: project.data.finalizedStylePrompt || project.data.sunoStylePromptFull || '',
        apiKey,
        model: aiModel,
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
          }
        }
      });
      toast({ title: "마케팅 자료 생성 완료" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "생성 실패", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateMV = async () => {
    setMvLoading(true);
    try {
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;

      const result = await generateMVScenes({
        lyrics: project.data.finalizedLyrics || project.data.originalLyrics || '',
        stylePrompt: project.data.finalizedStylePrompt || project.data.sunoStylePromptFull || '',
        settings: { ...mvSettings, calculation },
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
            characterPromptEn: result.characterPromptEn,
          }
        }
      });
      toast({ title: "MV 설계 완료" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "생성 실패", description: error.message });
    } finally {
      setMvLoading(false);
    }
  };

  const handleGenerateSRT = () => {
    const rawLyrics = project.data.finalizedLyrics || project.data.originalLyrics || '';
    if (!rawLyrics) {
      toast({ variant: "destructive", title: "가사 없음" });
      return;
    }

    const duration = parseInt(srtSettings.displayDuration || "16");
    const linesPerSub = parseInt(srtSettings.linesPerSubtitle || "2");
    
    // Clean lyrics: remove [tags], remove empty lines
    const lines = rawLyrics
      .split('\n')
      .map(line => line.replace(/\[[^\]]*\]/g, '').trim())
      .filter(line => line.length > 0);

    let srt = "";
    let currentTime = 0;
    let index = 1;

    for (let i = 0; i < lines.length; i += linesPerSub) {
      const subLines = lines.slice(i, i + linesPerSub);
      const startTime = formatSRTTime(currentTime);
      const endTime = formatSRTTime(currentTime + duration);

      srt += `${index}\n${startTime} --> ${endTime}\n${subLines.join('\n')}\n\n`;
      currentTime += duration;
      index++;
    }

    onUpdate({
      data: {
        ...project.data,
        srtSettings,
        marketing: {
          ...(project.data.marketing || {}),
          srtSubtitles: srt
        }
      }
    });
    toast({ title: "SRT 자막 생성 완료" });
  };

  const formatSRTTime = (seconds: number) => {
    const date = new Date(seconds * 1000);
    const hh = String(date.getUTCHours()).padStart(2, '0');
    const mm = String(date.getUTCMinutes()).padStart(2, '0');
    const ss = String(date.getUTCSeconds()).padStart(2, '0');
    const ms = "000";
    return `${hh}:${mm}:${ss},${ms}`;
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: "복사되었습니다." });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 text-left">
      <div className="flex flex-col gap-1 items-center text-center">
        <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-3">
          <Megaphone className="h-6 w-6 text-primary" /> 6단계: 마케팅 자료 생성
        </h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">채널 홍보를 위한 최적의 마케팅 자산 확정</p>
      </div>

      {!project.data.marketing?.youtubeDescription && (
        <div className="flex justify-center mb-6">
          <Button 
            onClick={handleGenerateMarketing} 
            disabled={loading} 
            className="h-12 px-12 bg-primary text-white font-black rounded-xl gap-2 shadow-lg hover:bg-primary/90 transition-all text-[11px] uppercase tracking-widest"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            AI 마케팅 자동 생성 시작
          </Button>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="bg-slate-900/50 p-1.5 rounded-xl mb-8 border border-white/5 w-fit mx-auto overflow-x-auto scrollbar-hide">
          <TabsList className="bg-transparent border-none h-9 p-0 flex gap-1">
            <TabsTrigger value="youtube" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
              <Youtube className="h-3.5 w-3.5" /> 유튜브 설명
            </TabsTrigger>
            <TabsTrigger value="tiktok" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
              <Share2 className="h-3.5 w-3.5" /> 틱톡 설명
            </TabsTrigger>
            <TabsTrigger value="hashtags" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
              <Hash className="h-3.5 w-3.5" /> 해시태그
            </TabsTrigger>
            <TabsTrigger value="thumbnails" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
              <ImageIcon className="h-3.5 w-3.5" /> 썸네일 문구
            </TabsTrigger>
            <TabsTrigger value="mv" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
              <MonitorPlay className="h-3.5 w-3.5" /> MV 프롬프트
            </TabsTrigger>
            <TabsTrigger value="srt" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
              <FileText className="h-3.5 w-3.5" /> SRT 자막
            </TabsTrigger>
            <TabsTrigger value="upload" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
              <Settings2 className="h-3.5 w-3.5" /> 업로드 가이드
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Youtube Tab */}
        <TabsContent value="youtube" className="animate-in slide-in-from-bottom-2 duration-500">
          <Card className="bg-slate-950 border-white/5 rounded-2xl shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-4">
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-500/10 rounded-lg"><Youtube className="h-5 w-5 text-red-500" /></div>
                  <span className="font-black text-xs uppercase tracking-widest text-white">Youtube Description</span>
                </div>
                <Button onClick={() => copyToClipboard(project.data.marketing?.youtubeDescription || '')} variant="secondary" size="sm" className="h-9 px-4 text-[10px] font-black uppercase tracking-widest rounded-lg gap-2">
                  <Copy className="h-3.5 w-3.5" /> 복사하기
                </Button>
              </div>
              <Textarea 
                value={project.data.marketing?.youtubeDescription || ''} 
                readOnly 
                className="min-h-[450px] bg-black/40 border-white/5 rounded-xl p-6 text-sm text-slate-300 leading-relaxed scrollbar-hide focus:ring-0" 
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* TikTok Tab */}
        <TabsContent value="tiktok" className="animate-in slide-in-from-bottom-2 duration-500">
          <Card className="bg-slate-950 border-white/5 rounded-2xl shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-4">
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-pink-500/10 rounded-lg"><Share2 className="h-5 w-5 text-pink-500" /></div>
                  <span className="font-black text-xs uppercase tracking-widest text-white">TikTok Copy</span>
                </div>
                <Button onClick={() => copyToClipboard(project.data.marketing?.tiktokDescription || '')} variant="secondary" size="sm" className="h-9 px-4 text-[10px] font-black uppercase tracking-widest rounded-lg gap-2">
                  <Copy className="h-3.5 w-3.5" /> 복사하기
                </Button>
              </div>
              <Textarea 
                value={project.data.marketing?.tiktokDescription || ''} 
                readOnly 
                className="min-h-[250px] bg-black/40 border-white/5 rounded-xl p-6 text-sm text-slate-300 leading-relaxed scrollbar-hide focus:ring-0" 
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Hashtags Tab */}
        <TabsContent value="hashtags" className="animate-in slide-in-from-bottom-2 duration-500">
          <Card className="bg-slate-950 border-white/5 rounded-2xl shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg"><Hash className="h-5 w-5 text-primary" /></div>
                  <span className="font-black text-xs uppercase tracking-widest text-white">Recommended Hashtags</span>
                </div>
                <Button onClick={() => copyToClipboard(project.data.marketing?.hashtags || '')} variant="secondary" size="sm" className="h-9 px-4 text-[10px] font-black uppercase tracking-widest rounded-lg gap-2">
                  <Copy className="h-3.5 w-3.5" /> 전체 복사
                </Button>
              </div>
              <div className="p-8 bg-black/40 border border-white/5 rounded-2xl flex flex-wrap gap-2">
                {(project.data.marketing?.hashtags || '').split(',').map((tag, i) => (
                  <Badge key={i} className="bg-primary/10 text-primary border-primary/20 font-bold px-3 py-1.5 rounded-lg text-[11px] cursor-pointer hover:bg-primary hover:text-white transition-all">
                    {tag.trim()}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Thumbnails Tab */}
        <TabsContent value="thumbnails" className="animate-in slide-in-from-bottom-2 duration-500">
          <Card className="bg-slate-950 border-white/5 rounded-2xl shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-6">
                <div className="p-2 bg-amber-500/10 rounded-lg"><ImageIcon className="h-5 w-5 text-amber-500" /></div>
                <span className="font-black text-xs uppercase tracking-widest text-white">Thumbnail Headline Ideas</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(project.data.marketing?.thumbnails || []).map((text, i) => (
                  <div 
                    key={i} 
                    onClick={() => copyToClipboard(text)}
                    className="group p-5 bg-white/5 border border-white/5 rounded-2xl hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer flex justify-between items-center"
                  >
                    <span className="text-[13px] font-bold text-slate-300 group-hover:text-white transition-colors">{text}</span>
                    <Copy className="h-4 w-4 text-slate-600 group-hover:text-primary transition-all opacity-0 group-hover:opacity-100" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* MV Prompt Tab */}
        <TabsContent value="mv" className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <Card className="lg:col-span-4 bg-slate-950 border-white/5 rounded-2xl shadow-2xl h-fit sticky top-20">
              <CardContent className="p-6 space-y-8">
                <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                  <MonitorPlay className="h-5 w-5 text-primary" />
                  <span className="font-black text-[11px] text-white uppercase tracking-widest">MV Configuration</span>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">노래 총 길이 (분:초)</Label>
                      <div className="flex items-center gap-2">
                        <Input type="number" value={mvSettings.durationMin} onChange={(e) => handleUpdateMvSettings({ durationMin: e.target.value })} className="h-10 bg-slate-900 border-none text-center rounded-xl text-xs font-bold" />
                        <span className="text-white/20">:</span>
                        <Input type="number" value={mvSettings.durationSec} onChange={(e) => handleUpdateMvSettings({ durationSec: e.target.value })} className="h-10 bg-slate-900 border-none text-center rounded-xl text-xs font-bold" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">장면 간격 (초)</Label>
                      <Select value={mvSettings.interval} onValueChange={(val) => handleUpdateMvSettings({ interval: val })}>
                        <SelectTrigger className="h-10 bg-slate-900 border-none rounded-xl text-xs font-bold focus:ring-primary"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10 text-white">
                          {["2", "4", "6", "8", "10", "15"].map(s => <SelectItem key={s} value={s}>{s}s {s === "8" && "(권장)"}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="p-5 bg-primary/10 rounded-2xl border border-primary/20 flex flex-col gap-1.5 shadow-inner">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">예상 이미지 총합</span>
                      <span className="text-2xl font-black text-primary">{calculation.total} <span className="text-[9px] opacity-60">IMG</span></span>
                    </div>
                    <p className="text-[9px] text-slate-500 leading-relaxed font-medium">가사 씬({calculation.base}) + 핵심 3종(썸네일, 배경, 인물)</p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Era Style</Label>
                      <Select value={mvSettings.era} onValueChange={(val) => handleUpdateMvSettings({ era: val })}>
                        <SelectTrigger className="h-10 bg-slate-900 border-none rounded-xl text-xs font-bold"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10 text-white">
                          {MV_ERAS.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Locations (다중 선택)</Label>
                      <ScrollArea className="h-32 bg-black/20 p-3 rounded-xl border border-white/5">
                        <div className="flex flex-wrap gap-1.5">
                          {MV_LOCATIONS.map(loc => (
                            <Badge 
                              key={loc}
                              onClick={() => handleToggleTag(loc)}
                              className={`cursor-pointer px-2 py-1 text-[8px] font-black uppercase tracking-widest rounded-md border transition-all ${
                                (mvSettings.selectedLocations || []).includes(loc)
                                  ? 'bg-primary text-white border-transparent'
                                  : 'bg-white/5 text-slate-500 border-white/5 hover:text-slate-300'
                              }`}
                            >
                              {loc}
                            </Badge>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>
                  </div>
                </div>

                <Button onClick={handleGenerateMV} disabled={mvLoading} className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl gap-3 text-[11px] uppercase tracking-widest shadow-xl shadow-primary/20 transition-all">
                  {mvLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                  MV 프롬프트 상세 생성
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
                    <Card key={idx} className="bg-slate-950 border-white/5 rounded-2xl group hover:border-primary/20 transition-all">
                      <CardContent className="p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className={`text-[9px] font-black uppercase tracking-widest flex items-center gap-2 ${item.color}`}>
                            <div className={`p-1.5 ${item.bg} rounded-lg`}><item.icon className="h-3.5 w-3.5" /></div> {item.label}
                          </span>
                          <button onClick={() => copyToClipboard(item.en || '')} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-500 hover:text-white transition-all"><Copy className="h-3.5 w-3.5" /></button>
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 leading-relaxed h-28 overflow-y-auto scrollbar-hide bg-black/20 p-3 rounded-xl border border-white/5">
                          {item.en}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              <div className="space-y-4">
                {(project.data.marketing?.mvScenes || []).map((scene, i) => (
                  <Card key={i} className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden group hover:bg-slate-900/40 transition-all border-l-4 border-l-primary/30">
                    <CardContent className="p-0 flex flex-col md:flex-row">
                      <div className="md:w-24 bg-black/40 p-5 flex flex-col items-center justify-center gap-1.5 border-r border-white/5 shrink-0">
                        <Clock className="h-4 w-4 text-primary opacity-60" />
                        <span className="text-[11px] font-black text-white">{scene.time}</span>
                      </div>
                      <div className="flex-1 p-5 space-y-4">
                        <div className="flex justify-between items-start">
                          <p className="text-[13px] font-bold text-slate-200 tracking-tight leading-snug">{scene.scene}</p>
                          <Badge variant="outline" className="border-white/10 text-slate-500 font-black text-[9px] rounded-lg">Scene {i + 1}</Badge>
                        </div>
                        <div className="bg-black/50 p-4 rounded-xl text-[10px] font-mono text-slate-500 relative border border-white/5 leading-relaxed group-hover:text-slate-400 transition-all">
                          <button onClick={() => copyToClipboard(scene.promptEn || '')} className="absolute top-3 right-3 p-2 bg-white/5 hover:bg-white/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all text-primary"><Copy className="h-4 w-4" /></button>
                          {scene.promptEn}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* SRT Tab */}
        <TabsContent value="srt" className="animate-in slide-in-from-bottom-2 duration-500">
          <Card className="bg-slate-950 border-white/5 rounded-2xl shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-8">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <div className="p-2 bg-indigo-500/10 rounded-lg"><FileText className="h-5 w-5 text-indigo-500" /></div>
                <span className="font-black text-xs uppercase tracking-widest text-white">SRT Subtitle Generator</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white/5 p-6 rounded-2xl border border-white/5">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">자막당 표시 시간 (초)</Label>
                  <Input 
                    type="number" 
                    value={srtSettings.displayDuration} 
                    onChange={(e) => setSrtSettings({...srtSettings, displayDuration: e.target.value})} 
                    className="h-11 bg-slate-900 border-none rounded-xl text-sm font-bold px-5"
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">자막당 줄 수</Label>
                  <Select value={srtSettings.linesPerSubtitle} onValueChange={(val) => setSrtSettings({...srtSettings, linesPerSubtitle: val})}>
                    <SelectTrigger className="h-11 bg-slate-900 border-none rounded-xl text-sm font-bold"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white">
                      <SelectItem value="1">1줄</SelectItem>
                      <SelectItem value="2">2줄 (권장)</SelectItem>
                      <SelectItem value="3">3줄</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-center">
                <Button onClick={handleGenerateSRT} className="h-12 px-12 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl gap-2 shadow-lg shadow-indigo-500/20 text-[11px] uppercase tracking-widest">
                  <Sparkles className="h-4 w-4" /> SRT 자막 생성하기
                </Button>
              </div>

              {project.data.marketing?.srtSubtitles && (
                <div className="space-y-4 pt-6 border-t border-white/10">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">SRT Preview</span>
                    <div className="flex gap-2">
                      <Button onClick={() => copyToClipboard(project.data.marketing?.srtSubtitles || '')} variant="secondary" size="sm" className="h-8 px-4 text-[9px] font-black uppercase tracking-widest rounded-lg gap-2">
                        <Copy className="h-3 w-3" /> 복사
                      </Button>
                    </div>
                  </div>
                  <Textarea 
                    value={project.data.marketing?.srtSubtitles || ''} 
                    readOnly 
                    className="min-h-[300px] bg-black/40 border-white/5 rounded-xl p-6 text-[12px] font-mono text-slate-400 leading-relaxed scrollbar-hide focus:ring-0" 
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Upload Guide Tab */}
        <TabsContent value="upload" className="animate-in slide-in-from-bottom-2 duration-500">
          <Card className="bg-slate-950 border-white/5 rounded-2xl shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-8">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <div className="p-2 bg-emerald-500/10 rounded-lg"><Settings2 className="h-5 w-5 text-emerald-500" /></div>
                <span className="font-black text-xs uppercase tracking-widest text-white">Upload Strategy & Guide</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-white/5 rounded-2xl border border-white/5 space-y-4">
                  <h4 className="text-sm font-black text-emerald-400 uppercase tracking-widest">1. Suno 음원 업로드</h4>
                  <p className="text-[12px] text-slate-400 leading-relaxed">
                    생성된 Suno 음원을 다운로드한 후, 유튜브 스튜디오에서 '동영상 업로드'를 선택하세요. 
                    5단계에서 복사한 **최종 통합 텍스트**를 가사란에 활용하면 시청자의 몰입도를 높일 수 있습니다.
                  </p>
                </div>
                <div className="p-6 bg-white/5 rounded-2xl border border-white/5 space-y-4">
                  <h4 className="text-sm font-black text-primary uppercase tracking-widest">2. MV 프롬프트 제작</h4>
                  <p className="text-[12px] text-slate-400 leading-relaxed">
                    6단계에서 생성된 미드저니 프롬프트를 사용하여 고품질 이미지를 생성하세요. 
                    생성된 이미지들을 영상 편집 툴(CapCut, Premiere 등)에서 8초(설정값) 간격으로 배치하면 완벽한 뮤직비디오가 완성됩니다.
                  </p>
                </div>
                <div className="p-6 bg-white/5 rounded-2xl border border-white/5 space-y-4">
                  <h4 className="text-sm font-black text-amber-400 uppercase tracking-widest">3. 노출 최적화</h4>
                  <p className="text-[12px] text-slate-400 leading-relaxed">
                    추천된 해시태그 20개를 모두 활용하세요. 썸네일 문구는 시청자가 궁금해할 만한 자극적인 키워드를 선택하는 것이 클릭률(CTR) 확보에 유리합니다.
                  </p>
                </div>
                <div className="p-6 bg-white/5 rounded-2xl border border-white/5 space-y-4">
                  <h4 className="text-sm font-black text-indigo-400 uppercase tracking-widest">4. 업로드 시간</h4>
                  <p className="text-[12px] text-slate-400 leading-relaxed">
                    해당 장르의 시청층이 가장 활발한 시간(일반적으로 평일 오후 7시~9시, 주말 오전 11시)을 공략하세요. 틱톡은 짧은 챌린지 형 가사를 제목으로 사용하세요.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center gap-4 mt-12 border-t border-white/5 pt-8">
        <Button variant="ghost" onClick={onPrev} className="h-12 px-10 rounded-xl font-black text-[11px] uppercase tracking-widest text-slate-500 hover:text-white transition-all">이전 단계</Button>
        <Button onClick={onRestart} variant="outline" className="h-12 px-12 rounded-xl font-black text-[11px] uppercase tracking-widest gap-3 border-primary/20 text-primary hover:bg-primary/5 transition-all shadow-xl">
          <RotateCcw className="h-4 w-4" /> 새로운 프로젝트 시작
        </Button>
      </div>
    </div>
  );
}
