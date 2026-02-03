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
  Bot
} from 'lucide-react';
import { generateMarketingMaterial } from '@/ai/flows/generate-marketing-material';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface Step6Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onPrev: () => void;
  onRestart: () => void;
}

export function Step6({ project, onUpdate, onPrev, onRestart }: Step6Props) {
  const [loading, setLoading] = useState(false);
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
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-7xl mx-auto">
      {/* 상단 헤더 */}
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

            <div className="mt-8 bg-black/30 rounded-2xl border border-white/5 overflow-hidden">
              {tabs.map(tab => (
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
                          (project.marketing as any)[`${tab.id}Ideas`] ||
                          (project.marketing as any)[`${tab.id}Prompts`] ||
                          (project.marketing as any)[`${tab.id}Subtitles`] ||
                          (project.marketing as any)[`${tab.id}Guide`] ||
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
                          (project.marketing as any)[`${tab.id}Ideas`] ||
                          (project.marketing as any)[`${tab.id}Prompts`] ||
                          (project.marketing as any)[`${tab.id}Subtitles`] ||
                          (project.marketing as any)[`${tab.id}Guide`] ||
                          project.marketing?.hashtags || ''
                        )}
                        className="h-11 px-8 bg-[#10b981] hover:bg-[#059669] text-white font-bold rounded-xl gap-2 shadow-lg"
                      >
                        <Copy className="h-4 w-4" /> 복사
                      </Button>
                    </div>
                  </div>
                </TabsContent>
              ))}
            </div>
          </Tabs>
        </CardContent>
      </Card>

      {/* 하단 내비게이션 */}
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
