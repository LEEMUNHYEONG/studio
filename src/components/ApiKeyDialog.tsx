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
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Loader2, AlertCircle, ShieldCheck, RefreshCw } from 'lucide-react';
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
    toast({ title: "Keys saved", description: "Synced to cloud storage." });
    onOpenChange(false);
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
      toast({ variant: "destructive", title: "Test error" });
    } finally {
      setTesting(false);
    }
  };

  const isValidGemini = geminiKey.startsWith('AIzaSy') && geminiKey.length > 30;
  const isValidOpenAI = (openaiKey.startsWith('sk-') || openaiKey.startsWith('sk-proj-')) && openaiKey.length > 30;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[400px] p-0 overflow-hidden border-none bg-slate-950 text-white rounded-2xl shadow-2xl">
          <DialogHeader className="p-8 bg-slate-900 border-b border-white/5 space-y-2 text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <ShieldCheck className="h-20 w-20" />
            </div>
            <DialogTitle className="text-xl font-black tracking-tight uppercase">API Configuration</DialogTitle>
            <DialogDescription className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Secure access for AI model integration
            </DialogDescription>
          </DialogHeader>

          <div className="p-8 space-y-8">
            <div className="space-y-3">
              <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Gemini API Key</Label>
              <Input 
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="h-11 bg-slate-900 border-white/10 rounded-xl px-5 font-mono text-xs focus:ring-primary/50" 
              />
              {geminiKey && (
                <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-tighter ${isValidGemini ? 'text-emerald-500' : 'text-red-400'}`}>
                  {isValidGemini ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                  {isValidGemini ? 'Format Valid' : 'Invalid Format'}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">OpenAI API Key</Label>
              <Input 
                type="password"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-..."
                className="h-11 bg-slate-900 border-white/10 rounded-xl px-5 font-mono text-xs focus:ring-primary/50" 
              />
              {openaiKey && (
                <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-tighter ${isValidOpenAI ? 'text-emerald-500' : 'text-red-400'}`}>
                  {isValidOpenAI ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3.5 w-3.5" />}
                  {isValidOpenAI ? 'Format Valid' : 'Invalid Format'}
                </div>
              )}
            </div>
          </div>

          <div className="p-8 bg-slate-900 border-t border-white/5 flex justify-end gap-3">
            <Button variant="ghost" onClick={handleTestAll} disabled={testing} className="h-11 px-6 text-[10px] font-black uppercase tracking-widest gap-2 text-slate-400 hover:text-white rounded-xl">
              {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              Test
            </Button>
            <Button onClick={handleSave} className="h-11 px-8 bg-primary hover:bg-primary/90 text-white font-black rounded-xl text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20">
              Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={testModalOpen} onOpenChange={setTestModalOpen}>
        <AlertDialogContent className="bg-slate-950 border-white/10 text-white rounded-2xl max-w-[360px] p-8 shadow-2xl">
          <AlertDialogHeader className="space-y-4">
            <AlertDialogTitle className="text-lg font-black uppercase tracking-tight flex items-center gap-3">
              <RefreshCw className="h-5 w-5 text-primary" /> Test Results
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-4 pt-2">
                {testResults.openai.tested && (
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">OpenAI</span>
                    <Badge variant={testResults.openai.success ? "default" : "destructive"} className="text-[9px] font-black h-6 uppercase px-2.5 rounded-lg">
                      {testResults.openai.success ? 'Success' : 'Failed'}
                    </Badge>
                  </div>
                )}
                {testResults.gemini.tested && (
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Gemini</span>
                    <Badge variant={testResults.gemini.success ? "default" : "destructive"} className="text-[9px] font-black h-6 uppercase px-2.5 rounded-lg">
                      {testResults.gemini.success ? 'Success' : 'Failed'}
                    </Badge>
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-8">
            <AlertDialogAction onClick={() => setTestModalOpen(false)} className="h-11 w-full bg-primary hover:bg-primary/90 text-white font-black rounded-xl text-[10px] uppercase tracking-widest">Dismiss</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
