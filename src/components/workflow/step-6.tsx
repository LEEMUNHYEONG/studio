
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
  Video, 
  Subtitles, 
  Bot,
  Clock,
  Layers,
  MapPin,
  Loader2,
  Save,
  CheckCircle2,
  Info,
  ChevronRight,
  MonitorPlay,
  Image as ImageIcon,
  User,
  Palmtree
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
    era: "현대 (현재)",
    country: "한국",
    locations: [],
    characterCount: "1",
    characters: [{ gender: "여성", age: "20대", race: "동양인", style: "캐주얼" }],
    lighting: "자연광 (Natural)",
    cameraWork: "시네마틱",
    mood: "감성적인",
    customSettings: ""
  });

  // 씬 계산 로직: (총 시간 / 간격) + 3 (썸네일, 배경, 인물)
  const totalSeconds = (parseInt(mvSettings.durationMin || "0") * 60) + parseInt(mvSettings.durationSec || "0");
  const baseScenes = Math.ceil(totalSeconds / (parseInt(mvSettings.interval || "8") || 8));
  const totalExpectedScenes = baseScenes + 3;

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
    const num = parseInt(count) || 0;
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
      toast({ title: "MV 씬 설계 완료", description: `영상 길이에 맞춘 ${result.scenes.length}개의 타임라인과 핵심 프롬프트 3종이 생성되었습니다.` });
    } catch (error: any) {
      toast({ variant: "destructive", title: "생성 실패", description: error.message || "서버 응답 오류가 발생했습니다. 잠시 후 다시 시도하세요." });
    } finally {
      setMvLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: "클립보드에 복사되었습니다." });
  };

  const subTabs = [
    { id: 'youtube', label: '유튜브 설명란', icon: Youtube },
    { id: 'tiktok', label: '틱톡 설명란', icon: Music2 },
    { id: 'hashtags', label: '해시태그', icon: Hash },
    { id: 'thumbnails', label: '썸네일 문구', icon: Layers },
    { id: 'mv', label: 'MV 프롬프트', icon: Video },
    { id: 'srt', label: 'SRT 자막', icon: Subtitles },
    { id: 'guide', label: '업로드 가이드', icon: Info },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-24 max-w-7xl mx-auto text-left">
      <div className="flex flex-col items-center gap-2 text-center mb-6">
        <h2 className="text-3xl font-black flex items-center gap-3">
          <Megaphone className="h-8 w-8 text-[#a855f7]" />
          6단계: 마케팅 자료 생성
        </h2>
        <p className="text-muted-foreground font-bold">곡의 가치와 비주얼을 극대화하는 마케팅 에이전트</p>
      </div>

      <Tabs defaultValue="youtube" className="w-full">
        <div className="flex justify-between items-center bg-white/5 p-1.5 rounded-[2rem] mb-10 border border-white/5 backdrop-blur-md sticky top-0 z-10">
          <TabsList className="bg-transparent border-none flex gap-1 h-auto p-0 overflow-x-auto scrollbar-hide">
            {subTabs.map(tab => (
              <TabsTrigger 
                key={tab.id} 
                value={tab.id} 
                className="data-[state=active]:bg-[#a855f7] data-[state=active]:text-white px-6 py-3 rounded-full text-[13px] font-black transition-all whitespace-nowrap"
              >
                <tab.icon className="h-4 w-4 mr-2" />
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="flex gap-2 pr-2">
            <Button onClick={() => onUpdate({})} className="bg-[#22c55e] hover:bg-[#16a34a] text-white h-11 px-6 rounded-full font-black gap-2 shadow-lg shadow-emerald-500/20">
              <Save className="h-4 w-4" /> 현재 상태 저장
            </Button>
          </div>
        </div>

        <TabsContent value="youtube" className="space-y-6">
          <div className="flex justify-end">
            <Button onClick={handleGenerateMarketing} disabled={loading} className="bg-[#6366f1] hover:bg-[#4f46e5] h-14 px-10 font-black rounded-2xl shadow-xl gap-3">
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />} AI 마케팅 에셋 생성
            </Button>
          </div>
          <Card className="bg-[#0f172a] border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
            <CardContent className="p-12 space-y-6">
              <div className="flex justify-between items-center border-b border-white/5 pb-6">
                <Label className="text-xl font-black flex items-center gap-3 text-red-400"><Youtube className="h-6 w-6" /> 유튜브 상세 설명란</Label>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.youtubeDescription || '')} className="h-10 px-4 bg-white/5 hover:bg-white/10 rounded-xl font-bold">내용 복사</Button>
              </div>
              <Textarea value={project.data.marketing?.youtubeDescription || ''} readOnly className="min-h-[450px] bg-black/40 border-none rounded-[1.5rem] text-base leading-relaxed p-10 font-medium" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mv" className="space-y-10">
          <Card className="bg-[#0f172a] border-white/5 rounded-[3rem] overflow-hidden shadow-2xl border-t-4 border-t-[#a855f7]">
            <CardContent className="p-12 space-y-12">
              <div className="flex items-center justify-between border-b border-white/5 pb-8">
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-[#a855f7]/10 rounded-2xl">
                    <MonitorPlay className="h-8 w-8 text-[#a855f7]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black">뮤직비디오 씬 설계 및 프롬프트</h3>
                    <p className="text-sm text-muted-foreground font-bold">가사의 흐름과 영상 길이를 고려한 지능형 씬 배치</p>
                  </div>
                </div>
                <Badge variant="outline" className="h-10 px-6 rounded-full border-[#a855f7]/30 text-[#a855f7] font-black uppercase tracking-widest">MV Director Mode</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-12 bg-white/5 p-10 rounded-[2.5rem] border border-white/5 shadow-inner">
                <div className="space-y-5">
                  <Label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-2 opacity-60">노래 총 길이 (분:초)</Label>
                  <div className="flex items-center gap-4">
                    <Input value={mvSettings.durationMin} onChange={(e) => handleUpdateMvSettings({ durationMin: e.target.value })} className="h-16 bg-black/40 text-center font-black text-2xl rounded-2xl border-white/10" />
                    <span className="font-black text-2xl opacity-30">:</span>
                    <Input value={mvSettings.durationSec} onChange={(e) => handleUpdateMvSettings({ durationSec: e.target.value })} className="h-16 bg-black/40 text-center font-black text-2xl rounded-2xl border-white/10" />
                  </div>
                </div>
                <div className="space-y-5">
                  <Label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-2 opacity-60">장면 변경 간격 (초)</Label>
                  <Select value={mvSettings.interval} onValueChange={(val) => handleUpdateMvSettings({ interval: val })}>
                    <SelectTrigger className="h-16 bg-black/40 font-black text-xl border-white/10 rounded-2xl px-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0f172a] border-white/10 text-white font-bold">
                      {["4", "6", "8", "10", "12"].map(s => <SelectItem key={s} value={s}>{s}초 간격</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-5">
                  <Label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-2 opacity-60">예상 생성 씬 수</Label>
                  <div className="h-16 bg-[#a855f7]/10 rounded-2xl flex items-center justify-center font-black text-[#a855f7] border-2 border-[#a855f7]/20 text-3xl shadow-lg">
                    {totalExpectedScenes} <span className="text-base ml-2 opacity-60 uppercase">Scenes</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <div className="space-y-3">
                  <Label className="text-[11px] font-black text-muted-foreground ml-2 uppercase opacity-50">시대적 배경</Label>
                  <Select value={mvSettings.era} onValueChange={(val) => handleUpdateMvSettings({ era: val })}>
                    <SelectTrigger className="h-12 bg-black/40 font-bold border-white/5"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-[#0f172a] text-white">
                      {MV_ERAS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <Label className="text-[11px] font-black text-muted-foreground ml-2 uppercase opacity-50">국가 및 지역</Label>
                  <Select value={mvSettings.country} onValueChange={(val) => handleUpdateMvSettings({ country: val })}>
                    <SelectTrigger className="h-12 bg-black/40 font-bold border-white/5"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-[#0f172a] text-white">
                      {MV_COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <Label className="text-[11px] font-black text-muted-foreground ml-2 uppercase opacity-50">조명 및 무드</Label>
                  <Select value={mvSettings.lighting} onValueChange={(val) => handleUpdateMvSettings({ lighting: val })}>
                    <SelectTrigger className="h-12 bg-black/40 font-bold border-white/5"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-[#0f172a] text-white">
                      {MV_LIGHTING.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <Label className="text-[11px] font-black text-muted-foreground ml-2 uppercase opacity-50">카메라 워크</Label>
                  <Select value={mvSettings.cameraWork} onValueChange={(val) => handleUpdateMvSettings({ cameraWork: val })}>
                    <SelectTrigger className="h-12 bg-black/40 font-bold border-white/5"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-[#0f172a] text-white">
                      {MV_CAMERA.map(cam => <SelectItem key={cam} value={cam}>{cam}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-5">
                <Label className="text-xs font-black text-muted-foreground ml-2 uppercase opacity-50 flex items-center gap-2">
                  <MapPin className="h-4 w-4" /> 장소 유형 (중복 선택 가능)
                </Label>
                <div className="flex flex-wrap gap-2.5 p-8 bg-black/30 rounded-3xl border border-white/5">
                  {MV_LOCATIONS.map(loc => (
                    <Badge 
                      key={loc} 
                      variant={mvSettings.locations?.includes(loc) ? "default" : "secondary"}
                      className={`cursor-pointer h-10 px-6 rounded-full text-[12px] font-black transition-all ${mvSettings.locations?.includes(loc) ? 'bg-[#a855f7] text-white shadow-lg shadow-purple-500/30' : 'bg-white/5 hover:bg-white/10 text-muted-foreground border-transparent'}`}
                      onClick={() => handleToggleLocation(loc)}
                    >
                      {loc}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3 ml-2">
                  <Label className="text-xs font-black text-muted-foreground uppercase opacity-50">인물 수 선택</Label>
                  <Select value={mvSettings.characterCount} onValueChange={handleCharacterCountChange}>
                    <SelectTrigger className="w-32 h-10 bg-black/40 font-bold border-white/10"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-[#0f172a] text-white">
                      {["0", "1", "2", "3", "4"].map(n => <SelectItem key={n} value={n}>{n}명</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {mvSettings.characters?.map((char, i) => (
                    <div key={i} className="p-8 bg-white/5 rounded-3xl border border-white/5 relative group hover:border-[#a855f7]/30 transition-all shadow-xl">
                      <Badge className="absolute -top-3 left-6 bg-[#a855f7] font-black px-4 py-1">인물 {i + 1} Profile</Badge>
                      <div className="grid grid-cols-2 gap-6 pt-4">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black text-muted-foreground ml-1 uppercase">성별</Label>
                          <Select value={char.gender} onValueChange={(val) => handleUpdateCharacter(i, { gender: val })}>
                            <SelectTrigger className="h-11 bg-black/20 font-bold"><SelectValue /></SelectTrigger>
                            <SelectContent className="bg-[#0f172a] text-white">
                              {["여성", "남성", "중성", "선택 안 함"].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black text-muted-foreground ml-1 uppercase">나이대</Label>
                          <Select value={char.age} onValueChange={(val) => handleUpdateCharacter(i, { age: val })}>
                            <SelectTrigger className="h-11 bg-black/20 font-bold"><SelectValue /></SelectTrigger>
                            <SelectContent className="bg-[#0f172a] text-white">
                              {["어린이", "10대", "20대", "30대", "40대+", "선택 안 함"].map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="col-span-2 space-y-2">
                          <Label className="text-[10px] font-black text-muted-foreground ml-1 uppercase">스타일 및 외모 묘사</Label>
                          <Input value={char.style} onChange={(e) => handleUpdateCharacter(i, { style: e.target.value })} placeholder="예: 단발머리, 오버사이즈 니트, 캐주얼한 느낌" className="h-12 bg-black/20 font-medium px-5 rounded-xl border-none shadow-inner" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button onClick={handleGenerateMV} disabled={mvLoading} className="w-full h-24 bg-[#a855f7] hover:bg-[#9333ea] text-white font-black text-2xl rounded-[2rem] shadow-[0_20px_60px_rgba(168,85,247,0.3)] gap-5 transition-all hover:scale-[1.01] active:scale-[0.98]">
                {mvLoading ? <Loader2 className="h-10 w-10 animate-spin" /> : <Video className="h-10 w-10" />}
                {mvLoading ? "가사와 설정을 분석하여 씬 설계 중..." : "AI 뮤직비디오 씬 프롬프트 생성 시작"}
              </Button>
            </CardContent>
          </Card>

          {/* 3대 핵심 프롬프트 섹션 */}
          {project.data.marketing?.thumbnailPromptEn && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10">
              <Card className="bg-[#0f172a] border-white/5 rounded-[2rem] overflow-hidden shadow-2xl border-l-8 border-l-amber-500">
                <CardContent className="p-8 space-y-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <Label className="font-black flex items-center gap-2 text-amber-400"><ImageIcon className="h-5 w-5" /> 썸네일 프롬프트</Label>
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.thumbnailPromptEn || '')} className="h-8 w-8 p-0"><Copy className="h-4 w-4" /></Button>
                  </div>
                  <div className="space-y-4">
                    <div className="bg-black/40 p-4 rounded-xl text-[11px] font-mono text-muted-foreground break-words min-h-[100px]">{project.data.marketing.thumbnailPromptEn}</div>
                    <div className="p-4 bg-white/5 rounded-xl text-xs font-bold text-amber-100/70">{project.data.marketing.thumbnailPromptKo}</div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#0f172a] border-white/5 rounded-[2rem] overflow-hidden shadow-2xl border-l-8 border-l-emerald-500">
                <CardContent className="p-8 space-y-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <Label className="font-black flex items-center gap-2 text-emerald-400"><Palmtree className="h-5 w-5" /> 배경 상세 프롬프트</Label>
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.backgroundPromptEn || '')} className="h-8 w-8 p-0"><Copy className="h-4 w-4" /></Button>
                  </div>
                  <div className="space-y-4">
                    <div className="bg-black/40 p-4 rounded-xl text-[11px] font-mono text-muted-foreground break-words min-h-[100px]">{project.data.marketing.backgroundPromptEn}</div>
                    <div className="p-4 bg-white/5 rounded-xl text-xs font-bold text-emerald-100/70">{project.data.marketing.backgroundPromptKo}</div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#0f172a] border-white/5 rounded-[2rem] overflow-hidden shadow-2xl border-l-8 border-l-blue-500">
                <CardContent className="p-8 space-y-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <Label className="font-black flex items-center gap-2 text-blue-400"><User className="h-5 w-5" /> 인물 상세 프롬프트</Label>
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.characterPromptEn || '')} className="h-8 w-8 p-0"><Copy className="h-4 w-4" /></Button>
                  </div>
                  <div className="space-y-4">
                    <div className="bg-black/40 p-4 rounded-xl text-[11px] font-mono text-muted-foreground break-words min-h-[100px]">{project.data.marketing.characterPromptEn}</div>
                    <div className="p-4 bg-white/5 rounded-xl text-xs font-bold text-blue-100/70">{project.data.marketing.characterPromptKo}</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="space-y-10 pt-10">
            {(project.data.marketing?.mvScenes || []).map((scene, i) => (
              <Card key={i} className="bg-[#0f172a] border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl group hover:border-[#a855f7]/40 transition-all border-l-[12px] border-l-[#a855f7]/20">
                <CardContent className="p-0">
                  <div className="flex flex-col md:flex-row">
                    <div className="md:w-56 bg-black/20 p-10 flex flex-col items-center justify-center gap-4 border-r border-white/5">
                      <div className="p-4 bg-[#a855f7]/10 rounded-full">
                        <Clock className="h-8 w-8 text-[#a855f7]" />
                      </div>
                      <span className="text-3xl font-black text-white tabular-nums tracking-tighter">{scene.time}</span>
                      <Badge variant="outline" className="px-4 py-1 rounded-full text-[11px] font-black border-[#a855f7]/30 text-[#a855f7] uppercase">Scene {i + 1}</Badge>
                    </div>
                    <div className="flex-1 p-12 space-y-10">
                      <div className="space-y-4">
                        <Label className="text-xs font-black text-muted-foreground uppercase flex items-center gap-2 opacity-50"><Sparkles className="h-4 w-4 text-yellow-400" /> 장면 시놉시스</Label>
                        <p className="text-xl font-bold leading-relaxed text-purple-100">{scene.scene || '장면 설명이 없습니다.'}</p>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <Label className="text-[11px] font-black text-muted-foreground uppercase tracking-wider opacity-40">Midjourney Prompt (EN)</Label>
                            <Button variant="ghost" size="sm" onClick={() => copyToClipboard(scene.promptEn || '')} className="h-8 w-8 p-0 bg-white/5 hover:bg-white/10 rounded-lg"><Copy className="h-4 w-4" /></Button>
                          </div>
                          <div className="bg-black/40 p-6 rounded-[1.5rem] text-[11px] font-mono leading-relaxed text-muted-foreground min-h-[120px] shadow-inner break-words">
                            {scene.promptEn || "프롬프트 생성 오류 - 다시 시도해 주세요."}
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <Label className="text-[11px] font-black text-muted-foreground uppercase tracking-wider opacity-40">프롬프트 상세 해석 (KO)</Label>
                            <Button variant="ghost" size="sm" onClick={() => copyToClipboard(scene.promptKo || '')} className="h-8 w-8 p-0 bg-white/5 hover:bg-white/10 rounded-lg"><Copy className="h-4 w-4" /></Button>
                          </div>
                          <div className="bg-black/40 p-6 rounded-[1.5rem] text-sm font-bold leading-relaxed text-purple-200/70 min-h-[120px] shadow-inner">
                            {scene.promptKo || "해석 생성 오류"}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Other Tabs */}
        <TabsContent value="tiktok" className="space-y-6">
          <Card className="bg-[#0f172a] border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
            <CardContent className="p-12 space-y-6">
              <div className="flex justify-between items-center border-b border-white/5 pb-6">
                <Label className="text-xl font-black flex items-center gap-3 text-pink-400"><Music2 className="h-6 w-6" /> 틱톡/릴스 숏폼 설명</Label>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.tiktokDescription || '')} className="h-10 px-4 bg-white/5 hover:bg-white/10 rounded-xl font-bold">내용 복사</Button>
              </div>
              <Textarea value={project.data.marketing?.tiktokDescription || ''} readOnly className="min-h-[250px] bg-black/40 border-none rounded-[1.5rem] text-base leading-relaxed p-10 font-medium" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hashtags" className="space-y-6">
          <Card className="bg-[#0f172a] border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
            <CardContent className="p-12 space-y-6">
              <div className="flex justify-between items-center border-b border-white/5 pb-6">
                <Label className="text-xl font-black flex items-center gap-3 text-blue-400"><Hash className="h-6 w-6" /> 통합 해시태그 패키지</Label>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.hashtags || '')} className="h-10 px-4 bg-white/5 hover:bg-white/10 rounded-xl font-bold">전체 복사</Button>
              </div>
              <div className="bg-black/40 p-10 rounded-[1.5rem] min-h-[200px] text-base font-mono leading-loose text-blue-300">
                {project.data.marketing?.hashtags || '생성된 해시태그가 없습니다.'}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="thumbnails" className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {(project.data.marketing?.thumbnails || Array(10).fill('생성된 문구가 없습니다.')).map((text, i) => (
              <Card key={i} className="bg-white/5 border-white/5 rounded-[1.5rem] p-8 hover:bg-white/10 transition-all cursor-pointer group shadow-lg" onClick={() => copyToClipboard(text)}>
                <div className="text-[10px] text-muted-foreground mb-4 font-black uppercase tracking-[0.2em] opacity-40 group-hover:opacity-100 transition-opacity">Concept {i + 1}</div>
                <p className="text-sm font-bold leading-relaxed group-hover:text-purple-300 transition-colors">{text}</p>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="srt" className="space-y-6">
          <Card className="bg-[#0f172a] border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
            <CardContent className="p-12 space-y-6">
              <div className="flex justify-between items-center border-b border-white/5 pb-6">
                <Label className="text-xl font-black flex items-center gap-3 text-indigo-400"><Subtitles className="h-6 w-6" /> SRT 자막 가이드 (00:00.00)</Label>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.srtSubtitles || '')} className="h-10 px-4 bg-white/5 hover:bg-white/10 rounded-xl font-bold">내용 복사</Button>
              </div>
              <Textarea value={project.data.marketing?.srtSubtitles || ''} readOnly className="min-h-[450px] bg-black/40 border-none rounded-[1.5rem] text-xs font-mono leading-relaxed p-10 text-muted-foreground" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="guide" className="space-y-6">
          <Card className="bg-[#0f172a] border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
            <CardContent className="p-12 space-y-6">
              <div className="flex justify-between items-center border-b border-white/5 pb-6">
                <Label className="text-xl font-black flex items-center gap-3 text-emerald-400"><Info className="h-6 w-6" /> 플랫폼별 마케팅 전략</Label>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.marketing?.uploadGuide || '')} className="h-10 px-4 bg-white/5 hover:bg-white/10 rounded-xl font-bold">내용 복사</Button>
              </div>
              <div className="bg-black/40 p-10 rounded-[1.5rem] min-h-[400px] text-base leading-relaxed font-medium whitespace-pre-wrap">
                {project.data.marketing?.uploadGuide || '전략 가이드가 아직 생성되지 않았습니다.'}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center gap-6 mt-16 border-t border-white/5 pt-16">
        <Button variant="outline" onClick={onPrev} className="h-16 px-12 rounded-[1.5rem] bg-white/5 font-black border-white/10 hover:bg-white/10 transition-all text-sm gap-2">
          <ChevronLeft className="h-5 w-5" /> 이전 단계로
        </Button>
        <Button onClick={onRestart} className="h-16 px-24 rounded-[1.5rem] bg-[#6366f1] hover:bg-[#4f46e5] text-white font-black text-xl gap-3 shadow-[0_20px_50px_rgba(99,102,241,0.3)] transition-all hover:scale-105 active:scale-95">
          <RefreshCw className="h-6 w-6" /> 새로운 프로젝트 시작
        </Button>
      </div>
    </div>
  );
}
