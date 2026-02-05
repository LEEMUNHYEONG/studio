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
  AlertCircle,
  Monitor,
  Apple,
  Languages,
  CheckCircle2
} from 'lucide-react';
import { generateMVScenes } from '@/ai/flows/generate-mv-scenes';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { storage } from '@/lib/storage';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MV_ERAS, MV_LIGHTING, MV_CAMERA, MV_MOODS, MV_COUNTRIES } from '@/lib/constants';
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
  const [mvStage, setMvStage] = useState<'setup' | 'overview'>(
    project.data.marketing?.mvScenes && project.data.marketing.mvScenes.length > 0 ? 'overview' : 'setup'
  );
  const [srtContent, setSrtContent] = useState<string>(project.data.marketing?.srtSubtitles || "");
  const { toast } = useToast();

  const [mvSettings, setMvSettings] = useState({
    durationMin: project.data.mvSettings?.durationMin || "3",
    durationSec: project.data.mvSettings?.durationSec || "52",
    interval: project.data.mvSettings?.interval || "8",
    era: project.data.mvSettings?.era || "현대 (현재)",
    country: project.data.mvSettings?.country || "한국",
    lighting: project.data.mvSettings?.lighting || "자연광 (Natural)",
    cameraWork: project.data.mvSettings?.cameraWork || "시네마틱",
    mood: project.data.mvSettings?.mood || "감성적인",
    customSettings: project.data.mvSettings?.customSettings || "",
    characterCount: project.data.mvSettings?.characterCount || "1",
  });

  const calculation = useMemo(() => {
    const min = parseInt(mvSettings.durationMin) || 0;
    const sec = parseInt(mvSettings.durationSec) || 0;
    const interval = parseInt(mvSettings.interval) || 8;
    const totalSec = (min * 60) + sec;
    const baseScenes = Math.ceil(totalSec / interval);
    return { totalSeconds: totalSec, base: baseScenes, total: baseScenes + 3 };
  }, [mvSettings.durationMin, mvSettings.durationSec, mvSettings.interval]);

  const handleGenerateMV = async () => {
    setMvLoading(true);
    try {
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = keys.gemini || keys.openai; 
      if (!apiKey) throw new Error("API 키를 먼저 설정해 주세요.");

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
      toast({ title: "생성 완료", description: `${result.scenes.length + 3}개의 프롬프트가 준비되었습니다.` });
    } catch (error: any) {
      toast({ variant: "destructive", title: "생성 실패", description: error.message });
    } finally {
      setMvLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: `${label} 복사 완료` });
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
            {["mv", "srt", "youtube"].map((tab) => (
              <TabsTrigger 
                key={tab} 
                value={tab} 
                className="data-[state=active]:bg-primary px-6 rounded-lg text-[9px] font-black uppercase tracking-widest"
              >
                {tab === "mv" ? "MV 프롬프트" : tab === "srt" ? "SRT 자막" : "유튜브/마케팅"}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="mv">
          {mvStage === 'setup' ? (
            <div className="space-y-6">
              <Card className="bg-slate-950 border-white/5 rounded-3xl shadow-2xl overflow-hidden border-t-primary/20 border-t-2">
                <CardContent className="p-8 space-y-10">
                  <div className="flex items-center justify-between border-b border-white/5 pb-5">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-xl"><Settings className="h-5 w-5 text-primary" /></div>
                      <span className="font-black text-sm text-white uppercase tracking-widest">MV Configuration</span>
                    </div>
                    <div className="flex items-center gap-2 text-amber-500">
                      <AlertCircle className="h-4 w-4" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Powered by Gemini 2.0 Flash</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-4">
                      <Label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">노래 총 길이 (분:초)</Label>
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <Input 
                            type="number" 
                            value={mvSettings.durationMin} 
                            onChange={(e) => setMvSettings({...mvSettings, durationMin: e.target.value})} 
                            className="h-14 bg-slate-900 border-white/10 text-center rounded-2xl text-2xl font-black text-white" 
                          />
                        </div>
                        <span className="text-white/20 text-2xl font-black">:</span>
                        <div className="flex-1">
                          <Input 
                            type="number" 
                            value={mvSettings.durationSec} 
                            onChange={(e) => setMvSettings({...mvSettings, durationSec: e.target.value})} 
                            className="h-14 bg-slate-900 border-white/10 text-center rounded-2xl text-2xl font-black text-white" 
                          />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <Label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">장면 간격 (초)</Label>
                      <Select value={mvSettings.interval} onValueChange={(val) => setMvSettings({...mvSettings, interval: val})}>
                        <SelectTrigger className="h-14 bg-slate-900 border-white/10 rounded-2xl text-sm font-black text-white px-6">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10 text-white">
                          {["4", "6", "8", "10", "12"].map(s => <SelectItem key={s} value={s} className="font-bold">{s}초</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="p-10 bg-primary/5 rounded-3xl border border-primary/10 flex flex-col items-center gap-4 relative overflow-hidden group">
                    <div className="flex justify-between items-center w-full max-w-xl">
                      <span className="text-sm font-black text-slate-400 uppercase tracking-widest">예상 이미지 생성 총합</span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-6xl font-black text-primary drop-shadow-[0_0_20px_rgba(168,85,247,0.5)]">{calculation.total}</span>
                        <span className="text-xl text-primary/60 font-black uppercase">Images</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">가사 동기화 {calculation.base}개 + 핵심 에셋 3개</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-950 border-white/5 rounded-3xl p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">시대</Label>
                    <Select value={mvSettings.era} onValueChange={(val) => setMvSettings({...mvSettings, era: val})}>
                      <SelectTrigger className="h-11 bg-slate-900 border-none text-[12px] font-bold rounded-xl text-slate-200"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white">{MV_ERAS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">국가</Label>
                    <Select value={mvSettings.country} onValueChange={(val) => setMvSettings({...mvSettings, country: val})}>
                      <SelectTrigger className="h-11 bg-slate-900 border-none text-[12px] font-bold rounded-xl text-slate-200"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10 text-white">{MV_COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">등장 인물 수</Label>
                    <Input type="number" value={mvSettings.characterCount} onChange={(e) => setMvSettings({...mvSettings, characterCount: e.target.value})} className="h-11 bg-slate-900 border-none text-[12px] font-black text-center rounded-xl text-slate-200" />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">기타 상세 비주얼 설정</Label>
                  <Textarea 
                    value={mvSettings.customSettings} 
                    onChange={(e) => setMvSettings({...mvSettings, customSettings: e.target.value})} 
                    className="h-32 bg-slate-900 border-none text-[13px] rounded-2xl p-6 leading-relaxed scrollbar-hide text-slate-300" 
                    placeholder="인물 외모, 특정 오브제 등 상세 정보를 입력하세요..." 
                  />
                </div>

                <div className="pt-6 border-t border-white/5">
                  <Button 
                    onClick={handleGenerateMV} 
                    disabled={mvLoading} 
                    className="w-full h-20 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl gap-4 text-base uppercase tracking-widest shadow-2xl transition-all"
                  >
                    {mvLoading ? (
                      <div className="flex items-center gap-4">
                        <Loader2 className="h-7 w-7 animate-spin" />
                        <span>대규모 AI 데이터 생성 중 (최대 5분 소요)...</span>
                      </div>
                    ) : (
                      <>
                        <Sparkles className="h-6 w-6" />
                        MV 프롬프트 생성 시작 ({calculation.total} Images)
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: "Thumbnail", en: project.data.marketing?.thumbnailPromptEn, ko: project.data.marketing?.thumbnailPromptKo, icon: ImageIcon },
                  { label: "Background", en: project.data.marketing?.backgroundPromptEn, ko: project.data.marketing?.backgroundPromptKo, icon: Palmtree },
                  { label: "Character", en: project.data.marketing?.characterPromptEn, ko: project.data.marketing?.characterPromptKo, icon: User }
                ].map((item, idx) => (
                  <Card key={idx} className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden group">
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black uppercase tracking-widest flex items-center gap-2 text-primary"><item.icon className="h-3.5 w-3.5" /> {item.label}</span>
                        <button onClick={() => copyToClipboard(item.en || '', item.label)} className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white"><Copy className="h-3.5 w-3.5" /></button>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 bg-black/20 p-3 rounded-xl border border-white/5 h-24 overflow-y-auto scrollbar-hide">{item.en}</div>
                      <div className="text-[10px] text-slate-500 bg-white/5 p-3 rounded-xl italic leading-relaxed"><Languages className="h-3 w-3 inline mr-1" /> {item.ko}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="flex justify-between items-center bg-slate-900/50 p-5 rounded-2xl border border-white/5">
                <span className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> {project.data.marketing?.mvScenes?.length} Scenes Generated</span>
                <Button onClick={() => setMvStage('setup')} variant="ghost" className="h-10 px-5 text-[10px] font-black uppercase text-slate-400 hover:text-white gap-2"><RotateCcw className="h-3 w-3" /> 다시 설정</Button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {(project.data.marketing?.mvScenes || []).map((scene, i) => (
                  <Card key={i} className="bg-slate-950 border-white/5 rounded-2xl overflow-hidden group">
                    <CardContent className="p-6 flex gap-8">
                      <div className="w-20 flex flex-col items-center justify-center bg-black/20 rounded-2xl border border-white/5">
                        <span className="text-[12px] font-black text-primary">{scene.time}</span>
                        <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Scene {i+1}</span>
                      </div>
                      <div className="flex-1 space-y-4">
                        <div className="flex justify-between items-center border-b border-white/5 pb-3">
                          <span className="text-[14px] font-black text-slate-200">{scene.scene}</span>
                          <Button variant="ghost" size="sm" onClick={() => copyToClipboard(scene.promptEn, "Scene")} className="h-9 px-4 bg-white/5 text-[10px] font-black uppercase">Copy Prompt</Button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-black/40 p-4 rounded-xl text-[11px] font-mono text-slate-400 border border-white/5">{scene.promptEn}</div>
                          <div className="bg-primary/5 p-4 rounded-xl text-[11px] text-slate-300 border border-primary/10 italic">{scene.promptKo}</div>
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
              <Button onClick={() => {
                const rawLyrics = project.data.finalizedLyrics || project.data.sunoLyrics || '';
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
                toast({ title: "SRT 생성 완료" });
              }} className="h-14 px-12 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl text-[11px] uppercase tracking-widest shadow-xl">SRT 자막 즉시 생성</Button>
            </div>
            {srtContent && (
              <div className="space-y-4">
                <ScrollArea className="h-96 bg-black/40 border border-white/5 rounded-2xl p-8">
                  <pre className="text-[13px] font-mono text-slate-400 leading-relaxed">{srtContent}</pre>
                </ScrollArea>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button onClick={() => copyToClipboard(srtContent, "SRT")} variant="secondary" className="h-12 rounded-xl text-[10px] font-black uppercase tracking-widest">📋 전체 복사</Button>
                  <Button onClick={() => {
                    const blob = new Blob([srtContent], { type: 'text/plain;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a'); a.href = url; a.download = `${project.title || 'subtitle'}.srt`; a.click();
                  }} variant="outline" className="h-12 rounded-xl text-[10px] font-black uppercase gap-3 border-white/10"><Apple className="h-4 w-4" /> 맥용 다운로드</Button>
                </div>
              </div>
            )}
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
