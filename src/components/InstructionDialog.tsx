
"use client";

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { X, Save, RotateCcw } from 'lucide-react';
import { storage, DEFAULT_INSTRUCTION } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';

interface InstructionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InstructionDialog({ open, onOpenChange }: InstructionDialogProps) {
  const [instruction, setInstruction] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      const settings = storage.getSettings();
      setInstruction(settings.instructionBase);
    }
  }, [open]);

  const handleSave = () => {
    const settings = storage.getSettings();
    storage.saveSettings({ ...settings, instructionBase: instruction });
    toast({ title: "지침서 저장됨", description: "모든 AI 생성 과정에 반영됩니다." });
    onOpenChange(false);
  };

  const handleReset = () => {
    setInstruction(DEFAULT_INSTRUCTION);
    toast({ title: "기본값 복원됨" });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden border-none bg-[#0f172a] text-white rounded-2xl">
        <DialogHeader className="p-6 bg-[#1e293b] flex flex-row items-center justify-between">
          <div className="flex flex-col gap-1">
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              📋 뮤직모리 제작 지침서
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-400">
              AI가 가사, 프롬프트, 마케팅 자료 생성 시 참조할 제작 지침을 편집합니다.
            </DialogDescription>
          </div>
          <button onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-white transition-colors">
            <X className="h-5 w-5" />
          </button>
        </DialogHeader>

        <div className="p-8 space-y-6">
          <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl text-xs text-primary-foreground/80 leading-relaxed">
            이 지침서는 AI가 가사, 프롬프트, 마케팅 자료 생성 시 참조합니다. 수정 후 저장하면 모든 생성 과정에 반영됩니다.
          </div>

          <Textarea 
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            className="min-h-[450px] bg-black/40 border-white/10 text-sm font-mono leading-relaxed rounded-xl scrollbar-hide focus:ring-primary"
            placeholder="제작 지침서를 입력하세요..."
          />
        </div>

        <DialogFooter className="p-6 bg-[#1e293b] flex flex-row justify-end gap-3 border-t border-white/5">
          <Button 
            variant="ghost" 
            onClick={handleReset}
            className="h-11 px-6 bg-[#0f172a] hover:bg-[#020617] text-white font-bold rounded-xl text-xs gap-2"
          >
            <RotateCcw className="h-4 w-4" /> 기본값 복원
          </Button>
          <Button 
            onClick={handleSave}
            className="h-11 px-8 bg-[#a855f7] hover:bg-[#9333ea] text-white font-bold rounded-xl text-xs shadow-lg shadow-purple-500/20 gap-2"
          >
            <Save className="h-4 w-4" /> 저장
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
