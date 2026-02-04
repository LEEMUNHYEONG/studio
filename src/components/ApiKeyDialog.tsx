
"use client";

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Loader2, AlertCircle, Check, X } from 'lucide-react';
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
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [testResults, setTestResults] = useState<{
    gemini: { success: boolean; tested: boolean; error?: string };
    openai: { success: boolean; tested: boolean; error?: string };
  }>({
    gemini: { success: false, tested: false },
    openai: { success: false, tested: false }
  });

  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      const keys = storage.getApiKeys();
      setGeminiKey(keys.gemini || "");
      setOpenaiKey(keys.openai || "");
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
    setTesting(true);
    const results = {
      gemini: { success: false, tested: false, error: undefined as string | undefined },
      openai: { success: false, tested: false, error: undefined as string | undefined }
    };

    try {
      if (geminiKey) {
        const res = await testGeminiKey(geminiKey);
        results.gemini = { success: res.success, tested: true, error: res.error };
      }

      if (openaiKey) {
        const res = await testOpenAIKey(openaiKey);
        results.openai = { success: res.success, tested: true, error: res.error };
      }

      setTestResults(results);
      
      const someFailed = (results.gemini.tested && !results.gemini.success) || 
                         (results.openai.tested && !results.openai.success);
      
      if (someFailed) {
        toast({
          variant: "destructive",
          title: "연결 테스트 실패",
          description: "일부 키의 연결을 확인해 주세요."
        });
      }

      setTestModalOpen(true);
    } catch (e) {
      toast({
        variant: "destructive",
        title: "테스트 중 오류 발생",
        description: "네트워크 연결을 확인해 주세요."
      });
    } finally {
      setTesting(false);
    }
  };

  const isValidGemini = geminiKey.startsWith('AIzaSy') && geminiKey.length > 30;
  const isValidOpenAI = openaiKey.startsWith('sk-') && openaiKey.length > 40;

  const allSuccess = (!testResults.gemini.tested || testResults.gemini.success) && 
                    (!testResults.openai.tested || testResults.openai.success) &&
                    (testResults.gemini.tested || testResults.openai.tested);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[480px] p-0 overflow-hidden border-none bg-white rounded-[32px] shadow-2xl [&>button]:hidden">
          <DialogHeader className="p-6 bg-[#1e293b] text-white space-y-0">
            <div className="flex justify-between items-center">
              <DialogTitle className="text-xl font-bold tracking-tight">API 키 설정</DialogTitle>
              <button onClick={() => onOpenChange(false)} className="text-white/60 hover:text-white transition-colors">
                <X className="h-6 w-6" />
              </button>
            </div>
            <DialogDescription className="sr-only">
              AI 기능을 사용하기 위한 Gemini 및 OpenAI API 키를 관리합니다.
            </DialogDescription>
          </DialogHeader>

          <div className="p-8 space-y-8 bg-white max-h-[70vh] overflow-y-auto scrollbar-hide">
            <div className="p-6 bg-[#f5f3ff] rounded-[24px] border border-[#e9e2ff] space-y-4 text-left">
              <h4 className="text-[16px] font-bold text-[#a78bfa]">API 키 안내</h4>
              <ul className="space-y-2 text-[13px] text-gray-500 font-medium">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 bg-gray-400 rounded-full shrink-0" />
                  <span><span className="font-bold">Gemini API 키:</span> <a href="https://aistudio.google.com/apikey" target="_blank" className="text-[#a78bfa] underline">Google AI Studio</a>에서 무료로 발급</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 bg-gray-400 rounded-full shrink-0" />
                  <span><span className="font-bold">OpenAI API 키:</span> <a href="https://platform.openai.com/api-keys" target="_blank" className="text-[#a78bfa] underline">OpenAI Platform</a>에서 발급 (유료)</span>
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

            <div className="space-y-3 text-left">
              <Label className="text-[14px] font-bold text-gray-400">Gemini API 키</Label>
              <Input 
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIzaSy... 형식의 API 키"
                className="h-14 bg-[#1e293b] border-none text-white text-base rounded-2xl px-5 focus:ring-0 placeholder:text-gray-600" 
              />
              <p className="text-[12px] text-gray-400 font-medium px-1">Google AI Studio에서 발급받은 키 입력</p>
              {geminiKey && (
                <div className={`flex items-center gap-2 h-12 px-4 rounded-xl border-l-[6px] ${isValidGemini ? 'bg-[#f0fdf4] border-[#22c55e] text-[#16a34a]' : 'bg-red-50 border-red-500 text-red-600'}`}>
                  {isValidGemini ? <CheckCircle2 className="h-5 w-5 fill-white" /> : <AlertCircle className="h-5 w-5" />}
                  <span className="text-[13px] font-bold">{isValidGemini ? '✅ 올바른 형식의 API 키입니다.' : '⚠️ 올바른 형식의 Gemini API 키가 아닙니다.'}</span>
                </div>
              )}
            </div>

            <div className="space-y-3 text-left">
              <Label className="text-[14px] font-bold text-gray-400">OpenAI API 키</Label>
              <Input 
                type="password"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-... 형식의 API 키"
                className="h-14 bg-[#1e293b] border-none text-white text-base rounded-2xl px-5 focus:ring-0 placeholder:text-gray-600" 
              />
              <p className="text-[12px] text-gray-400 font-medium px-1">OpenAI Platform에서 발급받은 키 입력</p>
              {openaiKey && (
                <div className={`flex items-center gap-2 h-12 px-4 rounded-xl border-l-[6px] ${isValidOpenAI ? 'bg-[#f0fdf4] border-[#22c55e] text-[#16a34a]' : 'bg-red-50 border-red-500 text-red-600'}`}>
                  {isValidOpenAI ? <CheckCircle2 className="h-5 w-5 fill-white" /> : <AlertCircle className="h-5 w-5" />}
                  <span className="text-[13px] font-bold">{isValidOpenAI ? '✅ 올바른 형식의 API 키입니다.' : '⚠️ 올바른 형식의 OpenAI API 키가 아닙니다.'}</span>
                </div>
              )}
            </div>
          </div>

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

      <AlertDialog open={testModalOpen} onOpenChange={setTestModalOpen}>
        <AlertDialogContent className="bg-[#1e293b] border-none text-white rounded-[24px] max-w-[400px] p-8 shadow-2xl">
          <AlertDialogHeader className="space-y-4">
            <div className="flex flex-col gap-1 text-left">
              <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">이 페이지 내용:</span>
              <AlertDialogTitle className="text-[16px] font-bold flex items-center gap-2">
                📡 API 연결 테스트 결과
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription asChild>
              <div className="text-sm text-white space-y-6 pt-4 text-left">
                <div className="space-y-3 font-bold text-[14px]">
                  {testResults.openai.tested && (
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${testResults.openai.success ? 'bg-[#22c55e]' : 'bg-red-500'}`}>
                        {testResults.openai.success ? <Check className="h-3.5 w-3.5 text-white" /> : <X className="h-3.5 w-3.5 text-white" />}
                      </div>
                      <span>ChatGPT API: {testResults.openai.success ? '연결 성공' : '연결 실패'}</span>
                    </div>
                  )}
                  {testResults.gemini.tested && (
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${testResults.gemini.success ? 'bg-[#22c55e]' : 'bg-red-500'}`}>
                        {testResults.gemini.success ? <Check className="h-3.5 w-3.5 text-white" /> : <X className="h-3.5 w-3.5 text-white" />}
                      </div>
                      <span>Gemini API: {testResults.gemini.success ? '연결 성공' : '연결 실패'}</span>
                    </div>
                  )}
                </div>
                
                {allSuccess && (
                  <div className="flex items-center gap-3 font-bold text-[14px] pt-2 text-[#22c55e]">
                    <div className="w-5 h-5 rounded-full bg-[#22c55e] flex items-center justify-center">
                      <Check className="h-3.5 w-3.5 text-white" />
                    </div>
                    <span>모든 API가 정상적으로 연결되었습니다.</span>
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-8">
            <AlertDialogAction 
              onClick={() => setTestModalOpen(false)}
              className="h-10 px-8 bg-[#3b82f6] hover:bg-[#2563eb] text-white font-bold rounded-full text-xs shadow-lg shadow-blue-500/20"
            >
              확인
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
