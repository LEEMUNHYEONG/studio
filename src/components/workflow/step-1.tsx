
"use client";

import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { Save, PenLine, Wand2, Plus, Music2, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { generateLyricsFromTheme } from '@/ai/flows/generate-lyrics-from-theme';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CATEGORIES } from '@/lib/constants';

interface Step1Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
}

const SUNO_TAGS = ["발라드", "팝 록", "R&B", "K-Pop", "어쿠스틱"];

export function Step1({ project, onUpdate, onNext }: Step1Props) {
  const [loading, setLoading] = useState(false);
  const [isRefOpen, setIsRefOpen] = useState(false);
  const { toast } = useToast();

  const handleToggleTag = (categoryKey: string, item: string) => {
    const fieldKey = categoryKey === 'length' ? 'lyricLength' : `selected${categoryKey.charAt(0).toUpperCase() + categoryKey.slice(1)}s`;
    
    if (categoryKey === 'length') {
      onUpdate({ lyricLength: project.lyricLength === item ? undefined : item });
      return;
    }

    const current = (project[fieldKey as keyof Project] as string[]) || [];
    const updated = current.includes(item)
      ? current.filter(i => i !== item)
      : [...current, item];
    
    onUpdate({ [fieldKey]: updated });
  };

  const handleSunoTagClick = (tag: string) => {
    const current = project.sunoStylePrompt || "";
    if (current.includes(tag)) return;
    onUpdate({ sunoStylePrompt: current ? `${current}, ${tag}` : tag });
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const themeString = [
        ...(project.selectedEras || []),
        ...(project.selectedThemes || []),
        ...(project.selectedPerspectives || []),
        ...(project.selectedTimeframes || []),
        ...(project.selectedElements || []),
        ...(project.selectedLocations || []),
        project.additionalKeywords,
        project.lyricLength
      ].filter(Boolean).join(", ");

      const genreString = (project.selectedGenres || []).join(", ");
      const moodString = (project.selectedMoods || []).join(", ");

      const result = await generateLyricsFromTheme({
        theme: themeString || '자유 주제',
        genre: genreString || 'K-Pop',
        style: moodString || '감성적'
      });
      
      onUpdate({ originalLyrics: result.lyrics });
      toast({ title: "가사 생성됨", description: "AI가 요청하신 조건에 맞춰 가사를 작성했습니다." });
    } catch (error) {
      toast({ variant: "destructive", title: "생성 실패", description: "가사 생성 중 오류가 발생했습니다." });
    } finally {
      setLoading(false);
    }
  };

  const renderTagGroup = (key: string, data: { label: string, items: string[] }) => (
    <div className="space-y-3" key={key}>
      <Label className="text-[13px] font-bold text-foreground/90 flex items-center gap-2">
        {data.label}
      </Label>
      <div className="flex flex-wrap gap-1.5">
        {data.items.map(item => {
          const fieldKey = key === 'length' ? 'lyricLength' : `selected${key.charAt(0).toUpperCase() + key.slice(1)}s`;
          const isSelected = key === 'length' 
            ? project.lyricLength === item 
            : ((project[fieldKey as keyof Project] as string[]) || []).includes(item);
          
          return (
            <Badge 
              key={item} 
              variant={isSelected ? "default" : "secondary"} 
              className={`cursor-pointer px-3 py-1 text-[11px] font-medium transition-all ${
                isSelected 
                  ? 'bg-primary text-white scale-105 shadow-sm' 
                  : 'bg-[#1e293b] hover:bg-[#2d3a4f] text-muted-foreground'
              }`}
              onClick={() => handleToggleTag(key, item)}
            >
              {item}
            </Badge>
          );
        })}
        <Badge variant="outline" className="cursor-pointer border-dashed border-muted-foreground/50 text-[11px] text-muted-foreground hover:bg-white/5">
          <Plus className="h-3 w-3 mr-1" /> 기타(추가)
        </Badge>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-7xl mx-auto">
      <div className="flex flex-col items-center gap-2 text-center mb-8">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          가사 작성
        </h2>
        <p className="text-sm text-muted-foreground">직접 작성하거나 AI가 생성해드립니다</p>
      </div>

      <div className="flex gap-2 p-1 bg-[#1e293b]/50 rounded-xl border border-white/5 w-fit mx-auto mb-10">
        <Button 
          variant={project.isManualEntry ? "default" : "ghost"} 
          size="sm" 
          className={`h-10 gap-2 px-8 rounded-lg transition-all ${project.isManualEntry ? 'bg-[#facc15] text-black font-bold shadow-md' : 'text-muted-foreground'}`}
          onClick={() => onUpdate({ isManualEntry: true })}
        >
          ✍️ 직접 작성
        </Button>
        <Button 
          variant={!project.isManualEntry ? "default" : "ghost"} 
          size="sm" 
          className={`h-10 gap-2 px-8 rounded-lg transition-all ${!project.isManualEntry ? 'bg-[#facc15] text-black font-bold shadow-md' : 'text-muted-foreground'}`}
          onClick={() => onUpdate({ isManualEntry: false })}
        >
          🤖 AI 생성
        </Button>
      </div>

      <Card className="bg-[#0f172a] border-white/5 shadow-2xl overflow-hidden rounded-2xl">
        <CardContent className="p-8 space-y-10">
          {project.isManualEntry ? (
            <div className="space-y-10">
              <div className="space-y-3">
                <Label className="text-[15px] font-bold text-foreground/90 flex items-center gap-2">곡 제목 (한글/영어)</Label>
                <Input 
                  placeholder="예: 별빛 아래서 (Under the Starlight)" 
                  className="bg-[#1e293b]/40 border-white/10 h-14 text-lg focus:ring-primary focus:border-primary transition-all rounded-xl"
                  value={project.title} 
                  onChange={(e) => onUpdate({ title: e.target.value })}
                />
              </div>
              
              <div className="space-y-3">
                <Label className="text-[15px] font-bold text-foreground/90 flex items-center gap-2">
                  가사 내용 (지시어 포함 가능)
                </Label>
                <Textarea 
                  placeholder="여기에 가사를 입력해주세요. 지시어를 포함하여 작성할 수 있습니다.&#10;&#10;예시 (지시어 포함):&#10;[Intro]&#10;[Tempo: 68 BPM] [Vocal: Breathless whisper] [Reverb: Wide stereo]&#10;어둠 속에 빛나는 별처럼&#10;너의 눈동자가 날 비춰..."
                  className="bg-[#1e293b]/40 border-white/10 min-h-[400px] text-base font-mono leading-relaxed focus:ring-primary focus:border-primary rounded-xl scrollbar-hide"
                  value={project.originalLyrics || ''}
                  onChange={(e) => onUpdate({ originalLyrics: e.target.value })}
                />
              </div>

              <div className="space-y-4">
                <Label className="text-[15px] font-bold text-foreground/90 flex items-center gap-2">
                  🎵 수노 스타일 프롬프트 (선택사항)
                </Label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {SUNO_TAGS.map(tag => (
                    <Badge 
                      key={tag} 
                      variant="secondary" 
                      className="cursor-pointer bg-[#1e293b] hover:bg-white hover:text-black text-muted-foreground px-4 py-1.5 transition-all rounded-lg"
                      onClick={() => handleSunoTagClick(tag)}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
                <Textarea 
                  placeholder="전체 노래에 대한 스타일 프롬프트를 작성하세요. 장르, 분위기, 박자, 보컬, 악기 등을 포함할 수 있습니다."
                  className="bg-[#1e293b]/40 border-white/10 min-h-[150px] text-sm font-mono leading-relaxed rounded-xl scrollbar-hide"
                  value={project.sunoStylePrompt || ''}
                  onChange={(e) => onUpdate({ sunoStylePrompt: e.target.value })}
                />
                <p className="text-[11px] text-muted-foreground">
                  💡 이 프롬프트는 2단계 수노 변환 단계의 스타일 프롬프트에 자동으로 반영됩니다.
                </p>
              </div>

              <Collapsible open={isRefOpen} onOpenChange={setIsRefOpen} className="w-full space-y-2">
                <div className="flex items-center justify-between p-4 bg-[#1e293b]/30 rounded-xl border border-white/5">
                  <Label className="text-[15px] font-bold flex items-center gap-2">📚 참고 가사 (선택사항)</Label>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="hover:bg-white/5">
                      {isRefOpen ? '접기' : '펼치기'} {isRefOpen ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />}
                    </Button>
                  </CollapsibleTrigger>
                </div>
                <CollapsibleContent>
                  <Textarea 
                    placeholder="참고할만한 다른 가사가 있다면 입력해주세요."
                    className="bg-[#1e293b]/40 border-white/10 min-h-[200px] text-sm font-mono leading-relaxed rounded-xl scrollbar-hide mt-2"
                    value={project.referenceLyrics || ''}
                    onChange={(e) => onUpdate({ referenceLyrics: e.target.value })}
                  />
                </CollapsibleContent>
              </Collapsible>
            </div>
          ) : (
            <div className="space-y-12">
              <div className="grid grid-cols-1 gap-10">
                {Object.entries(CATEGORIES).map(([key, data]) => {
                  if (['location', 'genre', 'mood'].includes(key)) return null;
                  return renderTagGroup(key, data);
                })}
                
                <div className="space-y-4">
                  <Label className="text-[13px] font-bold text-foreground/90">📝 추가 키워드 (선택사항)</Label>
                  <Input 
                    placeholder="예: 커피향, 창문, 오래된 노래..." 
                    className="bg-[#1e293b]/40 border-white/10 h-12 rounded-xl focus:ring-primary"
                    value={project.additionalKeywords || ''}
                    onChange={(e) => onUpdate({ additionalKeywords: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="space-y-10 pt-10 border-t border-white/5">
            {renderTagGroup('location', CATEGORIES.location)}
            {renderTagGroup('genre', CATEGORIES.genre)}
            {renderTagGroup('mood', CATEGORIES.mood)}
          </div>

          <div className="pt-10 space-y-6">
            <Button 
              onClick={handleGenerate} 
              disabled={loading} 
              className="w-full h-16 text-lg font-bold bg-white text-black hover:bg-white/90 rounded-2xl shadow-xl transition-all hover:scale-[1.01] active:scale-[0.99] gap-3"
            >
              <Sparkles className="h-6 w-6 text-purple-600" />
              {loading ? "AI가 영감을 얻는 중..." : "AI로 4개 가사 생성하기"}
            </Button>
            
            <div className="flex justify-center">
              <Button onClick={onNext} className="h-12 px-16 text-base font-bold rounded-xl bg-[#6366f1] text-white hover:bg-[#4f46e5] shadow-lg gap-2">
                다음 단계로 <ChevronDown className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
