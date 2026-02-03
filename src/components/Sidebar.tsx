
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
    <ShadSidebar className="border-r border-white/5 bg-[#020617]">
      <SidebarHeader className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-4 w-4 text-muted-foreground" />
            <span className="font-bold text-sm tracking-tight">저장된 프로젝트</span>
          </div>
          <X className="h-4 w-4 text-muted-foreground cursor-pointer hover:text-white transition-colors" />
        </div>
        
        <div className="grid gap-2">
          <Button onClick={() => {}} className="w-full h-10 bg-[#a855f7] hover:bg-[#9333ea] text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-500/10" variant="default">
            <Save className="h-3.5 w-3.5 mr-2" /> 현재 프로젝트 저장
          </Button>
          <Button onClick={() => {}} className="w-full h-10 bg-black/40 border-white/10 text-white font-bold text-xs hover:bg-black/60 rounded-xl" variant="outline">
            <Save className="h-3.5 w-3.5 mr-2" /> 저장 후 닫기
          </Button>
        </div>

        <div className="relative mt-2">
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
          <Button variant="outline" className="w-full h-10 justify-between text-xs bg-[#1e293b]/30 border-white/5 px-4 rounded-xl hover:bg-white/5" onClick={onNewProject}>
            <div className="flex items-center gap-2">
              <LayoutGrid className="h-3.5 w-3.5 text-blue-400" /> 수정일시 (최신순)
            </div>
            <ChevronDown className="h-3.5 w-3.5 opacity-50" />
          </Button>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="px-4">
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest py-4">
            📌 최근 프로젝트
          </SidebarGroupLabel>
          <SidebarMenu className="space-y-3">
            {filteredProjects.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-muted-foreground italic">
                검색 결과가 없습니다.
              </div>
            ) : (
              filteredProjects.map((project) => (
                <SidebarMenuItem key={project.id}>
                  <div className={`group rounded-xl transition-all border ${
                    activeProjectId === project.id 
                      ? 'bg-white text-black border-white shadow-xl shadow-white/5' 
                      : 'bg-[#1e293b]/40 border-white/5 hover:border-white/20 hover:bg-[#1e293b]/60'
                  }`}>
                    {/* button 내부에 button이 위치하는 하이드레이션 오류 해결을 위해 div로 래핑 */}
                    <div className="relative">
                      <SidebarMenuButton 
                        asChild
                        isActive={activeProjectId === project.id}
                        className={`h-auto py-4 px-4 flex flex-col items-start gap-1 w-full ${
                          activeProjectId === project.id ? 'hover:bg-white' : ''
                        }`}
                      >
                        <div 
                          className="cursor-pointer"
                          onClick={() => onSelectProject(project.id)}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="font-black text-[15px] truncate max-w-[140px]">
                              {project.title || "제목 없는 노래"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <div className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${activeProjectId === project.id ? 'bg-black/5 text-black/60' : 'bg-white/5 text-muted-foreground/60'}`}>
                              {project.title ? 'Music Creator' : 'Empty'}
                            </div>
                            <div className="flex items-center gap-1 text-[10px] opacity-40 font-bold">
                              <Edit className="h-2.5 w-2.5" />
                              수정일시: {new Date(project.updatedAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </SidebarMenuButton>
                      
                      {/* 액션 버튼들을 버튼 영역 밖으로 배치 (절대 좌표 사용) */}
                      <div className={`absolute right-4 top-4 flex gap-1.5 ${activeProjectId === project.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 transition-opacity'}`}>
                         <Button 
                          variant="ghost" 
                          size="icon" 
                          className={`h-7 w-7 p-0 rounded-lg ${activeProjectId === project.id ? 'bg-purple-100 hover:bg-purple-200' : 'bg-white/5 hover:bg-white/10'}`}
                          onClick={(e) => { e.stopPropagation(); onDuplicateProject(project.id); }}
                        >
                          <Copy className={`h-3.5 w-3.5 ${activeProjectId === project.id ? 'text-purple-600' : 'text-muted-foreground'}`} />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className={`h-7 w-7 p-0 rounded-lg ${activeProjectId === project.id ? 'bg-red-50 hover:bg-red-100' : 'bg-white/5 hover:bg-white/10'}`}
                          onClick={(e) => { e.stopPropagation(); onDeleteProject(project.id); }}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </SidebarMenuItem>
              ))
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-6 border-t border-white/5">
        <div className="text-[10px] text-center text-muted-foreground font-bold tracking-tighter">
          Music Creator v2.0 • AI LyricFlow System
        </div>
      </SidebarFooter>
    </ShadSidebar>
  );
}
