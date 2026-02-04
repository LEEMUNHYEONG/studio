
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
  Bot
} from 'lucide-react';
import { generateMarketingMaterial } from '@/ai/flows/generate-marketing-material';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { storage } from '@/lib/storage';

interface Step6Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onPrev: () => void;
  onRestart: () => void;
  aiModel: 'Gemini' | 'ChatGPT';
}

export function Step6({ project, onUpdate, onPrev, onRestart, aiModel }: Step6Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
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
      onUpdate({ data: { ...project.data, marketing: result } });
      toast({ title: "마케팅 자료 생성 완료" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "생성 실패", description: error.message || "마케팅 자료 생성 중 오류가 발생했습니다." });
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
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-full mx-auto">
      <div className="flex flex-col items-center gap-2 text-center mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <Megaphone className="h-6 w-6 text-primary" />
          마케팅 자료
        </h2>
      </div>

      <div className="flex justify-end mb-4">
        <Button onClick={handleGenerate} disabled={loading} className="h-10 px-6 bg-[#6366f1] font-bold rounded-xl gap-2 shadow-lg">
          {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {loading ? "생성 중..." : "AI 마케팅 자료 생성"}
        </Button>
      </div>

      <Card className="bg-[#0f172a] border-white/5 shadow-2xl rounded-2xl overflow-hidden">
        <CardContent className="p-8 space-y-8">
          <Tabs defaultValue="youtube" className="w-full">
            <TabsList className="bg-black/40 border border-white/5 p-1 h-auto flex flex-wrap gap-1 rounded-xl">
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <TabsTrigger key={tab.id} value={tab.id} className="data-[state=active]:bg-primary h-9 px-4 rounded-lg text-xs gap-2 transition-all">
                    <Icon className="h-3.5 w-3.5" /> {tab.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>

            <div className="mt-8">
              {tabs.map(tab => (
                <TabsContent key={tab.id} value={tab.id} className="m-0">
                  <div className="space-y-6">
                    <div className="min-h-[350px] bg-black/20 p-6 rounded-xl border border-white/5">
                      <div className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap font-medium">
                        {project.data.marketing ? (
                          (project.data.marketing as any)[`${tab.id}Description`] || (project.data.marketing as any)[tab.id] || (project.data.marketing as any)[`${tab.id}Ideas`] || (project.data.marketing as any)[`${tab.id}Prompts`] || (project.data.marketing as any)[`${tab.id}Subtitles`] || (project.data.marketing as any)[`${tab.id}Guide`] || project.data.marketing.hashtags
                        ) : (
                          <div className="flex flex-col items-center justify-center h-[300px] opacity-30 gap-4">
                            <Bot className="h-12 w-12" />
                            <p className="italic">AI 마케팅 자료 생성 버튼을 클릭하세요.</p>
                          </div>
                        )}
                      </div>
                    </div>
                    {project.data.marketing && (
                      <Button onClick={() => copyToClipboard((project.data.marketing as any)[`${tab.id}Description`] || (project.data.marketing as any)[tab.id] || '')} className="h-11 px-8 bg-[#10b981] font-bold rounded-xl gap-2 shadow-lg">
                        <Copy className="h-4 w-4" /> 복사
                      </Button>
                    )}
                  </div>
                </TabsContent>
              ))}
            </div>
          </Tabs>
        </CardContent>
      </Card>

      <div className="flex justify-center gap-4 mt-12">
        <Button variant="outline" onClick={onPrev} className="h-14 px-10 rounded-xl">이전</Button>
        <Button onClick={onRestart} className="h-14 px-16 rounded-xl bg-[#6366f1] font-bold text-lg"><RefreshCw className="h-5 w-5 mr-2" /> 새로 시작하기</Button>
      </div>
    </div>
  );
}
