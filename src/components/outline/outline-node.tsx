"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  ChevronUp,
  ChevronDown,
  IndentIncrease,
  IndentDecrease,
  Trash2,
  Plus,
} from "lucide-react";

interface OutlineNodeData {
  id: string;
  content: string;
  level: number;
  position: number;
}

interface OutlineNodeProps {
  node: OutlineNodeData;
  label: string;
  onUpdate: (id: string, content: string) => void;
  onIndent: (id: string) => void;
  onOutdent: (id: string) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, direction: "up" | "down") => void;
  onAddAfter: () => void;
}

export function OutlineNode({
  node,
  label,
  onUpdate,
  onIndent,
  onOutdent,
  onDelete,
  onMove,
  onAddAfter,
}: OutlineNodeProps) {
  const [editing, setEditing] = useState(!node.content);
  const [value, setValue] = useState(node.content);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editing]);

  function handleChange(newValue: string) {
    setValue(newValue);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onUpdate(node.id, newValue);
    }, 400);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey) {
        onOutdent(node.id);
      } else {
        onIndent(node.id);
      }
    }
    if (e.key === "Enter") {
      e.preventDefault();
      onAddAfter();
    }
    if (e.key === "Backspace" && value === "") {
      e.preventDefault();
      onDelete(node.id);
    }
  }

  const indent = node.level * 28;
  const fontSize = node.level === 0 ? "text-base font-semibold" : node.level === 1 ? "text-sm font-medium" : "text-sm";

  return (
    <div
      className="group flex items-center gap-1 py-0.5 hover:bg-gray-50 rounded-lg px-2 -mx-2"
      style={{ paddingLeft: `${indent + 8}px` }}
    >
      <span className="text-xs text-gray-400 w-8 shrink-0 text-right mr-1 font-mono">
        {label}
      </span>
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => setEditing(true)}
        onBlur={() => setEditing(false)}
        placeholder="Type here..."
        className={`flex-1 bg-transparent border-none outline-none ${fontSize} text-gray-800 placeholder:text-gray-300`}
      />
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onMove(node.id, "up")}>
          <ChevronUp className="w-3 h-3" />
        </Button>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onMove(node.id, "down")}>
          <ChevronDown className="w-3 h-3" />
        </Button>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onOutdent(node.id)}>
          <IndentDecrease className="w-3 h-3" />
        </Button>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onIndent(node.id)}>
          <IndentIncrease className="w-3 h-3" />
        </Button>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onAddAfter}>
          <Plus className="w-3 h-3" />
        </Button>
        <Button variant="ghost" size="icon" className="h-6 w-6 text-red-400 hover:text-red-600" onClick={() => onDelete(node.id)}>
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}
