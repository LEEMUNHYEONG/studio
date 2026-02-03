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
  LayoutGrid,
  PenTool,
  Music,
  Search,
  Lightbulb,
  FileText,
  Megaphone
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
      <div className="flex min-h-screen w-full bg-background overflow-hidden text-foreground">
        <Sidebar 
          projects={projects} 
          activeProjectId={activeProject?.id || null}
          onSelectProject={handleSelectProject}
          onNewProject={handleNewProject}
          onDeleteProject={handleDeleteProject}
          onDuplicateProject={handleDuplicateProject}
        />
        
        <SidebarInset className="flex flex-col h-screen overflow-hidden bg-background">
          <header className="flex flex-col items-center pt-8 pb-4 px-6 gap-2">
            <div className="flex items-center gap-3 text-3xl font-bold">
              <Music2 className="h-8 w-8 text-primary" />
              <span>Music Creator</span>
            </div>
            <p className="text-sm text-muted-foreground">AI 기반 가사 제작 & 수노 프롬프트 & 마케팅 자료 생성기</p>
            
            <div className="w-full flex justify-between items-center mt-6">
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-green-500"></span>
                  <span className="text-muted-foreground">ChatGPT 모드</span>
                </div>
                <Button variant="outline" size="sm" className="h-7 text-[10px] bg-secondary/50 border-secondary">
                  ChatGPT 4 <ChevronDown className="ml-1 h-3 w-3" />
                </Button>
                <div className="flex items-center gap-2">
                  <LayoutGrid className="h-3 w-3" />
                  <span className="text-muted-foreground">AI 협업</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="h-8 gap-1 bg-secondary/50 border-secondary">
                  <Settings className="h-3.5 w-3.5" /> 관리자 <ChevronDown className="h-3 w-3" />
                </Button>
                <Button variant="outline" size="sm" className="h-8 gap-1 bg-secondary/50 border-secondary">
                  <Edit3 className="h-3.5 w-3.5" /> 수정
                </Button>
                <Button variant="default" size="sm" className="h-8 gap-1 bg-primary">
                  <Save className="h-3.5 w-3.5" /> 저장
                </Button>
                <Button variant="outline" size="sm" className="h-8 gap-1 bg-secondary/50 border-secondary">
                  <Sun className="h-3.5 w-3.5" /> 라이트
                </Button>
              </div>
            </div>
          </header>

          <div className="px-8 mt-4">
            <div className="flex items-center gap-1 bg-secondary/30 p-1.5 rounded-lg border border-border/50 max-w-4xl mx-auto overflow-x-auto scrollbar-hide">
              {steps.map((step) => {
                const Icon = step.icon;
                const isActive = activeProject?.currentStep === step.id;
                return (
                  <button
                    key={step.id}
                    onClick={() => updateProject({ currentStep: step.id })}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                      isActive 
                        ? 'bg-secondary text-white shadow-sm ring-1 ring-border' 
                        : 'text-muted-foreground hover:bg-secondary/50'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? 'text-primary' : ''}`} />
                    <span>{step.id} {step.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <main className="flex-1 overflow-y-auto p-6 md:p-8 max-w-6xl mx-auto w-full">
            {activeProject ? renderStep() : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center">
                  <Music2 className="h-8 w-8 text-muted-foreground" />
                </div>
                <h2 className="text-xl font-medium">프로젝트를 선택하여 시작하세요</h2>
              </div>
            )}
          </main>
        </SidebarInset>
      </div>
      <Toaster />
    </SidebarProvider>
  );
}