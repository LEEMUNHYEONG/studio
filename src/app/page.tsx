
"use client";

import React, { useState, useEffect, useCallback } from 'react';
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
import { HelpDialog } from '@/components/HelpDialog';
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
  Check,
  Eye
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

const generateId = () => {
  if (typeof window !== 'undefined' && window.crypto?.randomUUID) {
    return `proj_${Date.now()}_${window.crypto.randomUUID().slice(0, 8)}`;
  }
  return `proj_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
};

export default function LyricFlowApp() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [apiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);
  const [instructionDialogOpen, setInstructionDialogOpen] = useState(false);
  const [backupDialogOpen, setBackupDialogOpen] = useState(false);
  const [resetStepDialogOpen, setResetStepDialogOpen] = useState(false);
  const [resetFullDialogOpen, setResetFullDialogOpen] = useState(false);
  const [resetOrderDialogOpen, setResetOrderDialogOpen] = useState(false);
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(true);
  const [aiModel, setAiModel] = useState<'Gemini' | 'ChatGPT'>('ChatGPT');
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
    const loadedProjects = storage.getProjects();
    setProjects(loadedProjects);
    if (loadedProjects.length > 0) {
      setActiveProject(loadedProjects[0]);
    } else {
      handleNewProject();
    }
    const settings = storage.getSettings();
    setEditMode(settings.editMode);
  }, []);

  const handleNewProject = useCallback(() => {
    const newProject: Project = {
      id: generateId(),
      title: "",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastStep: 1,
      currentStep: 1,
      data: {
        isManualEntry: true,
        step1Tags: { genre: [], mood: [], theme: [] }
      }
    };
    storage.saveProject(newProject);
    const updated = storage.getProjects();
    setProjects(updated);
    setActiveProject(newProject);
  }, []);

  const updateProject = useCallback((updates: Partial<Project>) => {
    setActiveProject(prev => {
      if (!prev) return null;
      const updatedData = updates.data ? { ...prev.data, ...updates.data } : prev.data;
      const updated = { 
        ...prev, 
        ...updates,
        data: updatedData,
        updatedAt: Date.now(),
        lastStep: Math.max(prev.lastStep || 1, updates.currentStep || prev.currentStep || 1)
      };
      
      setTimeout(() => {
        storage.saveProject(updated);
        setProjects(storage.getProjects());
      }, 0);
      
      return updated;
    });
  }, []);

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
        id: generateId(),
        title: `${source.title} (복사본)`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      storage.saveProject(duplicated);
      const updated = storage.getProjects();
      setProjects(updated);
      setActiveProject(duplicated);
      toast({ title: "프로젝트 복제됨" });
    }
  };

  const handleToggleEditMode = () => {
    const newMode = !editMode;
    setEditMode(newMode);
    const settings = storage.getSettings();
    storage.saveSettings({ ...settings, editMode: newMode });
    toast({ title: newMode ? "수정 모드 활성화" : "읽기 전용 모드 활성화" });
  };

  const handleResetStep = () => {
    if (!activeProject) return;
    const step = activeProject.currentStep || 1;
    const newData = { ...activeProject.data };
    
    if (step === 1) newData.originalLyrics = "";
    else if (step === 2) {
      newData.sunoLyrics = "";
      newData.sunoStylePromptFull = "";
    }
    else if (step === 3) newData.analysisResults = undefined;
    else if (step === 4) {
      newData.finalizedLyrics = "";
      newData.finalizedStylePrompt = "";
    }
    else if (step === 6) newData.marketing = undefined;

    updateProject({ data: newData });
    setResetStepDialogOpen(false);
    toast({ title: `${step}단계 초기화 완료` });
  };

  const handleFullReset = () => {
    storage.saveProjects([]);
    setProjects([]);
    handleNewProject();
    setResetFullDialogOpen(false);
    toast({ title: "전체 초기화 완료" });
  };

  const handleResetOrder = () => {
    updateProject({ currentStep: 1 });
    setResetOrderDialogOpen(false);
    toast({ title: "단계 순서 초기화 완료" });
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
    const step = activeProject.currentStep || 1;
    const props = { 
      project: activeProject, 
      onUpdate: (u: any) => updateProject(u),
      onNext: () => updateProject({ currentStep: step + 1 }),
      onPrev: () => updateProject({ currentStep: step - 1 }),
      aiModel,
    };

    switch (step) {
      case 1: return <Step1 project={activeProject} onUpdate={updateProject} onNext={() => updateProject({ currentStep: 2 })} aiModel={aiModel} />;
      case 2: return <Step2 {...props} />;
      case 3: return <Step3 {...props} />;
      case 4: return <Step4 {...props} />;
      case 5: return <Step5 {...props} />;
      case 6: return <Step6 {...props} onRestart={handleNewProject} />;
      default: return <Step1 project={activeProject} onUpdate={updateProject} onNext={() => updateProject({ currentStep: 2 })} aiModel={aiModel} />;
    }
  };

  if (!mounted) return null;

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
          <header className="flex flex-col items-center pt-8 pb-4 px-10 border-b border-white/5 bg-[#020617]/80 backdrop-blur-md z-10">
            <div className="flex items-center gap-3 text-3xl font-black tracking-tighter">
              <Music2 className="h-8 w-8 text-[#a855f7]" />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Music Creator</span>
            </div>
            
            <div className="w-full flex justify-between items-center mt-6">
              <div className="flex items-center gap-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8 px-3 gap-2 bg-[#1e293b]/50 border-white/10 rounded-lg text-xs font-bold text-white min-w-[120px]">
                      {aiModel === 'ChatGPT' ? '🤖 ChatGPT' : '🔮 Gemini'} <ChevronDown className="h-3 w-3 opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-[#0f172a] border-white/20 text-white min-w-[140px] p-1 rounded-xl">
                    <DropdownMenuItem onClick={() => setAiModel('Gemini')} className="gap-2 cursor-pointer">
                      <div className="w-3.5">{aiModel === 'Gemini' && <Check className="h-3.5 w-3.5" />}</div> 🔮 Gemini
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setAiModel('ChatGPT')} className="gap-2 cursor-pointer">
                      <div className="w-3.5">{aiModel === 'ChatGPT' && <Check className="h-3.5 w-3.5" />}</div> 🤖 ChatGPT
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <div className="flex items-center gap-1 text-muted-foreground text-[11px] font-bold px-2 py-1 rounded bg-[#1e293b]/50 border border-white/10">
                  <span className="bg-[#1e293b] w-4 h-4 flex items-center justify-center rounded text-[10px] text-blue-400 border border-white/10 italic">i</span> AI 협업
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
                    <DropdownMenuItem onClick={() => setApiKeyDialogOpen(true)} className="gap-3 py-2.5 cursor-pointer">
                      <Key className="h-4 w-4 text-purple-400" /> <span className="text-xs">API 키</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setInstructionDialogOpen(true)} className="gap-3 py-2.5 서비스">
                      <BookOpen className="h-4 w-4 text-emerald-400" /> <span className="text-xs">지침서</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setBackupDialogOpen(true)} className="gap-3 py-2.5 cursor-pointer">
                      <Download className="h-4 w-4 text-green-400" /> <span className="text-xs">백업</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/5" />
                    <DropdownMenuItem onClick={() => setResetStepDialogOpen(true)} className="gap-3 py-2.5 cursor-pointer">
                      <RotateCcw className="h-4 w-4 text-orange-400" /> <span className="text-xs">단계 초기화</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setResetFullDialogOpen(true)} className="gap-3 py-2.5 cursor-pointer">
                      <RefreshCw className="h-4 w-4 text-red-400" /> <span className="text-xs">전체 초기화</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setResetOrderDialogOpen(true)} className="gap-3 py-2.5 cursor-pointer">
                      <Move className="h-4 w-4 text-indigo-400" /> <span className="text-xs">순서 초기화</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setHelpDialogOpen(true)} className="gap-3 py-2.5 cursor-pointer">
                      <HelpCircle className="h-4 w-4 text-blue-400" /> <span className="text-xs">도움말</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleToggleEditMode}
                  className={`h-9 px-4 gap-2 border-white/10 hover:bg-white/5 rounded-lg text-xs font-bold ${!editMode ? 'bg-primary/20 text-primary' : 'bg-[#0f172a]'}`}
                >
                  {editMode ? <Edit3 className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} 
                  {editMode ? '수정' : '읽기 전용'}
                </Button>
                <Button variant="default" size="sm" className="h-9 px-6 gap-2 bg-[#a855f7] hover:bg-[#9333ea] shadow-lg rounded-lg text-xs font-bold text-white" onClick={() => updateProject({})}>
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
                const isActive = (activeProject?.currentStep || 1) === step.id;
                const isComplete = (activeProject?.lastStep || 1) > step.id;
                return (
                  <button
                    key={step.id}
                    onClick={() => updateProject({ currentStep: step.id })}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[13px] font-bold transition-all whitespace-nowrap ${
                      isActive ? 'bg-[#a855f7] text-white shadow-xl scale-105' : 'text-muted-foreground hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className={`p-1 rounded ${isActive ? 'bg-white/20' : 'bg-secondary/30'}`}>
                      {isComplete && !isActive ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                    </div>
                    <span>{step.id} {step.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <main className="flex-1 overflow-y-auto p-10 w-full scrollbar-hide">
            {activeProject ? renderStep() : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                <Music2 className="h-12 w-12 text-muted-foreground" />
                <h2 className="text-2xl font-bold">프로젝트를 선택하세요</h2>
                <Button onClick={handleNewProject} size="lg">새 프로젝트 시작</Button>
              </div>
            )}
          </main>
        </SidebarInset>
      </div>
      <HelpDialog open={helpDialogOpen} onOpenChange={setHelpDialogOpen} />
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
