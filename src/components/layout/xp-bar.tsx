"use client";

import { Progress } from "@/components/ui/progress";
import { Zap } from "lucide-react";
import { getXpProgress, getLevelTitle } from "@/lib/levels";

interface XpBarProps {
  xp: number;
  level: number;
}

export function XpBar({ xp, level }: XpBarProps) {
  const { progress, needed, percentage } = getXpProgress(xp, level);
  const title = getLevelTitle(level);

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5">
        <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
        <span className="text-sm font-semibold text-gray-900">Lv.{level}</span>
      </div>
      <div className="flex flex-col gap-0.5 min-w-[140px]">
        <Progress value={percentage} className="h-2" />
        <span className="text-[11px] text-gray-500">
          {title} — {progress}/{needed} XP
        </span>
      </div>
    </div>
  );
}
