"use client";

import React, { useState, useEffect } from 'react';
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Sidebar } from "@/components/Sidebar";
import { storage } from '@/lib/storage';
import { Project } from '@/lib/types';
import { Step1 } from '@/components/workflow/step-1';
import { Step2 } from '@/components/workflow/step-2';
import { Step3 } from '@/components/workflow/step-3';
import { Step4 } from '@/components/workflow/step-4';
import { Step5 } from '@/components/workflow/step-5';
import { Step6 } from '@/components/workflow/step-6';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '@/hooks/use-toast';
import { ApiKeyDialog } from '@/components/ApiKeyDialog';
import { InstructionDialog } from '@/components/InstructionDialog';
import { BackupDialog } from '@/components/BackupDialog';
import { ResetStepDialog } from '@/components/ResetStepDialog';
import { ResetFullDialog } from '@/components/ResetFullDialog';
import { ResetOrderDialog } from '@/components/ResetOrderDialog';
import { 
  Music2, 
  Settings, 
  Edit3, 
  Save, 
  Sun, 
  ChevronDown, 
  PenTool,
  Music,
  Search,
  Lightbulb,
  FileText,
  Megaphone,
  Key,
  Download,
  RotateCcw,
  RefreshCw,
  Move,
  HelpCircle,
  BookOpen,
  Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function LyricFlowApp() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [apiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);
  const [instructionDialogOpen, setInstructionDialogOpen] = useState(false);
  const [backupDialogOpen, setBackupDialogOpen] = useState(false);
  const [resetStepDialogOpen, setResetStepDialogOpen] = useState(false);
  const [resetFullDialogOpen, setResetFullDialogOpen] = useState(false);
  const [resetOrderDialogOpen, setResetOrderDialogOpen] = useState(false);
  const [aiModel, setAiModel] = useState<'Gemini' | 'ChatGPT'>('ChatGPT');
  const { toast } = useToast();

  useEffect(() => {
    const loadedProjects = storage.getProjects();
    setProjects(loadedProjects);
    if (loadedProjects.length > 0) {
      setActiveProject(loadedProjects[0]);
    } else {
      handleNewProject();
    }
  }, []);

  const handleNewProject = () => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      title: "",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      currentStep: 1,
      isManualEntry: true
    };
    storage.saveProject(newProject);
    setProjects(storage.getProjects());
    setActiveProject(newProject);
  };

  const updateProject = (data: Partial<Project>) => {
    if (!activeProject) return;
    const updated = { ...activeProject, ...data, updatedAt: Date.now() };
    setActiveProject(updated);
    storage.saveProject(updated);
    setProjects(storage.getProjects());
  };

  const handleSelectProject = (id: string) => {
    const project = projects.find(p => p.id === id);
    if (project) setActiveProject(project);
  };

  const handleDeleteProject = (id: string) => {
    storage.deleteProject(id);
    const updated = storage.getProjects();
    setProjects(updated);
    if (activeProject?.id === id) {
      setActiveProject(updated.length > 0 ? updated[0] : null);
    }
    toast({ title: "프로젝트 삭제됨" });
  };

  const handleDuplicateProject = (id: string) => {
    const source = projects.find(p => p.id === id);
    if (source) {
      const duplicated: Project = {
        ...source,
        id: crypto.randomUUID(),
        title: `${source.title} (복사본)`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      storage.saveProject(duplicated);
      setProjects(storage.getProjects());
      setActiveProject(duplicated);
      toast({ title: "프로젝트 복제됨" });
    }
  };

  const handleResetStep = () => {
    if (!activeProject) return;

    const step = activeProject.currentStep;
    const updates: Partial<Project> = {};

    if (step === 1) {
      updates.title = "";
      updates.originalLyrics = "";
      updates.referenceLyrics = "";
      updates.sunoStylePrompt = "";
      updates.selectedEras = [];
      updates.selectedThemes = [];
      updates.selectedPerspectives = [];
      updates.selectedTimeframes = [];
      updates.selectedElements = [];
      updates.selectedLocations = [];
      updates.selectedGenres = [];
      updates.selectedMoods = [];
      updates.lyricLength = undefined;
      updates.additionalKeywords = "";
    } else if (step === 2) {
      updates.sunoLyrics = "";
      updates.tempo = undefined;
      updates.soundSetting = undefined;
      updates.performanceLocations = [];
      updates.vocalStyles = [];
      updates.partVocalStyles = [];
      updates.selectedInstruments = [];
      updates.sunoStylePromptFull = "";
      updates.sunoStylePromptTranslation = "";
    } else if (step === 3) {
      updates.analysisResults = undefined;
    } else if (step === 4) {
      updates.selectedImprovementIds = [];
      updates.finalizedLyrics = "";
      updates.finalizedStylePrompt = "";
    } else if (step === 6) {
      updates.marketing = undefined;
      updates.marketingChecklist = [];
      updates.mvSettings = undefined;
      updates.srtSettings = undefined;
    }

    updateProject(updates);
    setResetStepDialogOpen(false);
    toast({ title: `${step}단계 초기화 완료` });
  };

  const handleFullReset = () => {
    storage.saveProjects([]);
    setProjects([]);
    setActiveProject(null);
    handleNewProject();
    setResetFullDialogOpen(false);
    toast({ 
      title: "전체 초기화 완료", 
      description: "모든 프로젝트와 데이터가 삭제되었습니다." 
    });
  };

  const handleResetOrder = () => {
    updateProject({ currentStep: 1 });
    setResetOrderDialogOpen(false);
    toast({ title: "순서 초기화 완료", description: "1단계로 돌아왔습니다." });
  };

  const steps = [
    { id: 1, label: "가사 작성", icon: PenTool },
    { id: 2, label: "수노 변환", icon: Music },
    { id: 3, label: "AI 분석", icon: Search },
    { id: 4, label: "개선안", icon: Lightbulb },
    { id: 5, label: "최종 출력", icon: FileText },
    { id: 6, label: "마케팅", icon: Megaphone },
  ];

  const renderStep = () => {
    if (!activeProject) return null;
    
    switch (activeProject.currentStep) {
      case 1: return <Step1 project={activeProject} onUpdate={updateProject} onNext={() => updateProject({ currentStep: 2 })} />;
      case 2: return <Step2 project={activeProject} onUpdate={updateProject} onNext={() => updateProject({ currentStep: 3 })} onPrev={() => updateProject({ currentStep: 1 })} />;
      case 3: return <Step3 project={activeProject} onUpdate={updateProject} onNext={() => updateProject({ currentStep: 4 })} onPrev={() => updateProject({ currentStep: 2 })} />;
      case 4: return <Step4 project={activeProject} onUpdate={updateProject} onNext={() => updateProject({ currentStep: 5 })} onPrev={() => updateProject({ currentStep: 3 })} />;
      case 5: return <Step5 project={activeProject} onUpdate={updateProject} onNext={() => updateProject({ currentStep: 6 })} onPrev={() => updateProject({ currentStep: 4 })} />;
      case 6: return <Step6 project={activeProject} onUpdate={updateProject} onPrev={() => updateProject({ currentStep: 5 })} onRestart={handleNewProject} />;
      default: return <Step1 project={activeProject} onUpdate={updateProject} onNext={() => updateProject({ currentStep: 2 })} />;
    }
  };

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full bg-[#020617] overflow-hidden text-[#f8fafc]">
        <Sidebar 
          projects={projects} 
          activeProjectId={activeProject?.id || null}
          onSelectProject={handleSelectProject}
          onNewProject={handleNewProject}
          onDeleteProject={handleDeleteProject}
          onDuplicateProject={handleDuplicateProject}
        />
        
        <SidebarInset className="flex flex-col h-screen overflow-hidden bg-[#020617]">
          <header className="flex flex-col items-center pt-8 pb-4 px-10 gap-2 border-b border-white/5 bg-[#020617]/80 backdrop-blur-md z-10">
            <div className="flex items-center gap-3 text-3xl font-black tracking-tighter">
              <Music2 className="h-8 w-8 text-[#a855f7]" />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Music Creator</span>
            </div>
            <p className="text-xs text-muted-foreground font-medium opacity-60">AI 기반 가사 제작 & 수노 프롬프트 & 마케팅 자료 생성기</p>
            
            <div className="w-full flex justify-between items-center mt-6">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 mr-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[11px] font-bold text-muted-foreground">{aiModel === 'ChatGPT' ? 'ChatGPT 모드' : 'Gemini 모드'}</span>
                </div>
                <div className="flex items-center gap-1">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="h-8 px-3 gap-2 bg-[#1e293b]/50 border-white/10 rounded-lg text-xs font-bold text-white min-w-[120px]">
                        {aiModel === 'ChatGPT' ? '🤖 ChatGPT' : '🔮 Gemini'} <ChevronDown className="h-3 w-3 opacity-50" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-[#0f172a] border-white/20 text-white min-w-[140px] p-1 rounded-xl shadow-2xl">
                      <DropdownMenuItem 
                        onClick={() => setAiModel('Gemini')}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${aiModel === 'Gemini' ? 'bg-[#3b82f6] text-white' : 'hover:bg-white/5'}`}
                      >
                        <div className="w-3.5">{aiModel === 'Gemini' && <Check className="h-3.5 w-3.5" />}</div> 🔮 Gemini
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => setAiModel('ChatGPT')}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${aiModel === 'ChatGPT' ? 'bg-[#3b82f6] text-white' : 'hover:bg-white/5'}`}
                      >
                        <div className="w-3.5">{aiModel === 'ChatGPT' && <Check className="h-3.5 w-3.5" />}</div> 🤖 ChatGPT
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <div className="flex items-center gap-1 text-muted-foreground hover:text-white transition-colors cursor-pointer text-[11px] font-bold px-2 py-1 rounded hover:bg-white/5 border border-white/10 bg-[#1e293b]/50">
                    <span className="bg-[#1e293b] w-4 h-4 flex items-center justify-center rounded text-[10px] text-blue-400 font-bold border border-white/10 italic">i</span> AI 협업
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-9 px-4 gap-2 bg-[#0f172a] border-white/10 hover:bg-white/5 rounded-lg text-xs font-bold">
                      <Settings className="h-3.5 w-3.5" /> 관리자 <ChevronDown className="h-3 w-3 opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 bg-[#0f172a] border-white/10 text-white p-2">
                    <DropdownMenuLabel className="text-[10px] text-muted-foreground uppercase tracking-widest px-2 py-2">설정 · 복구 · 초기화</DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-white/5" />
                    <DropdownMenuItem 
                      className="gap-3 py-2.5 cursor-pointer focus:bg-white/5"
                      onClick={() => setApiKeyDialogOpen(true)}
                    >
                      <Key className="h-4 w-4 text-purple-400" /> <span className="text-xs">API 키</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="gap-3 py-2.5 cursor-pointer focus:bg-white/5"
                      onClick={() => setInstructionDialogOpen(true)}
                    >
                      <BookOpen className="h-4 w-4 text-blue-400" /> <span className="text-xs">지침서</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="gap-3 py-2.5 cursor-pointer focus:bg-white/5"
                      onClick={() => setBackupDialogOpen(true)}
                    >
                      <Download className="h-4 w-4 text-green-400" /> <span className="text-xs">백업</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/5" />
                    <DropdownMenuItem 
                      className="gap-3 py-2.5 cursor-pointer focus:bg-white/5"
                      onClick={() => setResetStepDialogOpen(true)}
                    >
                      <RotateCcw className="h-4 w-4 text-orange-400" /> <span className="text-xs">단계 초기화</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="gap-3 py-2.5 cursor-pointer focus:bg-white/5"
                      onClick={() => setResetFullDialogOpen(true)}
                    >
                      <RefreshCw className="h-4 w-4 text-red-400" /> <span className="text-xs">전체 초기화</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="gap-3 py-2.5 cursor-pointer focus:bg-white/5"
                      onClick={() => setResetOrderDialogOpen(true)}
                    >
                      <Move className="h-4 w-4 text-indigo-400" /> <span className="text-xs">순서 초기화</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/5" />
                    <DropdownMenuItem className="gap-3 py-2.5 cursor-pointer focus:bg-white/5">
                      <HelpCircle className="h-4 w-4 text-gray-400" /> <span className="text-xs">도움말</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button variant="outline" size="sm" className="h-9 px-4 gap-2 bg-[#0f172a] border-white/10 hover:bg-white/5 rounded-lg text-xs font-bold">
                  <Edit3 className="h-3.5 w-3.5" /> 수정
                </Button>
                <Button variant="default" size="sm" className="h-9 px-6 gap-2 bg-[#a855f7] hover:bg-[#9333ea] shadow-lg shadow-purple-500/20 rounded-lg text-xs font-bold text-white" onClick={() => toast({ title: "프로젝트 저장됨" })}>
                  <Save className="h-3.5 w-3.5" /> 저장
                </Button>
                <Button variant="outline" size="sm" className="h-9 px-4 gap-2 bg-[#0f172a] border-white/10 hover:bg-white/5 rounded-lg text-xs font-bold">
                  <Sun className="h-3.5 w-3.5" /> 라이트
                </Button>
              </div>
            </div>
          </header>

          <div className="px-10 mt-6">
            <div className="flex items-center gap-1 bg-[#1e293b]/30 p-1.5 rounded-2xl border border-white/5 max-w-5xl mx-auto overflow-x-auto scrollbar-hide">
              {steps.map((step) => {
                const Icon = step.icon;
                const isActive = activeProject?.currentStep === step.id;
                return (
                  <button
                    key={step.id}
                    onClick={() => updateProject({ currentStep: step.id })}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[13px] font-bold transition-all whitespace-nowrap ${
                      isActive 
                        ? 'bg-[#a855f7] text-white shadow-xl scale-105' 
                        : 'text-muted-foreground hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className={`p-1 rounded ${isActive ? 'bg-white/20' : 'bg-secondary/30'}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <span>{step.id} {step.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <main className="flex-1 overflow-y-auto p-10 max-w-full mx-auto w-full scrollbar-hide">
            {activeProject ? renderStep() : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                <div className="h-24 w-24 bg-secondary/30 rounded-3xl flex items-center justify-center border border-white/5 shadow-2xl">
                  <Music2 className="h-12 w-12 text-muted-foreground" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight">프로젝트를 선택하여 작업을 시작하세요</h2>
                <Button onClick={handleNewProject} size="lg" className="rounded-2xl px-8 h-12">새 프로젝트 시작</Button>
              </div>
            )}
          </main>
        </SidebarInset>
      </div>
      <ApiKeyDialog open={apiKeyDialogOpen} onOpenChange={setApiKeyDialogOpen} />
      <InstructionDialog open={instructionDialogOpen} onOpenChange={setInstructionDialogOpen} />
      <BackupDialog open={backupDialogOpen} onOpenChange={setBackupDialogOpen} />
      <ResetStepDialog open={resetStepDialogOpen} onOpenChange={setResetStepDialogOpen} onConfirm={handleResetStep} />
      <ResetFullDialog open={resetFullDialogOpen} onOpenChange={setResetFullDialogOpen} onConfirm={handleFullReset} />
      <ResetOrderDialog open={resetOrderDialogOpen} onOpenChange={setResetOrderDialogOpen} onConfirm={handleResetOrder} />
      <Toaster />
    </SidebarProvider>
  );
}
