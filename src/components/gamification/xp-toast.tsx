"use client";

import { useEffect, useState } from "react";
import { Zap } from "lucide-react";

interface XpToastProps {
  amount: number;
  message?: string;
  onDone?: () => void;
}

export function XpToast({ amount, message, onDone }: XpToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onDone?.();
    }, 2500);
    return () => clearTimeout(timer);
  }, [onDone]);

  if (!visible) return null;

  return (
    <div className="fixed top-20 right-6 z-50 animate-in slide-in-from-right-5 fade-in duration-300">
      <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 shadow-lg">
        <div className="w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center">
          <Zap className="w-4 h-4 text-white fill-white" />
        </div>
        <div>
          <p className="font-bold text-amber-700">+{amount} XP</p>
          {message && (
            <p className="text-xs text-amber-600">{message}</p>
          )}
        </div>
      </div>
    </div>
  );
}
