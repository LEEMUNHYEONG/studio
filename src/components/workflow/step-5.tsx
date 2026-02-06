
"use client";

import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Project } from '@/lib/types';
import { 
  Target, 
  Copy, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  Zap, 
  BarChart3, 
  Bot, 
  Loader2, 
  Sparkles,
  Music2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Progress } from "@/components/ui/progress";
import { evaluateFinalLyrics } from '@/ai/flows/evaluate-final-lyrics';
import { storage } from '@/lib/storage';

interface Step5Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: (updates?: Partial<Project>) => void;
  onPrev: (updates?: Partial<Project>) => void;
  aiModel: 'Gemini' | 'ChatGPT';
}

export function Step5({ project, onPrev, onNext, onUpdate, aiModel }: Step5Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const getGrade = (score: number) => {
    if (score >= 95) return 'S';
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    return 'C';
  };

  const copyToClipboard = (text: string, title: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: `${title} copied` });
  };

  const handleEvaluate = async () => {
    setLoading(true);
    try {
      const keys = storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? keys.openai : keys.gemini;

      const result = await evaluateFinalLyrics({
        originalLyrics: project.data.originalLyrics || '',
        finalLyrics: project.data.finalizedLyrics || project.data.sunoLyrics || '',
        originalStyle: project.data.sunoStylePromptFull || '',
        finalStyle: project.data.finalizedStylePrompt || project.data.sunoStylePromptFull || '',
        apiKey,
        model: aiModel,
      });

      onUpdate({
        data: {
          ...project.data,
          analysisResults: {
            ...(project.data.analysisResults || {
              structure: { score: 0, analysis: '', improvements: [] },
              emotion: { score: 0, analysis: '', improvements: [] },
              rhythm: { score: 0, analysis: '', improvements: [] },
              creativity: { score: 0, analysis: '', improvements: [] },
              delivery: { score: 0, analysis: '', improvements: [] },
              styleMatch: { score: 0, analysis: '', improvements: [] },
              overallScore: result.beforeScore,
              summary: result.aiComment
            }),
            overallScore: result.beforeScore,
          }
        }
      });
      
      toast({ title: "Evaluation complete" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Evaluation failed", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const scoreBefore = project.data.analysisResults?.overallScore || 70;
  const scoreAfter = Math.min(100, scoreBefore + (project.data.selectedImprovementIds?.length || 0) * 5);
  const grade = getGrade(scoreAfter);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-full mx-auto">
      <div className="flex flex-col items-center gap-1 text-center">
        <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" /> Final Output & Evaluation
        </h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">Review and finalize your creation</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-slate-950/50 border-white/5 rounded-3xl overflow-hidden text-left">
          <CardContent className="p-8 space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Music2 className="h-4 w-4 text-primary" /> Song Title
                </Label>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.title, 'Title')} className="h-8 text-[9px] font-black uppercase bg-white/5">Copy</Button>
              </div>
              <Input 
                value={project.title}
                readOnly
                className="bg-slate-900/50 border-none h-12 text-[12px] font-black text-white rounded-xl px-4"
              />
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex justify-between items-center">
                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Final Lyrics
                </Label>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.finalizedLyrics || project.data.sunoLyrics || '', 'Lyrics')} className="h-8 text-[9px] font-black uppercase bg-white/5">Copy</Button>
              </div>
              <Textarea 
                value={project.data.finalizedLyrics || project.data.sunoLyrics || ''}
                readOnly
                className="bg-slate-900/50 border-none min-h-[440px] text-[13px] font-mono leading-relaxed text-slate-300 rounded-2xl p-6 scrollbar-hide"
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6 text-left">
          <Card className="bg-slate-950/50 border-white/5 rounded-3xl overflow-hidden">
            <CardContent className="p-8 space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Zap className="h-4 w-4 text-yellow-400" /> Final Style Prompt
                </Label>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.finalizedStylePrompt || project.data.sunoStylePromptFull || '', 'Style')} className="h-8 text-[9px] font-black uppercase bg-white/5">Copy</Button>
              </div>
              <Textarea 
                value={project.data.finalizedStylePrompt || project.data.sunoStylePromptFull || ''}
                readOnly
                className="bg-slate-900/50 border-none min-h-[120px] text-[11px] font-mono text-slate-400 rounded-2xl p-5 scrollbar-hide"
              />
            </CardContent>
          </Card>

          <Card className="bg-slate-950/50 border-primary/20 rounded-3xl overflow-hidden border relative">
            <div className="absolute top-8 right-8">
              <div className="h-16 w-16 rounded-full border-4 border-primary/30 flex items-center justify-center bg-primary/10">
                <span className="text-2xl font-black text-primary">{grade}</span>
              </div>
            </div>
            <CardContent className="p-8 space-y-8">
              <div className="flex items-center gap-2 border-b border-white/5 pb-4">
                <BarChart3 className="h-5 w-5 text-primary" />
                <span className="font-black text-sm text-white uppercase tracking-widest">AI Final Performance</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
                  <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Before</span>
                  <div className="text-2xl font-black text-slate-400">{scoreBefore}pt</div>
                </div>
                <div className="p-4 bg-primary/10 rounded-2xl border border-primary/30 space-y-2">
                  <span className="text-[9px] text-primary font-black uppercase tracking-widest">After</span>
                  <div className="text-2xl font-black text-primary">{scoreAfter}pt</div>
                </div>
              </div>

              <Button 
                onClick={handleEvaluate} 
                disabled={loading} 
                className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl gap-3 shadow-2xl text-[11px] uppercase tracking-widest transition-all"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                Run Final Evaluation
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-center gap-4 mt-12 border-t border-white/5 pt-10">
        <Button 
          variant="ghost" 
          onClick={() => onPrev()} 
          className="h-12 px-10 rounded-xl text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all"
        >
          <ChevronLeft className="h-4 w-4 mr-2" /> PREVIOUS STEP
        </Button>
        <Button 
          onClick={() => onNext()} 
          className="h-12 px-16 rounded-xl bg-slate-100 hover:bg-white text-slate-950 font-black text-[11px] uppercase tracking-widest transition-all gap-2 shadow-2xl"
        >
          NEXT: MARKETING MATERIALS <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
