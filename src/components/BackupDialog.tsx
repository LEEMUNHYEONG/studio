
"use client";

import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { storage } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';
import { X } from 'lucide-react';

interface BackupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BackupDialog({ open, onOpenChange }: BackupDialogProps) {
  const { toast } = useToast();

  const downloadFile = (data: any, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFullBackup = () => {
    const data = {
      projects: storage.getProjects(),
      settings: storage.getSettings(),
      backupAt: new Date().toISOString(),
      type: 'full'
    };
    downloadFile(data, `music-creator-full-backup-${new Date().toISOString().split('T')[0]}.json`);
    toast({ title: "전체 백업 완료", description: "프로젝트와 설정이 모두 포함되었습니다." });
    onOpenChange(false);
  };

  const handleProjectOnlyBackup = () => {
    const data = {
      projects: storage.getProjects(),
      backupAt: new Date().toISOString(),
      type: 'projects_only'
    };
    downloadFile(data, `music-creator-projects-backup-${new Date().toISOString().split('T')[0]}.json`);
    toast({ title: "프로젝트 백업 완료", description: "프로젝트 데이터만 포함되었습니다." });
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-[#0f172a] border-white/10 text-white rounded-2xl max-w-[400px]">
        <div className="absolute right-4 top-4">
          <button onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-white transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        <AlertDialogHeader className="space-y-3">
          <AlertDialogTitle className="text-lg font-bold">이 페이지 내용:</AlertDialogTitle>
          {/* asChild를 사용하여 하이드레이션 오류 해결 */}
          <AlertDialogDescription asChild>
            <div className="text-sm text-gray-300 space-y-4">
              <p className="font-semibold text-white">백업 방식을 선택하세요:</p>
              <div className="space-y-2 mt-4 text-[13px]">
                <p>• 확인: 전체 프로그램 백업 (프로젝트 + 설정)</p>
                <p>• 취소: 프로젝트만 백업</p>
              </div>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-8 flex gap-3">
          <AlertDialogCancel 
            onClick={handleProjectOnlyBackup}
            className="h-10 px-8 bg-[#004e7c] hover:bg-[#003d63] border-none text-white font-bold rounded-full text-xs transition-colors"
          >
            취소
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleFullBackup}
            className="h-10 px-8 bg-transparent hover:bg-white/5 border border-[#3b82f6] text-[#3b82f6] hover:text-[#3b82f6] font-bold rounded-full text-xs transition-all"
          >
            확인
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
