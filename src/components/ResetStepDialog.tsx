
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
import { X } from 'lucide-react';

interface ResetStepDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function ResetStepDialog({ open, onOpenChange, onConfirm }: ResetStepDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-[#0f172a] border-white/10 text-white rounded-2xl max-w-[400px]">
        <div className="absolute right-4 top-4">
          <button onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-white transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        <AlertDialogHeader className="space-y-3">
          <AlertDialogTitle className="text-lg font-bold text-left">이 페이지 내용:</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="text-sm text-gray-300 space-y-4 text-left">
              <p className="font-semibold text-white">현재 단계의 모든 데이터를 초기화하시겠습니까?</p>
              <p className="text-[13px] opacity-80">이 작업은 되돌릴 수 없습니다.</p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-8 flex gap-3">
          <AlertDialogCancel 
            className="h-10 px-8 bg-[#004e7c] hover:bg-[#003d63] border-none text-white font-bold rounded-full text-xs transition-colors"
          >
            취소
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            className="h-10 px-8 bg-transparent hover:bg-white/5 border border-[#3b82f6] text-[#3b82f6] hover:text-[#3b82f6] font-bold rounded-full text-xs transition-all"
          >
            확인
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
