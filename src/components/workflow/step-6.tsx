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
  RotateCcw
} from 'lucide-react';
import { generateMVScenes } from '@/ai/flows/generate-mv-scenes';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { storage } from '@/lib/storage';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MV_ERAS } from '@/lib/constants';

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
  const { toast } = useToast();

  const [mvSettings, setMvSettings] = useState(project.data.mvSettings || {
    durationMin: "3",
    durationSec: "52",
    interval: "8",
    era: "Modern",
    lighting: "Natural",
    mood: "Emotional",
  });

  const calculation = useMemo(() => {
    const min = Number(mvSettings.durationMin || 0);
    const sec = Number(mvSettings.durationSec || 0);
    const interval = Number(mvSettings.interval || 8);
    const totalSec = (min * 60) + sec;
    const baseScenes = Math.ceil(totalSec / interval);
    return {
      base: baseScenes,
      total: baseScenes + 3 // 썸네일, 배경, 인물 포함
    };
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
      
      if (!apiKey) {
        toast({ variant: "destructive", title: "API 키 누락", description: "관리자 메뉴에서 API 키를 먼저 설정해 주세요." });
        setMvLoading(false);
        return;
      }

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
      toast({ title: "MV 설계 완료", description: `총 ${result.scenes.length + 3}개의 고품질 프롬프트를 생성했습니다.` });
    } catch (error: any) {
      toast({ variant: "destructive", title: "생성 실패", description: error.message });
    } finally {
      setMvLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: "복사되었습니다." });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 text-left">
      <div className="flex flex-col gap-1 items-center text-center">
        <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-primary" /> Visual & Marketing
        </h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">뮤직비디오 설계 및 마케팅 자산 확정</p>
      </div>

      <Tabs defaultValue="mv" className="w-full">
        <div className="bg-slate-900/50 p-1 rounded-lg mb-6 border border-white/5 w-fit mx-auto">
          <TabsList className="bg-transparent border-none h-8 p-0 flex gap-1">
            <TabsTrigger value="mv" className="data-[state=active]:bg-primary px-6 rounded-md text-[9px] font-black uppercase tracking-widest">MV Prompts</TabsTrigger>
            <TabsTrigger value="youtube" className="data-[state=active]:bg-primary px-6 rounded-md text-[9px] font-black uppercase tracking-widest">Youtube Assets</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="mv" className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-4 bg-slate-950 border-white/5 rounded-xl shadow-2xl h-fit">
              <CardContent className="p-5 space-y-6">
                <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                  <MonitorPlay className="h-4 w-4 text-primary" />
                  <span className="font-black text-[10px] text-white uppercase tracking-widest">MV Configuration</span>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[8px] font-black text-slate-500 uppercase tracking-widest">노래 총 길이 (분:초)</Label>
                      <div className="flex items-center gap-1">
                        <Input type="number" value={mvSettings.durationMin} onChange={(e) => handleUpdateMvSettings({ durationMin: e.target.value })} className="h-9 bg-slate-900 border-none text-center rounded-lg text-xs font-bold" />
                        <span className="text-white/20">:</span>
                        <Input type="number" value={mvSettings.durationSec} onChange={(e) => handleUpdateMvSettings({ durationSec: e.target.value })} className="h-9 bg-slate-900 border-none text-center rounded-lg text-xs font-bold" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[8px] font-black text-slate-500 uppercase tracking-widest">장면 변경 간격 (초)</Label>
                      <Select value={mvSettings.interval} onValueChange={(val) => handleUpdateMvSettings({ interval: val })}>
                        <SelectTrigger className="h-9 bg-slate-900 border-none rounded-lg text-xs font-bold"><SelectValue /></SelectTrigger>
                        <SelectContent>{["2", "4", "6", "8", "10", "15"].map(s => <SelectItem key={s} value={s}>{s}s</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="p-4 bg-primary/10 rounded-xl border border-primary/20 flex flex-col gap-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">예상 생성 씬 수</span>
                      <span className="text-xl font-black text-primary">{calculation.total} <span className="text-[8px] opacity-60">IMG</span></span>
                    </div>
                    <p className="text-[8px] text-slate-500 leading-tight">식: ceil(총초 / 간격) + 3(썸네일, 배경, 인물)</p>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Era Style</Label>
                    <Select value={mvSettings.era} onValueChange={(val) => handleUpdateMvSettings({ era: val })}>
                      <SelectTrigger className="h-9 bg-slate-900 border-none rounded-lg text-xs font-bold"><SelectValue /></SelectTrigger>
                      <SelectContent>{MV_ERAS.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>

                <Button onClick={handleGenerateMV} disabled={mvLoading} className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-black rounded-xl gap-2 text-[10px] uppercase tracking-widest shadow-lg transition-all">
                  {mvLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  AI MV 프롬프트 생성 시작
                </Button>
              </CardContent>
            </Card>

            <div className="lg:col-span-8 space-y-4">
              {project.data.marketing?.thumbnailPromptEn && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    { label: "Thumbnail", en: project.data.marketing.thumbnailPromptEn, icon: ImageIcon, color: "text-amber-400", bg: "bg-amber-400/10" },
                    { label: "Background", en: project.data.marketing.backgroundPromptEn, icon: Palmtree, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                    { label: "Character", en: project.data.marketing.characterPromptEn, icon: User, color: "text-blue-400", bg: "bg-blue-400/10" }
                  ].map((item, idx) => (
                    <Card key={idx} className="bg-slate-900/30 border-white/5 rounded-xl group">
                      <CardContent className="p-4 space-y-3 text-left">
                        <div className="flex items-center justify-between">
                          <span className={`text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 ${item.color}`}>
                            <div className={`p-1 ${item.bg} rounded-md`}><item.icon className="h-3 w-3" /></div> {item.label}
                          </span>
                          <button onClick={() => copyToClipboard(item.en || '')} className="text-slate-500 hover:text-white transition-colors"><Copy className="h-3 w-3" /></button>
                        </div>
                        <div className="text-[9px] font-mono text-slate-400 leading-relaxed h-20 overflow-y-auto scrollbar-hide">{item.en}</div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                {(project.data.marketing?.mvScenes || []).map((scene, i) => (
                  <Card key={i} className="bg-slate-900/20 border-white/5 rounded-xl group hover:bg-slate-900/40 transition-all text-left">
                    <CardContent className="p-0 flex flex-col md:flex-row">
                      <div className="md:w-20 bg-black/20 p-4 flex flex-col items-center justify-center gap-1 border-r border-white/5">
                        <Clock className="h-3 w-3 text-primary" />
                        <span className="text-xs font-black text-white">{scene.time}</span>
                      </div>
                      <div className="flex-1 p-4 space-y-2">
                        <p className="text-[10px] font-black text-slate-200 tracking-tight">{scene.scene}</p>
                        <div className="bg-black/30 p-3 rounded-lg text-[9px] font-mono text-slate-500 relative border border-white/5">
                          <button onClick={() => copyToClipboard(scene.promptEn || '')} className="absolute top-2 right-2 p-1 bg-white/5 hover:bg-white/10 rounded-md opacity-0 group-hover:opacity-100 transition-all"><Copy className="h-3 w-3" /></button>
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

        <TabsContent value="youtube" className="animate-in fade-in duration-500">
          <Card className="bg-slate-950 border-white/5 rounded-xl shadow-2xl">
            <CardContent className="p-6 space-y-4 text-left">
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <Label className="text-[9px] font-black flex items-center gap-2 text-red-400 uppercase tracking-widest"><Youtube className="h-4 w-4" /> YouTube Marketing Copy</Label>
                <Button onClick={() => copyToClipboard(project.data.marketing?.youtubeDescription || '')} variant="secondary" size="sm" className="h-8 text-[9px] font-black uppercase tracking-widest rounded-lg">
                  <Copy className="h-3 w-3 mr-2" /> 복사하기
                </Button>
              </div>
              <Textarea value={project.data.marketing?.youtubeDescription || ''} readOnly className="min-h-[400px] bg-black/40 border-white/5 rounded-xl p-6 text-xs text-slate-400 leading-relaxed scrollbar-hide" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center gap-3 pt-6 border-t border-white/5">
        <Button variant="ghost" onClick={onPrev} className="h-10 px-8 rounded-lg font-black text-[10px] uppercase tracking-widest text-slate-500 hover:text-white transition-all">이전 단계</Button>
        <Button onClick={onRestart} variant="outline" className="h-10 px-8 rounded-lg font-black text-[10px] uppercase tracking-widest gap-2 border-primary/20 text-primary hover:bg-primary/5 transition-all">
          <RotateCcw className="h-3.5 w-3.5" /> 새 프로젝트 시작
        </Button>
      </div>
    </div>
  );
}
