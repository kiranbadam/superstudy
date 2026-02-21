"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GripVertical, BookOpen } from "lucide-react";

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

interface NotecardItemProps {
  card: Notecard;
  isDragOverlay?: boolean;
}

export function NotecardItem({ card, isDragOverlay }: NotecardItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const tags: string[] = (() => {
    try {
      return JSON.parse(card.tags);
    } catch {
      return [];
    }
  })();

  return (
    <div ref={setNodeRef} style={isDragOverlay ? undefined : style} {...attributes}>
      <Card
        className={`border-0 shadow-sm cursor-grab active:cursor-grabbing ${
          isDragOverlay ? "shadow-lg rotate-2 scale-105" : ""
        }`}
      >
        <CardContent className="p-3">
          <div className="flex items-start gap-2">
            <button {...listeners} className="mt-0.5 text-gray-400 hover:text-gray-600 shrink-0">
              <GripVertical className="w-4 h-4" />
            </button>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                {card.content}
              </p>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
              {card.citation && (
                <div className="flex items-center gap-1 mt-2 text-[11px] text-indigo-600">
                  <BookOpen className="w-3 h-3" />
                  <span className="truncate">{card.citation.title}</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
