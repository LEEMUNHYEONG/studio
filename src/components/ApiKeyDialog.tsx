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
        <DialogContent className="max-w-[400px] p-0 overflow-hidden border-none bg-slate-950 text-white rounded-xl shadow-2xl">
          <DialogHeader className="p-6 bg-slate-900 border-b border-white/5 space-y-1 text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-5">
              <ShieldCheck className="h-16 w-16" />
            </div>
            <DialogTitle className="text-lg font-bold tracking-tight">API Configuration</DialogTitle>
            <DialogDescription className="text-[10px] text-slate-500">
              Manage your AI model access keys securely.
            </DialogDescription>
          </DialogHeader>

          <div className="p-6 space-y-6">
            <div className="space-y-3">
              <Label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest ml-1">Gemini API Key</Label>
              <Input 
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="h-10 bg-slate-900 border-white/10 rounded-lg px-4 font-mono text-xs" 
              />
              {geminiKey && (
                <div className={`flex items-center gap-1.5 text-[9px] font-bold ${isValidGemini ? 'text-emerald-500' : 'text-red-400'}`}>
                  {isValidGemini ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                  {isValidGemini ? 'Valid format' : 'Invalid format'}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <Label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest ml-1">OpenAI API Key</Label>
              <Input 
                type="password"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-..."
                className="h-10 bg-slate-900 border-white/10 rounded-lg px-4 font-mono text-xs" 
              />
              {openaiKey && (
                <div className={`flex items-center gap-1.5 text-[9px] font-bold ${isValidOpenAI ? 'text-emerald-500' : 'text-red-400'}`}>
                  {isValidOpenAI ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3.5 w-3.5" />}
                  {isValidOpenAI ? 'Valid format' : 'Invalid format'}
                </div>
              )}
            </div>
          </div>

          <div className="p-6 bg-slate-900 border-t border-white/5 flex justify-end gap-2">
            <Button variant="ghost" onClick={handleTestAll} disabled={testing} className="h-9 px-4 text-[10px] font-bold gap-1.5">
              {testing ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
              Test
            </Button>
            <Button onClick={handleSave} className="h-9 px-6 bg-primary hover:bg-primary/90 text-white font-bold rounded-lg text-[10px]">
              Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={testModalOpen} onOpenChange={setTestModalOpen}>
        <AlertDialogContent className="bg-slate-900 border-white/10 text-white rounded-xl max-w-[350px] p-6 shadow-2xl">
          <AlertDialogHeader className="space-y-3">
            <AlertDialogTitle className="text-base font-bold flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-primary" /> Test Results
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 pt-1">
                {testResults.openai.tested && (
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5">
                    <span className="text-[10px] font-bold text-slate-400">OpenAI API</span>
                    <Badge variant={testResults.openai.success ? "default" : "destructive"} className="text-[8px] h-5">
                      {testResults.openai.success ? 'Success' : 'Failed'}
                    </Badge>
                  </div>
                )}
                {testResults.gemini.tested && (
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5">
                    <span className="text-[10px] font-bold text-slate-400">Gemini API</span>
                    <Badge variant={testResults.gemini.success ? "default" : "destructive"} className="text-[8px] h-5">
                      {testResults.gemini.success ? 'Success' : 'Failed'}
                    </Badge>
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-6">
            <AlertDialogAction onClick={() => setTestModalOpen(false)} className="h-9 w-full bg-primary hover:bg-primary/90 text-white font-bold rounded-lg text-[10px]">Close</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
