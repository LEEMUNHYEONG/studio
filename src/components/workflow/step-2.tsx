"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Project } from '@/lib/types';
import { 
  Music, 
  Copy, 
  Wand2, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Save, 
  Speaker, 
  Mic2, 
  Mic,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { convertLyricsToSunoPrompt } from '@/ai/flows/convert-lyrics-to-suno-prompt';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Step2Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
  onPrev: () => void;
}

const SOUND_SETTINGS = ["스테레오", "와이드 스테레오", "모노", "서라운드", "바이노럴", "3D 오디오", "공간 오디오", "몰입형"];
const LOCATIONS = ["실외", "야외", "공원", "해변", "산", "실내", "스튜디오", "홈 스튜디오", "공연장", "콘서트홀", "라이브 하우스", "클럽", "교회", "성당", "극장", "오픈 에어", "야외 무대", "아레나", "스타디움", "카페", "바", "레스토랑", "거리", "지하철", "지하도"];
const VOCAL_STYLES = [
  "👩 여성 (감성)", "👩‍🎤 여성 (고음)", "👩‍🦰 여성 (속삭임)", "👩‍💼 여성 (파워풀)", 
  "👨 남성 (저음)", "👨‍🎤 남성 (중음)", "👨‍🎨 남성 (고음)", "🎸 남성 (락)",
  "👫 듀엣 (하모니)", "💑 듀엣 (콜앤리스폰스)", "🎤 듀엣 (교대)",
  "🎵 하모니 (레이어드)", "👥 코러스 (합창)", "🎤 랩/스포큰", "💨 속삭임 (브리시)"
];
const TEMPOS = [
  { label: "🐌 매우 느림 (60)", bpm: "60 BPM" },
  { label: "🐢 느림 (70)", bpm: "70 BPM" },
  { label: "🚶 보통 (90)", bpm: "90 BPM" },
  { label: "🏃 빠름 (120)", bpm: "120 BPM" },
  { label: "⚡ 매우 빠름 (140)", bpm: "140 BPM" },
  { label: "🚀 초고속 (160)", bpm: "160 BPM" }
];
const INSTRUMENTS = [
  "피아노", "그랜드 피아노", "일렉트릭 피아노", "로즈", "오르간", "하몬드 오르간", "하프시코드", "클라비넷", "아코디언", "멜로디카",
  "기타", "어쿠스틱 기타", "일렉트릭 기타", "클래식 기타", "베이스 기타", "우쿨렐레", "만돌린", "밴조", "시타르",
  "현악기", "바이올린", "비올라", "첼로", "더블 베이스", "하프", "현악 앙상블", "오케스트라", "실내악",
  "플루트", "색소폰", "트럼펫", "트럼본", "호른", "클라리넷", "오보에", "바순", "하모니카", "브라스", "우드윈드",
  "드럼", "드럼 키트", "드럼 머신", "808", "909", "퍼커션", "팀파니", "심벌즈", "탬버린", "실로폰", "마림바", "비브라폰", "벨",
  "신스", "신시사이저", "아날로그 신스", "디지털 신스", "패드", "리드", "베이스 신스", "일렉트로닉", "샘플러", "시퀀서", "아르페지에이터", "모듈러",
  "베이스", "일렉트릭 베이스", "어쿠스틱 베이스", "신스 베이스", "서브 베이스",
  "재즈 트리오", "재즈 콰르텟", "빅 밴드", "록 밴드", "펑크 밴드", "메탈 밴드", "일렉트로닉 밴드",
  "앰비언트", "로파이", "하우스", "테크노", "트랜스", "덥스텝", "드럼 앤 베이스", "트랩", "힙합", "R&B", "소울", "펑크", "디스코", "레게", "라틴", "월드 뮤직"
];

export function Step2({ project, onUpdate, onNext, onPrev }: Step2Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleToggleTag = (field: keyof Project, item: string) => {
    const current = (project[field] as string[]) || [];
    const updated = current.includes(item)
      ? current.filter(i => i !== item)
      : [...current, item];
    onUpdate({ [field]: updated });
  };

  const handleGenerateAI = async () => {
    setLoading(true);
    try {
      const result = await convertLyricsToSunoPrompt({
        lyrics: project.originalLyrics || '',
        genre: (project.selectedGenres || []).join(", "),
        mood: (project.selectedMoods || []).join(", "),
        tempo: project.tempo || "90 BPM",
        soundSetting: project.soundSetting,
        locations: project.performanceLocations,
        vocalStyles: project.vocalStyles,
        instruments: project.selectedInstruments
      });
      
      onUpdate({ 
        sunoLyrics: result.sunoLyrics,
        sunoStylePromptFull: result.sunoStylePrompt,
        sunoStylePromptTranslation: result.translation
      });
      toast({ title: "수노 가사 및 프롬프트 생성됨", description: "AI가 설정을 반영하여 최적화했습니다." });
    } catch (error) {
      toast({ variant: "destructive", title: "생성 실패", description: "AI 변환 중 오류가 발생했습니다." });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "복사됨!" });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-full">
      <div className="flex flex-col items-center gap-2 text-center mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <Music className="h-6 w-6 text-primary" />
          수노 AI 가사 변환 <span className="text-muted-foreground font-normal">💬 ChatGPT</span>
        </h2>
        <p className="text-sm text-muted-foreground">AI가 지침서 기준으로 구조 태그와 지시어를 추가합니다</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Lyrics Editor */}
        <div className="space-y-6">
          <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden">
            <CardContent className="p-6 space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="text-[15px] font-bold flex items-center gap-2">📝 제목</Label>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.title)} className="h-8 text-xs">복사</Button>
                </div>
                <Input 
                  value={project.title} 
                  onChange={(e) => onUpdate({ title: e.target.value })}
                  placeholder="노래 제목을 입력하세요"
                  className="bg-[#1e293b]/40 border-white/10 h-12 rounded-xl"
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="text-[15px] font-bold">수노용 가사 (편집 가능)</Label>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => onUpdate({ sunoLyrics: project.sunoLyrics })}>저장</Button>
                    <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => copyToClipboard(project.sunoLyrics || '')}>복사</Button>
                  </div>
                </div>
                <Textarea 
                  value={project.sunoLyrics || ''} 
                  onChange={(e) => onUpdate({ sunoLyrics: e.target.value })}
                  placeholder="AI로 프롬프트 생성을 클릭하거나 가사를 직접 편집하세요..."
                  className="bg-[#1e293b]/40 border-white/10 min-h-[600px] text-sm font-mono leading-relaxed rounded-xl scrollbar-hide"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Settings Panel */}
        <div className="space-y-6">
          <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden">
            <CardContent className="p-6 space-y-8">
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-purple-400" />
                  <span className="font-bold">스타일 프롬프트 <span className="text-xs text-muted-foreground font-normal">💬 ChatGPT</span></span>
                </div>
                <span className="text-[10px] text-muted-foreground">수노 AI 스타일란에 입력할 프롬프트 (1,000자 이내)</span>
              </div>

              {/* Sound Settings */}
              <div className="space-y-4">
                <Label className="text-[13px] font-bold flex items-center gap-2">🔊 음향 설정 (단일 선택)</Label>
                <div className="flex flex-wrap gap-1.5">
                  {SOUND_SETTINGS.map(item => (
                    <Badge 
                      key={item} 
                      variant={project.soundSetting === item ? "default" : "secondary"}
                      className={`cursor-pointer px-3 py-1 text-[11px] transition-all ${project.soundSetting === item ? 'bg-primary scale-105' : 'bg-[#1e293b] hover:bg-white/10'}`}
                      onClick={() => onUpdate({ soundSetting: item })}
                    >
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Performance Locations */}
              <div className="space-y-4">
                <Label className="text-[13px] font-bold flex items-center gap-2">🎵 연주 장소 (음향 반영, 다중 선택 가능)</Label>
                <div className="flex flex-wrap gap-1.5">
                  {LOCATIONS.map(item => (
                    <Badge 
                      key={item} 
                      variant={project.performanceLocations?.includes(item) ? "default" : "secondary"}
                      className={`cursor-pointer px-3 py-1 text-[11px] transition-all ${project.performanceLocations?.includes(item) ? 'bg-primary scale-105' : 'bg-[#1e293b] hover:bg-white/10'}`}
                      onClick={() => handleToggleTag('performanceLocations', item)}
                    >
                      {item}
                    </Badge>
                  ))}
                  <Badge variant="outline" className="cursor-pointer border-dashed text-[11px]"><Plus className="h-3 w-3 mr-1" /> 기타</Badge>
                </div>
              </div>

              {/* Vocal Styles */}
              <div className="space-y-4">
                <Label className="text-[13px] font-bold flex items-center gap-2">보컬 스타일 (복수 선택 가능)</Label>
                <div className="flex flex-wrap gap-1.5">
                  {VOCAL_STYLES.map(item => (
                    <Badge 
                      key={item} 
                      variant={project.vocalStyles?.includes(item) ? "default" : "secondary"}
                      className={`cursor-pointer px-3 py-1 text-[11px] transition-all ${project.vocalStyles?.includes(item) ? 'bg-primary scale-105' : 'bg-[#1e293b] hover:bg-white/10'}`}
                      onClick={() => handleToggleTag('vocalStyles', item)}
                    >
                      {item}
                    </Badge>
                  ))}
                </div>
                <p className="text-[10px] text-muted-foreground italic">💡 여러 보컬 스타일을 선택하면 듀엣이나 하모니로 생성됩니다.</p>
              </div>

              {/* Tempo */}
              <div className="space-y-4">
                <Label className="text-[13px] font-bold">⏱️ 템포 (BPM)</Label>
                <div className="flex flex-wrap gap-1.5">
                  {TEMPOS.map(item => (
                    <Badge 
                      key={item.bpm} 
                      variant={project.tempo === item.bpm ? "default" : "secondary"}
                      className={`cursor-pointer px-3 py-1 text-[11px] transition-all ${project.tempo === item.bpm ? 'bg-primary scale-105' : 'bg-[#1e293b] hover:bg-white/10'}`}
                      onClick={() => onUpdate({ tempo: item.bpm })}
                    >
                      {item.label}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Instruments */}
              <div className="space-y-4">
                <Label className="text-[13px] font-bold">🎸 악기 구성 (다중 선택 가능)</Label>
                <div className="flex flex-wrap gap-1.5 max-h-[200px] overflow-y-auto scrollbar-hide bg-[#1e293b]/20 p-3 rounded-xl border border-white/5">
                  {INSTRUMENTS.map(item => (
                    <Badge 
                      key={item} 
                      variant={project.selectedInstruments?.includes(item) ? "default" : "secondary"}
                      className={`cursor-pointer px-3 py-1 text-[11px] transition-all ${project.selectedInstruments?.includes(item) ? 'bg-primary scale-105' : 'bg-[#1e293b] hover:bg-white/10'}`}
                      onClick={() => handleToggleTag('selectedInstruments', item)}
                    >
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Generated Style Prompt */}
              <div className="space-y-4 pt-4 border-t border-white/5">
                <div className="flex justify-between items-center">
                  <Label className="text-[13px] font-bold">생성된 스타일 프롬프트</Label>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" className="h-7 text-[10px]">저장</Button>
                    <Button variant="ghost" size="sm" className="h-7 text-[10px]" onClick={() => copyToClipboard(project.sunoStylePromptFull || '')}>복사</Button>
                  </div>
                </div>
                <Textarea 
                  value={project.sunoStylePromptFull || ''} 
                  readOnly
                  placeholder="영어 프롬프트가 여기에 생성됩니다..."
                  className="bg-black/40 border-white/5 min-h-[120px] text-xs font-mono text-purple-300 rounded-xl"
                />
              </div>

              {/* Translation */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-[13px] font-bold">한글 해석</Label>
                  <Button variant="ghost" size="sm" className="h-7 text-[10px]"><RefreshCw className="h-3 w-3 mr-1" /> 새로고침</Button>
                </div>
                <div className="p-3 bg-secondary/20 rounded-xl text-xs text-muted-foreground min-h-[60px]">
                  {project.sunoStylePromptTranslation || "AI로 프롬프트 생성 시 해석이 여기에 나타납니다..."}
                </div>
              </div>

              {/* Action Button */}
              <Button 
                onClick={handleGenerateAI} 
                disabled={loading}
                className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-xl transition-all hover:scale-[1.01] gap-2"
              >
                <Sparkles className="h-5 w-5" />
                {loading ? "AI가 프롬프트를 설계 중..." : "✨ AI로 프롬프트 생성"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex justify-center gap-4 mt-12">
        <Button variant="outline" onClick={onPrev} className="h-12 px-8 rounded-xl border-white/10 hover:bg-white/5 gap-2">
          <ChevronLeft className="h-4 w-4" /> 이전 단계로
        </Button>
        <Button onClick={onNext} className="h-12 px-12 rounded-xl bg-[#6366f1] text-white hover:bg-[#4f46e5] shadow-lg gap-2">
          다음 단계로 <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <footer className="text-center space-y-2 py-10 opacity-60">
        <p className="text-sm font-medium">🎵 Music Creator - AI 가사 & 수노 프롬프트 & 마케팅 자료 생성기</p>
        <p className="text-xs text-muted-foreground">Powered by Google Gemini AI & ChatGPT ✨ | 뮤직모리 채널</p>
      </footer>
    </div>
  );
}
