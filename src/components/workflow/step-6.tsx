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
  FileText,
  Hash,
  Share2,
  Settings2,
  Check,
  Save,
  Wand2,
  ChevronRight,
  Info,
  Layers,
  Settings,
  Download,
  Monitor,
  Apple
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
  const [activeTab, setActiveTab] = useState("youtube");
  const [mvStage, setMvStage] = useState<'setup' | 'overview' | 'result'>(
    project.data.marketing?.mvScenes && project.data.marketing.mvScenes.length > 0 ? 'result' : 'setup'
  );
  const [srtContent, setSrtContent] = useState<string>(project.data.marketing?.srtSubtitles || "");
  const { toast } = useToast();

  // MV Settings with safe initial values to avoid uncontrolled warnings
  const [mvSettings, setMvSettings] = useState({
    durationMin: project.data.mvSettings?.durationMin || "3",
    durationSec: project.data.mvSettings?.durationSec || "30",
    interval: project.data.mvSettings?.interval || "8",
    era: project.data.mvSettings?.era || "현대 (현재)",
    country: project.data.mvSettings?.country || "한국",
    selectedLocations: project.data.mvSettings?.selectedLocations || [],
    lighting: project.data.mvSettings?.lighting || "자연광 (Natural)",
    cameraWork: project.data.mvSettings?.cameraWork || "시네마틱",
    mood: project.data.mvSettings?.mood || "감성적인",
    customSettings: project.data.mvSettings?.customSettings || "",
    characterCount: project.data.mvSettings?.characterCount || "1",
  });

  // SRT Settings
  const [srtSettings, setSrtSettings] = useState({
    displayDuration: project.data.srtSettings?.displayDuration || "16",
    linesPerSubtitle: project.data.srtSettings?.linesPerSubtitle || "2"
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
      total: baseScenes + 3 // Thumbnail, Background, Character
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
        lyrics: project.data.finalizedLyrics || project.data.sunoLyrics || '',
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
    if (mvLoading) return;
    
    setMvLoading(true);
    try {
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;
      const settings = storage.getSettings();

      if (!apiKey) {
        throw new Error("API 키가 없습니다. 관리자 메뉴에서 먼저 설정해주세요.");
      }

      const result = await generateMVScenes({
        lyrics: project.data.finalizedLyrics || project.data.sunoLyrics || '',
        stylePrompt: project.data.finalizedStylePrompt || project.data.sunoStylePromptFull || '',
        settings: mvSettings,
        sceneCount: calculation.base,
        interval: Number(mvSettings.interval),
        apiKey,
        model: aiModel,
        instructionManual: settings.instructionBase
      });

      onUpdate({
        data: {
          ...project.data,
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
      toast({ title: "MV 씬 개요 생성 완료", description: `가사 기반 ${calculation.base}개 씬이 생성되었습니다.` });
    } catch (error: any) {
      console.error("Client MV Generate Error:", error);
      toast({ variant: "destructive", title: "생성 실패", description: error.message || "알 수 없는 오류가 발생했습니다." });
    } finally {
      setMvLoading(false);
    }
  };

  const handleSaveAndConfirmMV = () => {
    setMvStage('result');
    toast({ title: "MV 프롬프트 확정 완료", description: "모든 씬이 최종 확정되었습니다." });
  };

  const formatSRTTime = (seconds: number) => {
    const hh = String(Math.floor(seconds / 3600)).padStart(2, '0');
    const mm = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
    const ss = String(seconds % 60).padStart(2, '0');
    return `${hh}:${mm}:${ss},000`;
  };

  const handleGenerateSRT = () => {
    const rawLyrics = project.data.finalizedLyrics || project.data.sunoLyrics || '';
    if (!rawLyrics.trim()) {
      toast({ variant: "destructive", title: "최종 가사가 없습니다.", description: "5단계에서 최종 가사를 먼저 확인해주세요." });
      return;
    }

    const duration = parseInt(srtSettings.displayDuration || "16");
    const linesPerSub = parseInt(srtSettings.linesPerSubtitle || "2");
    
    const lyricsLines = rawLyrics
      .split('\n')
      .map(line => line.replace(/\[[^\]]*\]/g, '').trim())
      .filter(line => line.length > 0);

    if (lyricsLines.length === 0) {
      toast({ variant: "destructive", title: "추출할 가사가 없습니다.", description: "가사에 실제 가사 내용이 포함되어 있는지 확인해주세요." });
      return;
    }

    let srt = "";
    let currentTime = 0;
    let subtitleIndex = 1;

    for (let i = 0; i < lyricsLines.length; i += linesPerSub) {
      const subLines = lyricsLines.slice(i, i + linesPerSub);
      const startTime = formatSRTTime(currentTime);
      const endTime = formatSRTTime(currentTime + duration);

      srt += `${subtitleIndex}\n${startTime} --> ${endTime}\n${subLines.join('\n')}\n\n`;
      currentTime += duration;
      subtitleIndex++;
    }

    setSrtContent(srt);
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
    toast({ title: `SRT 자막 생성 완료 (${subtitleIndex - 1}개 자막)` });
  };

  const copyToClipboard = (text: string, label: string = "복사") => {
    if (!text) {
      toast({ variant: "destructive", title: `복사할 ${label} 내용이 없습니다.` });
      return;
    }
    navigator.clipboard.writeText(text);
    toast({ title: `✅ ${label} 내용이 클립보드에 복사되었습니다!` });
  };

  const downloadSRT = (platform: 'mac' | 'win') => {
    if (!srtContent) {
      toast({ variant: "destructive", title: "다운로드할 SRT 자막이 없습니다." });
      return;
    }

    const title = project.title || "subtitle";
    const safeTitle = title.replace(/[^a-zA-Z0-9가-힣\s]/g, '').trim().replace(/\s+/g, '_');
    const filename = `${safeTitle}.srt`;
    
    let contentToDownload = srtContent;
    if (platform === 'win') {
      contentToDownload = srtContent.replace(/\n/g, '\r\n');
    }

    const blob = new Blob([contentToDownload], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({ title: `✅ ${platform === 'mac' ? '맥용' : '윈도우용'} SRT 파일 다운로드 완료!`, description: `파일명: ${filename}` });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 text-left">
      <div className="flex flex-col gap-1 items-center text-center">
        <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
          <Megaphone className="h-5 w-5 text-primary" /> Marketing Pipeline
        </h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">채널 홍보를 위한 최적의 마케팅 자산 생성</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="bg-slate-900/50 p-1 rounded-xl mb-8 border border-white/5 w-fit mx-auto overflow-x-auto scrollbar-hide">
          <TabsList className="bg-transparent border-none h-9 p-0 flex gap-1">
            {["youtube", "tiktok", "hashtags", "thumbnails", "mv", "srt", "upload"].map((tab) => (
              <TabsTrigger 
                key={tab} 
                value={tab} 
                className="data-[state=active]:bg-primary px-4 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2"
              >
                {tab === "youtube" ? "유튜브" : tab === "tiktok" ? "틱톡" : tab === "hashtags" ? "해시태그" : tab === "thumbnails" ? "썸네일" : tab === "mv" ? "MV 프롬프트" : tab === "srt" ? "SRT 자막" : "가이드"}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="youtube">
          <Card className="bg-slate-950 border-white/5 rounded-2xl shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-4">
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div className="flex items-center gap-3"><Youtube className="h-5 w-5 text-red-500" /><span className="font-black text-xs uppercase tracking-widest text-white">Youtube Description</span></div>
                <div className="flex gap-2">
                  <Button onClick={handleGenerateMarketing} disabled={loading} size="sm" className="h-9 px-4 bg-primary text-white text-[10px] font-black uppercase rounded-lg">자동 생성</Button>
                  <Button onClick={() => copyToClipboard(project.data.marketing?.youtubeDescription || '', "유튜브 설명")} variant="secondary" size="sm" className="h-9 px-4 text-[10px] font-black uppercase rounded-lg">복사</Button>
                </div>
              </div>
              <Textarea value={project.data.marketing?.youtubeDescription || ''} readOnly className="min-h-[400px] bg-black/40 border-white/5 rounded-xl p-6 text-sm text-slate-300 leading-relaxed scrollbar-hide" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tiktok">
          <Card className="bg-slate-950 border-white/5 rounded-2xl shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-4">
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div className="flex items-center gap-3"><Share2 className="h-5 w-5 text-pink-500" /><span className="font-black text-xs uppercase tracking-widest text-white">TikTok Copy</span></div>
                <Button onClick={() => copyToClipboard(project.data.marketing?.tiktokDescription || '', "틱톡 설명")} variant="secondary" size="sm" className="h-9 px-4 text-[10px] font-black uppercase rounded-lg">복사</Button>
              </div>
              <Textarea value={project.data.marketing?.tiktokDescription || ''} readOnly className="min-h-[250px] bg-black/40 border-white/5 rounded-xl p-6 text-sm text-slate-300 leading-relaxed scrollbar-hide" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hashtags">
          <Card className="bg-slate-950 border-white/5 rounded-2xl shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div className="flex items-center gap-3"><Hash className="h-5 w-5 text-primary" /><span className="font-black text-xs uppercase tracking-widest text-white">Recommended Hashtags</span></div>
                <Button onClick={() => copyToClipboard(project.data.marketing?.hashtags || '', "해시태그")} variant="secondary" size="sm" className="h-9 px-4 text-[10px] font-black uppercase rounded-lg">전체 복사</Button>
              </div>
              <div className="p-8 bg-black/40 border border-white/5 rounded-2xl flex flex-wrap gap-2">
                {(project.data.marketing?.hashtags || '').split(',').map((tag, i) => (
                  <Badge key={i} className="bg-primary/10 text-primary border-primary/20 font-bold px-3 py-1.5 rounded-lg text-[11px]">{tag.trim()}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="thumbnails">
          <Card className="bg-slate-950 border-white/5 rounded-2xl shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-6"><ImageIcon className="h-5 w-5 text-amber-500" /><span className="font-black text-xs uppercase tracking-widest text-white">Thumbnail Headline Ideas</span></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(project.data.marketing?.thumbnails || []).map((text, i) => (
                  <div key={i} onClick={() => copyToClipboard(text, "썸네일 문구")} className="group p-5 bg-white/5 border border-white/5 rounded-2xl hover:border-primary/40 transition-all cursor-pointer flex justify-between items-center">
                    <span className="text-[13px] font-bold text-slate-300 group-hover:text-white">{text}</span>
                    <Copy className="h-4 w-4 opacity-0 group-hover:opacity-100" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mv">
          {mvStage === 'setup' && (
            <div className="flex flex-col gap-8 animate-in slide-in-from-bottom-2 duration-500 max-w-4xl mx-auto">
              <Card className="bg-slate-950 border-white/5 rounded-3xl shadow-2xl overflow-hidden">
                <CardContent className="p-8 space-y-10">
                  <div className="flex items-center gap-3 border-b border-white/5 pb-5">
                    <div className="p-2 bg-primary/10 rounded-xl"><Settings className="h-5 w-5 text-primary" /></div>
                    <span className="font-black text-sm text-white uppercase tracking-widest">MV Configuration</span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-4">
                      <Label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">노래 총 길이 (분:초)</Label>
                      <div className="flex items-center gap-3">
                        <Input 
                          type="number" 
                          value={mvSettings.durationMin} 
                          onChange={(e) => handleUpdateMvSettings({ durationMin: e.target.value })} 
                          className="h-14 flex-1 bg-slate-900 border-white/10 text-center rounded-2xl text-xl font-black text-white focus:ring-primary/50 focus:border-primary/40 transition-all" 
                        />
                        <span className="text-white/20 text-2xl font-black">:</span>
                        <Input 
                          type="number" 
                          value={mvSettings.durationSec} 
                          onChange={(e) => handleUpdateMvSettings({ durationSec: e.target.value })} 
                          className="h-14 flex-1 bg-slate-900 border-white/10 text-center rounded-2xl text-xl font-black text-white focus:ring-primary/50 focus:border-primary/40 transition-all" 
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <Label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">장면 간격 (초)</Label>
                      <Select value={mvSettings.interval} onValueChange={(val) => handleUpdateMvSettings({ interval: val })}>
                        <SelectTrigger className="h-14 bg-slate-900 border-white/10 rounded-2xl text-sm font-black text-white focus:ring-primary/50 focus:border-primary/40 transition-all px-6">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10 text-white">
                          {["2", "4", "6", "8", "10", "15"].map(s => <SelectItem key={s} value={s} className="font-bold">{s}초 {s === "8" && "(권장)"}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="p-8 bg-primary/5 rounded-3xl border border-primary/10 flex flex-col items-center gap-3 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform"><ImageIcon className="h-24 w-24" /></div>
                    <div className="flex justify-between items-center w-full max-w-md">
                      <span className="text-[12px] font-black text-slate-400 uppercase tracking-widest">예상 이미지 총합</span>
                      <span className="text-4xl font-black text-primary drop-shadow-[0_0_15px_rgba(168,85,247,0.4)]">{calculation.total} <span className="text-sm opacity-60 font-bold">장</span></span>
                    </div>
                    <div className="h-px w-full max-w-md bg-white/5 my-1" />
                    <p className="text-[11px] text-slate-500 font-bold">가사 기반 씬({calculation.base}) + 핵심 이미지 3종 (썸네일, 배경, 인물)</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-950 border-white/5 rounded-3xl p-8 space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">시대 설정</Label>
                    <Select value={mvSettings.era} onValueChange={(val) => handleUpdateMvSettings({ era: val })}>
                      <SelectTrigger className="h-11 bg-slate-900 border-none text-[12px] font-bold rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white">
                        {MV_ERAS.map(e => <SelectItem key={e} value={e} className="font-medium">{e}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">국가/지역</Label>
                    <Select value={mvSettings.country} onValueChange={(val) => handleUpdateMvSettings({ country: val })}>
                      <SelectTrigger className="h-11 bg-slate-900 border-none text-[12px] font-bold rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white">
                        {MV_COUNTRIES.map(c => <SelectItem key={c} value={c} className="font-medium">{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">인물 수</Label>
                    <Input type="number" value={mvSettings.characterCount} onChange={(e) => handleUpdateMvSettings({ characterCount: e.target.value })} className="h-11 bg-slate-900 border-none text-[12px] font-black text-center rounded-xl" />
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">장소 유형 (다중 선택)</Label>
                  <div className="flex flex-wrap gap-2 p-5 bg-black/20 rounded-2xl border border-white/5">
                    {MV_LOCATIONS.map(loc => (
                      <button key={loc} onClick={() => handleToggleLocation(loc)} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${mvSettings.selectedLocations?.includes(loc) ? 'bg-primary text-white border-transparent shadow-lg shadow-primary/20' : 'bg-white/5 text-slate-500 border-white/5 hover:bg-white/10'}`}>
                        {loc}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">조명</Label>
                    <Select value={mvSettings.lighting} onValueChange={(val) => handleUpdateMvSettings({ lighting: val })}>
                      <SelectTrigger className="h-11 bg-slate-900 border-none text-[12px] font-bold rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white">
                        {MV_LIGHTING.map(l => <SelectItem key={l} value={l} className="font-medium">{l}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">카메라 워크</Label>
                    <Select value={mvSettings.cameraWork} onValueChange={(val) => handleUpdateMvSettings({ cameraWork: val })}>
                      <SelectTrigger className="h-11 bg-slate-900 border-none text-[12px] font-bold rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white">
                        {MV_CAMERA.map(c => <SelectItem key={c} value={c} className="font-medium">{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">분위기</Label>
                    <Select value={mvSettings.mood} onValueChange={(val) => handleUpdateMvSettings({ mood: val })}>
                      <SelectTrigger className="h-11 bg-slate-900 border-none text-[12px] font-bold rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white">
                        {MV_MOODS.map(m => <SelectItem key={m} value={m} className="font-medium">{m}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">기타 상세 설정 (수기 입력)</Label>
                  <Textarea value={mvSettings.customSettings} onChange={(e) => handleUpdateMvSettings({ customSettings: e.target.value })} className="h-28 bg-slate-900 border-none text-xs rounded-2xl p-5 leading-relaxed scrollbar-hide focus:ring-primary/30" placeholder="AI 감독에게 전달할 추가적인 시각적 요구사항이나 인물 묘사 등을 자유롭게 입력하세요..." />
                </div>

                <Button onClick={handleGenerateMV} disabled={mvLoading} className="w-full h-16 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl gap-4 text-sm uppercase tracking-widest shadow-2xl shadow-primary/20 transition-all hover:translate-y-[-2px] mt-10">
                  {mvLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Sparkles className="h-6 w-6" />}
                  MV 프롬프트 생성 시작
                </Button>
              </Card>
            </div>
          )}

          {mvStage === 'overview' && (
            <div className="space-y-8 animate-in slide-in-from-right duration-500">
              <div className="flex justify-between items-center bg-slate-900/50 p-4 rounded-2xl border border-white/5 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg"><Wand2 className="h-5 w-5 text-primary" /></div>
                  <div>
                    <h3 className="text-xs font-black text-white uppercase tracking-widest">AI Generated Scene Overview</h3>
                    <p className="text-[9px] text-slate-500">각 장면의 설정을 확인하고 필요 시 수정하세요</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => setMvStage('setup')} className="h-10 px-4 text-[10px] font-black uppercase text-slate-500">Setup 재설정</Button>
                  <Button onClick={handleSaveAndConfirmMV} className="h-10 px-8 bg-primary text-white text-[10px] font-black uppercase rounded-xl shadow-lg shadow-primary/20">저장 및 확정</Button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {(project.data.marketing?.mvScenes || []).map((scene, i) => (
                  <Card key={i} className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden group hover:border-primary/20 transition-all">
                    <CardContent className="p-0 flex flex-col md:flex-row">
                      <div className="md:w-24 bg-black/40 p-5 flex flex-col items-center justify-center gap-1 border-r border-white/5 shrink-0">
                        <Clock className="h-4 w-4 text-primary" />
                        <span className="text-[11px] font-black text-white">{scene.time}</span>
                        <span className="text-[8px] text-slate-600 font-bold uppercase tracking-widest">Scene {i+1}</span>
                      </div>
                      <div className="flex-1 p-6 space-y-5">
                        <div className="flex flex-col gap-1.5">
                          <Label className="text-[8px] font-black text-primary uppercase tracking-widest">장면 묘사 (한글)</Label>
                          <Input value={scene.scene} onChange={(e) => {
                            const updated = [...(project.data.marketing?.mvScenes || [])];
                            updated[i] = { ...updated[i], scene: e.target.value };
                            onUpdate({ data: { ...project.data, marketing: { ...project.data.marketing, mvScenes: updated } } });
                          }} className="bg-transparent border-none p-0 h-auto text-[14px] font-bold text-white focus:ring-0" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <Label className="text-[8px] font-black text-slate-500 uppercase tracking-widest">한글 프롬프트 (KR)</Label>
                            <Textarea value={scene.promptKo} onChange={(e) => {
                              const updated = [...(project.data.marketing?.mvScenes || [])];
                              updated[i] = { ...updated[i], promptKo: e.target.value };
                              onUpdate({ data: { ...project.data, marketing: { ...project.data.marketing, mvScenes: updated } } });
                            }} className="h-28 bg-black/20 border-white/5 text-[11px] rounded-xl p-4 leading-relaxed scrollbar-hide text-slate-300" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[8px] font-black text-slate-500 uppercase tracking-widest">영어 프롬프트 (EN)</Label>
                            <Textarea value={scene.promptEn} onChange={(e) => {
                              const updated = [...(project.data.marketing?.mvScenes || [])];
                              updated[i] = { ...updated[i], promptEn: e.target.value };
                              onUpdate({ data: { ...project.data, marketing: { ...project.data.marketing, mvScenes: updated } } });
                            }} className="h-28 bg-black/20 border-white/5 text-[11px] rounded-xl p-4 leading-relaxed scrollbar-hide text-slate-400 font-mono" />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {mvStage === 'result' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: "Thumbnail", en: project.data.marketing?.thumbnailPromptEn, icon: ImageIcon, color: "text-amber-400", bg: "bg-amber-400/10" },
                  { label: "Background", en: project.data.marketing?.backgroundPromptEn, icon: Palmtree, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                  { label: "Character", en: project.data.marketing?.characterPromptEn, icon: User, color: "text-blue-400", bg: "bg-blue-400/10" }
                ].map((item, idx) => (
                  <Card key={idx} className="bg-slate-950 border-white/5 rounded-2xl group transition-all hover:border-primary/20">
                    <CardContent className="p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className={`text-[9px] font-black uppercase tracking-widest flex items-center gap-2 ${item.color}`}>
                          <div className={`p-1.5 ${item.bg} rounded-lg`}><item.icon className="h-3.5 w-3.5" /></div> {item.label}
                        </span>
                        <button onClick={() => copyToClipboard(item.en || '', `${item.label} 프롬프트`)} className="p-2 bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all"><Copy className="h-3.5 w-3.5" /></button>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 leading-relaxed h-28 overflow-y-auto scrollbar-hide bg-black/20 p-4 rounded-xl border border-white/5">
                        {item.en || "생성된 프롬프트가 없습니다."}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-2 px-1">
                  <Layers className="h-4 w-4 text-primary" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">Final Scene Prompts ({project.data.marketing?.mvScenes?.length || 0})</span>
                </div>
                {(project.data.marketing?.mvScenes || []).map((scene, i) => (
                  <Card key={i} className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden border-l-4 border-l-primary/30">
                    <CardContent className="p-6 flex flex-col md:flex-row gap-8">
                      <div className="md:w-20 flex flex-col items-center justify-center gap-1 bg-black/20 p-4 rounded-2xl shrink-0">
                        <span className="text-[11px] font-black text-primary">{scene.time}</span>
                        <span className="text-[8px] font-black text-slate-600 uppercase">Scene {i+1}</span>
                      </div>
                      <div className="flex-1 space-y-4">
                        <div className="flex justify-between items-start">
                          <p className="text-[14px] font-bold text-slate-200">{scene.scene}</p>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm" onClick={() => copyToClipboard(scene.promptEn, `Scene ${i+1} ENG`)} className="h-8 px-3 text-[9px] font-black uppercase text-slate-500 hover:text-white bg-white/5 rounded-lg">ENG 복사</Button>
                            <Button variant="ghost" size="sm" onClick={() => copyToClipboard(scene.promptKo, `Scene ${i+1} KOR`)} className="h-8 px-3 text-[9px] font-black uppercase text-slate-500 hover:text-white bg-white/5 rounded-lg">KOR 복사</Button>
                          </div>
                        </div>
                        <div className="bg-black/40 p-5 rounded-xl text-[11px] font-mono text-slate-400 leading-relaxed border border-white/5 whitespace-pre-wrap">
                          {scene.promptEn}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="flex justify-center pt-8">
                <Button onClick={() => setMvStage('setup')} variant="outline" className="h-12 px-12 rounded-xl text-[11px] font-black uppercase text-slate-500 border-white/10 gap-2 hover:bg-white/5">
                  <RotateCcw className="h-4 w-4" /> 새로운 설정으로 재생성
                </Button>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="srt">
          <Card className="bg-slate-950 border-white/5 rounded-2xl shadow-2xl overflow-hidden text-left">
            <CardContent className="p-8 space-y-8">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <FileText className="h-5 w-5 text-indigo-500" />
                <span className="font-black text-xs uppercase tracking-widest text-white">SRT Subtitle Generator</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white/5 p-6 rounded-2xl border border-white/5">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Clock className="h-3 w-3" /> 자막 표시 시간 (초)
                  </Label>
                  <Input 
                    type="number" 
                    min="1" 
                    max="30"
                    value={srtSettings.displayDuration} 
                    onChange={(e) => setSrtSettings({...srtSettings, displayDuration: e.target.value})} 
                    className="h-11 bg-slate-900 border-white/5 rounded-xl text-sm font-bold px-5 focus:ring-primary" 
                  />
                  <p className="text-[9px] text-slate-500 font-bold">* 이미지 8초 대비 2배(16초) 권장</p>
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <MonitorPlay className="h-3 w-3" /> 자막당 표시할 줄 수
                  </Label>
                  <Select value={srtSettings.linesPerSubtitle} onValueChange={(val) => setSrtSettings({...srtSettings, linesPerSubtitle: val})}>
                    <SelectTrigger className="h-11 bg-slate-900 border-white/5 rounded-xl text-sm font-bold px-5 focus:ring-primary text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white">
                      {[1, 2, 3, 4, 5].map(n => (
                        <SelectItem key={n} value={String(n)}>{n}줄 {n === 2 && "(권장)"}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-center">
                <Button 
                  onClick={handleGenerateSRT} 
                  className="h-12 px-12 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl gap-2 text-[11px] uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all"
                >
                  <Sparkles className="h-4 w-4" /> SRT 자막 생성하기
                </Button>
              </div>

              {srtContent && (
                <div className="space-y-4 pt-6 border-t border-white/10 animate-in fade-in duration-500">
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5" /> SRT Preview
                    </span>
                    <Badge variant="outline" className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 text-[9px] font-black uppercase">Standard SRT Format</Badge>
                  </div>
                  <ScrollArea className="h-[400px] w-full bg-black/40 border border-white/5 rounded-xl">
                    <pre className="p-6 text-[12px] font-mono text-slate-400 leading-relaxed whitespace-pre-wrap selection:bg-indigo-500/30">
                      {srtContent}
                    </pre>
                  </ScrollArea>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Button onClick={() => copyToClipboard(srtContent, "SRT 자막")} variant="secondary" className="h-11 rounded-xl text-[10px] font-black uppercase tracking-widest bg-white/5 hover:bg-white/10 text-slate-300 gap-2">
                      <Copy className="h-4 w-4" /> 자막 복사
                    </Button>
                    <Button onClick={() => downloadSRT('mac')} variant="outline" className="h-11 rounded-xl text-[10px] font-black uppercase tracking-widest border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/5 gap-2">
                      <Apple className="h-4 w-4" /> 맥용 SRT 다운로드
                    </Button>
                    <Button onClick={() => downloadSRT('win')} variant="outline" className="h-11 rounded-xl text-[10px] font-black uppercase tracking-widest border-blue-500/20 text-blue-400 hover:bg-blue-500/5 gap-2">
                      <Monitor className="h-4 w-4" /> 윈도우용 SRT 다운로드
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upload">
          <Card className="bg-slate-950 border-white/5 rounded-2xl shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-8">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4"><Settings2 className="h-5 w-5 text-emerald-500" /><span className="font-black text-xs uppercase tracking-widest text-white">Upload Strategy & Guide</span></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { title: "1. Suno 음원 업로드", desc: "생성된 Suno 음원을 다운로드한 후, 유튜브 스튜디오에서 '동영상 업로드'를 선택하세요. 최종 통합 텍스트를 가사란에 활용하세요.", color: "text-emerald-400" },
                  { title: "2. MV 프롬프트 제작", desc: "6단계에서 생성된 미드저니 프롬프트를 사용하여 고품질 이미지를 생성하세요. CapCut 등에서 8초 간격으로 배치하면 완벽한 MV가 완성됩니다.", color: "text-primary" },
                  { title: "3. 노출 최적화", desc: "추천된 해시태그 20개를 모두 활용하세요. 썸네일 문구는 클릭률(CTR) 확보를 위해 자극적인 키워드를 선택하는 것이 유리합니다.", color: "text-amber-400" },
                  { title: "4. 업로드 시간", desc: "해당 장르 시청층이 활발한 시간(평일 오후 7시~9시, 주말 오전 11시)을 공략하세요. 틱톡은 짧은 챌린지 형 가사를 제목으로 사용하세요.", color: "text-indigo-400" }
                ].map((item, idx) => (
                  <div key={idx} className="p-6 bg-white/5 rounded-2xl border border-white/5 space-y-4 hover:border-white/10 transition-all">
                    <h4 className={`text-sm font-black uppercase tracking-widest ${item.color}`}>{item.title}</h4>
                    <p className="text-[12px] text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center gap-4 mt-12 border-t border-white/5 pt-8">
        <Button variant="ghost" onClick={onPrev} className="h-12 px-10 rounded-xl font-black text-[11px] uppercase text-slate-500 hover:text-white transition-all">이전 단계</Button>
        <Button onClick={onRestart} variant="outline" className="h-12 px-12 rounded-xl font-black text-[11px] uppercase gap-3 border-primary/20 text-primary hover:bg-primary/5 shadow-xl">
          <RotateCcw className="h-4 w-4" /> 새로운 프로젝트 시작
        </Button>
      </div>
    </div>
  );
}
