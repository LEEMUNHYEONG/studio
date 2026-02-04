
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
    toast({ title: "API 키 저장 완료" });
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
      gemini: { success: false, tested: false, error: undefined },
      openai: { success: false, tested: false, error: undefined }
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
      setTestModalOpen(true);
    } catch (e) {
      toast({ variant: "destructive", title: "테스트 중 오류 발생" });
    } finally {
      setTesting(false);
    }
  };

  const isValidGemini = geminiKey.startsWith('AIzaSy') && geminiKey.length > 30;
  const isValidOpenAI = (openaiKey.startsWith('sk-') || openaiKey.startsWith('sk-proj-')) && openaiKey.length > 30;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[480px] p-0 overflow-hidden border-none bg-white rounded-[2rem] shadow-2xl [&>button]:hidden">
          <DialogHeader className="p-8 bg-[#1e293b] text-white space-y-2 text-left relative">
            <DialogTitle className="text-2xl font-black tracking-tight">API 키 설정</DialogTitle>
            <DialogDescription className="text-sm opacity-60">
              AI 모델을 사용하기 위한 API 키를 입력하고 관리합니다.
            </DialogDescription>
          </DialogHeader>

          <div className="p-8 space-y-8 bg-white max-h-[70vh] overflow-y-auto scrollbar-hide">
            <div className="p-6 bg-[#f5f3ff] rounded-2xl border border-[#e9e2ff] space-y-4 text-left">
              <h4 className="text-base font-bold text-[#a78bfa]">API 키 안내</h4>
              <ul className="space-y-2 text-[13px] text-gray-500 font-medium">
                <li>• <strong>Gemini API 키</strong>: Google AI Studio에서 무료 발급</li>
                <li>• <strong>OpenAI API 키</strong>: OpenAI Platform에서 발급 (유료)</li>
                <li>• API 키는 암호화되어 브라우저에 저장됩니다.</li>
                <li className="text-red-500 font-bold">• 보안을 위해 API 키는 소스 코드에 포함되지 않습니다.</li>
              </ul>
            </div>

            <div className="space-y-3 text-left">
              <Label className="text-[14px] font-bold text-gray-400">Gemini API 키</Label>
              <Input 
                type="text"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIzaSy... 형식의 API 키"
                className="h-14 bg-[#1e293b] border-none text-white text-base rounded-2xl px-6 focus:ring-2 focus:ring-[#a78bfa] transition-all" 
              />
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
                type="text"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-... 형식의 API 키"
                className="h-14 bg-[#1e293b] border-none text-white text-base rounded-2xl px-6 focus:ring-2 focus:ring-[#a78bfa] transition-all" 
              />
              {openaiKey && (
                <div className={`flex items-center gap-2 h-12 px-4 rounded-xl border-l-[6px] ${isValidOpenAI ? 'bg-[#f0fdf4] border-[#22c55e] text-[#16a34a]' : 'bg-red-50 border-red-500 text-red-600'}`}>
                  {isValidOpenAI ? <CheckCircle2 className="h-5 w-5 fill-white" /> : <AlertCircle className="h-5 w-5" />}
                  <span className="text-[13px] font-bold">{isValidOpenAI ? '✅ 올바른 형식의 API 키입니다.' : '⚠️ 올바른 형식의 OpenAI API 키가 아닙니다.'}</span>
                </div>
              )}
            </div>
          </div>

          <div className="p-8 bg-[#1e293b] flex flex-row justify-end gap-3 border-t border-white/5">
            <Button variant="ghost" onClick={handleReset} className="h-12 px-8 bg-[#0f172a] hover:bg-black text-white font-bold rounded-xl text-[14px] transition-all">기본값</Button>
            <Button variant="ghost" onClick={handleTestAll} disabled={testing} className="h-12 px-8 bg-[#0f172a] hover:bg-black text-white font-bold rounded-xl text-[14px] gap-2 transition-all">
              {testing && <Loader2 className="h-4 w-4 animate-spin" />}
              연결 테스트
            </Button>
            <Button onClick={handleSave} className="h-12 px-10 bg-[#a78bfa] hover:bg-[#8b5cf6] text-white font-bold rounded-xl text-[14px] transition-all shadow-lg shadow-purple-500/20">저장</Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={testModalOpen} onOpenChange={setTestModalOpen}>
        <AlertDialogContent className="bg-[#1e293b] border-none text-white rounded-[2rem] max-w-[420px] p-10 shadow-2xl">
          <AlertDialogHeader className="space-y-6">
            <AlertDialogTitle className="text-xl font-black flex items-center gap-3 text-left uppercase tracking-tighter">
              📡 API 연결 테스트 결과
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="text-sm text-white space-y-6 pt-4 text-left">
                <div className="space-y-4 font-bold text-base">
                  {testResults.openai.tested && (
                    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${testResults.openai.success ? 'bg-[#22c55e]' : 'bg-red-500'}`}>
                        {testResults.openai.success ? <Check className="h-5 w-5 text-white" /> : <X className="h-5 w-5 text-white" />}
                      </div>
                      <span>OpenAI API: {testResults.openai.success ? '연결 성공' : '연결 실패'}</span>
                    </div>
                  )}
                  {testResults.gemini.tested && (
                    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${testResults.gemini.success ? 'bg-[#22c55e]' : 'bg-red-500'}`}>
                        {testResults.gemini.success ? <Check className="h-5 w-5 text-white" /> : <X className="h-5 w-5 text-white" />}
                      </div>
                      <span>Gemini API: {testResults.gemini.success ? '연결 성공' : '연결 실패'}</span>
                    </div>
                  )}
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-10">
            <AlertDialogAction onClick={() => setTestModalOpen(false)} className="h-14 w-full bg-[#3b82f6] hover:bg-[#2563eb] text-white font-black rounded-2xl text-sm transition-all uppercase tracking-widest shadow-lg shadow-blue-500/20">확인 완료</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
