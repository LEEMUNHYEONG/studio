
"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Project } from '@/lib/types';
import { 
  Music, 
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Palette,
  Wand2,
  Mic2,
  MapPin,
  Clock,
  Plus,
  Trash2,
  Copy,
  LayoutGrid,
  Zap,
  TrendingUp,
  TrendingDown,
  Activity
} from 'lucide-react';
import { convertLyricsToSunoPrompt } from '@/ai/flows/convert-lyrics-to-suno-prompt';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  SOUND_SETTINGS, 
  SUNO_VENUES, 
  VOCAL_STYLES, 
  VOCAL_PARTS, 
  INSTRUMENTS, 
  TEMPO_PRESETS 
} from '@/lib/constants';
import { storage } from '@/lib/storage';
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Step2Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: (updates?: Partial<Project>) => void;
  onPrev: (updates?: Partial<Project>) => void;
  aiModel: 'Gemini' | 'ChatGPT';
  cloudKeys?: { gemini?: string; openai?: string };
}

export function Step2({ project, onUpdate, onNext, onPrev, aiModel, cloudKeys }: Step2Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const [selectedPart, setSelectedPart] = useState<string>("Intro");
  const [selectedVocal, setSelectedVocal] = useState<string>("");
  
  // 템포 다이나믹스 상태
  const [tempoEnabled, setTempoEnabled] = useState(project.data.tempoEnabled || false);
  const [tempoRange, setTempoRange] = useState<[number, number]>([
    parseInt(project.data.tempoMin || "80"),
    parseInt(project.data.tempoMax || "120")
  ]);
  const [tempoMode, setTempoMode] = useState<'constant' | 'accelerating' | 'decelerating'>(project.data.tempoMode || 'constant');

  useEffect(() => {
    setTempoEnabled(project.data.tempoEnabled || false);
    setTempoRange([
      parseInt(project.data.tempoMin || "80"),
      parseInt(project.data.tempoMax || "120")
    ]);
    setTempoMode(project.data.tempoMode || 'constant');
  }, [project.id]);

  const handleToggleTag = (field: keyof Project['data'], item: string) => {
    const current = (project.data[field] as string[]) || [];
    const updated = current.includes(item)
      ? current.filter(i => i !== item)
      : [...current, item];
    onUpdate({ data: { ...project.data, [field]: updated } });
  };

  const handleAssignVocal = () => {
    if (!selectedVocal) return;
    const current = project.data.vocalPartAssignments || {};
    onUpdate({
      data: {
        ...project.data,
        vocalPartAssignments: {
          ...current,
          [selectedPart]: selectedVocal
        }
      }
    });
    toast({ title: "보컬 스타일 지정됨", description: `${selectedPart} -> ${selectedVocal}` });
  };

  const handleRemoveVocal = (part: string) => {
    const current = { ...(project.data.vocalPartAssignments || {}) };
    delete current[part];
    onUpdate({
      data: {
        ...project.data,
        vocalPartAssignments: current
      }
    });
  };

  const handleGenerateAI = async () => {
    const lyricsToUse = project.data.sunoLyrics || project.data.originalLyrics;
    
    if (!lyricsToUse) {
      toast({ variant: "destructive", title: "가사 없음", description: "1단계에서 가사를 먼저 작성해 주세요." });
      return;
    }

    setLoading(true);
    try {
      const settings = storage.getSettings();
      const keys = cloudKeys || storage.getApiKeys();
      const apiKey = aiModel === 'ChatGPT' ? (keys.openai || '') : (keys.gemini || '');

      if (!apiKey) {
        throw new Error("API 키가 없습니다. 관리자 메뉴에서 키를 설정해 주세요.");
      }

      // 템포 정보 구성
      let tempoInfo = "No tempo specified";
      if (tempoEnabled) {
        if (tempoMode === 'constant') {
          tempoInfo = `${tempoRange[0]} BPM (Constant)`;
        } else if (tempoMode === 'accelerating') {
          tempoInfo = `Accelerating from ${tempoRange[0]} BPM to ${tempoRange[1]} BPM`;
        } else if (tempoMode === 'decelerating') {
          tempoInfo = `Decelerating from ${tempoRange[1]} BPM to ${tempoRange[0]} BPM`;
        }
      }

      const result = await convertLyricsToSunoPrompt({
        lyrics: lyricsToUse,
        genre: (project.data.step1Tags?.genre || []).join(", "),
        mood: (project.data.step1Tags?.mood || []).join(", "),
        tempo: tempoInfo,
        soundSetting: project.data.soundSetting,
        venues: project.data.selectedVenues,
        vocalStyles: project.data.vocalStyles,
        vocalPartAssignments: project.data.vocalPartAssignments,
        instruments: project.data.selectedInstruments,
        manualStylePrompt: project.data.manualStylePrompt,
        instructionManual: settings.instructionBase,
        apiKey,
        model: aiModel,
        preserveLyrics: true,
      });
      
      onUpdate({ 
        data: {
          ...project.data,
          sunoStylePromptFull: result.sunoStylePrompt,
          sunoStylePromptTranslation: result.translation,
          tempoEnabled,
          tempoMin: tempoRange[0].toString(),
          tempoMax: tempoRange[1].toString(),
          tempoMode,
          tempo: tempoInfo
        }
      });
      toast({ title: "스타일 프롬프트 융합 완료", description: "가사를 유지한 상태에서 모든 설정값이 반영되었습니다." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "AI 생성 실패", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (id: string, label: string) => {
    const el = document.getElementById(id) as HTMLTextAreaElement;
    if (el) {
      el.select();
      navigator.clipboard.writeText(el.value);
      toast({ title: `${label} 복사됨` });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col gap-1 items-center text-center">
        <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
          <Music className="h-5 w-5 text-primary" /> Suno AI Conversion
        </h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">수노용 가사 구조화 및 고정밀 보컬/악기 설계</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-950/50 border-white/5 rounded-3xl text-left overflow-hidden">
          <CardContent className="p-8 space-y-6">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Optimized Lyrics (Suno Format)</Label>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard('sunoLyrics', '수노 가사')} className="h-8 text-[9px] font-black uppercase bg-white/5">Copy</Button>
            </div>
            <Input 
              value={project.title} 
              onChange={(e) => onUpdate({ title: e.target.value })} 
              className="bg-slate-900/50 border-none h-11 text-[12px] font-black rounded-xl px-4"
              placeholder="수노용 노래 제목"
            />
            <Textarea 
              id="sunoLyrics"
              value={project.data.sunoLyrics || ''} 
              onChange={(e) => onUpdate({ data: { ...project.data, sunoLyrics: e.target.value } })} 
              className="bg-slate-900/50 border-none min-h-[600px] text-[13px] font-mono leading-relaxed text-slate-300 rounded-2xl p-6 scrollbar-hide focus:ring-primary/20"
              placeholder="[Intro], [Chorus] 등의 태그가 포함된 가사입니다."
            />
          </CardContent>
        </Card>

        <Card className="bg-slate-950/50 border-white/5 rounded-3xl text-left overflow-hidden">
          <CardContent className="p-8 space-y-8">
            <div className="grid grid-cols-1 gap-6">
              <div className="space-y-3">
                <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5"><LayoutGrid className="h-3 w-3" /> Audio Fidelity</Label>
                <div className="flex flex-wrap gap-1">
                  {SOUND_SETTINGS.map(item => (
                    <Badge 
                      key={item} 
                      variant={project.data.soundSetting === item ? "default" : "secondary"} 
                      className={`cursor-pointer text-[8px] px-2 py-0.5 rounded-md transition-all ${project.data.soundSetting === item ? 'bg-primary text-white' : 'bg-white/5 text-slate-500 hover:bg-white/10 border-white/5'}`}
                      onClick={() => onUpdate({ data: { ...project.data, soundSetting: item } })}
                    >
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5"><MapPin className="h-3 w-3" /> Venue Reverb</Label>
                <ScrollArea className="h-[100px] w-full bg-black/20 rounded-xl p-3 border border-white/5">
                  <div className="flex flex-wrap gap-1">
                    {SUNO_VENUES.map(item => (
                      <Badge 
                        key={item} 
                        variant={project.data.selectedVenues?.includes(item) ? "default" : "secondary"} 
                        className={`cursor-pointer text-[8px] px-2 py-0.5 rounded-md transition-all ${project.data.selectedVenues?.includes(item) ? 'bg-primary text-white' : 'bg-white/5 text-slate-500 hover:bg-white/10 border-white/5'}`}
                        onClick={() => handleToggleTag('selectedVenues', item)}
                      >
                        {item}
                      </Badge>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5"><Mic2 className="h-3 w-3" /> Detailed Vocal Timbre</Label>
              <ScrollArea className="h-[120px] w-full bg-black/20 rounded-xl p-3 border border-white/5">
                <div className="flex flex-wrap gap-1">
                  {VOCAL_STYLES.map(item => (
                    <Badge 
                      key={item} 
                      variant={project.data.vocalStyles?.includes(item) ? "default" : "secondary"} 
                      className={`cursor-pointer text-[8px] px-2 py-0.5 rounded-md transition-all ${project.data.vocalStyles?.includes(item) ? 'bg-primary text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10 border-white/5'}`}
                      onClick={() => handleToggleTag('vocalStyles', item)}
                    >
                      {item}
                    </Badge>
                  ))}
                </div>
              </ScrollArea>
            </div>

            <div className="space-y-4 p-5 bg-black/20 rounded-2xl border border-white/5">
              <Label className="text-[9px] font-black text-primary uppercase tracking-widest block border-b border-white/5 pb-2">Vocal Structure Assignments</Label>
              <div className="flex gap-2">
                <Select value={selectedPart} onValueChange={setSelectedPart}>
                  <SelectTrigger className="h-10 bg-slate-900 border-none rounded-xl text-[10px] font-black flex-1">
                    <SelectValue placeholder="파트" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 text-white">
                    {VOCAL_PARTS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={selectedVocal} onValueChange={setSelectedVocal}>
                  <SelectTrigger className="h-10 bg-slate-900 border-none rounded-xl text-[10px] font-black flex-[1.5]">
                    <SelectValue placeholder="보컬 선택" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 text-white">
                    {VOCAL_STYLES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button onClick={handleAssignVocal} className="h-10 w-10 p-0 bg-primary rounded-xl"><Plus className="h-4 w-4" /></Button>
              </div>
              <ScrollArea className="h-[80px] mt-3">
                <div className="space-y-1 pr-3">
                  {Object.entries(project.data.vocalPartAssignments || {}).map(([part, style]) => (
                    <div key={part} className="flex items-center justify-between p-2 bg-white/5 rounded-lg text-[10px] font-bold">
                      <span className="text-slate-400">{part}: <span className="text-white">{style}</span></span>
                      <button onClick={() => handleRemoveVocal(part)} className="text-slate-600 hover:text-red-400"><Trash2 className="h-3 w-3" /></button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            <div className="space-y-6 p-5 bg-slate-900/40 rounded-3xl border border-white/5">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-primary" />
                  <Label className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Tempo Dynamics (BPM)</Label>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{tempoEnabled ? "ON" : "OFF"}</span>
                  <Switch 
                    checked={tempoEnabled} 
                    onCheckedChange={(val) => {
                      setTempoEnabled(val);
                      onUpdate({ data: { ...project.data, tempoEnabled: val } });
                    }} 
                  />
                </div>
              </div>

              {tempoEnabled && (
                <div className="space-y-6 animate-in slide-in-from-top-2 duration-300">
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'constant', label: 'Constant', icon: Activity },
                      { id: 'accelerating', label: 'Accelerate', icon: TrendingUp },
                      { id: 'decelerating', label: 'Decelerate', icon: TrendingDown }
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        onClick={() => {
                          setTempoMode(mode.id as any);
                          onUpdate({ data: { ...project.data, tempoMode: mode.id as any } });
                        }}
                        className={`flex flex-col items-center justify-center gap-1.5 py-2 rounded-xl border transition-all ${
                          tempoMode === mode.id 
                            ? 'bg-primary/20 border-primary text-primary' 
                            : 'bg-black/20 border-white/5 text-slate-500 hover:bg-white/5'
                        }`}
                      >
                        <mode.icon className="h-3.5 w-3.5" />
                        <span className="text-[8px] font-black uppercase tracking-widest">{mode.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-slate-500 uppercase">Tempo Range</span>
                      <span className="text-[11px] font-black text-primary">
                        {tempoMode === 'constant' ? `${tempoRange[0]} BPM` : `${tempoRange[0]} → ${tempoRange[1]} BPM`}
                      </span>
                    </div>
                    <Slider 
                      value={tempoMode === 'constant' ? [tempoRange[0]] : tempoRange} 
                      max={200} min={40} step={1}
                      onValueChange={(val) => {
                        if (val.length === 1) {
                          setTempoRange([val[0], val[0]]);
                        } else {
                          setTempoRange([val[0], val[1]]);
                        }
                      }}
                      onValueCommit={(val) => {
                        const min = val[0];
                        const max = val.length > 1 ? val[1] : val[0];
                        onUpdate({ 
                          data: { 
                            ...project.data, 
                            tempoMin: min.toString(), 
                            tempoMax: max.toString() 
                          } 
                        });
                      }}
                      className="py-2"
                    />
                    <div className="flex flex-wrap gap-1">
                      {TEMPO_PRESETS.map(bpm => (
                        <button 
                          key={bpm} 
                          onClick={() => {
                            setTempoRange([bpm, bpm]);
                            setTempoMode('constant');
                            onUpdate({ 
                              data: { 
                                ...project.data, 
                                tempoMin: bpm.toString(), 
                                tempoMax: bpm.toString(),
                                tempoMode: 'constant'
                              } 
                            });
                          }}
                          className={`h-7 px-3 text-[9px] font-black rounded-lg border transition-all ${tempoRange[0] === bpm && tempoMode === 'constant' ? 'bg-primary text-white border-transparent' : 'bg-slate-900/50 text-slate-500 border-white/5 hover:bg-slate-800'}`}
                        >
                          {bpm}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {!tempoEnabled && (
                <div className="text-center py-4 bg-black/10 rounded-2xl border border-dashed border-white/5">
                  <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Tempo reflections disabled</p>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5"><Palette className="h-3 w-3" /> Instrumentation (Diverse selection)</Label>
              <ScrollArea className="h-[100px] w-full bg-black/20 rounded-xl p-3 border border-white/5">
                <div className="flex flex-wrap gap-1">
                  {INSTRUMENTS.map(item => (
                    <Badge 
                      key={item} 
                      variant={project.data.selectedInstruments?.includes(item) ? "default" : "secondary"} 
                      className={`cursor-pointer text-[8px] px-2 py-0.5 rounded-md transition-all ${project.data.selectedInstruments?.includes(item) ? 'bg-primary text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10 border-white/5'}`}
                      onClick={() => handleToggleTag('selectedInstruments', item)}
                    >
                      {item}
                    </Badge>
                  ))}
                </div>
              </ScrollArea>
            </div>

            <div className="space-y-4 pt-6 border-t border-white/5">
              <div className="flex justify-between items-center">
                <Label className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1.5"><Palette className="h-4 w-4" /> Suno Style Prompt</Label>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard('stylePrompt', '스타일 프롬프트')} className="h-8 text-[9px] font-black uppercase bg-white/5">Copy</Button>
              </div>
              <Textarea 
                id="stylePrompt"
                value={project.data.sunoStylePromptFull || ''} 
                onChange={(e) => onUpdate({ data: { ...project.data, sunoStylePromptFull: e.target.value } })} 
                className="bg-slate-900/50 border-none min-h-[140px] text-[11px] font-mono leading-relaxed text-slate-400 rounded-2xl p-5 scrollbar-hide focus:ring-primary/20"
                placeholder="Suno에 입력할 영문 스타일 프롬프트입니다."
              />
              {project.data.sunoStylePromptTranslation && (
                <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 text-[10px] text-slate-400 leading-relaxed italic">
                  💡 {project.data.sunoStylePromptTranslation}
                </div>
              )}
              <Button 
                onClick={handleGenerateAI} 
                disabled={loading} 
                className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl gap-3 shadow-2xl text-[11px] uppercase tracking-widest transition-all"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Wand2 className="h-5 w-5" />}
                ✨ AI 스타일 프롬프트 생성
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center gap-4 pt-10 border-t border-white/5">
        <Button variant="ghost" onClick={() => onPrev()} className="h-12 px-12 rounded-xl text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all">이전 단계</Button>
        <Button onClick={() => onNext()} className="h-12 px-20 bg-slate-100 hover:bg-white text-slate-900 rounded-xl text-[11px] font-black uppercase tracking-widest shadow-2xl transition-all gap-2">다음 단계로 <ChevronRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}
