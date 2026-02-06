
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
  ChevronRight,
  Settings,
  Monitor,
  Apple,
  Youtube,
  Hash,
  MessageSquare,
  Info,
  Zap,
  CheckCircle2,
  Maximize2,
  Plus,
  Trash2,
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
    era: project.data.mvSettings?.era || "none",
    country: project.data.mvSettings?.country || "none",
    selectedLocations: project.data.mvSettings?.selectedLocations || [],
    characterCount: project.data.mvSettings?.characterCount || "1",
    lighting: project.data.mvSettings?.lighting || "none",
    cameraWork: project.data.mvSettings?.cameraWork || "none",
    mood: project.data.mvSettings?.mood || "none",
    customSettings: project.data.mvSettings?.customSettings || "",
    characters: project.data.mvSettings?.characters || [{ gender: "none", age: "none", race: "none", appearance: "" }]
  });

  useEffect(() => {
    if (project.data.mvSettings) {
      setMvSettings({
        ...mvSettings,
        ...project.data.mvSettings,
        selectedLocations: project.data.mvSettings.selectedLocations || [],
        characters: project.data.mvSettings.characters || [{ gender: "none", age: "none", race: "none", appearance: "" }]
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
      if (!apiKey) throw new Error("Gemini API 키가 필요합니다.");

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
      toast({ title: `MV 프롬프트 생성 완료 (총 ${result.scenes.length + 3}개 자산)` });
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
    toast({ title: `${label} 복사 완료` });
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
    toast({ title: `${platform === 'mac' ? 'Mac' : 'Windows'}용 자막 다운로드 시작` });
  };

  const marketingTabs = ["youtube", "hashtags", "tiktok", "thumbnails", "guide"];
  const isMarketingTab = marketingTabs.includes(activeTab);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 text-left">
      <div className="flex flex-col gap-1 items-center text-center">
        <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
          <Megaphone className="h-5 w-5 text-primary" /> Marketing & Production
        </h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">배포 및 홍보를 위한 통합 자산 관리</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="bg-slate-900/50 p-1 rounded-xl mb-8 border border-white/5 w-full overflow-hidden">
          <ScrollArea className="w-full">
            <TabsList className="bg-transparent border-none h-10 p-0 flex gap-1 w-max">
              <TabsTrigger value="mv" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
                <Video className="h-3 w-3" /> MV 프롬프트
              </TabsTrigger>
              <TabsTrigger value="srt" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
                <FileText className="h-3 w-3" /> SRT 자막
              </TabsTrigger>
              <TabsTrigger value="youtube" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
                <Youtube className="h-3 w-3" /> 유튜브 설명란
              </TabsTrigger>
              <TabsTrigger value="hashtags" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
                <Hash className="h-3 w-3" /> 해시태그
              </TabsTrigger>
              <TabsTrigger value="tiktok" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
                <Music className="h-3 w-3" /> 틱톡 설명란
              </TabsTrigger>
              <TabsTrigger value="thumbnails" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
                <ImageIcon className="h-3 w-3" /> 썸네일 문구
              </TabsTrigger>
              <TabsTrigger value="guide" className="data-[state=active]:bg-primary px-5 rounded-lg text-[9px] font-black uppercase tracking-widest gap-2">
                <Info className="h-3 w-3" /> 업로드 가이드
              </TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>

        {isMarketingTab && (
          <div className="flex justify-end mb-6 animate-in fade-in slide-in-from-top-1 duration-300">
            <Button 
              onClick={handleGenerateMarketing} 
              disabled={marketLoading} 
              className="h-11 px-8 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl gap-2 shadow-lg text-[10px] uppercase tracking-widest transition-all"
            >
              {marketLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              마케팅 자료 일괄 생성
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
                <div className="text-[10px] font-black text-amber-500 uppercase">Gemini 2.0 Flash 고정 엔진</div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">노래 총 길이 (분:초)</Label>
                  <div className="flex items-center gap-2">
                    <Input type="number" value={mvSettings.durationMin} onChange={(e) => setMvSettings({...mvSettings, durationMin: e.target.value})} className="h-12 bg-slate-900 border-none text-center rounded-xl font-black text-xl" />
                    <span className="text-white/20 font-black">:</span>
                    <Input type="number" value={mvSettings.durationSec} onChange={(e) => setMvSettings({...mvSettings, durationSec: e.target.value})} className="h-12 bg-slate-900 border-none text-center rounded-xl font-black text-xl" />
                  </div>
                </div>
                <div className="space-y-4">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">장면 간격 (초)</Label>
                  <Select value={mvSettings.interval} onValueChange={(val) => setMvSettings({...mvSettings, interval: val})}>
                    <SelectTrigger className="h-12 bg-slate-900 border-none rounded-xl text-[12px] font-black px-4">
                      <SelectValue placeholder="간격 선택" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white">
                      {["2", "4", "5", "6", "8", "10", "15"].map(s => <SelectItem key={s} value={s}>{s}초 간격</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10 flex justify-between items-center">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">예상 이미지 생성 총합 (SCENES {calculation.base} + 3 ASSETS)</span>
                  <span className="text-[8px] text-slate-500">※ 가사 분할 장면에 핵심 에셋 3장이 별도로 추가됩니다.</span>
                </div>
                <span className="text-4xl font-black text-primary">{calculation.total}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">시대</Label>
                  <Select value={mvSettings.era} onValueChange={(val) => setMvSettings({...mvSettings, era: val})}>
                    <SelectTrigger className="h-11 bg-slate-900 border-none text-[11px] rounded-xl"><SelectValue placeholder="시대 선택" /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white">{MV_ERAS.map(e => <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">국가</Label>
                  <Select value={mvSettings.country} onValueChange={(val) => setMvSettings({...mvSettings, country: val})}>
                    <SelectTrigger className="h-11 bg-slate-900 border-none text-[11px] rounded-xl"><SelectValue placeholder="국가 선택" /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white">{MV_COUNTRIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">인물 수</Label>
                  <Select value={mvSettings.characterCount} onValueChange={(val) => setMvSettings({...mvSettings, characterCount: val})}>
                    <SelectTrigger className="h-11 bg-slate-900 border-none text-[11px] rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white">
                      <SelectItem value="1">1인</SelectItem>
                      <SelectItem value="2">2인</SelectItem>
                      <SelectItem value="3">3인 이상</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">분위기</Label>
                  <Select value={mvSettings.mood} onValueChange={(val) => setMvSettings({...mvSettings, mood: val})}>
                    <SelectTrigger className="h-11 bg-slate-900 border-none text-[11px] rounded-xl"><SelectValue placeholder="분위기 선택" /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white">{MV_MOODS.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">장소 유형 (다중 선택)</Label>
                <div className="flex flex-wrap gap-2 p-4 bg-slate-900/30 rounded-2xl border border-white/5">
                  {Object.entries(MV_LOCATION_MAP).map(([key, data]) => (
                    <Badge 
                      key={key} 
                      onClick={() => handleToggleLocation(key)}
                      className={`cursor-pointer h-7 px-3 text-[9px] font-black uppercase tracking-widest transition-all rounded-lg border ${
                        (mvSettings.selectedLocations || []).includes(key)
                          ? 'bg-primary text-white border-transparent'
                          : 'bg-white/5 text-slate-500 border-white/5 hover:bg-white/10'
                      }`}
                    >
                      {data.ko}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Character Details</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(mvSettings.characters || []).map((char, idx) => (
                    <div key={idx} className="p-5 bg-white/5 rounded-2xl border border-white/5 space-y-4">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2">
                        <span className="text-[9px] font-black text-primary uppercase">인물 {idx + 1}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <Select value={char.gender} onValueChange={(val) => {
                          const newChars = [...(mvSettings.characters || [])];
                          newChars[idx].gender = val;
                          setMvSettings({...mvSettings, characters: newChars});
                        }}>
                          <SelectTrigger className="h-9 bg-slate-900 border-none text-[10px]"><SelectValue placeholder="성별" /></SelectTrigger>
                          <SelectContent className="bg-slate-900 text-white">
                            <SelectItem value="none">선택 안 함</SelectItem>
                            <SelectItem value="male">남성</SelectItem>
                            <SelectItem value="female">여성</SelectItem>
                            <SelectItem value="non-binary">논바이너리</SelectItem>
                          </SelectContent>
                        </Select>
                        <Select value={char.age} onValueChange={(val) => {
                          const newChars = [...(mvSettings.characters || [])];
                          newChars[idx].age = val;
                          setMvSettings({...mvSettings, characters: newChars});
                        }}>
                          <SelectTrigger className="h-9 bg-slate-900 border-none text-[10px]"><SelectValue placeholder="나이" /></SelectTrigger>
                          <SelectContent className="bg-slate-900 text-white">
                            <SelectItem value="none">선택 안 함</SelectItem>
                            <SelectItem value="child">어린이</SelectItem>
                            <SelectItem value="teen">청소년</SelectItem>
                            <SelectItem value="20s">20대</SelectItem>
                            <SelectItem value="30s">30대</SelectItem>
                            <SelectItem value="40s">40대</SelectItem>
                            <SelectItem value="50s">50대</SelectItem>
                            <SelectItem value="elder">장년</SelectItem>
                          </SelectContent>
                        </Select>
                        <Select value={char.race} onValueChange={(val) => {
                          const newChars = [...(mvSettings.characters || [])];
                          newChars[idx].race = val;
                          setMvSettings({...mvSettings, characters: newChars});
                        }}>
                          <SelectTrigger className="h-9 bg-slate-900 border-none text-[10px]"><SelectValue placeholder="인종" /></SelectTrigger>
                          <SelectContent className="bg-slate-900 text-white">
                            <SelectItem value="none">선택 안 함</SelectItem>
                            <SelectItem value="asian">아시아인</SelectItem>
                            <SelectItem value="caucasian">백인</SelectItem>
                            <SelectItem value="african">흑인</SelectItem>
                            <SelectItem value="hispanic">히스패닉</SelectItem>
                            <SelectItem value="middle-eastern">중동인</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Input 
                        placeholder="외모/스타일 (예: 긴 생머리, 흰색 원피스)"
                        value={char.appearance}
                        onChange={(e) => {
                          const newChars = [...(mvSettings.characters || [])];
                          newChars[idx].appearance = e.target.value;
                          setMvSettings({...mvSettings, characters: newChars});
                        }}
                        className="h-9 bg-slate-900 border-none text-[10px] px-3"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">조명</Label>
                  <Select value={mvSettings.lighting} onValueChange={(val) => setMvSettings({...mvSettings, lighting: val})}>
                    <SelectTrigger className="h-11 bg-slate-900 border-none text-[11px] rounded-xl"><SelectValue placeholder="조명 선택" /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white">{MV_LIGHTING.map(l => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-4">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">카메라 워크</Label>
                  <Select value={mvSettings.cameraWork} onValueChange={(val) => setMvSettings({...mvSettings, cameraWork: val})}>
                    <SelectTrigger className="h-11 bg-slate-900 border-none text-[11px] rounded-xl"><SelectValue placeholder="카메라 선택" /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white">{MV_CAMERA.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">기타 상세 설정</Label>
                <Textarea 
                  value={mvSettings.customSettings} 
                  onChange={(e) => setMvSettings({...mvSettings, customSettings: e.target.value})} 
                  className="h-28 bg-slate-900 border-none rounded-2xl text-[12px] p-5 leading-relaxed" 
                  placeholder="특별한 분위기, 색감, 특정 오브제 등 상세 정보를 입력하세요..." 
                />
              </div>

              <Button onClick={handleGenerateMV} disabled={mvLoading} className="w-full h-16 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl gap-3 text-sm uppercase tracking-widest shadow-2xl group transition-all">
                {mvLoading ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin" />
                    정확히 {calculation.base}개 장면 및 3개 자산 생성 중...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-6 w-6 group-hover:scale-125 transition-transform" />
                    🎬 MV 프롬프트 생성 시작 ({calculation.total} Images)
                  </>
                )}
              </Button>
            </Card>
          ) : (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: "Thumbnail Prompt", en: project.data.marketing?.thumbnailPromptEn, ko: project.data.marketing?.thumbnailPromptKo, icon: ImageIcon },
                  { label: "Background Prompt", en: project.data.marketing?.backgroundPromptEn, ko: project.data.marketing?.backgroundPromptKo, icon: Palmtree },
                  { label: "Character Prompt", en: project.data.marketing?.characterPromptEn, ko: project.data.marketing?.characterPromptKo, icon: User }
                ].map((item, idx) => (
                  <Card key={idx} className="bg-slate-950 border-white/5 rounded-2xl group text-left">
                    <CardContent className="p-5 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-black uppercase text-primary flex items-center gap-2"><item.icon className="h-3.5 w-3.5" /> {item.label}</span>
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(item.en || '', item.label)} className="h-7 text-[8px] font-black bg-white/5">Copy</Button>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 bg-black/20 p-3 rounded-lg border border-white/5 h-32 overflow-y-auto scrollbar-hide leading-relaxed">{item.en}</div>
                      <div className="text-[9px] text-slate-500 italic bg-white/5 p-2 rounded-lg">{item.ko}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="flex justify-between items-center bg-slate-900/50 p-4 rounded-xl border border-white/5">
                <span className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 className={`h-4 w-4 ${(project.data.marketing?.mvScenes?.length || 0) === calculation.base ? 'text-emerald-500' : 'text-amber-500'}`} /> 
                  Scenes: {project.data.marketing?.mvScenes?.length || 0} / {calculation.base} (Assets: 3)
                </span>
                <Button onClick={() => setMvStage('setup')} variant="ghost" className="h-9 px-4 text-[9px] font-black uppercase text-slate-400 hover:text-white gap-2"><RotateCcw className="h-3.5 w-3.5" /> Re-Configure</Button>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {(project.data.marketing?.mvScenes || []).map((scene, i) => (
                  <Card key={i} className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden group text-left">
                    <CardContent className="p-5 flex gap-6">
                      <div className="w-20 bg-black/20 rounded-xl border border-white/5 flex flex-col items-center justify-center p-3 h-fit">
                        <span className="text-[11px] font-black text-primary">{scene.time}</span>
                        <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Scene {i+1}</span>
                      </div>
                      <div className="flex-1 space-y-4">
                        <div className="flex justify-between items-center border-b border-white/5 pb-2">
                          <span className="text-[13px] font-black text-slate-200">{scene.scene}</span>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => copyToClipboard(`[Scene ${i + 1} of ${project.data.marketing?.mvScenes?.length || calculation.base}] ${scene.promptEn}`, "Scene Prompt")} 
                            className="h-8 px-4 bg-white/5 text-[9px] font-black uppercase tracking-widest"
                          >
                            Copy Prompt
                          </Button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <ScrollArea className="h-32 bg-black/40 p-4 rounded-xl border border-white/5">
                            <div className="text-[10px] font-mono text-slate-400 leading-relaxed">{scene.promptEn}</div>
                          </ScrollArea>
                          <ScrollArea className="h-32 bg-primary/5 p-4 rounded-xl border border-primary/10">
                            <div className="text-[10px] text-slate-300 italic leading-relaxed">{scene.promptKo}</div>
                          </ScrollArea>
                        </div>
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
            <div className="flex items-center gap-3 border-b border-white/10 pb-5">
              <FileText className="h-5 w-5 text-indigo-500" />
              <span className="font-black text-sm uppercase tracking-widest text-white">SRT Subtitle Generator</span>
            </div>
            <div className="flex justify-center">
              <Button onClick={handleGenerateSRT} className="h-14 px-12 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl text-[11px] uppercase tracking-widest shadow-xl">SRT 자막 즉시 생성</Button>
            </div>
            {srtContent && (
              <div className="space-y-4">
                <ScrollArea className="h-96 bg-black/40 border border-white/5 rounded-2xl p-8">
                  <pre className="text-[12px] font-mono text-slate-400 leading-relaxed">{srtContent}</pre>
                </ScrollArea>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button onClick={() => copyToClipboard(srtContent, "SRT")} variant="secondary" className="h-12 rounded-xl text-[10px] font-black uppercase tracking-widest">📋 전체 복사</Button>
                  <Button onClick={() => handleDownloadSRT('mac')} variant="outline" className="h-12 rounded-xl text-[10px] font-black uppercase gap-3 border-white/10"><Apple className="h-4 w-4" /> 맥용 다운로드</Button>
                  <Button onClick={() => handleDownloadSRT('windows')} variant="outline" className="h-12 rounded-xl text-[10px] font-black uppercase gap-3 border-white/10"><Monitor className="h-4 w-4" /> 윈도우용 다운로드</Button>
                </div>
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="youtube">
          <Card className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden p-8">
            <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-6">
              <Label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3">
                <Youtube className="h-5 w-5 text-red-500" /> 유튜브 설명란
              </Label>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.youtubeDescription || '', '유튜브 설명')} className="h-8 text-[9px] font-black uppercase bg-white/5">복사하기</Button>
            </div>
            <Textarea value={project.data.marketing?.youtubeDescription || ''} readOnly className="min-h-[400px] bg-black/20 border-white/5 text-sm leading-relaxed text-slate-300 rounded-xl" placeholder="마케팅 자료 생성 버튼을 눌러주세요." />
          </Card>
        </TabsContent>

        <TabsContent value="hashtags">
          <Card className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden p-8">
            <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-6">
              <Label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3">
                <Hash className="h-5 w-5 text-blue-500" /> 추천 해시태그
              </Label>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.hashtags || '', '해시태그')} className="h-8 text-[9px] font-black uppercase bg-white/5">복사하기</Button>
            </div>
            <div className="p-8 bg-black/20 rounded-xl border border-white/5 text-base font-mono text-blue-400/80 leading-relaxed min-h-[150px] flex items-center justify-center text-center">
              {project.data.marketing?.hashtags || "해시태그가 생성되지 않았습니다."}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="tiktok">
          <Card className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden p-8">
            <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-6">
              <Label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3">
                <Music className="h-5 w-5 text-pink-500" /> 틱톡 설명란
              </Label>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.tiktokDescription || '', '틱톡 설명')} className="h-8 text-[9px] font-black uppercase bg-white/5">복사하기</Button>
            </div>
            <Textarea value={project.data.marketing?.tiktokDescription || ''} readOnly className="min-h-[200px] bg-black/20 border-white/5 text-sm leading-relaxed text-slate-300 rounded-xl" placeholder="마케팅 자료 생성 버튼을 눌러주세요." />
          </Card>
        </TabsContent>

        <TabsContent value="thumbnails">
          <Card className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden p-8">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-6">
              <ImageIcon className="h-5 w-5 text-emerald-500" />
              <Label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">추천 썸네일 문구 (TOP 10)</Label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(project.data.marketing?.thumbnails || Array(10).fill("")).map((t, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-black text-primary bg-primary/10 w-6 h-6 flex items-center justify-center rounded-md">{i+1}</span>
                    <span className="text-sm font-bold text-slate-200">{t || "생성 대기 중..."}</span>
                  </div>
                  {t && <Button variant="ghost" size="icon" onClick={() => copyToClipboard(t, "문구")} className="h-8 w-8 hover:bg-white/10"><Copy className="h-3.5 w-3.5" /></Button>}
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="guide">
          <Card className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden p-8">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-6">
              <Info className="h-5 w-5 text-amber-500" />
              <Label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">배포 전략 및 업로드 가이드</Label>
            </div>
            <div className="p-8 bg-amber-500/5 rounded-2xl border border-amber-500/10 text-sm leading-relaxed text-slate-400 min-h-[300px] whitespace-pre-wrap">
              {project.data.marketing?.uploadGuide || "최적의 업로드 전략 가이드가 여기에 표시됩니다."}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center gap-4 mt-12 border-t border-white/5 pt-8">
        <Button variant="ghost" onClick={onPrev} className="h-12 px-10 rounded-xl font-black text-[11px] uppercase text-slate-500 hover:text-white transition-all">이전 단계</Button>
        <Button onClick={onRestart} variant="outline" className="h-12 px-12 rounded-xl font-black text-[11px] uppercase gap-3 border-primary/20 text-primary hover:bg-primary/5 transition-all">
          <RotateCcw className="h-4 w-4" /> 새로운 프로젝트 시작
        </Button>
      </div>
    </div>
  );
}

    