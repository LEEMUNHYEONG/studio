
"use client";

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { 
  X, 
  HelpCircle, 
  PenTool, 
  Music, 
  Search, 
  Lightbulb, 
  FileText, 
  Megaphone,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { ScrollArea } from "@/components/ui/scroll-area";

interface HelpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function HelpDialog({ open, onOpenChange }: HelpDialogProps) {
  const guideItems = [
    {
      icon: PenTool,
      color: "text-purple-400",
      title: "1단계: 가사 작성",
      desc: "주제와 장르를 선택해 AI로 가사를 생성하거나 직접 입력합니다. 지침서의 규칙에 따라 [Breath] 등의 지시어를 포함할 수 있습니다."
    },
    {
      icon: Music,
      color: "text-blue-400",
      title: "2단계: 수노 변환",
      desc: "작성된 가사를 Suno AI가 이해할 수 있는 지시어 구조([Intro], [Chorus] 등)와 스타일 프롬프트로 변환합니다."
    },
    {
      icon: Search,
      color: "text-green-400",
      title: "3단계: AI 분석",
      desc: "Gemini AI가 가사와 스타일의 완성도를 6가지 항목으로 정밀 분석하여 개선점을 제안합니다."
    },
    {
      icon: Lightbulb,
      color: "text-yellow-400",
      title: "4단계: 개선안 적용",
      desc: "분석 결과를 바탕으로 원하는 개선 사항을 선택하여 가사와 프롬프트를 최종 확정합니다."
    },
    {
      icon: FileText,
      color: "text-indigo-400",
      title: "5단계: 최종 출력",
      desc: "개선 전/후 점수 비교와 등급 평가를 확인하고, Suno AI에 입력할 최종 텍스트를 복사합니다."
    },
    {
      icon: Megaphone,
      color: "text-red-400",
      title: "6단계: 마케팅 자료",
      desc: "유튜브/틱톡 설명란, 해시태그, 썸네일 문구, 그리고 뮤직비디오 제작을 위한 이미지/SRT 자막 프롬프트를 생성합니다."
    }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden border-none bg-[#0f172a] text-white rounded-2xl">
        <DialogHeader className="p-6 bg-[#1e293b] flex flex-row items-center justify-between">
          <div className="flex flex-col gap-1">
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-blue-400" /> 뮤직모리 사용 가이드
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-400">
              AI 기반 음악 제작 워크플로우를 효율적으로 활용하는 방법
            </DialogDescription>
          </div>
          <button onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-white transition-colors">
            <X className="h-5 w-5" />
          </button>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh] p-8">
          <div className="space-y-8 pb-4">
            <div className="p-5 bg-blue-500/10 border border-blue-500/20 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-blue-400 font-bold text-sm">
                <Sparkles className="h-4 w-4" /> AI 제작 철학
              </div>
              <p className="text-xs text-blue-100/80 leading-relaxed">
                뮤직모리는 단순히 프롬프트를 생성하는 도구가 아닙니다. 사용자의 감정과 의도를 AI와 협업하여 하나의 완성된 음악적 서사로 설계하는 파이프라인입니다.
              </p>
            </div>

            <div className="grid gap-4">
              <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-1">단계별 상세 안내</h4>
              {guideItems.map((item, index) => (
                <div key={index} className="flex gap-4 p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-all">
                  <div className={`mt-1 p-2 bg-black/20 rounded-lg ${item.color}`}>
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-foreground">{item.title}</div>
                    <p className="text-[12px] text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-1">꿀팁 & 노하우</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-4 bg-purple-500/5 border border-purple-500/10 rounded-xl space-y-2">
                  <div className="text-[13px] font-bold text-purple-300">지침서 활용</div>
                  <p className="text-[11px] text-muted-foreground">관리자 메뉴에서 지침서를 수정하여 나만의 음악적 스타일을 AI에게 학습시키세요.</p>
                </div>
                <div className="p-4 bg-green-500/5 border border-green-500/10 rounded-xl space-y-2">
                  <div className="text-[13px] font-bold text-green-300">복사 & 붙여넣기</div>
                  <p className="text-[11px] text-muted-foreground">각 단계의 복사 버튼을 활용하면 Suno나 유튜브 스튜디오에 즉시 붙여넣을 수 있습니다.</p>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="p-6 bg-[#1e293b] border-t border-white/5 flex justify-center">
          <button 
            onClick={() => onOpenChange(false)}
            className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg transition-all"
          >
            <CheckCircle2 className="h-4 w-4" /> 이해했습니다
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
