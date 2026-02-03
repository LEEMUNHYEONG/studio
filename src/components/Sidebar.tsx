"use client";

import React, { useState } from 'react';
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
} from "@/components/ui/sidebar";
import { Project } from '@/lib/types';
import { LayoutGrid, Save, X, Search, ChevronDown, Copy, Trash2, Edit } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
  const [searchTerm, setSearchTerm] = useState("");

  const filteredProjects = projects.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <ShadSidebar className="border-r border-border bg-sidebar">
      <SidebarHeader className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-4 w-4 text-muted-foreground" />
            <span className="font-bold text-sm">저장된 프로젝트</span>
          </div>
          <X className="h-4 w-4 text-muted-foreground cursor-pointer" />
        </div>
        
        <div className="grid gap-2">
          <Button onClick={() => {}} className="w-full h-9 bg-primary/80 hover:bg-primary text-xs" variant="default">
            <Save className="h-3.5 w-3.5 mr-2" /> 현재 프로젝트 저장
          </Button>
          <Button onClick={() => {}} className="w-full h-9 bg-secondary border-none text-xs hover:bg-secondary/80" variant="outline">
            <Save className="h-3.5 w-3.5 mr-2" /> 저장 후 닫기
          </Button>
        </div>

        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input 
            placeholder="프로젝트 검색..." 
            className="pl-9 h-9 bg-secondary/50 border-none text-xs"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <Button variant="outline" className="w-full h-9 justify-between text-xs bg-secondary/50 border-none px-3" onClick={onNewProject}>
          <div className="flex items-center">
            <LayoutGrid className="h-3.5 w-3.5 mr-2" /> 수정일시 (최신순)
          </div>
          <ChevronDown className="h-3.5 w-3.5 opacity-50" />
        </Button>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 text-[10px] font-semibold text-muted-foreground uppercase tracking-widest py-4">
            최근 프로젝트
          </SidebarGroupLabel>
          <SidebarMenu className="px-2 space-y-2">
            {filteredProjects.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-muted-foreground italic">
                검색 결과가 없습니다.
              </div>
            ) : (
              filteredProjects.map((project) => (
                <SidebarMenuItem key={project.id}>
                  <div className={`group rounded-lg transition-all border ${
                    activeProjectId === project.id 
                      ? 'bg-white text-black border-white' 
                      : 'bg-secondary/30 border-transparent hover:border-border'
                  }`}>
                    <SidebarMenuButton 
                      isActive={activeProjectId === project.id}
                      onClick={() => onSelectProject(project.id)}
                      className={`h-auto py-3 px-3 flex flex-col items-start gap-1 w-full ${
                        activeProjectId === project.id ? 'hover:bg-white' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-bold text-sm truncate max-w-[120px]">
                          {project.title || "제목 없는 노래"}
                        </span>
                        <div className={`flex gap-1 ${activeProjectId === project.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                           <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 p-0 hover:bg-transparent" 
                            onClick={(e) => { e.stopPropagation(); onDuplicateProject(project.id); }}
                          >
                            <Copy className={`h-3 w-3 ${activeProjectId === project.id ? 'text-primary' : 'text-muted-foreground'}`} />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 p-0 hover:bg-transparent" 
                            onClick={(e) => { e.stopPropagation(); onDeleteProject(project.id); }}
                          >
                            <Trash2 className="h-3 w-3 text-red-500" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] opacity-60">
                        <Edit className="h-2.5 w-2.5" />
                        수정일시: {new Date(project.updatedAt).toLocaleDateString()}
                      </div>
                    </SidebarMenuButton>
                  </div>
                </SidebarMenuItem>
              ))
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border/50">
        <div className="text-[10px] text-center text-muted-foreground opacity-50">
          LyricFlow AI v2.0 • Premium
        </div>
      </SidebarFooter>
    </ShadSidebar>
  );
}