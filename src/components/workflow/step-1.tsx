"use client";

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { Sparkles, Save, ChevronDown, PenLine, Wand2 } from 'lucide-react';
import { generateLyricsFromTheme } from '@/ai/flows/generate-lyrics-from-theme';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface Step1Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
}

export function Step1({ project, onUpdate, onNext }: Step1Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!project.theme) {
      toast({ title: "정보 부족", description: "주제 또는 컨셉을 입력해 주세요." });
      return;
    }

    setLoading(true);
    try {
      const result = await generateLyricsFromTheme({
        theme: project.theme || '',
        genre: project.genre || 'K-Pop',
        style: project.style || 'Emotional'
      });
      onUpdate({ originalLyrics: result.lyrics });
      toast({ title: "가사 생성됨", description: "노래 가사가 준비되었습니다." });
    } catch (error) {
      toast({ variant: "destructive", title: "생성 실패" });
    } finally {
      setLoading(false);
    }
  };

  const sunoTags = ["발라드", "팝 록", "R&B", "K-Pop", "어쿠스틱"];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex items-center justify-between mb-2">
        <div className="flex flex-col">
          <h2 className="text-xl font-bold flex items-center gap-2">
            가사 작성
          </h2>
          <p className="text-xs text-muted-foreground">직접 작성하거나 AI가 생성해드립니다</p>
        </div>
        <Button size="sm" variant="default" className="bg-green-600 hover:bg-green-700 h-8 gap-1">
          <Save className="h-3.5 w-3.5" /> 저장
        </Button>
      </div>

      <div className="flex gap-2 mb-6">
        <Button 
          variant={project.isManualEntry ? "default" : "secondary"} 
          size="sm" 
          className="h-8 gap-2"
          onClick={() => onUpdate({ isManualEntry: true })}
        >
          <PenLine className="h-3.5 w-3.5 text-yellow-500" /> 직접 작성
        </Button>
        <Button 
          variant={!project.isManualEntry ? "default" : "secondary"} 
          size="sm" 
          className="h-8 gap-2"
          onClick={() => onUpdate({ isManualEntry: false })}
        >
          <Wand2 className="h-3.5 w-3.5 text-purple-500" /> AI 생성
        </Button>
      </div>

      <Card className="bg-secondary/20 border-border/50 overflow-hidden">
        <CardContent className="p-6 space-y-6">
          <div className="space-y-2">
            <Label className="text-sm font-bold flex items-center gap-1">
              곡 제목 (한글/영어)
            </Label>
            <Input 
              placeholder="예: 별빛 아래서 (Under the Starlight)" 
              className="bg-black/40 border-none h-11 text-sm focus-visible:ring-primary"
              value={project.title} 
              onChange={(e) => onUpdate({ title: e.target.value })}
            />
          </div>
          
          <div className="space-y-2">
            <Label className="text-sm font-bold flex items-center gap-1">
              가사 내용 <span className="text-primary text-[10px] ml-1">(지시어 포함 가능)</span>
            </Label>
            <Textarea 
              placeholder="여기에 가사를 입력해주세요. 지시어를 포함하여 작성할 수 있습니다.&#10;&#10;예시 (지시어 포함):&#10;[Intro]&#10;[Verse 1] 어둡던 밤..."
              className="bg-black/40 border-none min-h-[250px] text-sm font-mono leading-relaxed focus-visible:ring-primary scrollbar-hide"
              value={project.originalLyrics || ''}
              onChange={(e) => onUpdate({ originalLyrics: e.target.value })}
            />
          </div>

          <div className="space-y-4 pt-4 border-t border-border/30">
            <div className="flex items-center gap-2">
              <Music className="h-4 w-4 text-primary" />
              <Label className="text-sm font-bold">수노 스타일 프롬프트 <span className="text-muted-foreground text-[10px] ml-1">(선택사항)</span></Label>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {sunoTags.map(tag => (
                <Badge 
                  key={tag} 
                  variant="secondary" 
                  className="bg-secondary/60 hover:bg-primary/20 cursor-pointer px-3 py-1 text-[11px]"
                  onClick={() => onUpdate({ step2Tags: (project.step2Tags || "") + " " + tag })}
                >
                  {tag}
                </Badge>
              ))}
            </div>

            <Textarea 
              placeholder="전체 노래에 대한 스타일 프롬프트를 작성하세요. 장르, 분위기, 박자, 보컬, 악기 등을 포함할 수 있습니다.&#10;&#10;예시:&#10;K-Pop Ballad, emotional, 72 BPM, soft and warm vocals, piano and strings..."
              className="bg-black/40 border-none min-h-[120px] text-sm focus-visible:ring-primary"
              value={project.sunoStylePrompt || ''}
              onChange={(e) => onUpdate({ sunoStylePrompt: e.target.value })}
            />
            <p className="text-[10px] text-yellow-500/80 italic flex items-center gap-1">
              💡 이 프롬프트는 2단계 수노 변환 단계의 스타일 프롬프트에 자동으로 반영됩니다.
            </p>
          </div>

          <Collapsible className="pt-4 border-t border-border/30">
            <CollapsibleTrigger asChild>
              <div className="flex items-center justify-between cursor-pointer py-2">
                <div className="flex items-center gap-2">
                  <LayoutGrid className="h-4 w-4 text-green-500" />
                  <Label className="text-sm font-bold cursor-pointer">참고 가사 (선택사항)</Label>
                </div>
                <ChevronDown className="h-4 w-4 opacity-50" />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-4">
              <Textarea 
                placeholder="참고할만한 다른 노래의 가사나 컨셉을 입력하세요..."
                className="bg-black/40 border-none min-h-[100px] text-xs"
                value={project.referenceLyrics || ''}
                onChange={(e) => onUpdate({ referenceLyrics: e.target.value })}
              />
            </CollapsibleContent>
          </Collapsible>

          <div className="pt-8 flex justify-end">
            <Button onClick={onNext} className="bg-primary hover:bg-primary/90 px-8">
              다음 단계: 수노 변환
            </Button>
          </div>
        </CardContent>
      </Card>

      {!project.isManualEntry && (
        <Card className="mt-6 bg-primary/5 border-primary/20">
          <CardHeader className="py-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              AI 가사 생성 도구
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="space-y-2">
              <Label className="text-xs">주제 / 컨셉</Label>
              <Input 
                placeholder="예: 서울의 비 오는 날, 잃어버린 사랑..." 
                className="bg-black/20 text-xs h-9"
                value={project.theme || ''} 
                onChange={(e) => onUpdate({ theme: e.target.value })}
              />
            </div>
            <Button 
              onClick={handleGenerate} 
              disabled={loading} 
              className="w-full h-9 text-xs"
            >
              {loading ? "생성 중..." : "AI로 가사 초안 생성하기"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Music(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  )
}