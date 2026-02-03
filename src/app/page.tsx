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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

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
      title: "New Song Project",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      currentStep: 1,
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
    toast({ title: "Project Deleted" });
  };

  const handleDuplicateProject = (id: string) => {
    const source = projects.find(p => p.id === id);
    if (source) {
      const duplicated: Project = {
        ...source,
        id: crypto.randomUUID(),
        title: `${source.title} (Copy)`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      storage.saveProject(duplicated);
      setProjects(storage.getProjects());
      setActiveProject(duplicated);
      toast({ title: "Project Duplicated" });
    }
  };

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
      <div className="flex min-h-screen w-full bg-background overflow-hidden">
        <Sidebar 
          projects={projects} 
          activeProjectId={activeProject?.id || null}
          onSelectProject={handleSelectProject}
          onNewProject={handleNewProject}
          onDeleteProject={handleDeleteProject}
          onDuplicateProject={handleDuplicateProject}
        />
        
        <SidebarInset className="flex flex-col h-screen overflow-hidden">
          {/* Header/Nav */}
          <header className="sticky top-0 z-30 flex h-16 items-center border-b bg-background/95 backdrop-blur px-6 gap-4">
            <div className="flex-1">
              <h1 className="text-xl font-bold truncate">
                {activeProject?.title || "LyricFlow AI"}
              </h1>
            </div>

            {activeProject && (
              <Tabs 
                value={activeProject.currentStep.toString()} 
                onValueChange={(v) => updateProject({ currentStep: parseInt(v) })}
                className="hidden lg:block"
              >
                <TabsList className="bg-muted/50 border">
                  {[1, 2, 3, 4, 5, 6].map(num => (
                    <TabsTrigger key={num} value={num.toString()} className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                      Step {num}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            )}
          </header>

          {/* Workflow Content */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8 lg:p-12 max-w-5xl mx-auto w-full">
            <div className="mb-8 block lg:hidden">
               {/* Mobile Step indicator */}
               <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                 {[1, 2, 3, 4, 5, 6].map(num => (
                   <button 
                     key={num}
                     onClick={() => updateProject({ currentStep: num })}
                     className={`flex-shrink-0 h-8 px-4 rounded-full text-xs font-medium border transition-colors ${
                       activeProject?.currentStep === num 
                        ? 'bg-primary border-primary text-white shadow-sm' 
                        : 'bg-muted/30 border-border text-muted-foreground hover:bg-muted'
                     }`}
                   >
                     Step {num}
                   </button>
                 ))}
               </div>
            </div>

            {activeProject ? renderStep() : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center">
                  <Music2 className="h-8 w-8 text-muted-foreground" />
                </div>
                <h2 className="text-xl font-medium">Select a project to begin</h2>
                <p className="text-muted-foreground max-w-xs">
                  Pick an existing project from the sidebar or create a new one to start your creative flow.
                </p>
              </div>
            )}
          </main>
        </SidebarInset>
      </div>
      <Toaster />
    </SidebarProvider>
  );
}

import { Music2 } from 'lucide-react';