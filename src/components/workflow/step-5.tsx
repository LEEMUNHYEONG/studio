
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
      <div className="flex flex-col items-center gap-2 text-center mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-3 text-left">
          <Target className="h-6 w-6 text-primary" />
          Step 5: Final Output & Evaluation
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-[#0f172a] border-white/5 rounded-2xl overflow-hidden shadow-xl text-left">
          <CardContent className="p-6 space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-[15px] font-bold flex items-center gap-2">
                  <Music2 className="h-4 w-4 text-blue-400" /> Song Title
                </Label>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.title, 'Title')} className="h-8 text-xs bg-white/5">Copy</Button>
              </div>
              <Input 
                value={project.title}
                readOnly
                className="bg-black/40 border-white/5 h-12 text-sm font-bold text-white rounded-xl"
              />
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex justify-between items-center">
                <Label className="text-[15px] font-bold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" /> Final Lyrics
                </Label>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.finalizedLyrics || project.data.sunoLyrics || '', 'Lyrics')} className="h-8 text-xs bg-white/5">Copy</Button>
              </div>
              <Textarea 
                value={project.data.finalizedLyrics || project.data.sunoLyrics || ''}
                readOnly
                className="bg-black/40 border-white/5 min-h-[440px] text-sm font-mono leading-relaxed text-purple-200 rounded-xl scrollbar-hide"
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6 text-left">
          <Card className="bg-[#0f172a] border-white/5 rounded-2xl overflow-hidden shadow-xl">
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-[15px] font-bold flex items-center gap-2">
                  <Zap className="h-4 w-4 text-yellow-400" /> Final Style Prompt
                </Label>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(project.data.finalizedStylePrompt || project.data.sunoStylePromptFull || '', 'Style')} className="h-8 text-xs bg-white/5">Copy</Button>
              </div>
              <Textarea 
                value={project.data.finalizedStylePrompt || project.data.sunoStylePromptFull || ''}
                readOnly
                className="bg-black/40 border-white/5 min-h-[120px] text-xs font-mono text-muted-foreground rounded-xl scrollbar-hide"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#0f172a] border-primary/20 rounded-2xl overflow-hidden shadow-xl border relative">
            <div className="absolute top-0 right-0 p-4">
              <div className="h-16 w-16 rounded-full border-4 border-primary/30 flex items-center justify-center bg-primary/10">
                <span className="text-2xl font-black text-primary">{grade}</span>
              </div>
            </div>
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center gap-2 border-b border-white/5 pb-4">
                <BarChart3 className="h-5 w-5 text-primary" />
                <span className="font-bold text-lg">AI Final Performance</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Before</span>
                  <div className="text-2xl font-black text-muted-foreground">{scoreBefore}pt</div>
                </div>
                <div className="p-4 bg-primary/10 rounded-2xl border border-primary/30 space-y-2">
                  <span className="text-[10px] text-primary font-bold uppercase tracking-wider">After</span>
                  <div className="text-2xl font-black text-primary">{scoreAfter}pt</div>
                </div>
              </div>

              <Button 
                onClick={handleEvaluate} 
                disabled={loading} 
                variant="outline" 
                className="w-full h-12 border-primary/30 text-primary font-bold rounded-xl gap-2 hover:bg-primary/5 transition-all"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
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
          <ChevronLeft className="h-4 w-4 mr-2" /> Previous Step
        </Button>
        <Button 
          onClick={() => onNext()} 
          className="h-12 px-16 rounded-xl bg-slate-100 hover:bg-white text-slate-950 font-black text-[11px] uppercase tracking-widest transition-all gap-2 shadow-2xl"
        >
          Next: Marketing Materials <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
