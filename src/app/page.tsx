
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
  Save, 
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
  DropdownMenuTrigger,
  DropdownMenuSeparator,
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
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        updateProject({});
        toast({ title: "저장되었습니다." });
      }
      if ((e.ctrlKey || e.metaKey) && e.key >= '1' && e.key <= '6') {
        e.preventDefault();
        const step = parseInt(e.key);
        updateProject({ currentStep: step });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeProject, toast]);

  const handleNewProject = useCallback(() => {
    const newProject: Project = {
      id: generateId(),
      title: "",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastStep: 1,
      currentStep: 1,
      data: { isManualEntry: true }
    };
    storage.saveProject(newProject);
    setProjects(storage.getProjects());
    setActiveProject(newProject);
  }, []);

  const updateProject = useCallback((updates: Partial<Project>) => {
    setActiveProject(prev => {
      if (!prev) return null;
      const updated = { 
        ...prev, 
        ...updates,
        data: { ...prev.data, ...(updates.data || {}) },
        updatedAt: Date.now()
      };
      storage.saveProject(updated);
      setProjects(storage.getProjects());
      return updated;
    });
  }, []);

  const handleSelectProject = (id: string) => {
    const project = projects.find(p => p.id === id);
    if (project) setActiveProject(project);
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
      onUpdate: updateProject,
      onNext: () => updateProject({ currentStep: step + 1, lastStep: Math.max(activeProject.lastStep, step + 1) }),
      onPrev: () => updateProject({ currentStep: step - 1 }),
      aiModel,
    };

    switch (step) {
      case 1: return <Step1 {...props} />;
      case 2: return <Step2 {...props} />;
      case 3: return <Step3 {...props} />;
      case 4: return <Step4 {...props} />;
      case 5: return <Step5 {...props} />;
      case 6: return <Step6 {...props} onRestart={handleNewProject} />;
      default: return <Step1 {...props} />;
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
          onDeleteProject={(id) => { storage.deleteProject(id); setProjects(storage.getProjects()); }}
          onDuplicateProject={(id) => { /* 복제 로직 */ }}
        />
        
        <SidebarInset className="flex flex-col h-screen overflow-hidden bg-[#020617]">
          <header className="flex flex-col items-center pt-10 pb-6 px-10 border-b border-white/5 bg-[#020617]/80 backdrop-blur-md z-10">
            <div className="flex items-center gap-3 text-4xl font-black tracking-tighter">
              <Music2 className="h-10 w-10 text-[#a855f7]" />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Music Creator</span>
            </div>
            <p className="mt-3 text-[13px] font-bold text-muted-foreground/60 tracking-tight uppercase">AI 기반 가사 제작 & 수노 프롬프트 & 마케팅 자료 생성기</p>
            
            <div className="w-full flex justify-between items-center mt-8">
              <div className="flex items-center gap-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8 px-3 gap-2 bg-[#1e293b]/50 border-white/10 text-xs font-bold text-white min-w-[120px]">
                      {aiModel === 'ChatGPT' ? '🤖 ChatGPT' : '🔮 Gemini'} <ChevronDown className="h-3 w-3 opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-[#0f172a] border-white/20 text-white p-1 rounded-xl">
                    <DropdownMenuItem onClick={() => setAiModel('Gemini')} className="gap-2 cursor-pointer">
                      <div className="w-3.5">{aiModel === 'Gemini' && <Check className="h-3.5 w-3.5" />}</div> 🔮 Gemini
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setAiModel('ChatGPT')} className="gap-2 cursor-pointer">
                      <div className="w-3.5">{aiModel === 'ChatGPT' && <Check className="h-3.5 w-3.5" />}</div> 🤖 ChatGPT
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <div className="text-[11px] font-bold px-2 py-1 rounded bg-[#1e293b]/50 text-blue-400 border border-white/10">AI 협업 활성화</div>
              </div>

              <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-9 px-4 gap-2 bg-[#0f172a] border-white/10 hover:bg-white/5 rounded-lg text-xs font-bold">
                      <Settings className="h-3.5 w-3.5" /> 관리자 <ChevronDown className="h-3 w-3 opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 bg-[#0f172a] border-white/10 text-white p-2">
                    <DropdownMenuItem onClick={() => setApiKeyDialogOpen(true)} className="gap-3 py-2.5 cursor-pointer">
                      <Key className="h-4 w-4 text-purple-400" /> API 키
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setInstructionDialogOpen(true)} className="gap-3 py-2.5 cursor-pointer">
                      <BookOpen className="h-4 w-4 text-emerald-400" /> 지침서
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setBackupDialogOpen(true)} className="gap-3 py-2.5 cursor-pointer">
                      <Download className="h-4 w-4 text-green-400" /> 백업
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/5" />
                    <DropdownMenuItem onClick={() => setResetStepDialogOpen(true)} className="gap-3 py-2.5 cursor-pointer">
                      <RotateCcw className="h-4 w-4 text-orange-400" /> 단계 초기화
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setResetFullDialogOpen(true)} className="gap-3 py-2.5 cursor-pointer">
                      <RefreshCw className="h-4 w-4 text-red-400" /> 전체 초기화
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setResetOrderDialogOpen(true)} className="gap-3 py-2.5 cursor-pointer">
                      <Move className="h-4 w-4 text-indigo-400" /> 순서 초기화
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setHelpDialogOpen(true)} className="gap-3 py-2.5 cursor-pointer">
                      <HelpCircle className="h-4 w-4 text-blue-400" /> 도움말
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button variant="default" size="sm" className="h-9 px-6 bg-[#a855f7] hover:bg-[#9333ea] rounded-lg text-xs font-bold text-white shadow-lg" onClick={() => { updateProject({}); toast({ title: "저장되었습니다." }); }}>
                  <Save className="h-3.5 w-3.5 mr-2" /> 저장
                </Button>
              </div>
            </div>
          </header>

          <div className="px-10 mt-6">
            <div className="flex items-center gap-1 bg-[#1e293b]/30 p-1.5 rounded-2xl border border-white/5 max-w-5xl mx-auto overflow-x-auto scrollbar-hide">
              {steps.map((step) => {
                const Icon = step.icon;
                const isActive = (activeProject?.currentStep || 1) === step.id;
                return (
                  <button
                    key={step.id}
                    onClick={() => updateProject({ currentStep: step.id })}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[13px] font-bold transition-all whitespace-nowrap ${
                      isActive ? 'bg-[#a855f7] text-white shadow-xl scale-105' : 'text-muted-foreground hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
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
      <ApiKeyDialog open={apiKeyDialogOpen} onOpenChange={setApiKeyDialogOpen} />
      <InstructionDialog open={instructionDialogOpen} onOpenChange={setInstructionDialogOpen} />
      <BackupDialog open={backupDialogOpen} onOpenChange={setBackupDialogOpen} />
      <HelpDialog open={helpDialogOpen} onOpenChange={setHelpDialogOpen} />
      <ResetStepDialog open={resetStepDialogOpen} onOpenChange={setResetStepDialogOpen} onConfirm={() => {}} />
      <ResetFullDialog open={resetFullDialogOpen} onOpenChange={setResetFullDialogOpen} onConfirm={() => {}} />
      <ResetOrderDialog open={resetOrderDialogOpen} onOpenChange={setResetOrderDialogOpen} onConfirm={() => {}} />
      <Toaster />
    </SidebarProvider>
  );
}
