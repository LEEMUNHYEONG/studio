"use client";

import React from 'react';
import { 
  Sidebar as ShadSidebar, 
  SidebarContent, 
  SidebarHeader, 
  SidebarFooter, 
  SidebarGroup, 
  SidebarGroupLabel, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton,
  SidebarSeparator
} from "@/components/ui/sidebar";
import { Project } from '@/lib/types';
import { Plus, Music2, Settings, History, Trash2, Copy } from 'lucide-react';
import { Button } from "@/components/ui/button";

interface SidebarProps {
  projects: Project[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  onNewProject: () => void;
  onDeleteProject: (id: string) => void;
  onDuplicateProject: (id: string) => void;
}

export function Sidebar({ 
  projects, 
  activeProjectId, 
  onSelectProject, 
  onNewProject,
  onDeleteProject,
  onDuplicateProject
}: SidebarProps) {
  return (
    <ShadSidebar className="border-r border-border">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2 px-2 py-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <Music2 className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">리릭플로우 AI</span>
        </div>
        <Button onClick={onNewProject} className="mt-4 w-full justify-start gap-2 shadow-sm" variant="default">
          <Plus className="h-4 w-4" /> 새 프로젝트
        </Button>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            최근 프로젝트
          </SidebarGroupLabel>
          <SidebarMenu className="px-2">
            {projects.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-muted-foreground italic">
                아직 프로젝트가 없습니다. 첫 프로젝트를 만들어보세요!
              </div>
            ) : (
              projects.sort((a, b) => b.updatedAt - a.updatedAt).map((project) => (
                <SidebarMenuItem key={project.id}>
                  <div className="group relative flex items-center">
                    <SidebarMenuButton 
                      isActive={activeProjectId === project.id}
                      onClick={() => onSelectProject(project.id)}
                      className="w-full"
                    >
                      <Music2 className="h-4 w-4 mr-2 opacity-50" />
                      <span className="truncate">{project.title || "제목 없는 프로젝트"}</span>
                    </SidebarMenuButton>
                    <div className="absolute right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6" 
                        onClick={(e) => { e.stopPropagation(); onDuplicateProject(project.id); }}
                        title="복제"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6 text-destructive hover:text-destructive" 
                        onClick={(e) => { e.stopPropagation(); onDeleteProject(project.id); }}
                        title="삭제"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </SidebarMenuItem>
              ))
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 space-y-2">
        <SidebarSeparator className="mb-4" />
        <Button variant="ghost" className="w-full justify-start gap-2 text-muted-foreground" size="sm">
          <History className="h-4 w-4" /> 활동 로그
        </Button>
        <Button variant="ghost" className="w-full justify-start gap-2 text-muted-foreground" size="sm">
          <Settings className="h-4 w-4" /> 설정
        </Button>
        <div className="pt-4 text-[10px] text-center text-muted-foreground">
          LyricFlow AI v1.0 • Build 2026.02
        </div>
      </SidebarFooter>
    </ShadSidebar>
  );
}
