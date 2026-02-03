
"use client";

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { storage } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';
import { testGeminiKey, testOpenAIKey } from '@/ai/flows/test-api-key';

interface ApiKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ApiKeyDialog({ open, onOpenChange }: ApiKeyDialogProps) {
  const [geminiKey, setGeminiKey] = useState("");
  const [openaiKey, setOpenaiKey] = useState("");
  const [testing, setTesting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      const keys = storage.getApiKeys();
      setGeminiKey(keys.gemini);
      setOpenaiKey(keys.openai);
    }
  }, [open]);

  const handleSave = () => {
    storage.saveApiKeys({ gemini: geminiKey, openai: openaiKey });
    toast({
      title: "API 키 저장 완료",
      description: "입력하신 API 키가 브라우저에 안전하게 저장되었습니다."
    });
    onOpenChange(false);
  };

  const handleReset = () => {
    setGeminiKey("");
    setOpenaiKey("");
    toast({ title: "입력값이 초기화되었습니다." });
  };

  const handleTestAll = async () => {
    if (!geminiKey && !openaiKey) {
      toast({ variant: "destructive", title: "테스트할 키가 없습니다." });
      return;
    }

    setTesting(true);
    let successCount = 0;
    let totalCount = 0;

    if (geminiKey) {
      totalCount++;
      const res = await testGeminiKey(geminiKey);
      if (res.success) successCount++;
    }

    if (openaiKey) {
      totalCount++;
      const res = await testOpenAIKey(openaiKey);
      if (res.success) successCount++;
    }

    if (successCount === totalCount) {
      toast({ title: "연결 테스트 성공", description: "모든 API 키가 정상적으로 작동합니다." });
    } else {
      toast({ variant: "destructive", title: "연결 테스트 실패", description: "일부 키의 연결을 확인해 주세요." });
    }
    setTesting(false);
  };

  const isValidGemini = geminiKey.length > 20; // 형식에 맞춰 검사 로직 개선 가능
  const isValidOpenAI = openaiKey.startsWith('sk-');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[480px] p-0 overflow-hidden border-none bg-white rounded-[32px] shadow-2xl">
        <DialogHeader className="p-6 bg-[#1e293b] text-white flex flex-row items-center justify-between space-y-0">
          <DialogTitle className="text-xl font-bold tracking-tight">API 키 설정</DialogTitle>
          <button onClick={() => onOpenChange(false)} className="text-gray-400 hover:text-white transition-colors">
            <X className="h-6 w-6" />
          </button>
          <DialogDescription className="sr-only">
            AI 기능을 사용하기 위한 Gemini 및 OpenAI API 키를 관리합니다.
          </DialogDescription>
        </DialogHeader>

        <div className="p-8 space-y-8 bg-white max-h-[70vh] overflow-y-auto scrollbar-hide">
          {/* 안내 박스 - 이미지 디자인 반영 */}
          <div className="p-6 bg-[#f5f3ff] rounded-[24px] border border-[#e9e2ff] space-y-4">
            <h4 className="text-[16px] font-bold text-[#a78bfa]">API 키 안내</h4>
            <ul className="space-y-2 text-[13px] text-gray-500 font-medium">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 bg-gray-400 rounded-full shrink-0" />
                <span><span className="font-bold">Gemini API 키:</span> <span className="text-[#a78bfa]">Google AI Studio</span>에서 무료로 발급</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 bg-gray-400 rounded-full shrink-0" />
                <span><span className="font-bold">OpenAI API 키:</span> <span className="text-[#a78bfa]">OpenAI Platform</span>에서 발급 (유료)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 bg-gray-400 rounded-full shrink-0" />
                <span>API 키는 암호화되어 브라우저에 저장되며 외부로 전송되지 않습니다.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 bg-red-400 rounded-full shrink-0" />
                <span className="text-red-500 font-bold">보안을 위해 API 키는 소스 코드에 포함되지 않습니다.</span>
              </li>
            </ul>
          </div>

          {/* Gemini API */}
          <div className="space-y-3">
            <Label className="text-[14px] font-bold text-gray-300">Gemini API 키</Label>
            <Input 
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="API 키 입력"
              className="h-14 bg-[#1e293b] border-none text-white text-base rounded-2xl px-5 focus:ring-0 placeholder:text-gray-600" 
            />
            <p className="text-[12px] text-gray-400 font-medium px-1">Google AI Studio에서 발급받은 키 입력</p>
            {geminiKey && (
              <div className={`flex items-center gap-2 h-12 px-4 rounded-xl border-l-[6px] ${isValidGemini ? 'bg-[#f0fdf4] border-[#22c55e] text-[#16a34a]' : 'bg-red-50 border-red-500 text-red-600'}`}>
                {isValidGemini ? <CheckCircle2 className="h-5 w-5 fill-white" /> : <AlertCircle className="h-5 w-5" />}
                <span className="text-[13px] font-bold">{isValidGemini ? '올바른 형식의 API 키입니다.' : 'API 키 형식을 확인해 주세요.'}</span>
              </div>
            )}
          </div>

          {/* OpenAI API */}
          <div className="space-y-3">
            <Label className="text-[14px] font-bold text-gray-300">OpenAI API 키</Label>
            <Input 
              type="password"
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              placeholder="API 키 입력"
              className="h-14 bg-[#1e293b] border-none text-white text-base rounded-2xl px-5 focus:ring-0 placeholder:text-gray-600" 
            />
            <p className="text-[12px] text-gray-400 font-medium px-1">OpenAI Platform에서 발급받은 키 입력</p>
            {openaiKey && (
              <div className={`flex items-center gap-2 h-12 px-4 rounded-xl border-l-[6px] ${isValidOpenAI ? 'bg-[#f0fdf4] border-[#22c55e] text-[#16a34a]' : 'bg-red-50 border-red-500 text-red-600'}`}>
                {isValidOpenAI ? <CheckCircle2 className="h-5 w-5 fill-white" /> : <AlertCircle className="h-5 w-5" />}
                <span className="text-[13px] font-bold">{isValidOpenAI ? '올바른 형식의 API 키입니다.' : 'API 키 형식을 확인해 주세요.'}</span>
              </div>
            )}
          </div>
        </div>

        {/* 푸터 - 이미지 버튼 구성 반영 */}
        <div className="p-6 bg-[#1e293b] flex flex-row justify-end gap-3 border-t border-white/5">
          <Button 
            variant="ghost" 
            onClick={handleReset} 
            className="h-12 px-8 bg-[#0f172a] hover:bg-black text-white font-bold rounded-xl text-[14px]"
          >
            기본값
          </Button>
          <Button 
            variant="ghost" 
            onClick={handleTestAll}
            disabled={testing}
            className="h-12 px-8 bg-[#0f172a] hover:bg-black text-white font-bold rounded-xl text-[14px] gap-2"
          >
            {testing && <Loader2 className="h-4 w-4 animate-spin" />}
            연결 테스트
          </Button>
          <Button 
            onClick={handleSave} 
            className="h-12 px-10 bg-[#a78bfa] hover:bg-[#8b5cf6] text-white font-bold rounded-xl text-[14px] shadow-xl shadow-purple-500/20"
          >
            저장
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
