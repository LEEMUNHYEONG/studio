
"use client";

import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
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
  Save,
  Bot,
  MonitorPlay,
  User,
  Settings2,
  FileText,
  Clock,
  Layout,
  Apple,
  Monitor,
  Check,
  FileAudio,
  CheckCircle2,
  ExternalLink,
  Scissors,
  Smartphone,
  Download,
  Link2,
  LayoutList
} from 'lucide-react';
import { generateMarketingMaterial } from '@/ai/flows/generate-marketing-material';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";

interface Step6Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onPrev: () => void;
  onRestart: () => void;
}

const MV_LOCATIONS = [
  "도시 (도심, 거리)", "도시 야경 (네온)", "해변", "산, 자연", "숲", "사막", "실내 (방, 스튜디오)", "옥상", 
  "지하철, 지하", "카페", "레스토랑", "공원", "다리", "창고, 공장", "버려진 장소", "추상적 배경", 
  "강, 강변", "호수", "바다, 해상", "하늘, 구름", "거리, 골목", "골목길", "빌딩, 건물", "옥상 야경", 
  "역, 터미널", "공항", "차 안, 이동 수단", "기차 안", "바, 펍", "클럽, 나이트", "공연장, 라이브", 
  "학교, 교실", "도서관", "미술관, 박물관", "교회, 성당", "사찰, 절", "병원", "호텔, 로비", 
  "침실, 침대", "주방", "욕실", "발코니, 테라스", "정원, 뜰", "농장, 들판", "포도밭", "눈, 설원", 
  "비, 빗속", "일몰, 석양", "일출", "밤하늘, 별", "수중, 물속", "경기장, 스타디움", "주차장", 
  "다리 야경", "루프탑 풀", "옥상 정원"
];

const IMAGE_STYLES = ["2D 애니메이션", "3D 렌더링", "실사", "유화", "수채화", "사이버펑크", "빈티지 필름", "시네마틱"];
const ERAS = ["선택 안 함", "1980년대", "1990년대", "2000년대", "현재", "미래"];
const REGIONS = ["선택 안 함", "한국", "미국", "일본", "유럽", "환상 속 세계"];
const PEOPLE_COUNT = ["선택 안 함", "1인", "2인", "그룹", "군중"];
const LIGHTINGS = ["선택 안 함", "자연광", "스튜디오 조명", "네온", "황혼/골든아워", "어두운"];
const CAMERA_WORKS = ["선택 안 함", "고정", "팬/틸트", "달리/트래킹", "핸드헬드", "드론"];
const MOODS = ["선택 안 함", "밝음", "우울함", "몽환적", "강렬함", "따뜻함"];

const CHECKLIST_GROUPS = [
  {
    title: "1️⃣ 음원 준비",
    items: [
      { id: "audio_1", label: "Suno에서 음원 생성 완료" },
      { id: "audio_2", label: "음원 파일 다운로드 (MP3/WAV)" },
      { id: "audio_3", label: "음질 확인 및 필요시 재생성" }
    ]
  },
  {
    title: "2️⃣ 뮤직비디오 제작",
    items: [
      { id: "mv_1", label: "MV 프롬프트 확인 및 복사" },
      { id: "mv_2", label: "AI 이미지 생성 (Midjourney/Runway/DALL-E)" },
      { id: "mv_3", label: "이미지 다운로드 및 정리" },
      { id: "mv_4", label: "비디오 편집 (CapCut/Adobe Premiere/Final Cut)" },
      { id: "mv_5", label: "자막 추가 (SRT 파일 사용)" },
      { id: "mv_6", label: "최종 비디오 파일 내보내기 (MP4)" }
    ]
  },
  {
    title: "3️⃣ 썸네일 제작",
    items: [
      { id: "thumb_1", label: "썸네일 문구 선택" },
      { id: "thumb_2", label: "썸네일 이미지 생성/제작" },
      { id: "thumb_3", label: "썸네일 최적화 (1280x720 권장)" }
    ]
  },
  {
    title: "4️⃣ 유튜브 업로드",
    items: [
      { id: "yt_1", label: "제목 입력 (곡 제목 사용)" },
      { id: "yt_2", label: "설명란 작성 (생성된 설명란 복사)" },
      { id: "yt_3", label: "해시태그 추가" },
      { id: "yt_4", label: "썸네일 업로드" },
      { id: "yt_5", label: "자막 파일 업로드 (SRT)" },
      { id: "yt_6", label: "공개 설정 (공개/비공개)" },
      { id: "yt_7", label: "업로드 완료" }
    ]
  },
  {
    title: "5️⃣ 틱톡 업로드",
    items: [
      { id: "tk_1", label: "설명란 작성 (생성된 설명란 복사)" },
      { id: "tk_2", label: "해시태그 추가" },
      { id: "tk_3", label: "비디오 업로드" },
      { id: "tk_4", label: "업로드 완료" }
    ]
  }
];

export function Step6({ project, onUpdate, onPrev, onRestart }: Step6Props) {
  const [loading, setLoading] = useState(false);
  const [mvLoading, setMvLoading] = useState(false);
  const [srtLoading, setSrtLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const result = await generateMarketingMaterial({
        title: project.title,
        lyrics: project.finalizedLyrics || project.originalLyrics || '',
        style: project.finalizedStylePrompt || project.sunoStylePromptFull || '',
      });
      onUpdate({ marketing: result });
      toast({ title: "마케팅 자료 생성 완료", description: "뮤직모리 채널을 위한 콘텐츠가 준비되었습니다." });
    } catch (error) {
      toast({ variant: "destructive", title: "생성 실패", description: "잠시 후 다시 시도해주세요." });
    } finally {
      setLoading(false);
    }
  };

  const updateMvSetting = (field: keyof NonNullable<Project['mvSettings']>, value: any) => {
    const currentSettings = project.mvSettings || {};
    onUpdate({
      mvSettings: { ...currentSettings, [field]: value }
    });
  };

  const updateSrtSetting = (field: keyof NonNullable<Project['srtSettings']>, value: any) => {
    const currentSettings = project.srtSettings || { displayTime: "16", linesPerSubtitle: "2줄 (두 줄씩 표시)" };
    onUpdate({
      srtSettings: { ...currentSettings, [field]: value }
    });
  };

  const handleToggleLocation = (loc: string) => {
    const current = project.mvSettings?.locations || [];
    const updated = current.includes(loc) 
      ? current.filter(l => l !== loc) 
      : [...current, loc];
    updateMvSetting('locations', updated);
  };

  const handleGenerateMvPrompt = () => {
    setMvLoading(true);
    setTimeout(() => {
      setMvLoading(false);
      const prompt = `[MV Prompt] ${project.title} - Style: ${project.mvSettings?.imageStyle || 'Cinematic'}, Era: ${project.mvSettings?.era || 'Modern'}, Atmosphere: ${project.mvSettings?.mood || 'Emotional'}. Visualizing ${project.mvSettings?.locations?.join(', ') || 'Dreamy background'}.`;
      onUpdate({
        marketing: { ...project.marketing, mvPrompts: prompt }
      });
      toast({ title: "MV 프롬프트 생성 완료" });
    }, 1500);
  };

  const handleGenerateSrt = () => {
    setSrtLoading(true);
    setTimeout(() => {
      setSrtLoading(false);
      const srt = `1\n00:00:00,000 --> 00:00:16,000\n${project.title}\n\n2\n00:00:16,000 --> 00:00:32,000\n[Intro]\nAmbient synth, soft piano...`;
      onUpdate({
        marketing: { ...project.marketing, srtSubtitles: srt }
      });
      toast({ title: "SRT 자막 생성 완료" });
    }, 1000);
  };

  const handleToggleChecklist = (id: string) => {
    const current = project.marketingChecklist || [];
    const updated = current.includes(id) 
      ? current.filter(item => item !== id) 
      : [...current, id];
    onUpdate({ marketingChecklist: updated });
  };

  const handleResetChecklist = () => {
    onUpdate({ marketingChecklist: [] });
    toast({ title: "체크리스트 초기화됨" });
  };

  const totalItems = CHECKLIST_GROUPS.reduce((acc, group) => acc + group.items.length, 0);
  const checkedItems = (project.marketingChecklist || []).length;
  const progressPercent = totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0;

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: "클립보드에 복사되었습니다." });
  };

  const tabs = [
    { id: 'youtube', label: '유튜브 설명란', icon: Youtube },
    { id: 'tiktok', label: '틱톡 설명란', icon: Music2 },
    { id: 'hashtags', label: '해시태그', icon: Hash },
    { id: 'thumbnail', label: '썸네일 문구', icon: ImageIcon },
    { id: 'mv', label: 'MV 프롬프트', icon: Video },
    { id: 'srt', label: 'SRT 자막', icon: Subtitles },
    { id: 'guide', label: '업로드 가이드', icon: Info },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-full mx-auto">
      <div className="flex flex-col items-center gap-2 text-center mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <Megaphone className="h-6 w-6 text-primary" />
          마케팅 자료 <span className="text-muted-foreground font-normal">🤖 Gemini</span>
        </h2>
        <p className="text-sm text-muted-foreground">뮤직모리 채널용 마케팅 콘텐츠를 AI가 자동으로 생성합니다</p>
      </div>

      <div className="flex justify-end gap-2 mb-4">
        <Button 
          onClick={handleGenerate} 
          disabled={loading} 
          className="h-10 px-6 bg-[#6366f1] text-white hover:bg-[#4f46e5] font-bold rounded-xl shadow-lg gap-2 text-sm"
        >
          {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {loading ? "생성 중..." : "AI 마케팅 자료 생성"}
        </Button>
        <Button variant="outline" size="sm" className="h-10 px-4 bg-[#1e293b]/50 border-white/5 rounded-xl text-xs gap-2">
          <Save className="h-3.5 w-3.5" /> 저장
        </Button>
      </div>

      <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden">
        <CardContent className="p-8 space-y-8">
          <div className="flex items-center gap-4 p-5 bg-primary/5 rounded-2xl border border-primary/20">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Megaphone className="h-6 w-6 text-primary" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground font-bold uppercase tracking-wider">노래 제목</span>
              <span className="text-xl font-black text-foreground">🌈💧 {project.title || "무지개 아래(Rainbow Beneath)"} 💧🌈</span>
            </div>
          </div>

          <Tabs defaultValue="youtube" className="w-full">
            <TabsList className="bg-black/40 border border-white/5 p-1 h-auto flex flex-wrap gap-1 rounded-xl">
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <TabsTrigger 
                    key={tab.id} 
                    value={tab.id}
                    className="data-[state=active]:bg-primary data-[state=active]:text-white h-9 px-4 rounded-lg text-xs gap-2 transition-all"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>

            <div className="mt-8">
              {/* 유튜브 설명란 등 일반 텍스트 탭 */}
              {tabs.map(tab => {
                if (['mv', 'srt', 'thumbnail', 'guide'].includes(tab.id)) return null;
                return (
                  <TabsContent key={tab.id} value={tab.id} className="m-0 focus-visible:ring-0">
                    <div className="p-8 space-y-6">
                      <div className="flex items-center gap-2 text-primary">
                        <tab.icon className="h-5 w-5" />
                        <span className="font-bold text-sm">{tab.label}</span>
                      </div>
                      
                      <div className="min-h-[350px] bg-black/20 p-6 rounded-xl border border-white/5">
                        <div className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap font-medium">
                          {project.marketing ? (
                            (project.marketing as any)[`${tab.id}Description`] || 
                            (project.marketing as any)[tab.id] || 
                            project.marketing.hashtags
                          ) : (
                            <div className="flex flex-col items-center justify-center h-[300px] opacity-30 gap-4">
                              <Bot className="h-12 w-12" />
                              <p className="text-center italic">AI 마케팅 자료 생성 버튼을 클릭하여 콘텐츠를 준비하세요.</p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-start">
                        <Button 
                          onClick={() => copyToClipboard(
                            (project.marketing as any)[`${tab.id}Description`] || 
                            (project.marketing as any)[tab.id] || 
                            project.marketing?.hashtags || ''
                          )}
                          className="h-11 px-8 bg-[#10b981] hover:bg-[#059669] text-white font-bold rounded-xl gap-2 shadow-lg"
                        >
                          <Copy className="h-4 w-4" /> 복사
                        </Button>
                      </div>
                    </div>
                  </TabsContent>
                );
              })}

              {/* 썸네일 문구 탭 */}
              <TabsContent value="thumbnail" className="m-0 focus-visible:ring-0">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-white/5 pb-4">
                    <ImageIcon className="h-5 w-5 text-primary" />
                    <span className="font-bold text-lg">썸네일 문구 제안</span>
                  </div>
                  
                  <div className="grid gap-3">
                    {project.marketing?.thumbnailIdeas ? (
                      project.marketing.thumbnailIdeas.split('\n').filter(line => line.trim()).map((idea, index) => (
                        <div key={index} className="flex flex-col items-start gap-3 p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-all">
                          <span className="text-sm font-bold text-foreground/90">{idea.replace(/^\d+\.\s*/, '')}</span>
                          <Button 
                            onClick={() => copyToClipboard(idea.replace(/^\d+\.\s*/, ''))}
                            className="h-8 px-4 bg-[#10b981] hover:bg-[#059669] text-white font-bold rounded-lg gap-2 text-[11px] shadow-sm"
                          >
                            <Copy className="h-3 w-3" /> 복사
                          </Button>
                        </div>
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center py-20 opacity-30 gap-4">
                        <Bot className="h-12 w-12" />
                        <p className="text-center italic">AI 마케팅 자료 생성 버튼을 클릭하여 콘텐츠를 준비하세요.</p>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* MV 프롬프트 탭 */}
              <TabsContent value="mv" className="m-0 focus-visible:ring-0">
                <div className="space-y-8">
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 border-b border-white/5 pb-4">
                      <MonitorPlay className="h-5 w-5 text-primary" />
                      <span className="font-bold text-lg">뮤직비디오 설정</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">노래 총 길이</Label>
                        <div className="flex items-center gap-2">
                          <Input 
                            value={project.mvSettings?.durationMin || "3"} 
                            onChange={(e) => updateMvSetting('durationMin', e.target.value)}
                            className="bg-black/20 border-white/10 h-10 text-center w-16" 
                          />
                          <span>:</span>
                          <Input 
                            value={project.mvSettings?.durationSec || "30"} 
                            onChange={(e) => updateMvSetting('durationSec', e.target.value)}
                            className="bg-black/20 border-white/10 h-10 text-center w-16" 
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">이미지 스타일 (화면 전반 컨셉)</Label>
                        <Select value={project.mvSettings?.imageStyle} onValueChange={(v) => updateMvSetting('imageStyle', v)}>
                          <SelectTrigger className="bg-black/20 border-white/10 h-10">
                            <SelectValue placeholder="스타일 선택..." />
                          </SelectTrigger>
                          <SelectContent>
                            {IMAGE_STYLES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">생성 이미지 수</Label>
                        <Select value={project.mvSettings?.imageCount} onValueChange={(v) => updateMvSetting('imageCount', v)}>
                          <SelectTrigger className="bg-black/20 border-white/10 h-10">
                            <SelectValue placeholder="수량 선택..." />
                          </SelectTrigger>
                          <SelectContent>
                            {["20장", "30장", "40장", "50장"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center gap-2 border-b border-white/5 pb-4">
                      <Settings2 className="h-5 w-5 text-purple-400" />
                      <span className="font-bold text-lg">MV 프롬프트 상세 설정</span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">📍 시대</Label>
                        <Select value={project.mvSettings?.era} onValueChange={(v) => updateMvSetting('era', v)}>
                          <SelectTrigger className="bg-black/20 border-white/10 h-10"><SelectValue placeholder="시대 선택" /></SelectTrigger>
                          <SelectContent>{ERAS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">🌍 나라/지역</Label>
                        <Select value={project.mvSettings?.region} onValueChange={(v) => updateMvSetting('region', v)}>
                          <SelectTrigger className="bg-black/20 border-white/10 h-10"><SelectValue placeholder="지역 선택" /></SelectTrigger>
                          <SelectContent>{REGIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="lg:col-span-2 space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">📍 장소 유형 (배경, 다중 선택 가능)</Label>
                        <ScrollArea className="h-32 bg-black/20 border border-white/10 rounded-xl p-3">
                          <div className="flex flex-wrap gap-1.5">
                            {MV_LOCATIONS.map(loc => {
                              const isSelected = project.mvSettings?.locations?.includes(loc);
                              return (
                                <Badge 
                                  key={loc} 
                                  variant={isSelected ? "default" : "secondary"}
                                  className={`cursor-pointer text-[10px] py-1 px-2.5 transition-all ${isSelected ? 'bg-primary' : 'bg-white/5 hover:bg-white/10 text-muted-foreground'}`}
                                  onClick={() => handleToggleLocation(loc)}
                                >
                                  {loc}
                                </Badge>
                              );
                            })}
                          </div>
                        </ScrollArea>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">👥 인물 수</Label>
                        <Select value={project.mvSettings?.peopleCount} onValueChange={(v) => updateMvSetting('peopleCount', v)}>
                          <SelectTrigger className="bg-black/20 border-white/10 h-10"><SelectValue placeholder="인물 수" /></SelectTrigger>
                          <SelectContent>{PEOPLE_COUNT.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">💡 조명</Label>
                        <Select value={project.mvSettings?.lighting} onValueChange={(v) => updateMvSetting('lighting', v)}>
                          <SelectTrigger className="bg-black/20 border-white/10 h-10"><SelectValue placeholder="조명 선택" /></SelectTrigger>
                          <SelectContent>{LIGHTINGS.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">🎥 카메라 워크</Label>
                        <Select value={project.mvSettings?.cameraWork} onValueChange={(v) => updateMvSetting('cameraWork', v)}>
                          <SelectTrigger className="bg-black/20 border-white/10 h-10"><SelectValue placeholder="카메라 워크" /></SelectTrigger>
                          <SelectContent>{CAMERA_WORKS.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">💫 분위기</Label>
                        <Select value={project.mvSettings?.mood} onValueChange={(v) => updateMvSetting('mood', v)}>
                          <SelectTrigger className="bg-black/20 border-white/10 h-10"><SelectValue placeholder="분위기 선택" /></SelectTrigger>
                          <SelectContent>{MOODS.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 space-y-6">
                    <Button 
                      onClick={handleGenerateMvPrompt}
                      disabled={mvLoading}
                      className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-bold rounded-2xl shadow-xl gap-2 text-lg"
                    >
                      {mvLoading ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                      MV 프롬프트 생성
                    </Button>

                    <div className="p-8 bg-black/40 rounded-2xl border border-white/5 space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-sm text-primary">생성된 MV 프롬프트 결과</span>
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.marketing?.mvPrompts || '')} className="h-8 text-xs gap-2 bg-white/5">
                          <Copy className="h-3 w-3" /> 복사
                        </Button>
                      </div>
                      <div className="min-h-[150px] bg-black/20 p-6 rounded-xl border border-white/5 text-sm leading-relaxed text-muted-foreground font-mono">
                        {project.marketing?.mvPrompts || "위의 설정을 완료한 후 [MV 프롬프트 생성] 버튼을 클릭하세요."}
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* SRT 자막 탭 */}
              <TabsContent value="srt" className="m-0 focus-visible:ring-0">
                <div className="space-y-10">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-foreground font-bold text-lg">
                      <FileText className="h-5 w-5 text-primary" /> 📄 SRT 자막 미리보기
                    </div>
                    
                    <div className="p-6 bg-white/5 rounded-2xl border border-white/10 space-y-6">
                      <div className="flex items-center gap-2 text-sm font-bold">
                        <Settings2 className="h-4 w-4 text-primary" /> ⚙️ 자막 생성 설정
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <Label className="text-xs font-bold text-muted-foreground flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5" /> 자막 표시 시간 (초)
                          </Label>
                          <Input 
                            type="number"
                            value={project.srtSettings?.displayTime || "16"}
                            onChange={(e) => updateSrtSetting('displayTime', e.target.value)}
                            className="bg-black/20 border-white/10 h-12 text-sm font-bold"
                          />
                          <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <Info className="h-3 w-3 text-yellow-500" /> 각 자막이 표시될 시간 (기본: 16초, 이미지 8초 대비 2배)
                          </p>
                        </div>
                        
                        <div className="space-y-3">
                          <Label className="text-xs font-bold text-muted-foreground flex items-center gap-2">
                            <Layout className="h-3.5 w-3.5" /> 자막당 표시할 줄 수
                          </Label>
                          <Select 
                            value={project.srtSettings?.linesPerSubtitle || "2줄 (두 줄씩 표시)"}
                            onValueChange={(v) => updateSrtSetting('linesPerSubtitle', v)}
                          >
                            <SelectTrigger className="bg-black/20 border-white/10 h-12 text-sm font-bold">
                              <SelectValue placeholder="줄 수 선택..." />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1줄 (한 줄씩 표시)">1줄 (한 줄씩 표시)</SelectItem>
                              <SelectItem value="2줄 (두 줄씩 표시)">2줄 (두 줄씩 표시)</SelectItem>
                              <SelectItem value="3줄 (세 줄씩 표시)">3줄 (세 줄씩 표시)</SelectItem>
                            </SelectContent>
                          </Select>
                          <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <Info className="h-3 w-3 text-yellow-500" /> 여러 줄을 하나의 자막으로 묶어 표시
                          </p>
                        </div>
                      </div>

                      <Button 
                        onClick={handleGenerateSrt}
                        disabled={srtLoading}
                        className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-bold rounded-2xl shadow-xl gap-2 text-lg"
                      >
                        {srtLoading ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                        SRT 자막 생성
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="min-h-[250px] bg-black/40 p-6 rounded-2xl border border-white/10 text-sm font-mono leading-relaxed text-muted-foreground whitespace-pre-wrap">
                      {project.marketing?.srtSubtitles || "자막 생성 버튼을 눌러주세요."}
                    </div>
                    
                    <div className="flex flex-wrap gap-3 pt-4">
                      <Button 
                        onClick={() => copyToClipboard(project.marketing?.srtSubtitles || '')}
                        className="h-12 px-6 bg-[#facc15] hover:bg-[#eab308] text-black font-bold rounded-xl gap-2 shadow-lg"
                      >
                        <Copy className="h-4 w-4" /> 자막 복사
                      </Button>
                      <Button 
                        variant="outline"
                        className="h-12 px-6 bg-[#10b981] hover:bg-[#059669] text-white border-none font-bold rounded-xl gap-2 shadow-lg"
                      >
                        <Apple className="h-4 w-4" /> 맥용 SRT 다운로드
                      </Button>
                      <Button 
                        variant="outline"
                        className="h-12 px-6 bg-[#10b981] hover:bg-[#059669] text-white border-none font-bold rounded-xl gap-2 shadow-lg"
                      >
                        <Monitor className="h-4 w-4" /> 윈도우용 SRT 다운로드
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* 업로드 가이드 대시보드 탭 */}
              <TabsContent value="guide" className="m-0 focus-visible:ring-0">
                <div className="space-y-12">
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                      <MonitorPlay className="h-6 w-6 text-primary" />
                      <span className="font-bold text-xl">🎬 자동 뮤직비디오 제작 시작</span>
                    </div>
                    <p className="text-sm text-muted-foreground">수노에서 다운로드한 음원 파일을 업로드하면, AI가 자동으로 MV 프롬프트를 생성하고 단계별 가이드를 제공합니다.</p>

                    <div className="space-y-4">
                      <Label className="text-sm font-bold flex items-center gap-2">📁 음원 파일 업로드 (MP3, WAV, M4A)</Label>
                      <div className="border-2 border-dashed border-white/10 rounded-3xl p-12 flex flex-col items-center justify-center gap-4 bg-black/20 hover:bg-black/30 transition-all cursor-pointer group">
                        <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                          <FileAudio className="h-8 w-8 text-primary" />
                        </div>
                        <div className="text-center">
                          <p className="text-base font-bold text-foreground/90">🎵 클릭하거나 드래그하여 수노 음원 파일을 업로드하세요</p>
                          <p className="text-xs text-muted-foreground mt-2 font-medium">최대 500MB, MP3, WAV, M4A 형식 지원</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <LayoutList className="h-6 w-6 text-primary" />
                        <span className="font-bold text-xl">📋 업로드 준비 체크리스트</span>
                      </div>
                      <Button variant="ghost" size="sm" onClick={handleResetChecklist} className="h-8 text-xs text-muted-foreground hover:text-white">초기화</Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {CHECKLIST_GROUPS.map((group, groupIdx) => (
                        <Card key={groupIdx} className="bg-white/5 border-white/10 rounded-2xl overflow-hidden shadow-lg">
                          <CardContent className="p-5 space-y-4">
                            <h4 className="font-bold text-sm text-primary-foreground border-b border-white/5 pb-2">{group.title}</h4>
                            <div className="space-y-2.5">
                              {group.items.map(item => (
                                <div key={item.id} className="flex items-start gap-3 group cursor-pointer" onClick={() => handleToggleChecklist(item.id)}>
                                  <Checkbox 
                                    checked={(project.marketingChecklist || []).includes(item.id)}
                                    onCheckedChange={() => handleToggleChecklist(item.id)}
                                    className="mt-1"
                                  />
                                  <span className={`text-xs leading-relaxed transition-colors ${
                                    (project.marketingChecklist || []).includes(item.id) 
                                      ? 'text-muted-foreground line-through' 
                                      : 'text-foreground/90 group-hover:text-primary'
                                  }`}>
                                    {item.label}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    <div className="space-y-4 p-8 bg-black/40 rounded-3xl border border-white/5">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-bold">진행률</span>
                        <span className="text-lg font-black text-primary">{progressPercent}%</span>
                      </div>
                      <Progress value={progressPercent} className="h-2.5" />
                      <p className="text-xs text-muted-foreground italic text-center">
                        {progressPercent === 100 ? "🎉 축하합니다! 모든 업로드 준비가 완료되었습니다." : "🚀 체크리스트를 완료하며 업로드를 준비하세요."}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-8 pt-8 border-t border-white/5">
                    <div className="flex items-center gap-3">
                      <Settings2 className="h-6 w-6 text-primary" />
                      <span className="font-bold text-xl">🛠️ 추천 도구 및 가이드</span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <div className="p-6 bg-[#6366f1]/5 rounded-3xl border border-[#6366f1]/20 space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-lg"><ImageIcon className="h-5 w-5 text-primary" /></div>
                            <span className="font-bold text-lg">🎨 AI 이미지 생성</span>
                          </div>
                          <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                            <p className="font-bold text-foreground">MV 프롬프트를 사용하여 이미지를 생성하세요:</p>
                            <ul className="list-disc pl-5 space-y-1.5">
                              <li><span className="font-semibold text-foreground">Midjourney:</span> 디스코드 봇 사용, 고품질 이미지</li>
                              <li><span className="font-semibold text-foreground">Runway:</span> 이미지→비디오 변환 가능</li>
                              <li><span className="font-semibold text-foreground">DALL-E 3:</span> ChatGPT Plus에서 사용</li>
                              <li><span className="font-semibold text-foreground">Stable Diffusion:</span> 무료 오픈소스</li>
                            </ul>
                            <Button onClick={() => copyToClipboard(project.marketing?.mvPrompts || '')} className="w-full h-10 mt-2 bg-primary/20 hover:bg-primary/30 text-primary border-none text-[11px] font-bold rounded-xl">
                              모든 MV 프롬프트 복사
                            </Button>
                          </div>
                        </div>

                        <div className="p-6 bg-green-500/5 rounded-3xl border border-green-500/20 space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-500/10 rounded-lg"><Scissors className="h-5 w-5 text-green-500" /></div>
                            <span className="font-bold text-lg">✂️ 비디오 편집</span>
                          </div>
                          <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                            <p className="font-bold text-foreground">추천 편집 도구:</p>
                            <ul className="list-disc pl-5 space-y-1.5">
                              <li><span className="font-semibold text-foreground">CapCut:</span> 무료, 모바일/PC 지원, 자막 자동 생성</li>
                              <li><span className="font-semibold text-foreground">Adobe Premiere:</span> 전문가용, 유료</li>
                              <li><span className="font-semibold text-foreground">Final Cut Pro:</span> 맥 전용, 유료</li>
                              <li><span className="font-semibold text-foreground">DaVinci Resolve:</span> 무료 전문 편집 도구</li>
                            </ul>
                            <p className="text-[11px] text-yellow-500 italic mt-2">💡 팁: CapCut은 자막 자동 생성 기능이 있어 SRT 파일 없이도 편리합니다.</p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="p-6 bg-purple-500/5 rounded-3xl border border-purple-500/20 space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-purple-500/10 rounded-lg"><Smartphone className="h-5 w-5 text-purple-500" /></div>
                            <span className="font-bold text-lg">📱 빠른 제작 방법</span>
                          </div>
                          <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                            <p className="font-bold text-foreground">가장 간단한 방법:</p>
                            <ul className="list-disc pl-5 space-y-1.5">
                              <li><span className="font-semibold text-foreground">Runway Gen-3 사용:</span> MV 프롬프트로 직접 비디오 생성</li>
                              <li><span className="font-semibold text-foreground">CapCut 템플릿 사용:</span> 이미지 슬라이드쇼 자동 생성</li>
                              <li><span className="font-semibold text-foreground">Canva 사용:</span> 이미지 + 음원으로 간단한 비디오 제작</li>
                            </ul>
                            <p className="text-[11px] text-primary-foreground bg-primary/20 p-2 rounded-lg font-bold mt-2 text-center">
                              ⚡ 가장 빠른 방법: Runway Gen-3로 프롬프트만 입력하면 비디오 자동 생성!
                            </p>
                          </div>
                        </div>

                        <div className="p-6 bg-white/5 rounded-3xl border border-white/10 space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-white/10 rounded-lg"><Link2 className="h-5 w-5 text-muted-foreground" /></div>
                            <span className="font-bold text-lg">🔗 유용한 링크</span>
                          </div>
                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <a href="https://midjourney.com" target="_blank" className="flex items-center gap-2 p-2 hover:bg-white/5 rounded-lg transition-all"><ExternalLink className="h-3 w-3" /> Midjourney</a>
                            <a href="https://runwayml.com" target="_blank" className="flex items-center gap-2 p-2 hover:bg-white/5 rounded-lg transition-all"><ExternalLink className="h-3 w-3" /> Runway ML</a>
                            <a href="https://capcut.com" target="_blank" className="flex items-center gap-2 p-2 hover:bg-white/5 rounded-lg transition-all"><ExternalLink className="h-3 w-3" /> CapCut</a>
                            <a href="https://canva.com" target="_blank" className="flex items-center gap-2 p-2 hover:bg-white/5 rounded-lg transition-all"><ExternalLink className="h-3 w-3" /> Canva</a>
                            <a href="https://studio.youtube.com" target="_blank" className="flex items-center gap-2 p-2 hover:bg-white/5 rounded-lg transition-all"><ExternalLink className="h-3 w-3" /> 유튜브 스튜디오</a>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-10 space-y-6">
                      <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                        <Download className="h-6 w-6 text-primary" />
                        <span className="font-bold text-xl">📦 원클릭 복사</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Button 
                          onClick={() => {
                            const allText = `제목: ${project.title}\n\n유튜브 설명: ${project.marketing?.youtubeDescription}\n\n틱톡 설명: ${project.marketing?.tiktokDescription}\n\n해시태그: ${project.marketing?.hashtags}`;
                            copyToClipboard(allText);
                          }}
                          className="h-16 bg-[#6366f1] hover:bg-[#4f46e5] text-white font-bold rounded-2xl gap-3 text-base shadow-xl shadow-indigo-500/10"
                        >
                          <Copy className="h-5 w-5" /> 모든 마케팅 자료 복사
                        </Button>
                        <Button 
                          className="h-16 bg-primary hover:bg-primary/90 text-white font-bold rounded-2xl gap-3 text-base shadow-xl shadow-primary/10"
                        >
                          <Download className="h-5 w-5" /> 모든 파일 다운로드
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground text-center italic">모든 마케팅 자료를 한 번에 복사하거나 파일로 다운로드할 수 있습니다.</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>

      <div className="flex justify-center gap-4 mt-12">
        <Button variant="outline" onClick={onPrev} className="h-14 px-10 rounded-xl border-white/10 hover:bg-white/5 gap-2 font-bold bg-[#1e293b]/50">
          <ChevronLeft className="h-5 w-5" /> 이전
        </Button>
        <Button onClick={onRestart} className="h-14 px-16 rounded-xl bg-[#6366f1] text-white hover:bg-[#4f46e5] shadow-lg gap-2 font-bold text-lg">
          <RefreshCw className="h-5 w-5" /> 새로 시작하기
        </Button>
      </div>

      <footer className="text-center space-y-2 py-10 opacity-60 mt-10 border-t border-white/5">
        <p className="text-sm font-medium">🎵 Music Creator - AI 가사 & 수노 프롬프트 & 마케팅 자료 생성기</p>
        <p className="text-xs text-muted-foreground">Powered by Google Gemini AI & ChatGPT ✨ | 뮤직모리 채널</p>
      </footer>
    </div>
  );
}
