
"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project, MVScene, MVCharacter } from '@/lib/types';
import { 
  Megaphone, 
  Copy, 
  ChevronLeft, 
  RefreshCw, 
  Sparkles, 
  Youtube, 
  Music2, 
  Hash, 
  Image as ImageIcon, 
  Video, 
  Subtitles, 
  Info,
  Bot,
  User,
  Clock,
  Layers,
  MapPin,
  Camera,
  Lightbulb,
  Loader2,
  Trash2,
  Plus
} from 'lucide-react';
import { generateMarketingMaterial } from '@/ai/flows/generate-marketing-material';
import { generateMVScenes } from '@/ai/flows/generate-mv-scenes';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { storage } from '@/lib/storage';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MV_ERAS, MV_COUNTRIES, MV_LOCATIONS, MV_LIGHTING, MV_CAMERA, MV_MOODS } from '@/lib/constants';

interface Step6Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onPrev: () => void;
  onRestart: () => void;
  aiModel: 'Gemini' | 'ChatGPT';
}

export function Step6({ project, onUpdate, onPrev, onRestart, aiModel }: Step6Props) {
  const [loading, setLoading] = useState(false);
  const [mvLoading, setMvLoading] = useState(false);
  const { toast } = useToast();

  const [mvSettings, setMvSettings] = useState(project.data.mvSettings || {
    durationMin: "3",
    durationSec: "30",
    interval: "8",
    era: "선택 안 함",
    country: "선택 안 함",
    locations: [],
    characterCount: "1",
    characters: [{ gender: "선택 안 함", age: "선택 안 함", race: "선택 안 함", style: "" }],
    lighting: "선택 안 함",
    cameraWork: "선택 안 함",
    mood: "선택 안 함",
    customSettings: ""
  });

  const totalSeconds = (parseInt(mvSettings.durationMin || "0") * 60) + parseInt(mvSettings.durationSec || "0");
  const expectedScenes = Math.ceil(totalSeconds / (parseInt(mvSettings.interval || "8") || 8));

  const handleUpdateMvSettings = (updates: Partial<typeof mvSettings>) => {
    const updated = { ...mvSettings, ...updates };
    setMvSettings(updated);
    onUpdate({ data: { ...project.data, mvSettings: updated } });
  };

  const handleToggleLocation = (loc: string) => {
    const current = mvSettings.locations || [];
    const updated = current.includes(loc) ? current.filter(l => l !== loc) : [...current, loc];
    handleUpdateMvSettings({ locations: updated });
  };

  const handleUpdateCharacter = (index: number, updates: Partial<MVCharacter>) => {
    const chars = [...(mvSettings.characters || [])];
    chars[index] = { ...chars[index], ...updates };
    handleUpdateMvSettings({ characters: chars });
  };

  const handleCharacterCountChange = (count: string) => {
    const num = parseInt(count);
    const chars = [...(mvSettings.characters || [])];
    if (chars.length < num) {
      for (let i = chars.length; i < num; i++) {
        chars.push({ gender: "선택 안 함", age: "선택 안 함", race: "선택 안 함", style: "" });
      }
    } else {
      chars.splice(num);
    }
    handleUpdateMvSettings({ characterCount: count, characters: chars });
  };

  const handleGenerateMarketing = async () => {
    setLoading(true);
    try {
      const keys = storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;

      const result = await generateMarketingMaterial({
        title: project.title,
        lyrics: project.data.finalizedLyrics || project.data.originalLyrics || '',
        style: project.data.finalizedStylePrompt || project.data.sunoStylePromptFull || '',
        apiKey,
        model: aiModel,
      });
      onUpdate({ data: { ...project.data, marketing: { ...(project.data.marketing || {}), ...result } } });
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
      const keys = storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;

      const result = await generateMVScenes({
        lyrics: project.data.finalizedLyrics || project.data.originalLyrics || '',
        stylePrompt: project.data.finalizedStylePrompt || project.data.sunoStylePromptFull || '',
        settings: mvSettings,
        apiKey,
        model: aiModel,
      });
      onUpdate({ data: { ...project.data, marketing: { ...(project.data.marketing || {}), mvScenes: result.scenes } } });
      toast({ title: "MV 프롬프트 생성 완료" });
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
    <div className="space-y-10 animate-in fade-in duration-500 pb-24 max-w-7xl mx-auto text-left">
      <div className="flex flex-col items-center gap-2 text-center mb-6">
        <h2 className="text-3xl font-black flex items-center gap-3">
          <Megaphone className="h-8 w-8 text-[#a855f7]" />
          6단계: 마케팅 자료 및 MV 설계
        </h2>
        <p className="text-muted-foreground font-bold">노래를 세상에 알리기 위한 마지막 준비 단계입니다.</p>
      </div>

      <Tabs defaultValue="mv" className="w-full">
        <TabsList className="bg-white/5 border border-white/5 p-1 h-auto flex gap-1 rounded-2xl mb-8 max-w-fit mx-auto">
          <TabsTrigger value="youtube" className="data-[state=active]:bg-[#a855f7] px-6 py-2.5 rounded-xl text-xs gap-2 font-black"><Youtube className="h-4 w-4" /> 유튜브/틱톡</TabsTrigger>
          <TabsTrigger value="mv" className="data-[state=active]:bg-[#a855f7] px-6 py-2.5 rounded-xl text-xs gap-2 font-black"><Video className="h-4 w-4" /> MV 프롬프트</TabsTrigger>
          <TabsTrigger value="etc" className="data-[state=active]:bg-[#a855f7] px-6 py-2.5 rounded-xl text-xs gap-2 font-black"><Subtitles className="h-4 w-4" /> 자막/기타</TabsTrigger>
        </TabsList>

        <TabsContent value="youtube" className="space-y-8 animate-in slide-in-from-bottom-4 duration-300">
          <div className="flex justify-end">
            <Button onClick={handleGenerateMarketing} disabled={loading} className="h-12 px-8 bg-[#6366f1] hover:bg-[#4f46e5] font-black rounded-xl gap-2 shadow-lg transition-all">
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              AI 마케팅 자료 생성
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="bg-[#0f172a] border-white/5 rounded-3xl overflow-hidden shadow-2xl">
              <CardContent className="p-8 space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-black flex items-center gap-2"><Youtube className="h-4 w-4 text-red-500" /> 유튜브 설명란</Label>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.youtubeDescription || '')} className="h-8 bg-white/5"><Copy className="h-3.5 w-3.5" /></Button>
                </div>
                <Textarea value={project.data.marketing?.youtubeDescription || ''} readOnly className="min-h-[300px] bg-black/40 border-none rounded-2xl text-xs leading-relaxed" />
              </CardContent>
            </Card>

            <div className="space-y-8">
              <Card className="bg-[#0f172a] border-white/5 rounded-3xl overflow-hidden shadow-2xl">
                <CardContent className="p-8 space-y-4">
                  <div className="flex justify-between items-center">
                    <Label className="text-sm font-black flex items-center gap-2"><Music2 className="h-4 w-4 text-pink-500" /> 틱톡 설명란</Label>
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.tiktokDescription || '')} className="h-8 bg-white/5"><Copy className="h-3.5 w-3.5" /></Button>
                  </div>
                  <Textarea value={project.data.marketing?.tiktokDescription || ''} readOnly className="min-h-[120px] bg-black/40 border-none rounded-2xl text-xs" />
                </CardContent>
              </Card>

              <Card className="bg-[#0f172a] border-white/5 rounded-3xl overflow-hidden shadow-2xl">
                <CardContent className="p-8 space-y-4">
                  <div className="flex justify-between items-center">
                    <Label className="text-sm font-black flex items-center gap-2"><Hash className="h-4 w-4 text-blue-500" /> 추천 해시태그</Label>
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.hashtags || '')} className="h-8 bg-white/5"><Copy className="h-3.5 w-3.5" /></Button>
                  </div>
                  <Textarea value={project.data.marketing?.hashtags || ''} readOnly className="min-h-[120px] bg-black/40 border-none rounded-2xl text-xs" />
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="mv" className="space-y-10 animate-in slide-in-from-bottom-4 duration-300">
          <Card className="bg-[#0f172a] border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl border-t-2 border-t-[#a855f7]/50">
            <CardContent className="p-10 space-y-12">
              <div className="flex items-center gap-3 border-b border-white/5 pb-6">
                <Video className="h-6 w-6 text-[#a855f7]" />
                <h3 className="text-xl font-black">뮤직비디오 설정</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="space-y-4">
                  <Label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest ml-1">노래 총 길이</Label>
                  <div className="flex items-center gap-3">
                    <Input value={mvSettings.durationMin} onChange={(e) => handleUpdateMvSettings({ durationMin: e.target.value })} className="h-12 bg-black/40 text-center font-bold" />
                    <span className="font-bold">:</span>
                    <Input value={mvSettings.durationSec} onChange={(e) => handleUpdateMvSettings({ durationSec: e.target.value })} className="h-12 bg-black/40 text-center font-bold" />
                  </div>
                </div>
                <div className="space-y-4">
                  <Label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest ml-1">씬 변경 간격 (초)</Label>
                  <Select value={mvSettings.interval} onValueChange={(val) => handleUpdateMvSettings({ interval: val })}>
                    <SelectTrigger className="h-12 bg-black/40 font-bold border-white/10 rounded-xl">
                      <SelectValue placeholder="간격 선택" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0f172a] border-white/10 text-white font-bold">
                      {["4", "6", "8", "10", "12"].map(s => <SelectItem key={s} value={s}>{s}초 (권장)</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-4">
                  <Label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest ml-1">예상 이미지 수</Label>
                  <div className="h-12 bg-white/5 rounded-xl flex items-center justify-center font-black text-[#a855f7] border border-[#a855f7]/20">
                    {expectedScenes}장
                  </div>
                </div>
              </div>

              <div className="space-y-8 pt-6 border-t border-white/5">
                <div className="flex items-center gap-3">
                  <Layers className="h-5 w-5 text-purple-400" />
                  <Label className="text-sm font-black uppercase tracking-wider">MV 상세 설정</Label>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[11px] font-black text-muted-foreground opacity-50 uppercase tracking-tighter">시대 배경</Label>
                    <Select value={mvSettings.era} onValueChange={(val) => handleUpdateMvSettings({ era: val })}>
                      <SelectTrigger className="h-11 bg-black/40 font-bold"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0f172a] text-white">
                        {MV_ERAS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[11px] font-black text-muted-foreground opacity-50 uppercase tracking-tighter">국가/지역</Label>
                    <Select value={mvSettings.country} onValueChange={(val) => handleUpdateMvSettings({ country: val })}>
                      <SelectTrigger className="h-11 bg-black/40 font-bold"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0f172a] text-white">
                        {MV_COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[11px] font-black text-muted-foreground opacity-50 uppercase tracking-tighter">인물 수</Label>
                    <Select value={mvSettings.characterCount} onValueChange={handleCharacterCountChange}>
                      <SelectTrigger className="h-11 bg-black/40 font-bold"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0f172a] text-white">
                        {["0", "1", "2", "3", "4", "5+"].map(n => <SelectItem key={n} value={n}>{n}명</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[11px] font-black text-muted-foreground opacity-50 uppercase tracking-tighter">조명 스타일</Label>
                    <Select value={mvSettings.lighting} onValueChange={(val) => handleUpdateMvSettings({ lighting: val })}>
                      <SelectTrigger className="h-11 bg-black/40 font-bold"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0f172a] text-white">
                        {MV_LIGHTING.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-[11px] font-black text-muted-foreground opacity-50 uppercase tracking-tighter flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" /> 장소 유형 (다중 선택 가능)
                  </Label>
                  <div className="flex flex-wrap gap-2 p-6 bg-black/20 rounded-2xl border border-white/5">
                    {MV_LOCATIONS.map(loc => (
                      <Badge 
                        key={loc} 
                        variant={mvSettings.locations?.includes(loc) ? "default" : "secondary"}
                        className={`cursor-pointer h-9 px-5 rounded-xl text-[11px] font-black transition-all ${mvSettings.locations?.includes(loc) ? 'bg-[#a855f7] text-white' : 'bg-white/5 hover:bg-white/10'}`}
                        onClick={() => handleToggleLocation(loc)}
                      >
                        {loc}
                      </Badge>
                    ))}
                  </div>
                </div>

                {parseInt(mvSettings.characterCount || "0") > 0 && (
                  <div className="space-y-6 pt-4">
                    <Label className="text-[11px] font-black text-muted-foreground opacity-50 uppercase tracking-tighter flex items-center gap-2">
                      <User className="h-3.5 w-3.5" /> 인물 상세 정보
                    </Label>
                    <div className="space-y-4">
                      {mvSettings.characters?.map((char, i) => (
                        <div key={i} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-6 bg-white/5 rounded-2xl border border-white/5 relative">
                          <Badge className="absolute -top-3 left-4 bg-[#a855f7]">인물 {i + 1}</Badge>
                          <div className="space-y-2 pt-2">
                            <Label className="text-[10px] font-black text-muted-foreground">성별</Label>
                            <Select value={char.gender} onValueChange={(val) => handleUpdateCharacter(i, { gender: val })}>
                              <SelectTrigger className="h-10 bg-black/20 text-xs font-bold"><SelectValue /></SelectTrigger>
                              <SelectContent className="bg-[#0f172a] text-white">
                                {["선택 안 함", "여성", "남성", "중성"].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2 pt-2">
                            <Label className="text-[10px] font-black text-muted-foreground">나이</Label>
                            <Select value={char.age} onValueChange={(val) => handleUpdateCharacter(i, { age: val })}>
                              <SelectTrigger className="h-10 bg-black/20 text-xs font-bold"><SelectValue /></SelectTrigger>
                              <SelectContent className="bg-[#0f172a] text-white">
                                {["선택 안 함", "어린이", "10대", "20대", "30대", "40대+", "노인"].map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2 pt-2">
                            <Label className="text-[10px] font-black text-muted-foreground">인종/외모</Label>
                            <Select value={char.race} onValueChange={(val) => handleUpdateCharacter(i, { race: val })}>
                              <SelectTrigger className="h-10 bg-black/20 text-xs font-bold"><SelectValue /></SelectTrigger>
                              <SelectContent className="bg-[#0f172a] text-white">
                                {["선택 안 함", "동양인", "서양인", "흑인", "혼혈"].map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2 pt-2">
                            <Label className="text-[10px] font-black text-muted-foreground">스타일/의상</Label>
                            <Input value={char.style} onChange={(e) => handleUpdateCharacter(i, { style: e.target.value })} placeholder="캐주얼, 화려한, 제복 등" className="h-10 bg-black/20 text-xs font-bold" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-4 pt-4">
                  <Label className="text-[11px] font-black text-muted-foreground opacity-50 uppercase tracking-tighter">기타 추가 설정 (수기 작성)</Label>
                  <Textarea 
                    value={mvSettings.customSettings} 
                    onChange={(e) => handleUpdateMvSettings({ customSettings: e.target.value })}
                    placeholder="특별한 연출 분위기, 색감, 특정 소품 등을 자유롭게 기술하세요." 
                    className="h-24 bg-black/40 border-white/10 rounded-2xl text-xs font-bold p-4"
                  />
                </div>
              </div>

              <div className="pt-6">
                <Button onClick={handleGenerateMV} disabled={mvLoading} className="w-full h-16 bg-[#a855f7] hover:bg-[#9333ea] text-white font-black text-lg rounded-2xl shadow-xl shadow-purple-500/20 gap-3 transition-all hover:scale-[1.01]">
                  {mvLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Video className="h-6 w-6" />}
                  🎬 씬별 MV 프롬프트 생성 시작
                </Button>
              </div>
            </CardContent>
          </Card>

          {project.data.marketing?.mvScenes && project.data.marketing.mvScenes.length > 0 && (
            <div className="space-y-8 animate-in slide-in-from-top-8 duration-500">
              <div className="flex items-center gap-3 border-l-4 border-[#a855f7] pl-4">
                <Layers className="h-6 w-6 text-[#a855f7]" />
                <h3 className="text-xl font-black">생성된 씬별 상세 개요</h3>
              </div>
              <div className="grid grid-cols-1 gap-6">
                {project.data.marketing.mvScenes.map((scene, i) => (
                  <Card key={i} className="bg-[#0f172a] border-white/5 rounded-3xl overflow-hidden shadow-xl group hover:border-[#a855f7]/30 transition-all">
                    <CardContent className="p-0">
                      <div className="flex flex-col md:flex-row">
                        <div className="md:w-48 bg-[#a855f7]/10 p-6 flex flex-col items-center justify-center gap-2 border-r border-white/5">
                          <Clock className="h-5 w-5 text-[#a855f7]" />
                          <span className="text-xl font-black text-white">{scene.time}</span>
                          <Badge variant="outline" className="text-[10px] border-[#a855f7]/30">Scene {i + 1}</Badge>
                        </div>
                        <div className="flex-1 p-8 space-y-6">
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <Label className="text-xs font-black text-muted-foreground uppercase flex items-center gap-2"><Sparkles className="h-3.5 w-3.5 text-yellow-400" /> 장면 설명</Label>
                            </div>
                            <p className="text-sm font-bold leading-relaxed">{scene.scene}</p>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <div className="flex justify-between items-center">
                                <Label className="text-[11px] font-black text-muted-foreground opacity-50 uppercase">Midjourney Prompt (EN)</Label>
                                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(scene.prompt)} className="h-7 w-7 p-0 bg-white/5 hover:bg-[#a855f7]"><Copy className="h-3.5 w-3.5" /></Button>
                              </div>
                              <Textarea value={scene.prompt} readOnly className="h-28 bg-black/40 border-none rounded-xl text-[11px] font-mono scrollbar-hide" />
                            </div>
                            <div className="space-y-2">
                              <div className="flex justify-between items-center">
                                <Label className="text-[11px] font-black text-muted-foreground opacity-50 uppercase">프롬프트 한글 해석</Label>
                                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(scene.promptKo)} className="h-7 w-7 p-0 bg-white/5"><Copy className="h-3.5 w-3.5" /></Button>
                              </div>
                              <Textarea value={scene.promptKo} readOnly className="h-28 bg-black/40 border-none rounded-xl text-[11px] font-bold scrollbar-hide" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="etc" className="space-y-8 animate-in slide-in-from-bottom-4 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="bg-[#0f172a] border-white/5 rounded-3xl overflow-hidden shadow-2xl">
              <CardContent className="p-8 space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-black flex items-center gap-2"><Subtitles className="h-4 w-4 text-indigo-400" /> SRT 스타일 자막</Label>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.srtSubtitles || '')} className="h-8 bg-white/5"><Copy className="h-3.5 w-3.5" /></Button>
                </div>
                <Textarea value={project.data.marketing?.srtSubtitles || ''} readOnly className="min-h-[400px] bg-black/40 border-none rounded-2xl text-xs font-mono" />
              </CardContent>
            </Card>

            <Card className="bg-[#0f172a] border-white/5 rounded-3xl overflow-hidden shadow-2xl">
              <CardContent className="p-8 space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-black flex items-center gap-2"><Info className="h-4 w-4 text-emerald-400" /> 플랫폼별 업로드 가이드</Label>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.uploadGuide || '')} className="h-8 bg-white/5"><Copy className="h-3.5 w-3.5" /></Button>
                </div>
                <Textarea value={project.data.marketing?.uploadGuide || ''} readOnly className="min-h-[400px] bg-black/40 border-none rounded-2xl text-xs leading-relaxed" />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center gap-4 mt-12 border-t border-white/5 pt-12">
        <Button variant="outline" onClick={onPrev} className="h-14 px-10 rounded-2xl bg-white/5 font-black border-white/10 hover:bg-white/10 transition-all">이전 단계</Button>
        <Button onClick={onRestart} className="h-14 px-20 rounded-2xl bg-[#6366f1] hover:bg-[#4f46e5] text-white font-black text-lg gap-2 shadow-xl shadow-blue-500/20 transition-all">
          <RefreshCw className="h-5 w-5" /> 새 프로젝트 시작하기
        </Button>
      </div>
    </div>
  );
}
