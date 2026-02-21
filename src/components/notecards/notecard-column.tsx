"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { NotecardItem } from "./notecard-item";

interface Citation {
  id: string;
  title: string;
  type: string;
}

interface Notecard {
  id: string;
  content: string;
  tags: string;
  column: string;
  position: number;
  citationId: string | null;
  citation: Citation | null;
}

interface NotecardColumnProps {
  id: string;
  title: string;
  color: string;
  cards: Notecard[];
}

export function NotecardColumn({ id, title, color, cards }: NotecardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-xl p-3 min-h-[200px] transition-colors ${color} ${
        isOver ? "ring-2 ring-indigo-400" : ""
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
        <span className="text-xs text-gray-500 bg-white/70 rounded-full px-2 py-0.5">
          {cards.length}
        </span>
      </div>
      <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {cards.map((card) => (
            <NotecardItem key={card.id} card={card} />
          ))}
        </div>
      </SortableContext>
      {cards.length === 0 && (
        <div className="text-xs text-gray-400 text-center py-6">
          Drop cards here
        </div>
      )}
    </div>
  );
}
