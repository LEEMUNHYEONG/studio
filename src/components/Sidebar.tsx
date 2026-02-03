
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
  SidebarMenuAction,
} from "@/components/ui/sidebar";
import { Project } from '@/lib/types';
import { LayoutGrid, Save, X, Search, ChevronDown, Copy, Trash2, Edit, ListFilter } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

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
  const [sortOrder, setSortOrder] = useState<'latest' | 'title' | 'step'>('latest');

  const filteredProjects = projects.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => {
    if (sortOrder === 'latest') return b.updatedAt - a.updatedAt;
    if (sortOrder === 'title') return a.title.localeCompare(b.title);
    return b.lastStep - a.lastStep;
  });

  const sortLabels = {
    latest: "수정일시 (최신순)",
    title: "가나다순 (제목)",
    step: "진행단계 (높은순)"
  };

  return (
    <ShadSidebar className="border-r border-white/5 bg-[#020617]">
      <SidebarHeader className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-4 w-4 text-muted-foreground" />
            <span className="font-bold text-sm tracking-tight">저장된 프로젝트</span>
          </div>
          <X className="h-4 w-4 text-muted-foreground cursor-pointer hover:text-white" />
        </div>
        
        <Button onClick={onNewProject} className="w-full h-10 bg-[#a855f7] hover:bg-[#9333ea] text-white font-bold text-xs rounded-xl shadow-lg" variant="default">
          <Save className="h-3.5 w-3.5 mr-2" /> 새 프로젝트 생성
        </Button>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input 
            placeholder="프로젝트 검색..." 
            className="pl-9 h-10 bg-[#1e293b]/30 border-white/5 text-xs rounded-xl focus:ring-purple-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-1">정렬 기준</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full h-10 justify-between text-xs bg-[#1e293b]/30 border-white/5 px-4 rounded-xl hover:bg-white/5">
                <div className="flex items-center gap-2">
                  <ListFilter className="h-3.5 w-3.5 text-blue-400" /> {sortLabels[sortOrder]}
                </div>
                <ChevronDown className="h-3.5 w-3.5 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-[200px] bg-[#0f172a] border-white/10 text-white">
              <DropdownMenuItem onClick={() => setSortOrder('latest')}>수정일시 (최신순)</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortOrder('title')}>가나다순 (제목)</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortOrder('step')}>진행단계 (높은순)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="px-4">
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest py-4">📌 최근 프로젝트</SidebarGroupLabel>
          <SidebarMenu className="space-y-3">
            {filteredProjects.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-muted-foreground italic">검색 결과가 없습니다.</div>
            ) : (
              filteredProjects.map((project) => (
                <SidebarMenuItem key={project.id} className="group/item">
                  <div className={`rounded-xl transition-all border overflow-hidden relative flex flex-col ${
                    activeProjectId === project.id 
                      ? 'bg-white text-black border-white shadow-xl' 
                      : 'bg-[#1e293b]/40 border-white/5 hover:bg-[#1e293b]/60'
                  }`}>
                    <SidebarMenuButton 
                      asChild
                      isActive={activeProjectId === project.id}
                      onClick={() => onSelectProject(project.id)}
                      className="h-auto py-4 px-4 flex flex-col items-start gap-1 pr-16 bg-transparent hover:bg-transparent"
                    >
                      <div>
                        <span className="font-black text-[15px] truncate max-w-[140px] block">{project.title || "제목 없는 노래"}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className={`text-[9px] h-4 px-1.5 font-bold ${activeProjectId === project.id ? 'border-black/20 text-black/60' : 'border-white/10 text-muted-foreground/60'}`}>
                            Step {project.lastStep || 1}
                          </Badge>
                          <div className="flex items-center gap-1 text-[9px] opacity-40 font-bold">
                            <Edit className="h-2 w-2" />
                            {new Date(project.updatedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </SidebarMenuButton>
                    
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-1.5 z-20 opacity-0 group-hover/item:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-7 w-7 p-0 rounded-lg hover:bg-black/5" onClick={(e) => { e.stopPropagation(); onDuplicateProject(project.id); }}>
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 p-0 rounded-lg hover:bg-red-100" onClick={(e) => { e.stopPropagation(); onDeleteProject(project.id); }}>
                        <Trash2 className="h-3.5 w-3.5 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </SidebarMenuItem>
              ))
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-6 border-t border-white/5">
        <div className="text-[10px] text-center text-muted-foreground font-bold tracking-tighter">Music Creator v2.0 • AI LyricFlow System</div>
      </SidebarFooter>
    </ShadSidebar>
  );
}
