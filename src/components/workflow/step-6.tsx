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
  Youtube, 
  Clock,
  Loader2,
  MonitorPlay,
  ImageIcon,
  User,
  Palmtree,
  RotateCcw,
  FileText,
  Settings2,
  ChevronRight,
  Settings,
  Monitor,
  Apple,
  Wand2,
  AlertCircle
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
  const [activeTab, setActiveTab] = useState("mv");
  const [mvStage, setMvStage] = useState<'setup' | 'overview' | 'result'>(
    project.data.marketing?.mvScenes && project.data.marketing.mvScenes.length > 0 ? 'result' : 'setup'
  );
  const [srtContent, setSrtContent] = useState<string>(project.data.marketing?.srtSubtitles || "");
  const { toast } = useToast();

  const [mvSettings, setMvSettings] = useState({
    durationMin: project.data.mvSettings?.durationMin || "3",
    durationSec: project.data.mvSettings?.durationSec || "52",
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

  const [srtSettings, setSrtSettings] = useState({
    displayDuration: project.data.srtSettings?.displayDuration || "16",
    linesPerSubtitle: project.data.srtSettings?.linesPerSubtitle || "2",
  });

  const calculation = useMemo(() => {
    const min = parseInt(mvSettings.durationMin) || 0;
    const sec = parseInt(mvSettings.durationSec) || 0;
    const interval = parseInt(mvSettings.interval) || 8;
    const totalSec = (min * 60) + sec;
    const baseScenes = Math.ceil(totalSec / interval);
    return { totalSeconds: totalSec, base: baseScenes, total: baseScenes + 3 };
  }, [mvSettings.durationMin, mvSettings.durationSec, mvSettings.interval]);

  const handleUpdateMvSettings = (updates: Partial<typeof mvSettings>) => {
    const updated = { ...mvSettings, ...updates };
    setMvSettings(updated);
    onUpdate({ data: { ...project.data, mvSettings: updated } });
  };

  const handleUpdateSrtSettings = (updates: Partial<typeof srtSettings>) => {
    const updated = { ...srtSettings, ...updates };
    setSrtSettings(updated);
    onUpdate({ data: { ...project.data, srtSettings: updated } });
  };

  const handleGenerateMV = async () => {
    setMvLoading(true);
    try {
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;
      
      if (!apiKey) {
        throw new Error("관리자 메뉴에서 API 키를 먼저 설정해 주세요.");
      }

      const result = await generateMVScenes({
        lyrics: project.data.finalizedLyrics || project.data.sunoLyrics || '',
        stylePrompt: project.data.finalizedStylePrompt || project.data.sunoStylePromptFull || '',
        settings: mvSettings,
        sceneCount: calculation.base,
        interval: parseInt(mvSettings.interval),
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
      setMvStage('overview');
      toast({ title: "MV 씬 생성 완료", description: `${result.scenes.length}개의 장면이 생성되었습니다.` });
    } catch (error: any) {
      console.error("MV Generation Error:", error);
      toast({ 
        variant: "destructive", 
        title: "생성 실패", 
        description: error.message || "서버 응답 시간이 초과되었습니다. 장면 간격을 늘려 다시 시도해 보세요." 
      });
    } finally {
      setMvLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string = "복사") => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: `✅ ${label} 복사 완료!` });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 text-left">
      <div className="flex flex-col gap-1 items-center text-center">
        <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
          <Megaphone className="h-5 w-5 text-primary" /> Marketing Pipeline
        </h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">최고의 홍보 자산을 생성하세요</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="bg-slate-900/50 p-1 rounded-xl mb-8 border border-white/5 w-fit mx-auto">
          <TabsList className="bg-transparent border-none h-9 p-0 flex gap-1">
            {["mv", "srt", "youtube", "tiktok", "thumbnails"].map((tab) => (
              <TabsTrigger 
                key={tab} 
                value={tab} 
                className="data-[state=active]:bg-primary px-4 rounded-lg text-[9px] font-black uppercase tracking-widest"
              >
                {tab === "mv" ? "MV 프롬프트" : tab === "srt" ? "SRT 자막" : tab === "youtube" ? "유튜브" : tab === "tiktok" ? "틱톡" : "썸네일"}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="mv">
          {mvStage === 'setup' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
              <Card className="bg-slate-950 border-white/5 rounded-3xl shadow-2xl overflow-hidden border-t-primary/20 border-t-2">
                <CardContent className="p-8 space-y-10">
                  <div className="flex items-center justify-between border-b border-white/5 pb-5">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-xl"><Settings className="h-5 w-5 text-primary" /></div>
                      <span className="font-black text-sm text-white uppercase tracking-widest">MV Configuration</span>
                    </div>
                    {calculation.total > 30 && (
                      <div className="flex items-center gap-2 text-amber-500">
                        <AlertCircle className="h-4 w-4" />
                        <span className="text-[10px] font-black uppercase">대규모 작업 (최대 5분 소요)</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-4">
                      <Label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">노래 총 길이 (분:초)</Label>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 space-y-1">
                          <Input 
                            type="number" 
                            value={mvSettings.durationMin} 
                            onChange={(e) => handleUpdateMvSettings({ durationMin: e.target.value })} 
                            className="h-14 bg-slate-900 border-white/10 text-center rounded-2xl text-2xl font-black text-white focus:ring-primary/50" 
                          />
                          <p className="text-[8px] text-center font-black text-slate-600 uppercase">Minutes</p>
                        </div>
                        <span className="text-white/20 text-2xl font-black mb-4">:</span>
                        <div className="flex-1 space-y-1">
                          <Input 
                            type="number" 
                            value={mvSettings.durationSec} 
                            onChange={(e) => handleUpdateMvSettings({ durationSec: e.target.value })} 
                            className="h-14 bg-slate-900 border-white/10 text-center rounded-2xl text-2xl font-black text-white focus:ring-primary/50" 
                          />
                          <p className="text-[8px] text-center font-black text-slate-600 uppercase">Seconds</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <Label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">장면 간격 (초)</Label>
                      <Select value={mvSettings.interval} onValueChange={(val) => handleUpdateMvSettings({ interval: val })}>
                        <SelectTrigger className="h-14 bg-slate-900 border-white/10 rounded-2xl text-sm font-black text-white px-6">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10 text-white">
                          {["4", "6", "8", "10", "12", "15"].map(s => <SelectItem key={s} value={s} className="font-bold">{s}초 {s === "8" && "(권장)"}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="p-10 bg-primary/5 rounded-3xl border border-primary/10 flex flex-col items-center gap-4 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform"><ImageIcon className="h-32 w-32" /></div>
                    <div className="flex justify-between items-center w-full max-w-xl">
                      <span className="text-sm font-black text-slate-400 uppercase tracking-widest">예상 이미지 생성 총합</span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-6xl font-black text-primary drop-shadow-[0_0_20px_rgba(168,85,247,0.5)]">{calculation.total}</span>
                        <span className="text-xl text-primary/60 font-black uppercase">Scenes</span>
                      </div>
                    </div>
                    <div className="h-px w-full max-w-xl bg-white/5 my-2" />
                    <p className="text-[11px] text-slate-500 font-bold flex gap-4 uppercase tracking-wider">
                      <span>가사 기반: {calculation.base}개</span>
                      <span className="text-white/10">|</span>
                      <span>핵심 에셋: 3개 (썸네일, 배경, 인물)</span>
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-950 border-white/5 rounded-3xl p-8 space-y-10">
                <div className="flex items-center gap-3 border-b border-white/5 pb-5">
                  <div className="p-2 bg-indigo-500/10 rounded-xl"><Settings2 className="h-5 w-5 text-indigo-400" /></div>
                  <span className="font-black text-sm text-white uppercase tracking-widest">Visual Details</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">시대 설정</Label>
                    <Select value={mvSettings.era} onValueChange={(val) => handleUpdateMvSettings({ era: val })}>
                      <SelectTrigger className="h-11 bg-slate-900 border-none text-[12px] font-bold rounded-xl text-slate-200"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white">{MV_ERAS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">국가/지역</Label>
                    <Select value={mvSettings.country} onValueChange={(val) => handleUpdateMvSettings({ country: val })}>
                      <SelectTrigger className="h-11 bg-slate-900 border-none text-[12px] font-bold rounded-xl text-slate-200"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white">{MV_COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">등장 인물 수</Label>
                    <Input type="number" value={mvSettings.characterCount} onChange={(e) => handleUpdateMvSettings({ characterCount: e.target.value })} className="h-11 bg-slate-900 border-none text-[12px] font-black text-center rounded-xl text-slate-200" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">주요 조명</Label>
                    <Select value={mvSettings.lighting} onValueChange={(val) => handleUpdateMvSettings({ lighting: val })}>
                      <SelectTrigger className="h-11 bg-slate-900 border-none text-[12px] font-bold rounded-xl text-slate-200"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white">{MV_LIGHTING.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">전체 분위기</Label>
                    <Select value={mvSettings.mood} onValueChange={(val) => handleUpdateMvSettings({ mood: val })}>
                      <SelectTrigger className="h-11 bg-slate-900 border-none text-[12px] font-bold rounded-xl text-slate-200"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white">{MV_MOODS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">카메라 워크</Label>
                    <Select value={mvSettings.cameraWork} onValueChange={(val) => handleUpdateMvSettings({ cameraWork: val })}>
                      <SelectTrigger className="h-11 bg-slate-900 border-none text-[12px] font-bold rounded-xl text-slate-200"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white">{MV_CAMERA.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">기타 상세 설정 (수기 입력)</Label>
                  <Textarea 
                    value={mvSettings.customSettings} 
                    onChange={(e) => handleUpdateMvSettings({ customSettings: e.target.value })} 
                    className="h-32 bg-slate-900 border-none text-[13px] rounded-2xl p-6 leading-relaxed scrollbar-hide text-slate-300 focus:ring-primary/30" 
                    placeholder="인물의 외모, 의상, 특정 장소의 세부 묘사 등 추가 요청 사항을 입력하세요..." 
                  />
                </div>

                <div className="pt-6 border-t border-white/5">
                  <Button 
                    onClick={handleGenerateMV} 
                    disabled={mvLoading} 
                    className="w-full h-20 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl gap-4 text-base uppercase tracking-widest shadow-2xl shadow-primary/20 transition-all group overflow-hidden relative"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]" />
                    {mvLoading ? (
                      <div className="flex items-center gap-4">
                        <Loader2 className="h-7 w-7 animate-spin" />
                        <div className="flex flex-col items-start">
                          <span>대규모 시퀀스 생성 중...</span>
                          <span className="text-[10px] opacity-60 font-bold">최대 5분이 소요될 수 있습니다 (타임아웃 방지 활성)</span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <Sparkles className="h-6 w-6 group-hover:scale-125 transition-transform" />
                        MV 프롬프트 생성 시작 ({calculation.total} Scenes)
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {mvStage === 'overview' && (
            <div className="space-y-6 animate-in slide-in-from-right duration-500">
              <div className="flex justify-between items-center bg-slate-900/50 p-5 rounded-2xl border border-white/5 backdrop-blur-xl">
                <div className="flex flex-col gap-1">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2"><Wand2 className="h-4 w-4 text-primary" /> AI Generated Scenarios</h3>
                  <p className="text-[9px] font-bold text-slate-500 uppercase">생성된 장면들의 흐름을 검토하세요</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => setMvStage('setup')} className="h-10 px-5 text-[10px] font-black uppercase text-slate-400 hover:text-white">재설정</Button>
                  <Button onClick={() => setMvStage('result')} className="h-10 px-8 bg-primary text-white text-[10px] font-black uppercase rounded-xl shadow-lg shadow-primary/20">최종 프롬프트 보기</Button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {(project.data.marketing?.mvScenes || []).map((scene, i) => (
                  <Card key={i} className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden group hover:border-primary/30 transition-all">
                    <CardContent className="p-6 flex gap-8">
                      <div className="w-24 bg-black/40 p-5 flex flex-col items-center justify-center gap-1 border border-white/5 rounded-2xl shrink-0 group-hover:bg-primary/5 transition-colors">
                        <Clock className="h-4 w-4 text-primary" />
                        <span className="text-[11px] font-black text-white">{scene.time}</span>
                        <span className="text-[8px] font-black text-slate-600 uppercase">Scene {i+1}</span>
                      </div>
                      <div className="flex-1 space-y-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                          <p className="text-[14px] font-black text-slate-200">{scene.scene}</p>
                        </div>
                        <div className="bg-black/20 p-5 rounded-xl text-[12px] text-slate-400 font-mono leading-relaxed border border-white/5 italic">
                          "{scene.promptKo}"
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {mvStage === 'result' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: "Main Thumbnail", en: project.data.marketing?.thumbnailPromptEn, icon: ImageIcon, color: "text-amber-400" },
                  { label: "Key Background", en: project.data.marketing?.backgroundPromptEn, icon: Palmtree, color: "text-emerald-400" },
                  { label: "Core Character", en: project.data.marketing?.characterPromptEn, icon: User, color: "text-blue-400" }
                ].map((item, idx) => (
                  <Card key={idx} className="bg-slate-950 border-white/5 rounded-2xl hover:border-primary/20 transition-all">
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className={`text-[9px] font-black uppercase tracking-widest flex items-center gap-2 ${item.color}`}><item.icon className="h-3.5 w-3.5" /> {item.label}</span>
                        <button onClick={() => copyToClipboard(item.en || '', `${item.label}`)} className="p-2 hover:bg-white/5 rounded-lg transition-all text-slate-500 hover:text-white"><Copy className="h-3.5 w-3.5" /></button>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 h-28 overflow-y-auto bg-black/20 p-4 rounded-xl border border-white/5 leading-relaxed scrollbar-hide">
                        {item.en || "프롬프트가 없습니다."}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="space-y-4">
                {(project.data.marketing?.mvScenes || []).map((scene, i) => (
                  <Card key={i} className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden hover:border-primary/30 transition-all">
                    <CardContent className="p-6 flex gap-8">
                      <div className="w-24 flex flex-col items-center justify-center gap-1 bg-black/20 p-5 rounded-2xl shrink-0 border border-white/5">
                        <span className="text-[12px] font-black text-primary">{scene.time}</span>
                        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Scene {i+1}</span>
                      </div>
                      <div className="flex-1 space-y-4">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <MonitorPlay className="h-4 w-4 text-indigo-400" />
                            <p className="text-[14px] font-black text-slate-200">{scene.scene}</p>
                          </div>
                          <Button variant="ghost" size="sm" onClick={() => copyToClipboard(scene.promptEn, `Scene ${i+1}`)} className="h-9 px-4 bg-white/5 hover:bg-primary hover:text-white rounded-lg text-[10px] font-black uppercase transition-all">Copy Prompt</Button>
                        </div>
                        <div className="bg-black/40 p-5 rounded-xl text-[12px] font-mono text-slate-400 border border-white/5 leading-relaxed">
                          {scene.promptEn}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="flex justify-center pt-8 border-t border-white/5">
                <Button onClick={() => setMvStage('setup')} variant="outline" className="h-14 px-16 rounded-2xl text-[11px] font-black uppercase gap-3 border-white/10 hover:bg-white/5 transition-all">
                  <RotateCcw className="h-4 w-4" /> 다시 설정하기
                </Button>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="srt">
          <Card className="bg-slate-950 border-white/5 rounded-3xl shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-8">
              <div className="flex items-center gap-3 border-b border-white/10 pb-5">
                <FileText className="h-5 w-5 text-indigo-500" />
                <span className="font-black text-sm uppercase tracking-widest text-white">SRT Subtitle Generator</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white/5 p-8 rounded-3xl border border-white/5">
                <div className="space-y-4">
                  <Label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">자막당 노출 시간 (초)</Label>
                  <Input type="number" value={srtSettings.displayDuration} onChange={(e) => handleUpdateSrtSettings({displayDuration: e.target.value})} className="h-12 bg-slate-900 border-white/10 rounded-xl text-lg font-black text-center text-white" />
                  <p className="text-[9px] text-slate-600 font-bold">※ 장면 간격({mvSettings.interval}초)의 2배 권장</p>
                </div>
                <div className="space-y-4">
                  <Label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">자막당 최대 줄 수</Label>
                  <Select value={srtSettings.linesPerSubtitle} onValueChange={(val) => handleUpdateSrtSettings({linesPerSubtitle: val})}>
                    <SelectTrigger className="h-12 bg-slate-900 border-white/10 rounded-xl text-sm font-black text-white px-6"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white">
                      {["1", "2", "3", "4", "5"].map(n => <SelectItem key={n} value={n} className="font-bold">{n}줄 묶기</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-center">
                <Button onClick={() => {
                  const rawLyrics = project.data.finalizedLyrics || project.data.sunoLyrics || '';
                  const lines = rawLyrics.split('\n').map(l => l.replace(/\[[^\]]*\]/g, '').trim()).filter(l => l.length > 0);
                  let srt = "";
                  let time = 0;
                  const dur = parseInt(srtSettings.displayDuration) || 16;
                  const step = parseInt(srtSettings.linesPerSubtitle) || 2;
                  
                  for (let i = 0; i < lines.length; i += step) {
                    const subLines = lines.slice(i, i + step);
                    const format = (s: number) => {
                      const h = Math.floor(s/3600); const m = Math.floor((s%3600)/60); const sc = s%60;
                      return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sc).padStart(2,'0')},000`;
                    };
                    srt += `${Math.floor(i/step)+1}\n${format(time)} --> ${format(time+dur)}\n${subLines.join('\n')}\n\n`;
                    time += dur;
                  }
                  setSrtContent(srt);
                  toast({ title: "SRT 생성 완료" });
                }} className="h-14 px-12 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl text-[11px] uppercase tracking-widest shadow-xl shadow-indigo-500/20">SRT 자막 즉시 생성</Button>
              </div>
              {srtContent && (
                <div className="space-y-4 pt-8 border-t border-white/10 animate-in fade-in duration-500">
                  <ScrollArea className="h-96 bg-black/40 border border-white/5 rounded-2xl p-8">
                    <pre className="text-[13px] font-mono text-slate-400 leading-relaxed">{srtContent}</pre>
                  </ScrollArea>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Button onClick={() => copyToClipboard(srtContent, "SRT")} variant="secondary" className="h-12 rounded-xl text-[10px] font-black uppercase tracking-widest">📋 전체 복사</Button>
                    <Button onClick={() => {
                      const blob = new Blob([srtContent], { type: 'text/plain;charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a'); a.href = url; a.download = `${project.title || 'subtitle'}.srt`; a.click();
                    }} variant="outline" className="h-12 rounded-xl text-[10px] font-black uppercase gap-3 border-white/10"><Apple className="h-4 w-4" /> 맥용 다운로드</Button>
                    <Button onClick={() => {
                      const blob = new Blob([srtContent.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a'); a.href = url; a.download = `${project.title || 'subtitle'}_win.srt`; a.click();
                    }} variant="outline" className="h-12 rounded-xl text-[10px] font-black uppercase gap-3 border-white/10"><Monitor className="h-4 w-4" /> 윈도우용 다운로드</Button>
                  </div>
                </div>
              )}
            </CardContent>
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
