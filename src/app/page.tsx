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
  BookOpen,
  Check,
  Zap,
  Heart,
  Loader2,
  Circle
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
  useDoc,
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

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !isUserLoading && !user && auth) {
      initiateAnonymousSignIn(auth);
    }
  }, [mounted, user, isUserLoading, auth]);

  // Fetch Cloud API Keys
  const settingsRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid, 'settings', 'apiKeys');
  }, [db, user]);
  const { data: cloudKeys } = useDoc(settingsRef);

  const projectsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return collection(db, 'users', user.uid, 'projects');
  }, [db, user]);

  const { data: projects, isLoading: isProjectsLoading } = useCollection<Project>(projectsQuery);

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
      title: "New Project",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastStep: 1,
      currentStep: 1,
      data: { 
        isManualEntry: true, 
        step1Tags: {}, 
        lyricOptions: [],
        marketing: {}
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
    { id: 1, label: "Lyrics", icon: PenTool },
    { id: 2, label: "Suno", icon: Music },
    { id: 3, label: "Analyze", icon: Search },
    { id: 4, label: "Refine", icon: Lightbulb },
    { id: 5, label: "Output", icon: FileText },
    { id: 6, label: "Market", icon: Megaphone },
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
      cloudKeys,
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
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full bg-[#020617] overflow-hidden text-slate-200">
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
          onSaveProject={() => { updateProject({}); toast({ title: "Project Saved" }); }}
        />
        
        <SidebarInset className="flex flex-col h-screen overflow-hidden bg-[#020617]">
          <header className="flex items-center justify-between h-12 px-8 border-b border-white/5 bg-slate-950/80 backdrop-blur-2xl z-20 sticky top-0">
            <div className="flex items-center gap-4">
              <div className="bg-primary/20 p-1.5 rounded-lg border border-primary/30">
                <Music2 className="h-3.5 w-3.5 text-primary" />
              </div>
              <h1 className="text-xs font-black tracking-tight text-white uppercase">Music Creator</h1>
              <div className="h-4 w-px bg-white/10 mx-2" />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 px-2.5 py-1 bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest rounded-md hover:bg-white/10 transition-all outline-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    {aiModel}
                    <ChevronDown className="h-2.5 w-2.5 opacity-40" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-slate-900 border-white/10 text-white p-1 rounded-lg shadow-2xl w-40">
                  <DropdownMenuItem onClick={() => setAiModel('ChatGPT')} className="gap-2 cursor-pointer py-1.5 text-[9px] font-black uppercase tracking-widest rounded-md focus:bg-primary/10">
                    {aiModel === 'ChatGPT' ? <Check className="h-3 w-3 text-primary" /> : <Circle className="h-3 w-3 opacity-20" />} ChatGPT
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setAiModel('Gemini')} className="gap-2 cursor-pointer py-1.5 text-[9px] font-black uppercase tracking-widest rounded-md focus:bg-primary/10">
                    {aiModel === 'Gemini' ? <Check className="h-3 w-3 text-primary" /> : <Circle className="h-3 w-3 opacity-20" />} Gemini
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 px-2 gap-2 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all">
                    <Settings className="h-3.5 w-3.5" /> Admin
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 bg-slate-900 border-white/10 text-white p-1 rounded-lg shadow-2xl">
                  <DropdownMenuItem onClick={() => setApiKeyDialogOpen(true)} className="gap-2 py-2 cursor-pointer rounded-md text-[9px] font-black uppercase tracking-widest focus:bg-primary/10">
                    <Key className="h-3.5 w-3.5 text-primary" /> API Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setInstructionDialogOpen(true)} className="gap-2 py-2 cursor-pointer rounded-md text-[9px] font-black uppercase tracking-widest focus:bg-primary/10">
                    <BookOpen className="h-3.5 w-3.5 text-emerald-500" /> Instructions
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-white/5 mx-1" />
                  <DropdownMenuItem onClick={() => setBackupDialogOpen(true)} className="gap-2 py-2 cursor-pointer rounded-md text-[9px] font-black uppercase tracking-widest focus:bg-primary/10">
                    <Download className="h-3.5 w-3.5 text-blue-500" /> Backup Data
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button variant="default" size="sm" className="h-8 px-4 bg-primary hover:bg-primary/90 rounded-lg text-[9px] font-black uppercase tracking-widest text-white shadow-lg shadow-primary/20 gap-2 transition-all" onClick={() => { updateProject({}); toast({ title: "Changes Saved" }); }}>
                <Save className="h-3.5 w-3.5" /> Save
              </Button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto w-full scrollbar-hide pb-20 bg-slate-950/40">
            <div className="max-w-5xl mx-auto px-8 pt-6">
              <div className="flex items-center justify-between mb-8 bg-slate-900/50 p-1 rounded-xl border border-white/5 overflow-x-auto scrollbar-hide backdrop-blur-xl">
                {steps.map((step) => {
                  const Icon = step.icon;
                  const isActive = (activeProject?.currentStep || 1) === step.id;
                  const isCompleted = (activeProject?.lastStep || 1) > step.id;
                  return (
                    <button
                      key={step.id}
                      onClick={() => updateProject({ currentStep: step.id })}
                      className={`flex flex-1 items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${
                        isActive 
                          ? 'bg-primary text-white border-primary/20 shadow-lg' 
                          : isCompleted
                            ? 'text-emerald-400 border-transparent hover:bg-emerald-500/5'
                            : 'text-slate-500 border-transparent hover:text-slate-300'
                      }`}
                    >
                      <div className={`flex items-center justify-center w-5 h-5 rounded-md text-[8px] transition-all ${isActive ? 'bg-white text-primary' : isCompleted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-slate-600'}`}>
                        {isCompleted && !isActive ? <Check className="h-2.5 w-2.5" /> : step.id}
                      </div>
                      <span>{step.label}</span>
                    </button>
                  );
                })}
              </div>

              {!isProjectsLoading ? renderStep() : (
                <div className="flex flex-col items-center justify-center pt-32 gap-4">
                  <Loader2 className="h-8 w-8 text-primary animate-spin" />
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Loading workspace...</p>
                </div>
              )}
            </div>
          </div>

          <footer className="w-full py-2.5 px-8 border-t border-white/5 bg-slate-950/90 backdrop-blur-3xl z-20 flex justify-between items-center">
            <div className="flex items-center gap-2 text-[9px] font-black text-slate-500 uppercase tracking-widest">
              <div className="p-1 bg-primary/10 rounded-md"><Music2 className="h-3 w-3 text-primary" /></div>
              Music Creator Pro
            </div>
            <div className="text-[9px] font-black text-slate-500 flex items-center gap-2 uppercase tracking-widest">
              <span>Powered by GenAI</span>
              <div className="w-px h-2 bg-white/10" />
              <div className="flex items-center gap-1.5">
                Crafted with <Heart className="h-3 w-3 text-red-500 fill-red-500" />
              </div>
            </div>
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
