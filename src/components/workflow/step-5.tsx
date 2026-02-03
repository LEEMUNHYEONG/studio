
"use client";

import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { 
  Target, 
  Copy, 
  ChevronLeft, 
  ChevronRight, 
  RefreshCw, 
  FileAudio, 
  CheckCircle2, 
  ExternalLink,
  Save,
  Info,
  Zap,
  BarChart3,
  Bot,
  Music
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface Step5Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step5({ project, onUpdate, onNext, onPrev }: Step5Props) {
  const { toast } = useToast();
  const [analyzing, setAnalyzing] = useState(false);

  const copyToClipboard = (text: string, title: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: `${title} 복사됨`, description: "클립보드에 저장되었습니다." });
  };

  const handleUploadClick = () => {
    setAnalyzing(true);
    // 모의 분석 프로세스
    setTimeout(() => {
      setAnalyzing(false);
      toast({ title: "음원 분석 완료", description: "Gemini가 음원 특성을 파악하여 가사에 반영했습니다." });
    }, 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-full mx-auto">
      {/* 상단 헤더 */}
      <div className="flex flex-col items-center gap-2 text-center mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <Target className="h-6 w-6 text-primary" />
          5단계: 최종 출력
        </h2>
        <p className="text-sm text-muted-foreground">수노 AI에 바로 사용할 수 있는 최종 결과물</p>
      </div>

      <div className="flex justify-end gap-2 mb-4">
        <Button variant="outline" size="sm" className="h-10 px-4 bg-[#1e293b]/50 border-white/5 rounded-xl text-xs gap-2">
          <Save className="h-3.5 w-3.5" /> 저장
        </Button>
      </div>

      {/* 중간 버전 생성 및 분석 가이드 */}
      <Card className="bg-[#0f172a] border-primary/20 shadow-2xl rounded-2xl overflow-hidden border">
        <CardContent className="p-0">
          <div className="bg-primary/10 p-4 border-b border-primary/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <RefreshCw className="h-5 w-5 text-primary animate-spin-slow" />
              <span className="font-bold text-lg">중간 버전 생성 및 분석</span>
            </div>
            <Badge variant="outline" className="bg-primary/20 text-primary-foreground border-primary/30">Suno에서 중간 버전 생성 → 분석 → 최종 가사 반영</Badge>
          </div>
          
          <div className="p-8 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              {/* 워크플로우 설명 */}
              <div className="space-y-6">
                <div className="space-y-3">
                  <Label className="text-[15px] font-bold flex items-center gap-2">
                    <Info className="h-4 w-4 text-primary" /> 💡 워크플로우:
                  </Label>
                  <div className="space-y-2 text-[13px] text-muted-foreground leading-relaxed">
                    <p>1. 아래 가사와 스타일을 복사하여 Suno 웹사이트에서 중간 버전 생성</p>
                    <p>2. Suno에서 생성된 음원 다운로드</p>
                    <p>3. 여기에 업로드하여 음원 분석</p>
                    <p>4. "분석 결과를 최종 가사에 반영" 버튼 클릭 → 최종 가사 자동 확정</p>
                    <p className="text-primary font-semibold mt-4">✨ 분석 후 최종 가사가 자동으로 확정되며, "최적화 가사 다시 생성" 버튼으로 추가 조정도 가능합니다.</p>
                  </div>
                </div>

                <div className="p-6 bg-[#6366f1]/5 rounded-2xl border border-[#6366f1]/20 space-y-4">
                  <Label className="text-[14px] font-bold flex items-center gap-2">
                    <Zap className="h-4 w-4 text-yellow-400" /> 음원 분석이 노래 제작에 도움이 되는 이유
                  </Label>
                  <div className="space-y-3 text-[12px] text-muted-foreground">
                    <p className="flex items-start gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" /> <span className="font-semibold text-foreground">실제 음원 기반 피드백:</span> Gemini AI가 실제 음원 파일을 분석하여 객관적인 평가를 제공합니다.</p>
                    <p className="flex items-start gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" /> <span className="font-semibold text-foreground">다각도 분석:</span> 음질, 구조, 보컬, 지시어 효과를 종합적으로 분석합니다.</p>
                    <p className="flex items-start gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" /> <span className="font-semibold text-foreground">구체적 개선 제안:</span> 문제점과 개선안을 카테고리별로 제시하며, 개선된 가사/지시어 예시를 제공합니다.</p>
                    <p className="flex items-start gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" /> <span className="font-semibold text-foreground">자동 반영:</span> 분석 결과를 바탕으로 ChatGPT가 가사와 스타일 프롬프트를 자동으로 재생성합니다.</p>
                  </div>
                  <p className="text-[11px] text-muted-foreground italic border-t border-white/5 pt-3">
                    💡 활용 팁: 중간 점검용으로 활용하거나, 특정 섹션이 어색할 때 개선 제안을 확인하세요. 여러 번 반복하며 점진적으로 개선할 수 있습니다.
                  </p>
                </div>
              </div>

              {/* 복사 및 링크 영역 */}
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-black/20 rounded-xl border border-white/5">
                    <span className="text-[13px] font-bold">📝 Suno 가사란에 복사할 내용:</span>
                    <Button variant="outline" size="sm" onClick={() => copyToClipboard(project.finalizedLyrics || '', '가사')} className="h-8 gap-2 bg-primary/10 border-primary/20 text-xs">
                      <Copy className="h-3 w-3" /> 복사
                    </Button>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-black/20 rounded-xl border border-white/5">
                    <span className="text-[13px] font-bold">🎨 Suno 스타일란에 복사할 내용:</span>
                    <Button variant="outline" size="sm" onClick={() => copyToClipboard(project.finalizedStylePrompt || '', '스타일')} className="h-8 gap-2 bg-primary/10 border-primary/20 text-xs">
                      <Copy className="h-3 w-3" /> 복사
                    </Button>
                  </div>
                </div>

                <Button className="w-full h-14 bg-[#6366f1] hover:bg-[#4f46e5] text-white font-bold rounded-2xl gap-2 text-lg shadow-xl shadow-indigo-500/20">
                  <ExternalLink className="h-5 w-5" /> Suno 웹사이트에서 음원 생성하기
                </Button>

                <div className="space-y-4 pt-4">
                  <Label className="text-[14px] font-bold">Suno에서 다운로드한 음원 업로드 및 분석</Label>
                  <div 
                    onClick={handleUploadClick}
                    className="border-2 border-dashed border-white/10 rounded-3xl p-10 flex flex-col items-center justify-center gap-4 bg-black/20 hover:bg-black/30 transition-all cursor-pointer group"
                  >
                    <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                      <FileAudio className={`h-8 w-8 text-primary ${analyzing ? 'animate-bounce' : ''}`} />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold text-foreground/90">클릭하여 음원 파일 업로드</p>
                      <p className="text-xs text-muted-foreground mt-1">MP3, WAV, M4A 등 지원</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 제목 및 최종 결과물 */}
      <div className="space-y-6">
        <div className="flex items-center gap-4 p-4 bg-secondary/20 rounded-2xl border border-white/5">
          <Music className="h-5 w-5 text-primary" />
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground font-semibold">곡 제목</span>
            <span className="text-lg font-black text-foreground">{project.title || "제목 없는 노래"}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.title, '제목')} className="ml-auto h-9 gap-2 text-xs bg-black/20">
            제목 복사
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-[#0f172a] border-white/5 rounded-2xl overflow-hidden shadow-xl">
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-[15px] font-bold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" /> 📝 최종 가사 (수노용)
                </Label>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="h-8 text-[11px] bg-primary/10 text-primary">저장</Button>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.finalizedLyrics || '', '최종 가사')} className="h-8 text-[11px] bg-white/5">복사</Button>
                </div>
              </div>
              <Textarea 
                value={project.finalizedLyrics || ''}
                readOnly
                className="bg-black/40 border-white/5 min-h-[400px] text-sm font-mono leading-relaxed text-purple-200 rounded-xl scrollbar-hide"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#0f172a] border-white/5 rounded-2xl overflow-hidden shadow-xl">
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-[15px] font-bold flex items-center gap-2">
                  <Zap className="h-4 w-4 text-yellow-400" /> 🎨 최종 스타일 프롬프트
                </Label>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.finalizedStylePrompt || '', '최종 스타일')} className="h-8 text-[11px] bg-white/5">복사</Button>
                  <Button variant="ghost" size="sm" className="h-8 text-[11px] bg-white/5">수정</Button>
                </div>
              </div>
              <Textarea 
                value={project.finalizedStylePrompt || ''}
                readOnly
                className="bg-black/40 border-white/5 min-h-[120px] text-xs font-mono text-muted-foreground rounded-xl scrollbar-hide"
              />

              <div className="grid grid-cols-2 gap-3 pt-4">
                <Button variant="outline" className="h-12 bg-[#1e293b]/50 border-white/5 rounded-xl gap-2 font-bold text-xs">
                  <BarChart3 className="h-4 w-4" /> 4단계 vs 5단계 비교
                </Button>
                <Button variant="outline" className="h-12 bg-primary/20 border-primary/30 text-primary rounded-xl gap-2 font-bold text-xs">
                  <Copy className="h-4 w-4" /> Suno용 한 번에 복사
                </Button>
              </div>

              {/* 최종 평가 요약 */}
              <div className="pt-6 space-y-4">
                <Label className="text-[14px] font-bold flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" /> 최종 평가 요약
                </Label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-3">
                    <div className="flex justify-between items-end">
                      <span className="text-[11px] text-muted-foreground uppercase font-bold tracking-wider">개선 전</span>
                      <span className="text-2xl font-black">82<span className="text-[10px] ml-1">점</span></span>
                    </div>
                    <Progress value={82} className="h-1.5 bg-white/5" />
                  </div>
                  <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20 space-y-3">
                    <div className="flex justify-between items-end">
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] text-primary-foreground/80 uppercase font-bold tracking-wider">개선 후</span>
                        <Badge className="bg-green-500/20 text-green-400 border-none text-[9px] h-4">A+</Badge>
                      </div>
                      <span className="text-2xl font-black text-primary">82<span className="text-[10px] ml-1">점</span></span>
                    </div>
                    <Progress value={82} className="h-1.5 bg-primary/10" />
                  </div>
                </div>

                <div className="p-5 bg-secondary/10 rounded-2xl border border-white/5 flex gap-4">
                  <Bot className="h-6 w-6 text-purple-400 shrink-0" />
                  <div className="space-y-1">
                    <span className="text-[13px] font-bold">🤖 AI 최종 코멘트</span>
                    <p className="text-[12px] text-muted-foreground leading-relaxed">
                      {project.finalizedLyrics 
                        ? "최종 가사가 완성되었습니다. 선택하신 스타일 프롬프트와 지시어가 조화롭게 배치되어 Suno AI에서 더욱 역동적인 결과를 얻을 수 있을 것으로 기대됩니다."
                        : "최종 가사가 없어 평가를 생성할 수 없습니다. 4-5단계에서 최종 가사를 확인한 후 다시 시도해주세요."}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 하단 내비게이션 */}
      <div className="flex justify-center gap-4 mt-12">
        <Button variant="outline" onClick={onPrev} className="h-14 px-10 rounded-xl border-white/10 hover:bg-white/5 gap-2 font-bold bg-[#1e293b]/50">
          <ChevronLeft className="h-5 w-5" /> 이전
        </Button>
        <Button onClick={onNext} className="h-14 px-16 rounded-xl bg-[#6366f1] text-white hover:bg-[#4f46e5] shadow-xl gap-2 font-bold text-lg">
          다음 단계로 <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      <footer className="text-center space-y-2 py-10 opacity-60 mt-10 border-t border-white/5">
        <p className="text-sm font-medium">🎵 Music Creator - AI 가사 & 수노 프롬프트 & 마케팅 자료 생성기</p>
        <p className="text-xs text-muted-foreground">Powered by Google Gemini AI & ChatGPT ✨ | 뮤직모리 채널</p>
      </footer>
    </div>
  );
}
