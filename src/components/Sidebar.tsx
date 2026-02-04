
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
import { LayoutGrid, Save, Search, ChevronDown, Trash2, Edit, ListFilter, XCircle } from 'lucide-react';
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
  onSaveProject: () => void;
}

export function Sidebar({ 
  projects, 
  activeProjectId, 
  onSelectProject, 
  onSaveProject,
  onDeleteProject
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
          <button className="text-muted-foreground hover:text-white"><XCircle className="h-4 w-4" /></button>
        </div>
        
        <div className="space-y-2">
          <Button onClick={onSaveProject} className="w-full h-10 bg-[#a855f7] hover:bg-[#9333ea] text-white font-bold text-xs rounded-xl shadow-lg" variant="default">
            <Save className="h-4 w-4 mr-2" /> 현재 프로젝트 저장
          </Button>
          <Button className="w-full h-10 bg-[#1e293b] hover:bg-black text-white font-bold text-xs rounded-xl" variant="ghost">
            <Save className="h-4 w-4 mr-2" /> 저장 후 닫기
          </Button>
        </div>

        <div className="relative mt-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input 
            placeholder="프로젝트 검색..." 
            className="pl-9 h-10 bg-[#1e293b]/30 border-white/5 text-xs rounded-xl focus:ring-purple-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="mt-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full h-10 justify-between text-xs bg-[#1e293b]/30 border-white/5 px-4 rounded-xl hover:bg-white/5">
                <div className="flex items-center gap-2 font-bold text-white/70">
                  <ListFilter className="h-3.5 w-3.5" /> {sortLabels[sortOrder]}
                </div>
                <ChevronDown className="h-3 w-3 opacity-50" />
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
      
      <SidebarContent className="px-4 mt-2">
        <SidebarGroup>
          <SidebarGroupLabel className="px-0 text-[10px] font-bold text-muted-foreground uppercase tracking-widest py-2">📌 최근 프로젝트</SidebarGroupLabel>
          <SidebarMenu className="space-y-2">
            {filteredProjects.map((project) => (
              <SidebarMenuItem key={project.id} className="group/item">
                <div 
                  onClick={() => onSelectProject(project.id)}
                  className={`rounded-xl transition-all border p-4 relative cursor-pointer ${
                    activeProjectId === project.id 
                      ? 'bg-[#1e293b] border-[#a855f7]/50 text-white' 
                      : 'bg-[#1e293b]/20 border-white/5 hover:bg-[#1e293b]/40 text-white/70'
                  }`}
                >
                  <div className="flex flex-col gap-1 pr-12">
                    <span className="font-bold text-sm truncate">{project.title || "제목 없는 프로젝트"}</span>
                    <div className="flex items-center gap-2 mt-1 opacity-60">
                      <Edit className="h-3 w-3" />
                      <span className="text-[10px]">수정일시 : {new Date(project.updatedAt).toLocaleDateString().slice(2)}</span>
                    </div>
                  </div>
                  
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
                    <button className="p-1.5 hover:bg-white/5 rounded-lg text-muted-foreground hover:text-white transition-colors">
                      <Badge variant="outline" className="text-[9px] h-4 px-1.5 border-white/10">복제</Badge>
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); onDeleteProject(project.id); }}
                      className="p-1.5 hover:bg-red-500/10 rounded-lg text-muted-foreground hover:text-red-400 transition-colors"
                    >
                      <Badge variant="outline" className="text-[9px] h-4 px-1.5 border-red-500/10">삭제</Badge>
                    </button>
                  </div>
                </div>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-6 border-t border-white/5">
        <div className="text-[10px] text-center text-muted-foreground font-medium opacity-40">Music Creator v2.5</div>
      </SidebarFooter>
    </ShadSidebar>
  );
}
