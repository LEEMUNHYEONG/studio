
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
import { X, AlertTriangle } from 'lucide-react';

interface ResetFullDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function ResetFullDialog({ open, onOpenChange, onConfirm }: ResetFullDialogProps) {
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
          {/* asChild를 사용하여 하이드레이션 오류 해결 */}
          <AlertDialogDescription asChild>
            <div className="text-sm text-gray-300 space-y-4 text-left">
              <p className="font-semibold text-white">모든 단계의 데이터를 초기화하시겠습니까?</p>
              <div className="flex items-start gap-2 text-red-400 bg-red-400/10 p-3 rounded-xl border border-red-400/20">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <p className="text-[12px] font-bold">경고: 이 작업은 되돌릴 수 없으며 모든 데이터가 삭제됩니다.</p>
              </div>
              <p className="font-semibold text-white">계속하시겠습니까?</p>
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
