
"use client";

import React, { useState, useEffect } from 'react';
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
import { X, CheckCircle2, Loader2 } from 'lucide-react';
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
  const [testingGemini, setTestingGemini] = useState(false);
  const [testingOpenAI, setTestingOpenAI] = useState(false);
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

  const handleTestKey = async (type: 'gemini' | 'openai') => {
    const key = type === 'gemini' ? geminiKey : openaiKey;
    if (!key) {
      toast({ variant: "destructive", title: "키를 먼저 입력해주세요." });
      return;
    }

    if (type === 'gemini') setTestingGemini(true);
    else setTestingOpenAI(true);

    try {
      const result = type === 'gemini' 
        ? await testGeminiKey(key) 
        : await testOpenAIKey(key);

      if (result.success) {
        toast({ title: `${type === 'gemini' ? 'Gemini' : 'OpenAI'} 연결 성공`, description: "API 키가 정상적으로 작동합니다." });
      } else {
        toast({ variant: "destructive", title: "연결 실패", description: result.error });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "오류 발생", description: "테스트 중 예기치 못한 오류가 발생했습니다." });
    } finally {
      if (type === 'gemini') setTestingGemini(false);
      else setTestingOpenAI(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[480px] p-0 overflow-hidden border-none bg-white rounded-3xl">
        <DialogHeader className="p-8 bg-[#1e293b] text-white">
          <div className="flex flex-row items-center justify-between">
            <div className="space-y-1">
              <DialogTitle className="text-2xl font-bold">API 키 설정</DialogTitle>
              <DialogDescription className="text-sm text-gray-400">
                AI 기능을 사용하기 위한 API 키를 관리합니다. 브라우저 로컬 스토리지에만 저장됩니다.
              </DialogDescription>
            </div>
            <button onClick={() => onOpenChange(false)} className="text-gray-400 hover:text-white transition-colors">
              <X className="h-6 w-6" />
            </button>
          </div>
        </DialogHeader>

        <div className="p-8 space-y-10 bg-white">
          {/* API 키 안내 박스 */}
          <div className="p-8 bg-[#f5f3ff] rounded-[32px] border border-[#ddd6fe] space-y-5">
            <h4 className="text-lg font-bold text-[#8b5cf6]">API 키 안내</h4>
            <ul className="space-y-3 text-[14px] text-gray-500 font-medium">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 bg-gray-400 rounded-full shrink-0" />
                <span><span className="font-bold">Gemini API 키:</span> Google AI Studio에서 발급</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 bg-gray-400 rounded-full shrink-0" />
                <span><span className="font-bold">OpenAI API 키:</span> OpenAI Platform에서 발급</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 bg-gray-400 rounded-full shrink-0" />
                <span>API 키는 암호화되어 브라우저에 저장되며 외부로 전송되지 않습니다.</span>
              </li>
            </ul>
          </div>

          {/* Gemini API 키 입력 */}
          <div className="space-y-4">
            <Label className="text-[15px] font-bold text-gray-400 tracking-tight">Gemini API 키</Label>
            <div className="space-y-3">
              <Input 
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="Gemini API 키 입력"
                className="h-16 bg-[#1e293b] border-none text-white text-lg font-mono rounded-2xl px-6 focus:ring-0" 
              />
              {geminiKey && (
                <div className="flex items-center justify-between h-14 px-5 bg-[#f0fdf4] border-l-[6px] border-[#22c55e] rounded-2xl">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full border-2 border-[#22c55e] flex items-center justify-center">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#22c55e]" />
                    </div>
                    <span className="text-[14px] font-bold text-[#166534]">입력됨</span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 px-4 text-[12px] font-bold text-[#166534] hover:bg-[#dcfce7] border border-[#22c55e]/20 rounded-xl"
                    onClick={() => handleTestKey('gemini')}
                    disabled={testingGemini}
                  >
                    {testingGemini ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : null}
                    연결 테스트
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* OpenAI API 키 입력 */}
          <div className="space-y-4">
            <Label className="text-[15px] font-bold text-gray-400 tracking-tight">OpenAI API 키</Label>
            <div className="space-y-3">
              <Input 
                type="password"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="OpenAI API 키 입력"
                className="h-16 bg-[#1e293b] border-none text-white text-lg font-mono rounded-2xl px-6 focus:ring-0" 
              />
              {openaiKey && (
                <div className="flex items-center justify-between h-14 px-5 bg-[#f0fdf4] border-l-[6px] border-[#22c55e] rounded-2xl">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full border-2 border-[#22c55e] flex items-center justify-center">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#22c55e]" />
                    </div>
                    <span className="text-[14px] font-bold text-[#166534]">입력됨</span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 px-4 text-[12px] font-bold text-[#166534] hover:bg-[#dcfce7] border border-[#22c55e]/20 rounded-xl"
                    onClick={() => handleTestKey('openai')}
                    disabled={testingOpenAI}
                  >
                    {testingOpenAI ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : null}
                    연결 테스트
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="p-8 bg-[#f8fafc] flex flex-row justify-end gap-4 border-t border-gray-100">
          <Button 
            variant="ghost" 
            onClick={handleReset} 
            className="h-14 px-10 bg-[#0f172a] hover:bg-black text-white font-bold rounded-2xl text-[15px]"
          >
            초기화
          </Button>
          <Button 
            onClick={handleSave} 
            className="h-14 px-12 bg-[#a855f7] hover:bg-[#9333ea] text-white font-bold rounded-2xl text-[15px] shadow-xl shadow-purple-500/20"
          >
            저장
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
