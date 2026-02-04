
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
} from "@/components/ui/sidebar";
import { Project } from '@/lib/types';
import { LayoutGrid, Save, Search, ChevronDown, Copy, Trash2, Edit, ListFilter } from 'lucide-react';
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
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-4 w-4 text-muted-foreground" />
            <span className="font-bold text-sm tracking-tight text-white">저장된 프로젝트</span>
          </div>
        </div>
        
        <Button onClick={onNewProject} className="w-full h-12 bg-[#a855f7] hover:bg-[#9333ea] text-white font-black text-[13px] rounded-2xl shadow-xl shadow-purple-500/20" variant="default">
          <Save className="h-4 w-4 mr-2" /> 새 프로젝트 생성
        </Button>

        <div className="relative mt-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="프로젝트 검색..." 
            className="pl-11 h-12 bg-[#1e293b]/40 border-white/5 text-xs rounded-2xl focus:ring-purple-500 shadow-inner"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="space-y-2 mt-4">
          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">정렬 기준</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full h-12 justify-between text-xs bg-[#1e293b]/30 border-white/5 px-5 rounded-2xl hover:bg-white/5">
                <div className="flex items-center gap-2 font-bold">
                  <ListFilter className="h-4 w-4 text-purple-400" /> {sortLabels[sortOrder]}
                </div>
                <ChevronDown className="h-3.5 w-3.5 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-[240px] bg-[#0f172a] border-white/10 text-white rounded-xl shadow-2xl">
              <DropdownMenuItem onClick={() => setSortOrder('latest')} className="py-2.5 font-bold cursor-pointer">수정일시 (최신순)</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortOrder('title')} className="py-2.5 font-bold cursor-pointer">가나다순 (제목)</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortOrder('step')} className="py-2.5 font-bold cursor-pointer">진행단계 (높은순)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="px-6 mt-4">
        <SidebarGroup>
          <SidebarGroupLabel className="px-0 text-[10px] font-black text-muted-foreground uppercase tracking-widest py-4">📌 최근 프로젝트</SidebarGroupLabel>
          <SidebarMenu className="space-y-4">
            {filteredProjects.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-muted-foreground italic font-medium">저장된 프로젝트가 없습니다.</div>
            ) : (
              filteredProjects.map((project) => (
                <SidebarMenuItem key={project.id} className="group/item">
                  <div 
                    onClick={() => onSelectProject(project.id)}
                    className={`rounded-2xl transition-all border overflow-hidden relative cursor-pointer ${
                      activeProjectId === project.id 
                        ? 'bg-white text-black border-white shadow-2xl scale-[1.02]' 
                        : 'bg-[#1e293b]/30 border-white/5 hover:bg-[#1e293b]/50 text-white'
                    }`}
                  >
                    <div className="h-auto py-5 px-5 flex flex-col items-start gap-1.5 pr-16">
                      <span className="font-black text-[16px] truncate max-w-[150px] block tracking-tight">{project.title || "제목 없는 노래"}</span>
                      <div className="flex items-center gap-3 mt-1">
                        <Badge variant="outline" className={`text-[10px] h-5 px-2 font-black rounded-lg ${activeProjectId === project.id ? 'border-black/10 text-black/50 bg-black/5' : 'border-white/10 text-muted-foreground/60 bg-white/5'}`}>
                          STEP {project.lastStep || 1}
                        </Badge>
                        <div className="flex items-center gap-1.5 text-[10px] opacity-40 font-bold uppercase tracking-tighter">
                          <Edit className="h-3 w-3" />
                          {new Date(project.updatedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    
                    <div className="absolute right-5 top-1/2 -translate-y-1/2 flex gap-2 z-20 opacity-0 group-hover/item:opacity-100 transition-all">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className={`h-8 w-8 p-0 rounded-xl ${activeProjectId === project.id ? 'hover:bg-black/5 text-black/40' : 'hover:bg-white/5 text-white/40'}`} 
                        onClick={(e) => { e.stopPropagation(); onDuplicateProject(project.id); }}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className={`h-8 w-8 p-0 rounded-xl ${activeProjectId === project.id ? 'hover:bg-red-50 text-red-500' : 'hover:bg-red-500/10 text-red-500'}`} 
                        onClick={(e) => { e.stopPropagation(); onDeleteProject(project.id); }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </SidebarMenuItem>
              ))
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-8 border-t border-white/5">
        <div className="text-[11px] text-center text-muted-foreground font-black tracking-tighter opacity-40">Music Creator v2.5 • AI LyricFlow System</div>
      </SidebarFooter>
    </ShadSidebar>
  );
}
