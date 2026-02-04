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
import { CheckCircle2, Loader2, AlertCircle, Check, X, ShieldCheck, RefreshCw } from 'lucide-react';
import { storage } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';
import { testGeminiKey, testOpenAIKey } from '@/ai/flows/test-api-key';
import { useUser, useFirestore, useDoc, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';

interface ApiKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ApiKeyDialog({ open, onOpenChange }: ApiKeyDialogProps) {
  const { user } = useUser();
  const db = useFirestore();
  const settingsRef = user ? doc(db, 'users', user.uid, 'settings', 'apiKeys') : null;
  const { data: cloudKeys } = useDoc(settingsRef);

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
      if (cloudKeys) {
        setGeminiKey(cloudKeys.gemini || "");
        setOpenaiKey(cloudKeys.openai || "");
      } else {
        const local = storage.getApiKeys();
        setGeminiKey(local.gemini || "");
        setOpenaiKey(local.openai || "");
      }
    }
  }, [open, cloudKeys]);

  const handleSave = () => {
    if (user && db) {
      const docRef = doc(db, 'users', user.uid, 'settings', 'apiKeys');
      setDocumentNonBlocking(docRef, { 
        gemini: geminiKey, 
        openai: openaiKey, 
        updatedAt: Date.now(),
        id: 'apiKeys'
      }, { merge: true });
    }
    storage.saveApiKeys({ gemini: geminiKey, openai: openaiKey });
    toast({ title: "API 키 저장 완료", description: "클라우드 및 로컬 저장소에 동기화되었습니다." });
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
        <DialogContent className="max-w-[500px] p-0 overflow-hidden border-none bg-white rounded-[2.5rem] shadow-2xl [&>button]:hidden">
          <DialogHeader className="p-10 bg-[#1e293b] text-white space-y-3 text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10 opacity-10">
              <ShieldCheck className="h-24 w-24" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tighter">API 키 설정 및 보안</DialogTitle>
            <DialogDescription className="text-sm font-bold opacity-60">
              AI 모델 연동을 위해 발급받은 API 키를 클라우드에 안전하게 관리합니다.
            </DialogDescription>
          </DialogHeader>

          <div className="p-10 space-y-10 bg-white max-h-[70vh] overflow-y-auto scrollbar-hide">
            <div className="p-8 bg-[#f5f3ff] rounded-[1.5rem] border border-[#e9e2ff] space-y-5 text-left shadow-sm">
              <h4 className="text-base font-black text-[#a78bfa] uppercase tracking-widest flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" /> 보안 안내
              </h4>
              <ul className="space-y-2.5 text-[13px] text-gray-500 font-bold leading-relaxed">
                <li className="flex gap-2"><span>•</span> <span><strong>Gemini API 키</strong>: Google AI Studio 발급</span></li>
                <li className="flex gap-2"><span>•</span> <span><strong>OpenAI API 키</strong>: OpenAI Platform 발급</span></li>
                <li className="flex gap-2"><span>•</span> <span>입력된 키는 클라우드 계정에 귀속되어 어디서나 개발 가능합니다.</span></li>
              </ul>
            </div>

            <div className="space-y-4 text-left">
              <Label className="text-[14px] font-black text-gray-400 uppercase tracking-widest ml-1">Gemini API Key</Label>
              <Input 
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIzaSy... 형식의 API 키"
                className="h-16 bg-[#f8fafc] border-2 border-slate-100 text-slate-800 text-base rounded-2xl px-6 focus:ring-4 focus:ring-[#a78bfa]/20 focus:border-[#a78bfa] transition-all font-mono" 
              />
              {geminiKey && (
                <div className={`flex items-center gap-3 h-14 px-5 rounded-xl border-l-[6px] ${isValidGemini ? 'bg-[#f0fdf4] border-[#22c55e] text-[#16a34a]' : 'bg-red-50 border-red-500 text-red-600'} transition-all animate-in slide-in-from-left-2`}>
                  {isValidGemini ? <CheckCircle2 className="h-5 w-5 fill-white" /> : <AlertCircle className="h-5 w-5" />}
                  <span className="text-[13px] font-black">{isValidGemini ? '형식이 올바른 Gemini 키입니다.' : '올바른 Gemini 키 형식이 아닙니다.'}</span>
                </div>
              )}
            </div>

            <div className="space-y-4 text-left">
              <Label className="text-[14px] font-black text-gray-400 uppercase tracking-widest ml-1">OpenAI API Key</Label>
              <Input 
                type="password"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-... 형식의 API 키"
                className="h-16 bg-[#f8fafc] border-2 border-slate-100 text-slate-800 text-base rounded-2xl px-6 focus:ring-4 focus:ring-[#a78bfa]/20 focus:border-[#a78bfa] transition-all font-mono" 
              />
              {openaiKey && (
                <div className={`flex items-center gap-3 h-14 px-5 rounded-xl border-l-[6px] ${isValidOpenAI ? 'bg-[#f0fdf4] border-[#22c55e] text-[#16a34a]' : 'bg-red-50 border-red-500 text-red-600'} transition-all animate-in slide-in-from-left-2`}>
                  {isValidOpenAI ? <CheckCircle2 className="h-5 w-5 fill-white" /> : <AlertCircle className="h-5 w-5" />}
                  <span className="text-[13px] font-black">{isValidOpenAI ? '형식이 올바른 OpenAI 키입니다.' : '올바른 OpenAI 키 형식이 아닙니다.'}</span>
                </div>
              )}
            </div>
          </div>

          <div className="p-10 bg-[#1e293b] flex flex-row justify-end gap-4 border-t border-white/5">
            <Button variant="ghost" onClick={handleReset} className="h-14 px-10 bg-[#0f172a] hover:bg-black text-white font-black rounded-2xl text-[14px] transition-all">초기화</Button>
            <Button variant="ghost" onClick={handleTestAll} disabled={testing} className="h-14 px-10 bg-[#0f172a] hover:bg-black text-white font-black rounded-2xl text-[14px] gap-3 transition-all">
              {testing ? <Loader2 className="h-5 w-5 animate-spin" /> : <RefreshCw className="h-5 w-5 text-blue-400" />}
              연결 테스트
            </Button>
            <Button onClick={handleSave} className="h-14 px-12 bg-[#a78bfa] hover:bg-[#8b5cf6] text-white font-black rounded-2xl text-[14px] transition-all shadow-[0_10px_30px_rgba(168,85,247,0.3)]">설정 저장</Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={testModalOpen} onOpenChange={setTestModalOpen}>
        <AlertDialogContent className="bg-[#1e293b] border-none text-white rounded-[2.5rem] max-w-[450px] p-12 shadow-2xl">
          <AlertDialogHeader className="space-y-8">
            <AlertDialogTitle className="text-2xl font-black flex items-center gap-4 text-left uppercase tracking-tighter">
              <div className="p-3 bg-blue-500/20 rounded-2xl">
                <RefreshCw className="h-6 w-6 text-blue-400" />
              </div>
              연결 테스트 결과
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="text-sm text-white space-y-6 pt-2 text-left">
                <div className="space-y-4 font-black text-base">
                  {testResults.openai.tested && (
                    <div className="flex items-center gap-5 p-5 bg-white/5 rounded-2xl border border-white/5">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${testResults.openai.success ? 'bg-[#22c55e]' : 'bg-red-500'}`}>
                        {testResults.openai.success ? <Check className="h-6 w-6 text-white" /> : <X className="h-6 w-6 text-white" />}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground uppercase opacity-50">OpenAI API</span>
                        <span className={testResults.openai.success ? 'text-emerald-400' : 'text-red-400'}>
                          {testResults.openai.success ? '연결 성공' : '연결 실패'}
                        </span>
                      </div>
                    </div>
                  )}
                  {testResults.gemini.tested && (
                    <div className="flex items-center gap-5 p-5 bg-white/5 rounded-2xl border border-white/5">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${testResults.gemini.success ? 'bg-[#22c55e]' : 'bg-red-500'}`}>
                        {testResults.gemini.success ? <Check className="h-6 w-6 text-white" /> : <X className="h-6 w-6 text-white" />}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground uppercase opacity-50">Gemini API</span>
                        <span className={testResults.gemini.success ? 'text-emerald-400' : 'text-red-400'}>
                          {testResults.gemini.success ? '연결 성공' : '연결 실패'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-12">
            <AlertDialogAction onClick={() => setTestModalOpen(false)} className="h-16 w-full bg-[#3b82f6] hover:bg-[#2563eb] text-white font-black rounded-[1.5rem] text-base transition-all uppercase tracking-widest">확인 완료</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
