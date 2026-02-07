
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
  Users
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
  MV_COUNTRIES,
  MV_LIGHTING,
  MV_CAMERA_WORK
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

  const calculation = useMemo(() => {
    const min = parseInt(mvSettings.durationMin) || 0;
    const sec = parseInt(mvSettings.durationSec) || 0;
    const interval = parseInt(mvSettings.interval) || 8;
    const totalSec = (min * 60) + sec;
    const baseScenes = Math.ceil(totalSec / interval);
    return { totalSeconds: totalSec, base: baseScenes, total: baseScenes + 3 };
  }, [mvSettings.durationMin, mvSettings.durationSec, mvSettings.interval]);

  const addCharacter = () => {
    setMvSettings({
      ...mvSettings,
      characters: [...mvSettings.characters, { gender: "female", age: "20s", race: "asian", appearance: "" }]
    });
  };

  const removeCharacter = (idx: number) => {
    if (mvSettings.characters.length <= 1) return;
    const updated = mvSettings.characters.filter((_, i) => i !== idx);
    setMvSettings({ ...mvSettings, characters: updated });
  };

  const updateCharacter = (idx: number, field: string, value: string) => {
    const updated = mvSettings.characters.map((char, i) => 
      i === idx ? { ...char, [field]: value } : char
    );
    setMvSettings({ ...mvSettings, characters: updated });
  };

  const handleGenerateMV = async () => {
    setMvLoading(true);
    try {
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = keys.gemini;
      if (!apiKey) throw new Error("Gemini API 키가 필요합니다. 관리자 메뉴에서 설정해 주세요.");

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
      toast({ title: `MV 프롬프트 생성 완료` });
    } catch (error: any) {
      toast({ variant: "destructive", title: "생성 실패", description: error.message });
    } finally {
      setMvLoading(false);
    }
  };

  const handleGenerateMarketing = async () => {
    setMarketLoading(true);
    try {
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = keys.gemini;
      if (!apiKey) throw new Error("Gemini API 키가 필요합니다.");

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
      toast({ title: "마케팅 자료 생성 완료" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "생성 실패", description: error.message });
    } finally {
      setMarketLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: `${label} 복사됨` });
  };

  const handleGenerateSRT = () => {
    const rawLyrics = project.data.finalizedLyrics || project.data.sunoLyrics || '';
    if (!rawLyrics) {
      toast({ variant: "destructive", title: "가사 없음", description: "가사를 먼저 확정해 주세요." });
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
    toast({ title: "SRT 자막 생성 완료" });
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
          <Megaphone className="h-5 w-5 text-primary" /> 마케팅 및 뮤직비디오 자료
        </h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">Promotion assets and visual planning</p>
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
            <Card className="bg-slate-950/50 border-white/5 rounded-3xl p-8 space-y-10 shadow-2xl text-left">
              <div className="flex items-center justify-between border-b border-white/5 pb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-primary/10 rounded-xl border border-primary/20"><Settings className="h-5 w-5 text-primary" /></div>
                  <span className="font-black text-[13px] text-white uppercase tracking-widest">MV CONFIGURATION</span>
                </div>
                <Button onClick={handleGenerateMarketing} disabled={marketLoading} variant="ghost" className="h-11 px-6 text-[10px] font-black uppercase tracking-widest bg-white/5 hover:bg-white/10 text-slate-300 gap-2.5 rounded-xl border border-white/5">
                  {marketLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-primary" />}
                  마케팅 자료 생성
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">곡 전체 길이 (분:초)</Label>
                  <div className="flex items-center gap-3">
                    <Input type="number" value={mvSettings.durationMin} onChange={(e) => setMvSettings({...mvSettings, durationMin: e.target.value})} className="h-14 bg-slate-900/60 border-white/5 text-center rounded-2xl font-black text-2xl focus:ring-primary/40 text-white" />
                    <span className="text-white/20 font-black text-2xl">:</span>
                    <Input type="number" value={mvSettings.durationSec} onChange={(e) => setMvSettings({...mvSettings, durationSec: e.target.value})} className="h-14 bg-slate-900/60 border-white/5 text-center rounded-2xl font-black text-2xl focus:ring-primary/40 text-white" />
                  </div>
                </div>
                <div className="space-y-4">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">장면 전환 간격 (초)</Label>
                  <Select value={mvSettings.interval} onValueChange={(val) => setMvSettings({...mvSettings, interval: val})}>
                    <SelectTrigger className="h-14 bg-slate-900/60 border-white/5 rounded-2xl text-[13px] font-black px-5 focus:ring-primary/40 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white">
                      {["2", "4", "5", "6", "8", "10", "15"].map(s => <SelectItem key={s} value={s}>{s}초 간격</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">배경 시대</Label>
                  <Select value={mvSettings.era} onValueChange={(val) => setMvSettings({...mvSettings, era: val})}>
                    <SelectTrigger className="h-12 bg-slate-900/60 border-white/5 text-[11px] rounded-xl font-bold text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white border-white/10">{MV_ERAS.map(e => <SelectItem key={e.value} value={e.value}>{e.label.toUpperCase()}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">국가/지역</Label>
                  <Select value={mvSettings.country} onValueChange={(val) => setMvSettings({...mvSettings, country: val})}>
                    <SelectTrigger className="h-12 bg-slate-900/60 border-white/5 text-[11px] rounded-xl font-bold text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white border-white/10">{MV_COUNTRIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label.toUpperCase()}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">분위기</Label>
                  <Select value={mvSettings.mood} onValueChange={(val) => setMvSettings({...mvSettings, mood: val})}>
                    <SelectTrigger className="h-12 bg-slate-900/60 border-white/5 text-[11px] rounded-xl font-bold text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white border-white/10">{MV_MOODS.map(m => <SelectItem key={m.value} value={m.value}>{m.label.toUpperCase()}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">조명 설정</Label>
                  <Select value={mvSettings.lighting} onValueChange={(val) => setMvSettings({...mvSettings, lighting: val})}>
                    <SelectTrigger className="h-12 bg-slate-900/60 border-white/5 text-[11px] rounded-xl font-bold text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white border-white/10">{MV_LIGHTING.map(l => <SelectItem key={l.value} value={l.value}>{l.label.toUpperCase()}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">카메라 워크</Label>
                  <Select value={mvSettings.cameraWork} onValueChange={(val) => setMvSettings({...mvSettings, cameraWork: val})}>
                    <SelectTrigger className="h-12 bg-slate-900/60 border-white/5 text-[11px] rounded-xl font-bold text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white border-white/10">{MV_CAMERA_WORK.map(cw => <SelectItem key={cw.value} value={cw.value}>{cw.label.toUpperCase()}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-6 p-6 bg-black/20 rounded-3xl border border-white/5">
                <div className="flex justify-between items-center mb-4">
                  <Label className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-2"><Users className="h-4 w-4" /> 인물 상세 설정</Label>
                  <Button onClick={addCharacter} size="sm" className="h-8 px-4 bg-primary text-white rounded-lg text-[9px] font-black uppercase"><Plus className="h-3 w-3 mr-1.5" /> 인물 추가</Button>
                </div>
                <div className="space-y-4">
                  {mvSettings.characters.map((char, idx) => (
                    <div key={idx} className="p-5 bg-white/5 rounded-2xl border border-white/5 space-y-4 relative animate-in slide-in-from-top-2 duration-300">
                      <button onClick={() => removeCharacter(idx)} className="absolute top-4 right-4 text-slate-600 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                      <div className="grid grid-cols-3 gap-3">
                        <Select value={char.gender} onValueChange={(val) => updateCharacter(idx, 'gender', val)}>
                          <SelectTrigger className="h-10 bg-slate-900 border-none rounded-xl text-[10px] font-bold text-white"><SelectValue /></SelectTrigger>
                          <SelectContent className="bg-slate-900 text-white"><SelectItem value="female">여성</SelectItem><SelectItem value="male">남성</SelectItem><SelectItem value="neutral">중성</SelectItem></SelectContent>
                        </Select>
                        <Select value={char.age} onValueChange={(val) => updateCharacter(idx, 'age', val)}>
                          <SelectTrigger className="h-10 bg-slate-900 border-none rounded-xl text-[10px] font-bold text-white"><SelectValue /></SelectTrigger>
                          <SelectContent className="bg-slate-900 text-white"><SelectItem value="child">아이</SelectItem><SelectItem value="teen">10대</SelectItem><SelectItem value="20s">20대</SelectItem><SelectItem value="30s">30대</SelectItem><SelectItem value="middle-aged">중년</SelectItem></SelectContent>
                        </Select>
                        <Select value={char.race} onValueChange={(val) => updateCharacter(idx, 'race', val)}>
                          <SelectTrigger className="h-10 bg-slate-900 border-none rounded-xl text-[10px] font-bold text-white"><SelectValue /></SelectTrigger>
                          <SelectContent className="bg-slate-900 text-white"><SelectItem value="asian">동양인</SelectItem><SelectItem value="white">백인</SelectItem><SelectItem value="black">흑인</SelectItem><SelectItem value="hispanic">히스패닉</SelectItem></SelectContent>
                        </Select>
                      </div>
                      <Input placeholder="의상, 헤어스타일 등 상세 외모 묘사..." value={char.appearance} onChange={(e) => updateCharacter(idx, 'appearance', e.target.value)} className="h-10 bg-slate-900/50 border-none text-[11px] rounded-xl px-4 text-white" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">커스텀 추가 설정</Label>
                <Textarea placeholder="예: 비 내리는 거리, 흩날리는 벚꽃, 빈티지한 카메라 노이즈... 비주얼에 반영할 추가 요청을 입력하세요." value={mvSettings.customSettings} onChange={(e) => setMvSettings({...mvSettings, customSettings: e.target.value})} className="min-h-[100px] bg-slate-900/60 border-white/5 rounded-2xl p-5 text-[12px] font-bold text-slate-300 focus:ring-primary/40" />
              </div>

              <Button onClick={handleGenerateMV} disabled={mvLoading} className="w-full h-16 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl gap-3.5 text-[13px] uppercase tracking-widest shadow-2xl shadow-primary/20 transition-all">
                {mvLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Sparkles className="h-6 w-6" />}
                MV 정밀 프롬프트 생성 ({calculation.total}개 에셋)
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
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(item.en || '', item.label)} className="h-8 px-3 text-[9px] font-black bg-white/5 hover:bg-white/10 rounded-lg text-white">COPY</Button>
                      </div>
                      <div className="space-y-3">
                        <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2"><Languages className="h-3 w-3" /> 한글 상세 묘사</div>
                        <div className="text-[11px] font-bold text-slate-300 bg-white/5 p-4 rounded-xl border border-white/5 leading-relaxed">{item.ko || "번역 생성 중..."}</div>
                        <div className="text-[9px] font-black text-primary uppercase tracking-widest">영문 정밀 프롬프트</div>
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
                          <Button variant="ghost" size="sm" onClick={() => copyToClipboard(scene.promptEn, "Scene Prompt")} className="h-9 px-5 bg-white/5 hover:bg-white/10 text-[10px] font-black uppercase tracking-widest rounded-xl border border-white/5 text-white">COPY PROMPT</Button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2"><Languages className="h-3 w-3" /> 장면 한글 묘사</div>
                            <div className="text-[11px] font-bold text-slate-300 bg-white/5 p-4 rounded-xl border border-white/5 leading-relaxed">{scene.promptKo}</div>
                          </div>
                          <div className="space-y-2">
                            <div className="text-[9px] font-black text-primary uppercase tracking-widest">시각 프롬프트</div>
                            <div className="text-[11px] font-mono text-slate-400 bg-black/40 p-4 rounded-xl border border-white/5 leading-relaxed">{scene.promptEn}</div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Button variant="ghost" onClick={() => setMvStage('setup')} className="w-full h-14 text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-white gap-3 rounded-2xl transition-all">
                <RotateCcw className="h-5 w-5" /> MV 설정 다시하기
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="srt">
          <Card className="bg-slate-950/50 border-white/5 rounded-3xl p-10 space-y-10 shadow-2xl text-left">
            <div className="flex flex-col items-center gap-6">
              <Button onClick={handleGenerateSRT} className="h-16 px-16 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl text-[12px] uppercase tracking-widest shadow-2xl shadow-indigo-500/20 transition-all">
                SRT 자막 파일 생성
              </Button>
              {srtContent && (
                <div className="w-full space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                  <ScrollArea className="h-[450px] bg-black/50 border border-white/10 rounded-2xl p-10 shadow-inner">
                    <pre className="text-[13px] font-mono text-slate-300 leading-relaxed">{srtContent}</pre>
                  </ScrollArea>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Button onClick={() => copyToClipboard(srtContent, "SRT")} variant="secondary" className="h-14 rounded-2xl text-[11px] font-black uppercase tracking-widest bg-white/10 hover:bg-white/20 text-white">클립보드 복사</Button>
                    <div className="flex gap-2">
                      <Button onClick={() => handleDownloadSRT('mac')} variant="outline" className="flex-1 h-14 rounded-2xl text-[11px] font-black uppercase tracking-widest gap-3 border-white/10 hover:bg-white/5 text-slate-300"><Apple className="h-5 w-5" /> MAC용</Button>
                      <Button onClick={() => handleDownloadSRT('windows')} variant="outline" className="flex-1 h-14 rounded-2xl text-[11px] font-black uppercase tracking-widest gap-3 border-white/10 hover:bg-white/5 text-slate-300">윈도우용</Button>
                    </div>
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
                <Youtube className="h-6 w-6 text-red-500" /> 유튜브 채널 설명란
              </Label>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.youtubeDescription || '', 'YouTube Desc')} className="h-9 px-5 text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 text-white">복사</Button>
            </div>
            <Textarea value={project.data.marketing?.youtubeDescription || ''} readOnly className="min-h-[500px] bg-black/30 border-white/5 text-[14px] leading-relaxed text-slate-300 rounded-2xl p-8 focus:ring-0 scrollbar-hide" />
          </Card>
        </TabsContent>

        <TabsContent value="tiktok">
          <Card className="bg-slate-950/50 border-white/5 rounded-3xl overflow-hidden p-10 shadow-2xl text-left">
            <div className="flex justify-between items-center border-b border-white/5 pb-6 mb-8">
              <Label className="text-[12px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3.5">
                <Music className="h-6 w-6 text-pink-500" /> 틱톡/숏츠 설명란
              </Label>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.tiktokDescription || '', 'TikTok Desc')} className="h-9 px-5 text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 text-white">복사</Button>
            </div>
            <Textarea value={project.data.marketing?.tiktokDescription || ''} readOnly className="min-h-[250px] bg-black/30 border-white/5 text-[14px] leading-relaxed text-slate-300 rounded-2xl p-8 focus:ring-0 scrollbar-hide" />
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
                <Hash className="h-6 w-6 text-blue-500" /> 해시태그 목록
              </Label>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.hashtags || '', 'Hashtags')} className="h-9 px-5 text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 text-white">복사</Button>
            </div>
            <div className="p-10 bg-black/30 rounded-2xl border border-white/5 text-[16px] font-mono text-blue-400/90 min-h-[180px] flex items-center justify-center text-center leading-loose">
              {project.data.marketing?.hashtags || "해시태그가 생성되지 않았습니다."}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="guide">
          <Card className="bg-slate-950/50 border-white/5 rounded-3xl overflow-hidden p-10 shadow-2xl text-left">
            <div className="p-10 bg-amber-500/5 rounded-2xl border border-amber-500/10 text-[14px] leading-relaxed text-slate-400 min-h-[350px] whitespace-pre-wrap font-medium">
              {project.data.marketing?.uploadGuide || "업로드 가이드가 생성되지 않았습니다."}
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
          <ChevronLeft className="h-5 w-5 mr-3" /> 이전 단계로
        </Button>
        <Button 
          onClick={onRestart} 
          className="h-14 px-20 rounded-2xl bg-white hover:bg-slate-200 text-slate-950 font-black text-[11px] uppercase tracking-widest transition-all gap-3 shadow-2xl"
        >
          <RotateCcw className="h-5 w-5" /> 새 프로젝트 시작
        </Button>
      </div>
    </div>
  );
}
