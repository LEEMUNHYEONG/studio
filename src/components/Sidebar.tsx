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
import { LayoutGrid, Save, Search, ChevronDown, Trash2, Edit, ListFilter, XCircle, Plus, LogOut } from 'lucide-react';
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
  onDeleteProject,
  onNewProject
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
      <SidebarHeader className="p-6 space-y-5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-4 w-4 text-[#a855f7]" />
            <span className="font-black text-sm tracking-tight text-white uppercase">프로젝트 센터</span>
          </div>
          <button className="text-muted-foreground hover:text-white transition-colors"><XCircle className="h-4 w-4" /></button>
        </div>
        
        <div className="space-y-3">
          <Button onClick={onSaveProject} className="w-full h-12 bg-[#a855f7] hover:bg-[#9333ea] text-white font-black text-xs rounded-xl shadow-lg shadow-purple-500/20 transition-all" variant="default">
            <Save className="h-4 w-4 mr-2" /> 현재 프로젝트 저장
          </Button>
          <Button onClick={() => window.location.reload()} className="w-full h-12 bg-[#1e293b] hover:bg-black text-white font-black text-xs rounded-xl border border-white/10 transition-all" variant="ghost">
            <LogOut className="h-4 w-4 mr-2" /> 저장 후 종료
          </Button>
          <Button onClick={onNewProject} className="w-full h-12 bg-white/5 hover:bg-white/10 text-[#a855f7] font-black text-xs rounded-xl border border-[#a855f7]/20 transition-all mt-2" variant="ghost">
            <Plus className="h-4 w-4 mr-2" /> 새 프로젝트 생성
          </Button>
        </div>

        <div className="relative mt-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input 
            placeholder="프로젝트 검색..." 
            className="pl-10 h-11 bg-black/40 border-white/5 text-xs rounded-xl focus:ring-purple-500 font-bold"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="mt-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full h-11 justify-between text-[11px] bg-black/40 border-white/5 px-4 rounded-xl hover:bg-white/5">
                <div className="flex items-center gap-2 font-black text-muted-foreground uppercase">
                  <ListFilter className="h-3.5 w-3.5" /> {sortLabels[sortOrder]}
                </div>
                <ChevronDown className="h-3 w-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-[240px] bg-[#0f172a] border-white/10 text-white rounded-xl shadow-2xl">
              <DropdownMenuItem onClick={() => setSortOrder('latest')} className="py-3 font-bold cursor-pointer text-xs">수정일시 (최신순)</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortOrder('title')} className="py-3 font-bold cursor-pointer text-xs">가나다순 (제목)</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortOrder('step')} className="py-3 font-bold cursor-pointer text-xs">진행단계 (높은순)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="px-4 mt-4">
        <SidebarGroup>
          <SidebarGroupLabel className="px-1 text-[10px] font-black text-muted-foreground uppercase tracking-widest py-3 mb-2">📌 최근 프로젝트 목록</SidebarGroupLabel>
          <SidebarMenu className="space-y-3">
            {filteredProjects.map((project) => (
              <SidebarMenuItem key={project.id} className="group/item">
                <div 
                  onClick={() => onSelectProject(project.id)}
                  className={`rounded-2xl transition-all border p-5 relative cursor-pointer group-hover/item:translate-x-1 ${
                    activeProjectId === project.id 
                      ? 'bg-white border-white text-black shadow-[0_10px_30px_rgba(255,255,255,0.1)] scale-[1.03]' 
                      : 'bg-[#1e293b]/30 border-white/5 hover:bg-[#1e293b]/60 text-white/80'
                  }`}
                >
                  <div className="flex flex-col gap-1.5 pr-12">
                    <span className={`font-black text-sm truncate ${activeProjectId === project.id ? 'text-black' : 'text-white'}`}>
                      {project.title || "제목 없는 프로젝트"}
                    </span>
                    <div className="flex items-center gap-2 mt-1 opacity-60">
                      <Edit className="h-3 w-3" />
                      <span className="text-[10px] font-bold">수정: {new Date(project.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => { e.stopPropagation(); onDeleteProject(project.id); }}
                      className="p-2 hover:bg-red-500/20 rounded-lg text-muted-foreground hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-8 border-t border-white/5 text-center">
        <div className="text-[10px] text-muted-foreground/30 font-black tracking-widest uppercase">Music Creator Pro v2.5</div>
      </SidebarFooter>
    </ShadSidebar>
  );
}