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
import { 
  Music2, 
  Settings, 
  Edit3, 
  Save, 
  Sun, 
  ChevronDown, 
  Info,
  PenTool,
  Music,
  Search,
  Lightbulb,
  FileText,
  Megaphone,
  Bot
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LyricFlowApp() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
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
      case 2: return <Step2 project={activeProject} onUpdate={updateProject} onNext={() => updateProject({ currentStep: 3 })} />;
      case 3: return <Step3 project={activeProject} onUpdate={updateProject} onNext={() => updateProject({ currentStep: 4 })} />;
      case 4: return <Step4 project={activeProject} onUpdate={updateProject} onNext={() => updateProject({ currentStep: 5 })} />;
      case 5: return <Step5 project={activeProject} onUpdate={updateProject} onNext={() => updateProject({ currentStep: 6 })} />;
      case 6: return <Step6 project={activeProject} onUpdate={updateProject} />;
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
          <header className="flex flex-col items-center pt-10 pb-6 px-10 gap-2 border-b border-white/5">
            <div className="flex items-center gap-4 text-4xl font-black tracking-tighter">
              <div className="bg-primary/20 p-2 rounded-2xl">
                <Music2 className="h-10 w-10 text-primary" />
              </div>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Music Creator</span>
            </div>
            <p className="text-sm text-muted-foreground font-medium opacity-80">AI 기반 가사 제작 & 수노 프롬프트 & 마케팅 자료 생성기</p>
            
            <div className="w-full flex justify-between items-center mt-10">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3 px-4 py-2 bg-secondary/30 rounded-full border border-white/5">
                  <span className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse"></span>
                  <span className="text-sm font-semibold flex items-center gap-2">
                    <Bot className="h-4 w-4 text-primary" />
                    ChatGPT 모드
                  </span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground hover:text-white transition-colors cursor-pointer">
                  <Info className="h-4 w-4" />
                  <span className="text-xs font-medium">AI 협업 도움말</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button variant="outline" size="sm" className="h-10 px-5 gap-2 bg-[#1e293b]/50 border-white/5 hover:bg-white/10 transition-all rounded-xl">
                  <Settings className="h-4 w-4" /> 관리자 <ChevronDown className="h-3 w-3 opacity-50" />
                </Button>
                <Button variant="outline" size="sm" className="h-10 px-5 gap-2 bg-[#1e293b]/50 border-white/5 hover:bg-white/10 transition-all rounded-xl">
                  <Edit3 className="h-4 w-4" /> 수정
                </Button>
                <Button variant="default" size="sm" className="h-10 px-6 gap-2 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all rounded-xl">
                  <Save className="h-4 w-4" /> 저장
                </Button>
                <Button variant="outline" size="sm" className="h-10 px-5 gap-2 bg-[#1e293b]/50 border-white/5 hover:bg-white/10 transition-all rounded-xl">
                  <Sun className="h-4 w-4" /> 라이트
                </Button>
              </div>
            </div>
          </header>

          <div className="px-10 mt-8">
            <div className="flex items-center gap-2 bg-[#1e293b]/40 p-2 rounded-2xl border border-white/5 max-w-5xl mx-auto overflow-x-auto scrollbar-hide">
              {steps.map((step) => {
                const Icon = step.icon;
                const isActive = activeProject?.currentStep === step.id;
                return (
                  <button
                    key={step.id}
                    onClick={() => updateProject({ currentStep: step.id })}
                    className={`flex items-center gap-3 px-6 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap group ${
                      isActive 
                        ? 'bg-white text-black shadow-xl scale-105' 
                        : 'text-muted-foreground hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg ${isActive ? 'bg-primary/10 text-primary' : 'bg-white/5 group-hover:bg-white/10'}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span>{step.id} {step.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <main className="flex-1 overflow-y-auto p-10 max-w-7xl mx-auto w-full scrollbar-hide">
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
      <Toaster />
    </SidebarProvider>
  );
}
