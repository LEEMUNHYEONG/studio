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
  Wand2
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
  const [loading, setLoading] = useState(false);
  const [mvLoading, setMvLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("youtube");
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
    linesPerSubtitle: project.data.srtSettings?.linesPerSubtitle || "2"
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

  const handleGenerateMV = async () => {
    setMvLoading(true);
    try {
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;
      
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
      toast({ variant: "destructive", title: "생성 실패", description: error.message });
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
            {["youtube", "tiktok", "hashtags", "thumbnails", "mv", "srt", "upload"].map((tab) => (
              <TabsTrigger 
                key={tab} 
                value={tab} 
                className="data-[state=active]:bg-primary px-4 rounded-lg text-[9px] font-black uppercase tracking-widest"
              >
                {tab === "youtube" ? "유튜브" : tab === "tiktok" ? "틱톡" : tab === "hashtags" ? "해시태그" : tab === "thumbnails" ? "썸네일" : tab === "mv" ? "MV 프롬프트" : tab === "srt" ? "SRT 자막" : "가이드"}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="mv">
          {mvStage === 'setup' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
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
                          className="h-14 flex-1 bg-slate-900 border-white/10 text-center rounded-2xl text-2xl font-black text-white focus:ring-primary/50" 
                        />
                        <span className="text-white/20 text-2xl font-black">:</span>
                        <Input 
                          type="number" 
                          value={mvSettings.durationSec} 
                          onChange={(e) => handleUpdateMvSettings({ durationSec: e.target.value })} 
                          className="h-14 flex-1 bg-slate-900 border-white/10 text-center rounded-2xl text-2xl font-black text-white focus:ring-primary/50" 
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <Label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">장면 간격 (초)</Label>
                      <Select value={mvSettings.interval} onValueChange={(val) => handleUpdateMvSettings({ interval: val })}>
                        <SelectTrigger className="h-14 bg-slate-900 border-white/10 rounded-2xl text-sm font-black text-white px-6">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10 text-white">
                          {["2", "4", "6", "8", "10", "15"].map(s => <SelectItem key={s} value={s} className="font-bold">{s}초 {s === "8" && "(권장)"}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="p-10 bg-primary/5 rounded-3xl border border-primary/10 flex flex-col items-center gap-4 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform"><ImageIcon className="h-32 w-32" /></div>
                    <div className="flex justify-between items-center w-full max-w-lg">
                      <span className="text-sm font-black text-slate-400 uppercase tracking-widest">예상 이미지 총합</span>
                      <span className="text-5xl font-black text-primary drop-shadow-[0_0_20px_rgba(168,85,247,0.5)]">{calculation.total} <span className="text-base opacity-60 font-bold">장</span></span>
                    </div>
                    <p className="text-[12px] text-slate-500 font-bold">가사 기반 씬({calculation.base}) + 핵심 이미지 3종</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-950 border-white/5 rounded-3xl p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">시대 설정</Label>
                    <Select value={mvSettings.era} onValueChange={(val) => handleUpdateMvSettings({ era: val })}>
                      <SelectTrigger className="h-11 bg-slate-900 border-none text-[12px] font-bold rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white">{MV_ERAS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">국가/지역</Label>
                    <Select value={mvSettings.country} onValueChange={(val) => handleUpdateMvSettings({ country: val })}>
                      <SelectTrigger className="h-11 bg-slate-900 border-none text-[12px] font-bold rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white">{MV_COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">인물 수</Label>
                    <Input type="number" value={mvSettings.characterCount} onChange={(e) => handleUpdateMvSettings({ characterCount: e.target.value })} className="h-11 bg-slate-900 border-none text-[12px] font-black text-center rounded-xl" />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">기타 상세 설정</Label>
                  <Textarea value={mvSettings.customSettings} onChange={(e) => handleUpdateMvSettings({ customSettings: e.target.value })} className="h-28 bg-slate-900 border-none text-xs rounded-2xl p-5 leading-relaxed scrollbar-hide" placeholder="추가 요청 사항을 입력하세요..." />
                </div>

                <div className="pt-6">
                  <Button 
                    onClick={handleGenerateMV} 
                    disabled={mvLoading} 
                    className="w-full h-16 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl gap-4 text-sm uppercase tracking-widest shadow-2xl transition-all"
                  >
                    {mvLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Sparkles className="h-6 w-6" />}
                    MV 프롬프트 생성 시작
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {mvStage === 'overview' && (
            <div className="space-y-6 animate-in slide-in-from-right duration-500">
              <div className="flex justify-between items-center bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2"><Wand2 className="h-4 w-4" /> AI Generated Scenes</h3>
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => setMvStage('setup')} className="h-9 px-4 text-[10px] font-black uppercase">재설정</Button>
                  <Button onClick={() => setMvStage('result')} className="h-9 px-6 bg-primary text-white text-[10px] font-black uppercase rounded-lg">확정 완료</Button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {(project.data.marketing?.mvScenes || []).map((scene, i) => (
                  <Card key={i} className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden">
                    <CardContent className="p-6 flex gap-6">
                      <div className="w-20 bg-black/40 p-4 flex flex-col items-center justify-center gap-1 border border-white/5 rounded-xl shrink-0">
                        <Clock className="h-3 w-3 text-primary" />
                        <span className="text-[10px] font-black text-white">{scene.time}</span>
                      </div>
                      <div className="flex-1 space-y-3">
                        <p className="text-[13px] font-bold text-slate-200">{scene.scene}</p>
                        <div className="bg-black/20 p-4 rounded-lg text-[11px] text-slate-400 font-mono leading-relaxed">{scene.promptEn}</div>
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
                  { label: "Thumbnail", en: project.data.marketing?.thumbnailPromptEn, icon: ImageIcon },
                  { label: "Background", en: project.data.marketing?.backgroundPromptEn, icon: Palmtree },
                  { label: "Character", en: project.data.marketing?.characterPromptEn, icon: User }
                ].map((item, idx) => (
                  <Card key={idx} className="bg-slate-950 border-white/5 rounded-2xl">
                    <CardContent className="p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black uppercase tracking-widest flex items-center gap-2 text-primary"><item.icon className="h-3.5 w-3.5" /> {item.label}</span>
                        <button onClick={() => copyToClipboard(item.en || '', `${item.label}`)} className="p-2 hover:bg-white/5 rounded-lg transition-all"><Copy className="h-3.5 w-3.5" /></button>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 h-24 overflow-y-auto bg-black/20 p-3 rounded-lg border border-white/5">{item.en}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="space-y-4">
                {(project.data.marketing?.mvScenes || []).map((scene, i) => (
                  <Card key={i} className="bg-slate-950 border-white/5 rounded-2xl">
                    <CardContent className="p-6 flex gap-6">
                      <div className="w-20 flex flex-col items-center justify-center gap-1 bg-black/20 p-4 rounded-xl shrink-0">
                        <span className="text-[10px] font-black text-primary">{scene.time}</span>
                        <span className="text-[8px] font-black text-slate-600 uppercase">Scene {i+1}</span>
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="flex justify-between items-center">
                          <p className="text-[13px] font-bold text-slate-200">{scene.scene}</p>
                          <Button variant="ghost" size="sm" onClick={() => copyToClipboard(scene.promptEn, `Scene ${i+1}`)} className="h-8 bg-white/5 text-[10px] font-black uppercase">Copy Prompt</Button>
                        </div>
                        <div className="bg-black/40 p-4 rounded-xl text-[11px] font-mono text-slate-400 border border-white/5">{scene.promptEn}</div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="flex justify-center pt-6">
                <Button onClick={() => setMvStage('setup')} variant="outline" className="h-12 px-12 rounded-xl text-[11px] font-black uppercase gap-2">
                  <RotateCcw className="h-4 w-4" /> 재생성하기
                </Button>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="srt">
          <Card className="bg-slate-950 border-white/5 rounded-2xl shadow-2xl">
            <CardContent className="p-8 space-y-8">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <FileText className="h-5 w-5 text-indigo-500" />
                <span className="font-black text-xs uppercase tracking-widest text-white">SRT Subtitle Generator</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white/5 p-6 rounded-2xl border border-white/5">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">자막 표시 시간 (초)</Label>
                  <Input type="number" value={srtSettings.displayDuration} onChange={(e) => setSrtSettings({...srtSettings, displayDuration: e.target.value})} className="h-11 bg-slate-900 border-white/5 rounded-xl text-sm font-bold" />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">자막당 줄 수</Label>
                  <Select value={srtSettings.linesPerSubtitle} onValueChange={(val) => setSrtSettings({...srtSettings, linesPerSubtitle: val})}>
                    <SelectTrigger className="h-11 bg-slate-900 border-white/5 rounded-xl text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white">
                      {[1, 2, 3, 4, 5].map(n => <SelectItem key={n} value={String(n)}>{n}줄</SelectItem>)}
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
                  const dur = parseInt(srtSettings.displayDuration);
                  const step = parseInt(srtSettings.linesPerSubtitle);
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
                }} className="h-12 px-12 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl text-[11px] uppercase">SRT 자막 생성하기</Button>
              </div>
              {srtContent && (
                <div className="space-y-4 pt-6 border-t border-white/10">
                  <ScrollArea className="h-80 bg-black/40 border border-white/5 rounded-xl p-6">
                    <pre className="text-[12px] font-mono text-slate-400 leading-relaxed">{srtContent}</pre>
                  </ScrollArea>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Button onClick={() => copyToClipboard(srtContent, "SRT")} variant="secondary" className="h-11 rounded-xl text-[10px] font-black uppercase">복사</Button>
                    <Button onClick={() => {
                      const blob = new Blob([srtContent], { type: 'text/plain;charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a'); a.href = url; a.download = `${project.title || 'subtitle'}.srt`; a.click();
                    }} variant="outline" className="h-11 rounded-xl text-[10px] font-black uppercase gap-2"><Apple className="h-4 w-4" /> 맥용 다운로드</Button>
                    <Button onClick={() => {
                      const blob = new Blob([srtContent.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a'); a.href = url; a.download = `${project.title || 'subtitle'}_win.srt`; a.click();
                    }} variant="outline" className="h-11 rounded-xl text-[10px] font-black uppercase gap-2"><Monitor className="h-4 w-4" /> 윈도우용 다운로드</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center gap-4 mt-12 border-t border-white/5 pt-8">
        <Button variant="ghost" onClick={onPrev} className="h-12 px-10 rounded-xl font-black text-[11px] uppercase text-slate-500 hover:text-white">이전 단계</Button>
        <Button onClick={onRestart} variant="outline" className="h-12 px-12 rounded-xl font-black text-[11px] uppercase gap-3 border-primary/20 text-primary hover:bg-primary/5">
          <RotateCcw className="h-4 w-4" /> 새로운 프로젝트 시작
        </Button>
      </div>
    </div>
  );
}
