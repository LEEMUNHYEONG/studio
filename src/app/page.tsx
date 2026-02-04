"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Sidebar } from "@/components/Sidebar";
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
  BookOpen,
  Check,
  Edit3,
  Zap,
  LayoutGrid,
  Heart,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { 
  useUser, 
  useFirestore, 
  useAuth,
  useCollection, 
  useMemoFirebase, 
  updateDocumentNonBlocking,
  setDocumentNonBlocking,
  initiateAnonymousSignIn
} from '@/firebase';
import { collection, doc, deleteDoc } from 'firebase/firestore';

export default function LyricFlowApp() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();
  
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [apiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);
  const [instructionDialogOpen, setInstructionDialogOpen] = useState(false);
  const [backupDialogOpen, setBackupDialogOpen] = useState(false);
  const [resetStepDialogOpen, setResetStepDialogOpen] = useState(false);
  const [resetFullDialogOpen, setResetFullDialogOpen] = useState(false);
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);
  const [aiModel, setAiModel] = useState<'Gemini' | 'ChatGPT'>('ChatGPT');
  const [mounted, setMounted] = useState(false);

  // Firestore Collections
  const projectsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return collection(db, 'users', user.uid, 'projects');
  }, [db, user]);

  const { data: projects, isLoading: isProjectsLoading } = useCollection<Project>(projectsQuery);

  useEffect(() => {
    setMounted(true);
    // useAuth()에서 가져온 auth 인스턴스를 사용하여 안전하게 로그인 시도
    if (!isUserLoading && !user && auth) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  useEffect(() => {
    if (projects && projects.length > 0 && !activeProjectId) {
      setActiveProjectId(projects[0].id);
    }
  }, [projects, activeProjectId]);

  const activeProject = projects?.find(p => p.id === activeProjectId) || null;

  const handleNewProject = useCallback(() => {
    if (!db || !user) return;
    const id = `proj_${Date.now()}`;
    const newProject: any = {
      id,
      title: "제목 없는 프로젝트",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastStep: 1,
      currentStep: 1,
      data: { 
        isManualEntry: true, 
        step1Tags: {}, 
        lyricOptions: [],
        marketing: {
          youtubeDescription: '',
          tiktokDescription: '',
          hashtags: '',
          thumbnailIdeas: '',
          mvPrompts: '',
          srtSubtitles: '',
          uploadGuide: ''
        }
      }
    };
    const docRef = doc(db, 'users', user.uid, 'projects', id);
    setDocumentNonBlocking(docRef, newProject, { merge: true });
    setActiveProjectId(id);
  }, [db, user]);

  const updateProject = useCallback((updates: Partial<Project>) => {
    if (!db || !user || !activeProjectId || !activeProject) return;
    const docRef = doc(db, 'users', user.uid, 'projects', activeProjectId);
    const updatedData = {
      ...activeProject,
      ...updates,
      data: { ...activeProject.data, ...(updates.data || {}) },
      updatedAt: Date.now()
    };
    updateDocumentNonBlocking(docRef, updatedData);
  }, [db, user, activeProjectId, activeProject]);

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
      onNext: () => updateProject({ currentStep: step + 1, lastStep: Math.max(activeProject.lastStep || 1, step + 1) }),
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

  if (!mounted || isUserLoading) {
    return (
      <div className="h-screen w-full bg-[#020617] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 text-[#a855f7] animate-spin" />
          <p className="text-muted-foreground font-black animate-pulse uppercase tracking-widest text-xs">Cloud Connecting...</p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full bg-[#020617] overflow-hidden text-[#f8fafc]">
        <Sidebar 
          projects={projects || []} 
          activeProjectId={activeProjectId}
          onSelectProject={setActiveProjectId}
          onNewProject={handleNewProject}
          onDeleteProject={(id) => {
            if (!db || !user) return;
            const docRef = doc(db, 'users', user.uid, 'projects', id);
            deleteDoc(docRef);
          }}
          onSaveProject={() => { updateProject({}); toast({ title: "저장되었습니다." }); }}
        />
        
        <SidebarInset className="flex flex-col h-screen overflow-hidden bg-[#020617]">
          <header className="flex flex-col items-center pt-8 pb-6 px-10 border-b border-white/5 bg-[#020617]/90 backdrop-blur-xl z-20 sticky top-0">
            <div className="flex flex-col items-center gap-1 group">
              <div className="flex items-center gap-3">
                <Music2 className="h-10 w-10 text-[#a855f7] drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
                <h1 className="text-4xl font-black tracking-tighter text-white">Music Creator</h1>
              </div>
              <p className="text-[13px] font-bold text-muted-foreground/80 tracking-wide uppercase opacity-70 text-center">
                AI 기반 가사 제작 & 수노 프롬프트 & 마케팅 자료 생성기
              </p>
            </div>
            
            <div className="w-full flex justify-between items-center mt-10">
              <div className="flex items-center gap-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 h-10 px-5 bg-white/5 border border-white/10 text-xs font-bold text-white rounded-xl hover:bg-white/10 transition-all outline-none">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        {aiModel} 모드
                      </div>
                      <div className="bg-[#a855f7] px-2 py-0.5 rounded text-[10px] flex items-center gap-1 font-black">
                        {aiModel === 'ChatGPT' ? <Check className="h-3 w-3" /> : <Zap className="h-3 w-3" />}
                        {aiModel === 'ChatGPT' ? 'Writer' : 'Analyst'}
                      </div>
                      <ChevronDown className="h-3 w-3 opacity-50" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-[#0f172a] border-white/10 text-white p-2 rounded-2xl shadow-2xl w-56">
                    <DropdownMenuItem onClick={() => setAiModel('ChatGPT')} className="gap-3 cursor-pointer py-3 text-xs font-bold rounded-xl focus:bg-white/5">
                      <Check className="h-4 w-4" /> ChatGPT (Writer)
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setAiModel('Gemini')} className="gap-3 cursor-pointer py-3 text-xs font-bold rounded-xl focus:bg-white/5">
                      <Zap className="h-4 w-4" /> Gemini (Analyst)
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <div className="flex items-center gap-2 text-[10px] font-black px-4 py-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-widest">
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Cloud Storage Active
                </div>
              </div>

              <div className="flex items-center gap-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="h-10 px-5 gap-2 bg-[#0f172a] border-white/10 hover:bg-white/5 rounded-xl text-xs font-bold transition-all shadow-sm">
                      <Settings className="h-4 w-4 text-purple-400" /> 관리자 <ChevronDown className="h-3 w-3 opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64 bg-[#0f172a] border-white/10 text-white p-2 rounded-2xl shadow-2xl">
                    <DropdownMenuItem onClick={() => setApiKeyDialogOpen(true)} className="gap-3 py-3 cursor-pointer rounded-xl hover:bg-white/5">
                      <Key className="h-4 w-4 text-purple-400" /> <span className="text-xs font-bold">API 키 설정</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setInstructionDialogOpen(true)} className="gap-3 py-3 cursor-pointer rounded-xl hover:bg-white/5">
                      <BookOpen className="h-4 w-4 text-emerald-400" /> <span className="text-xs font-bold">제작 지침서</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/5" />
                    <DropdownMenuItem onClick={() => setBackupDialogOpen(true)} className="gap-3 py-3 cursor-pointer rounded-xl hover:bg-white/5">
                      <Download className="h-4 w-4 text-blue-400" /> <span className="text-xs font-bold">전체 백업</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setResetStepDialogOpen(true)} className="gap-3 py-3 cursor-pointer rounded-xl hover:bg-white/5 text-orange-400">
                      <RotateCcw className="h-4 w-4" /> <span className="text-xs font-bold">현재 단계 초기화</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setResetFullDialogOpen(true)} className="gap-3 py-3 cursor-pointer rounded-xl hover:bg-white/5 text-red-400">
                      <RefreshCw className="h-4 w-4" /> <span className="text-xs font-bold">전체 초기화</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button variant="outline" className="h-10 px-5 bg-[#0f172a] border-white/10 hover:bg-white/5 rounded-xl text-xs font-bold gap-2">
                  <Edit3 className="h-4 w-4" /> 수정
                </Button>

                <Button variant="default" className="h-10 px-6 bg-[#a855f7] hover:bg-[#9333ea] rounded-xl text-xs font-bold text-white shadow-lg shadow-purple-500/20 gap-2" onClick={() => { updateProject({}); toast({ title: "저장되었습니다." }); }}>
                  <Save className="h-4 w-4" /> 저장
                </Button>

                <Button variant="outline" className="h-10 px-5 bg-[#0f172a] border-white/10 hover:bg-white/5 rounded-xl text-xs font-bold gap-2">
                  <Zap className="h-4 w-4 text-yellow-400" /> 라이브
                </Button>
              </div>
            </div>
          </header>

          <div className="px-10 mt-8">
            <div className="flex items-center gap-3 bg-white/5 p-1.5 max-w-fit mx-auto rounded-[2rem] border border-white/5 overflow-x-auto scrollbar-hide shadow-xl">
              {steps.map((step) => {
                const Icon = step.icon;
                const isActive = (activeProject?.currentStep || 1) === step.id;
                return (
                  <button
                    key={step.id}
                    onClick={() => updateProject({ currentStep: step.id })}
                    className={`flex items-center gap-2.5 px-7 py-3 rounded-full text-[13px] font-black transition-all whitespace-nowrap border ${
                      isActive 
                        ? 'bg-white/10 text-white border-white/20 shadow-[0_0_20px_rgba(168,85,247,0.15)] scale-105' 
                        : 'text-muted-foreground hover:text-white hover:bg-white/5 border-transparent'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? 'text-[#a855f7]' : ''}`} />
                    <span>{step.id}. {step.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <main className="flex-1 overflow-y-auto p-10 w-full scrollbar-hide pb-24">
            <div className="max-w-7xl mx-auto">
              {!isProjectsLoading ? renderStep() : (
                <div className="flex flex-col items-center justify-center pt-24 gap-4">
                  <Loader2 className="h-10 w-10 text-[#a855f7] animate-spin" />
                  <p className="text-sm font-bold text-muted-foreground">프로젝트를 불러오는 중...</p>
                </div>
              )}
            </div>
          </main>

          <footer className="w-full py-4 px-10 border-t border-white/5 bg-[#020617]/90 backdrop-blur-xl z-20 sticky bottom-0 text-center">
            <p className="text-[11px] font-bold text-muted-foreground/60 flex items-center justify-center gap-2 flex-wrap">
              <Music2 className="h-3 w-3 text-[#a855f7]" />
              Music Creator - AI 기반 가사 & 수노 프롬프트 & 마케팅 자료 생성기 | 
              <span className="text-white/40">Powered by Google Gemini AI & ChatGPT ✨ | 뮤직모리 채널</span>
              <Heart className="h-3 w-3 text-red-500 fill-red-500" />
            </p>
          </footer>
        </SidebarInset>
      </div>
      <ApiKeyDialog open={apiKeyDialogOpen} onOpenChange={setApiKeyDialogOpen} />
      <InstructionDialog open={instructionDialogOpen} onOpenChange={setInstructionDialogOpen} />
      <BackupDialog open={backupDialogOpen} onOpenChange={setBackupDialogOpen} />
      <HelpDialog open={helpDialogOpen} onOpenChange={setHelpDialogOpen} />
      <ResetStepDialog open={resetStepDialogOpen} onOpenChange={setResetStepDialogOpen} onConfirm={() => {}} />
      <ResetFullDialog open={resetFullDialogOpen} onOpenChange={setResetFullDialogOpen} onConfirm={() => {}} />
      <Toaster />
    </SidebarProvider>
  );
}
