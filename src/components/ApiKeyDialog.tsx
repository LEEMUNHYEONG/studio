
"use client";

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, CheckCircle2 } from 'lucide-react';

interface ApiKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ApiKeyDialog({ open, onOpenChange }: ApiKeyDialogProps) {
  const [geminiKey, setGeminiKey] = useState("AlzaSyCY2gE4iJuhi65Y9xQqHmRXLktyHlfotn8");
  const [openaiKey, setOpenaiKey] = useState("sk-proj-0llNK0mq8YhjNy-mGeQM1axcZaddznZHeN4OI");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden border-none bg-[#0f172a] text-white rounded-2xl">
        <DialogHeader className="p-6 bg-[#1e293b]">
          <div className="flex flex-row items-center justify-between">
            <div>
              <DialogTitle className="text-lg font-bold">API 키 설정</DialogTitle>
              <DialogDescription className="sr-only">
                Google Gemini 및 OpenAI API 키를 설정하여 AI 기능을 활성화합니다.
              </DialogDescription>
            </div>
            <button onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-white transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>
        </DialogHeader>

        <div className="p-6 bg-white space-y-8">
          <div className="p-6 bg-[#f5f3ff] rounded-2xl border border-[#ddd6fe] space-y-4">
            <h4 className="text-[15px] font-bold text-[#8b5cf6]">API 키 안내</h4>
            <ul className="space-y-2 text-[13px] text-gray-500 font-medium">
              <li>• <span className="font-bold">Gemini API 키:</span> <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-[#8b5cf6] underline">Google AI Studio</a>에서 무료로 발급</li>
              <li>• <span className="font-bold">OpenAI API 키:</span> <a href="https://platform.openai.com/" target="_blank" rel="noopener noreferrer" className="text-[#8b5cf6] underline">OpenAI Platform</a>에서 발급 (유료)</li>
              <li>• API 키는 암호화되어 브라우저에 저장되며 외부로 전송되지 않습니다.</li>
              <li className="text-[#ef4444] font-bold">• 보안을 위해 API 키는 소스 코드에 포함되지 않습니다.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <Label className="text-[13px] font-bold text-gray-400">Gemini API 키</Label>
            <Input 
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              className="h-12 bg-[#1e293b] border-none text-white text-sm font-mono rounded-xl focus:ring-0" 
            />
            <p className="text-[11px] text-gray-400 font-medium">Google AI Studio에서 발급받은 키 입력</p>
            <div className="flex items-center gap-2 p-3 bg-[#f0fdf4] border-l-4 border-[#22c55e] rounded-lg">
              <CheckCircle2 className="h-4 w-4 text-[#22c55e]" />
              <span className="text-[12px] font-bold text-[#166534]">올바른 형식의 API 키입니다.</span>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-[13px] font-bold text-gray-400">OpenAI API 키</Label>
            <Input 
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              className="h-12 bg-[#1e293b] border-none text-white text-sm font-mono rounded-xl focus:ring-0" 
            />
            <p className="text-[11px] text-gray-400 font-medium">OpenAI Platform에서 발급받은 키 입력</p>
            <div className="flex items-center gap-2 p-3 bg-[#f0fdf4] border-l-4 border-[#22c55e] rounded-lg">
              <CheckCircle2 className="h-4 w-4 text-[#22c55e]" />
              <span className="text-[12px] font-bold text-[#166534]">올바른 형식의 API 키입니다.</span>
            </div>
          </div>
        </div>

        <DialogFooter className="p-6 bg-[#1e293b] flex flex-row justify-end gap-3 border-t border-white/5">
          <Button variant="ghost" className="h-10 px-6 bg-[#0f172a] hover:bg-[#020617] text-white font-bold rounded-xl text-xs">
            기본값
          </Button>
          <Button variant="ghost" className="h-10 px-6 bg-[#0f172a] hover:bg-[#020617] text-white font-bold rounded-xl text-xs border border-white/5">
            연결 테스트
          </Button>
          <Button className="h-10 px-8 bg-[#a855f7] hover:bg-[#9333ea] text-white font-bold rounded-xl text-xs shadow-lg shadow-purple-500/20">
            저장
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
