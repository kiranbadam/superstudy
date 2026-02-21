"use client";

import { useState, useCallback } from "react";

interface XpToastData {
  id: number;
  amount: number;
  message: string;
}

let toastId = 0;

export function useXp() {
  const [toasts, setToasts] = useState<XpToastData[]>([]);

  const showXpToast = useCallback((amount: number, message: string) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, amount, message }]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, showXpToast, dismissToast };
}
