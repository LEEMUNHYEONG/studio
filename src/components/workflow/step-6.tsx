"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project, MVCharacter } from '@/lib/types';
import { 
  Megaphone, 
  Copy, 
  ChevronLeft, 
  Sparkles, 
  Youtube, 
  Music2, 
  Hash, 
  Video, 
  Subtitles, 
  Clock,
  MapPin,
  Loader2,
  Save,
  ChevronRight,
  MonitorPlay,
  Image as ImageIcon,
  User,
  Palmtree,
  Info,
  Layers
} from 'lucide-react';
import { generateMarketingMaterial } from '@/ai/flows/generate-marketing-material';
import { generateMVScenes } from '@/ai/flows/generate-mv-scenes';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { storage } from '@/lib/storage';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { MV_ERAS, MV_COUNTRIES, MV_LOCATIONS, MV_LIGHTING, MV_CAMERA } from '@/lib/constants';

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
    durationSec: "52",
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

  // 노래 총 길이(초) + 장면 전환 간격 기반 실시간 계산 (Base + 3)
  const totalExpectedScenes = useMemo(() => {
    const min = Number(mvSettings.durationMin) || 0;
    const sec = Number(mvSettings.durationSec) || 0;
    const interval = Number(mvSettings.interval) || 8;
    
    if (interval <= 0) return 3;
    
    const totalSeconds = (min * 60) + sec;
    const baseScenes = Math.ceil(totalSeconds / interval);
    
    // 공식: ceil(총초 / 간격) + 3(썸네일, 배경, 인물)
    return baseScenes + 3;
  }, [mvSettings.durationMin, mvSettings.durationSec, mvSettings.interval]);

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
        chars.push({ gender: "여성", age: "20대", race: "동양인", style: "캐주얼" });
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
      toast({ title: "MV 씬 설계 완료", description: `총 ${result.scenes.length + 3}개의 프롬프트가 생성되었습니다.` });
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
          6단계: 마케팅 자료 생성
        </h2>
        <p className="text-muted-foreground font-bold opacity-70">곡의 시각적 가치를 극대화하는 마케팅 에이전트</p>
      </div>

      <Tabs defaultValue="youtube" className="w-full">
        <div className="flex justify-between items-center bg-white/5 p-1.5 rounded-[2rem] mb-10 border border-white/5 backdrop-blur-md sticky top-0 z-10">
          <TabsList className="bg-transparent border-none flex gap-1 h-auto p-0 overflow-x-auto scrollbar-hide">
            {["youtube", "tiktok", "hashtags", "thumbnails", "mv", "srt", "guide"].map((tab) => (
              <TabsTrigger key={tab} value={tab} className="data-[state=active]:bg-[#a855f7] data-[state=active]:text-white px-6 py-3 rounded-full text-[13px] font-black transition-all whitespace-nowrap capitalize">
                {tab === 'youtube' && <Youtube className="h-4 w-4 mr-2" />}
                {tab === 'tiktok' && <Music2 className="h-4 w-4 mr-2" />}
                {tab === 'hashtags' && <Hash className="h-4 w-4 mr-2" />}
                {tab === 'thumbnails' && <Layers className="h-4 w-4 mr-2" />}
                {tab === 'mv' && <Video className="h-4 w-4 mr-2" />}
                {tab === 'srt' && <Subtitles className="h-4 w-4 mr-2" />}
                {tab === 'guide' && <Info className="h-4 w-4 mr-2" />}
                {tab === 'youtube' ? '유튜브 설명' : tab === 'mv' ? 'MV 프롬프트' : tab}
              </TabsTrigger>
            ))}
          </TabsList>
          <Button onClick={() => onUpdate({})} className="bg-[#22c55e] hover:bg-[#16a34a] text-white h-11 px-6 rounded-full font-black gap-2 shadow-lg shadow-emerald-500/20 mr-2">
            <Save className="h-4 w-4" /> 저장
          </Button>
        </div>

        <TabsContent value="mv" className="space-y-10">
          <Card className="bg-[#0f172a] border-white/5 rounded-[3rem] overflow-hidden shadow-2xl border-t-4 border-t-[#a855f7]">
            <CardContent className="p-12 space-y-12">
              <div className="flex items-center justify-between border-b border-white/5 pb-8">
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-[#a855f7]/10 rounded-2xl"><MonitorPlay className="h-8 w-8 text-[#a855f7]" /></div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black">뮤직비디오 씬 설계 및 프롬프트</h3>
                    <p className="text-sm text-muted-foreground font-bold">가사의 흐름과 영상 길이를 고려한 지능형 씬 배치</p>
                  </div>
                </div>
                <Badge variant="outline" className="h-10 px-6 rounded-full border-[#a855f7]/30 text-[#a855f7] font-black uppercase tracking-widest">Director AI</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-12 bg-white/5 p-10 rounded-[2.5rem] border border-white/5">
                <div className="space-y-5">
                  <Label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-2 opacity-60">노래 총 길이 (분:초)</Label>
                  <div className="flex items-center gap-4">
                    <Input 
                      type="number"
                      value={mvSettings.durationMin} 
                      onChange={(e) => handleUpdateMvSettings({ durationMin: e.target.value })} 
                      className="h-16 bg-black/40 text-center font-black text-2xl rounded-2xl border-white/10 focus:ring-[#a855f7]" 
                    />
                    <span className="font-black text-2xl opacity-30">:</span>
                    <Input 
                      type="number"
                      value={mvSettings.durationSec} 
                      onChange={(e) => handleUpdateMvSettings({ durationSec: e.target.value })} 
                      className="h-16 bg-black/40 text-center font-black text-2xl rounded-2xl border-white/10 focus:ring-[#a855f7]" 
                    />
                  </div>
                </div>
                <div className="space-y-5">
                  <Label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-2 opacity-60">장면 변경 간격 (초)</Label>
                  <Select value={mvSettings.interval} onValueChange={(val) => handleUpdateMvSettings({ interval: val })}>
                    <SelectTrigger className="h-16 bg-black/40 font-black text-xl border-white/10 rounded-2xl px-8 focus:ring-[#a855f7]"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-[#0f172a] border-white/10 text-white font-bold">
                      {["2", "4", "6", "8", "10", "12", "15"].map(s => <SelectItem key={s} value={s}>{s}초 간격</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-5">
                  <Label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-2 opacity-60">예상 생성 씬 수 (총 장수)</Label>
                  <div className="h-16 bg-[#a855f7]/10 rounded-2xl flex items-center justify-center font-black text-[#a855f7] border-2 border-[#a855f7]/20 text-3xl shadow-lg">
                    {totalExpectedScenes} <span className="text-base ml-2 opacity-60 uppercase">장</span>
                  </div>
                  <p className="text-[10px] text-center text-muted-foreground font-bold">가사 기반 {totalExpectedScenes - 3}장 + 핵심 3장 (썸네일, 배경, 인물)</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {[
                  { label: "시대적 배경", value: mvSettings.era, options: MV_ERAS, field: "era" },
                  { label: "국가 및 지역", value: mvSettings.country, options: MV_COUNTRIES, field: "country" },
                  { label: "조명 스타일", value: mvSettings.lighting, options: MV_LIGHTING, field: "lighting" },
                  { label: "카메라 워크", value: mvSettings.cameraWork, options: MV_CAMERA, field: "cameraWork" }
                ].map((item) => (
                  <div key={item.field} className="space-y-3">
                    <Label className="text-[11px] font-black text-muted-foreground ml-2 uppercase opacity-50">{item.label}</Label>
                    <Select value={item.value} onValueChange={(val) => handleUpdateMvSettings({ [item.field]: val })}>
                      <SelectTrigger className="h-12 bg-black/40 font-bold border-white/5 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0f172a] text-white border-white/10">
                        {item.options.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>

              <div className="space-y-5">
                <Label className="text-xs font-black text-muted-foreground ml-2 uppercase opacity-50 flex items-center gap-2"><MapPin className="h-4 w-4" /> 장소 유형 (다중 선택 가능)</Label>
                <div className="flex flex-wrap gap-2.5 p-8 bg-black/30 rounded-3xl border border-white/5">
                  {MV_LOCATIONS.map(loc => (
                    <Badge 
                      key={loc} 
                      variant={mvSettings.locations?.includes(loc) ? "default" : "secondary"} 
                      className={`cursor-pointer h-10 px-6 rounded-full text-[12px] font-black transition-all ${mvSettings.locations?.includes(loc) ? 'bg-[#a855f7] text-white shadow-lg' : 'bg-white/5 hover:bg-white/10 text-muted-foreground border-white/5'}`} 
                      onClick={() => handleToggleLocation(loc)}
                    >
                      {loc}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3 ml-2">
                  <Label className="text-xs font-black text-muted-foreground uppercase opacity-50">인물 수 설정</Label>
                  <Select value={mvSettings.characterCount} onValueChange={handleCharacterCountChange}>
                    <SelectTrigger className="w-32 h-10 bg-black/40 font-bold border-white/10 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-[#0f172a] text-white border-white/10">
                      {["0", "1", "2", "3", "4"].map(n => <SelectItem key={n} value={n}>{n}명</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {mvSettings.characters?.map((char, i) => (
                    <div key={i} className="p-8 bg-white/5 rounded-3xl border border-white/5 relative group hover:border-[#a855f7]/30 transition-all shadow-xl">
                      <Badge className="absolute -top-3 left-6 bg-[#a855f7] font-black px-4 py-1">인물 {i + 1}</Badge>
                      <div className="grid grid-cols-2 gap-6 pt-4">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black text-muted-foreground ml-1 uppercase">성별</Label>
                          <Select value={char.gender} onValueChange={(val) => handleUpdateCharacter(i, { gender: val })}>
                            <SelectTrigger className="h-11 bg-black/20 font-bold border-white/5 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent className="bg-[#0f172a] text-white border-white/10">{["여성", "남성", "중성", "기타"].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black text-muted-foreground ml-1 uppercase">나이대</Label>
                          <Select value={char.age} onValueChange={(val) => handleUpdateCharacter(i, { age: val })}>
                            <SelectTrigger className="h-11 bg-black/20 font-bold border-white/5 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent className="bg-[#0f172a] text-white border-white/10">{["어린이", "10대", "20대", "30대", "40대+", "기타"].map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                        <div className="col-span-2 space-y-2">
                          <Label className="text-[10px] font-black text-muted-foreground ml-1 uppercase">스타일 묘사</Label>
                          <Input value={char.style} onChange={(e) => handleUpdateCharacter(i, { style: e.target.value })} placeholder="예: 단발머리, 오버사이즈 니트, 캐주얼한 느낌" className="h-12 bg-black/20 font-medium px-5 rounded-xl border-none focus:ring-[#a855f7]" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button onClick={handleGenerateMV} disabled={mvLoading} className="w-full h-24 bg-[#a855f7] hover:bg-[#9333ea] text-white font-black text-2xl rounded-[2rem] shadow-[0_20px_60px_rgba(168,85,247,0.3)] gap-5 transition-all hover:scale-[1.01] active:scale-[0.99]">
                {mvLoading ? <Loader2 className="h-10 w-10 animate-spin" /> : <Video className="h-10 w-10" />}
                {mvLoading ? "가사와 설정을 분석하여 씬 설계 중..." : "AI 뮤직비디오 씬 프롬프트 생성 시작"}
              </Button>
            </CardContent>
          </Card>

          {project.data.marketing?.thumbnailPromptEn && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10">
              {[
                { label: "썸네일 프롬프트", en: project.data.marketing.thumbnailPromptEn, ko: project.data.marketing.thumbnailPromptKo, icon: ImageIcon, color: "border-l-amber-500", text: "text-amber-400" },
                { label: "배경 상세 프롬프트", en: project.data.marketing.backgroundPromptEn, ko: project.data.marketing.backgroundPromptKo, icon: Palmtree, color: "border-l-emerald-500", text: "text-emerald-400" },
                { label: "인물 상세 프롬프트", en: project.data.marketing.characterPromptEn, ko: project.data.marketing.characterPromptKo, icon: User, color: "border-l-blue-500", text: "text-blue-400" }
              ].map((item, idx) => (
                <Card key={idx} className={`bg-[#0f172a] border-white/5 rounded-[2rem] overflow-hidden shadow-2xl border-l-8 ${item.color}`}>
                  <CardContent className="p-8 space-y-6">
                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                      <Label className={`font-black flex items-center gap-2 ${item.text}`}><item.icon className="h-5 w-5" /> {item.label}</Label>
                      <Button variant="ghost" size="sm" onClick={() => copyToClipboard(item.en || '')} className="h-8 w-8 p-0 hover:bg-white/5"><Copy className="h-4 w-4" /></Button>
                    </div>
                    <div className="bg-black/40 p-4 rounded-xl text-[11px] font-mono text-muted-foreground break-words min-h-[100px] shadow-inner">{item.en}</div>
                    <div className="p-4 bg-white/5 rounded-xl text-xs font-bold opacity-80">{item.ko}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="space-y-10 pt-10">
            {(project.data.marketing?.mvScenes || []).map((scene, i) => (
              <Card key={i} className="bg-[#0f172a] border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl border-l-[12px] border-l-[#a855f7]/20 hover:border-l-[#a855f7]/40 transition-all">
                <CardContent className="p-0 flex flex-col md:flex-row">
                  <div className="md:w-56 bg-black/20 p-10 flex flex-col items-center justify-center gap-4 border-r border-white/5">
                    <div className="p-4 bg-[#a855f7]/10 rounded-full"><Clock className="h-8 w-8 text-[#a855f7]" /></div>
                    <span className="text-3xl font-black text-white tabular-nums">{scene.time}</span>
                    <Badge variant="outline" className="px-4 py-1 rounded-full text-[11px] font-black border-[#a855f7]/30 text-[#a855f7] uppercase">Scene {i + 1}</Badge>
                  </div>
                  <div className="flex-1 p-12 space-y-10">
                    <div className="space-y-4">
                      <Label className="text-xs font-black text-muted-foreground uppercase flex items-center gap-2 opacity-50"><Sparkles className="h-4 w-4 text-yellow-400" /> 장면 시놉시스</Label>
                      <p className="text-xl font-bold leading-relaxed text-purple-100">{scene.scene}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <Label className="text-[11px] font-black text-muted-foreground uppercase opacity-40">Midjourney Prompt (EN)</Label>
                          <Button variant="ghost" size="sm" onClick={() => copyToClipboard(scene.promptEn || '')} className="h-8 w-8 p-0 bg-white/5 rounded-lg"><Copy className="h-4 w-4" /></Button>
                        </div>
                        <div className="bg-black/40 p-6 rounded-[1.5rem] text-[11px] font-mono text-muted-foreground min-h-[120px] shadow-inner break-words leading-relaxed">{scene.promptEn || "프롬프트 생성 중..."}</div>
                      </div>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <Label className="text-[11px] font-black text-muted-foreground uppercase opacity-40">상세 해석 (KO)</Label>
                          <Button variant="ghost" size="sm" onClick={() => copyToClipboard(scene.promptKo || '')} className="h-8 w-8 p-0 bg-white/5 rounded-lg"><Copy className="h-4 w-4" /></Button>
                        </div>
                        <div className="bg-black/40 p-6 rounded-[1.5rem] text-sm font-bold text-purple-200/70 min-h-[120px] shadow-inner leading-relaxed">{scene.promptKo || "해석 생성 중..."}</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="youtube" className="space-y-6">
          <div className="flex justify-end"><Button onClick={handleGenerateMarketing} disabled={loading} className="bg-[#6366f1] h-14 px-10 font-black rounded-2xl gap-3 shadow-lg hover:bg-[#4f46e5] transition-all">AI 마케팅 에셋 생성</Button></div>
          <Card className="bg-[#0f172a] border-white/5 rounded-[2.5rem] shadow-2xl">
            <CardContent className="p-12 space-y-6">
              <Label className="text-xl font-black flex items-center gap-3 text-red-400"><Youtube className="h-6 w-6" /> 유튜브 상세 설명란</Label>
              <Textarea value={project.data.marketing?.youtubeDescription || ''} readOnly className="min-h-[450px] bg-black/40 border-none rounded-[1.5rem] p-10 font-medium text-gray-200 leading-relaxed scrollbar-hide" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center gap-6 mt-16 border-t border-white/5 pt-16">
        <Button variant="outline" onClick={onPrev} className="h-16 px-12 rounded-[1.5rem] font-black border-white/10 hover:bg-white/5 transition-all">이전 단계로</Button>
        <Button onClick={onRestart} className="h-16 px-24 rounded-[1.5rem] bg-[#6366f1] text-white font-black text-xl gap-3 shadow-[0_10px_40px_rgba(99,102,241,0.3)] hover:bg-[#4f46e5] transition-all">새로운 프로젝트 시작</Button>
      </div>
    </div>
  );
}
