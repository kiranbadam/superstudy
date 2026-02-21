"use client";

import { useState, useEffect, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { NotecardColumn } from "./notecard-column";
import { NotecardItem } from "./notecard-item";
import { AddNotecardDialog } from "./add-notecard-dialog";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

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

const COLUMNS = [
  { id: "unsorted", title: "Unsorted", color: "bg-gray-100" },
  { id: "intro", title: "Introduction", color: "bg-blue-50" },
  { id: "body1", title: "Body 1", color: "bg-indigo-50" },
  { id: "body2", title: "Body 2", color: "bg-violet-50" },
  { id: "body3", title: "Body 3", color: "bg-purple-50" },
  { id: "conclusion", title: "Conclusion", color: "bg-amber-50" },
];

export function NotecardBoard({ projectId, citations }: { projectId: string; citations: Citation[] }) {
  const [notecards, setNotecards] = useState<Notecard[]>([]);
  const [activeCard, setActiveCard] = useState<Notecard | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchNotecards = useCallback(async () => {
    const res = await fetch(`/api/projects/${projectId}/notecards`);
    if (res.ok) {
      const data = await res.json();
      setNotecards(data);
    }
    setLoading(false);
  }, [projectId]);

  useEffect(() => {
    fetchNotecards();
  }, [fetchNotecards]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  function getColumnCards(columnId: string) {
    return notecards
      .filter((c) => c.column === columnId)
      .sort((a, b) => a.position - b.position);
  }

  function handleDragStart(event: DragStartEvent) {
    const card = notecards.find((c) => c.id === event.active.id);
    setActiveCard(card || null);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeCard = notecards.find((c) => c.id === active.id);
    if (!activeCard) return;

    const overId = over.id as string;
    const overColumn = COLUMNS.find((col) => col.id === overId);
    const overCard = notecards.find((c) => c.id === overId);

    const targetColumn = overColumn?.id || overCard?.column;
    if (!targetColumn || activeCard.column === targetColumn) return;

    setNotecards((prev) => {
      const updated = prev.map((c) =>
        c.id === activeCard.id ? { ...c, column: targetColumn } : c
      );
      return updated;
    });
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveCard(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const card = notecards.find((c) => c.id === activeId);
    if (!card) return;

    const targetColumn = COLUMNS.find((col) => col.id === overId)?.id
      || notecards.find((c) => c.id === overId)?.column
      || card.column;

    const columnCards = notecards
      .filter((c) => c.column === targetColumn && c.id !== activeId)
      .sort((a, b) => a.position - b.position);

    let newPosition = 0;
    const overCardIndex = columnCards.findIndex((c) => c.id === overId);
    if (overCardIndex >= 0) {
      newPosition = overCardIndex;
      // If same column, use arrayMove logic
      if (card.column === targetColumn) {
        const oldIndex = notecards
          .filter((c) => c.column === targetColumn)
          .sort((a, b) => a.position - b.position)
          .findIndex((c) => c.id === activeId);
        const newIndex = overCardIndex;
        if (oldIndex === newIndex) return;
      }
    } else {
      newPosition = columnCards.length;
    }

    // Optimistic update
    setNotecards((prev) => {
      const without = prev.filter((c) => c.id !== activeId);
      const inColumn = without
        .filter((c) => c.column === targetColumn)
        .sort((a, b) => a.position - b.position);

      const updatedCard = { ...card, column: targetColumn, position: newPosition };
      inColumn.splice(newPosition, 0, updatedCard);

      const reindexed = inColumn.map((c, i) => ({ ...c, position: i }));
      const others = without.filter((c) => c.column !== targetColumn);
      return [...others, ...reindexed];
    });

    await fetch(`/api/projects/${projectId}/notecards`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        notecardId: activeId,
        column: targetColumn,
        position: newPosition,
      }),
    });
  }

  async function handleAdd(data: { content: string; tags: string[]; column: string; citationId?: string }) {
    const res = await fetch(`/api/projects/${projectId}/notecards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      const { notecard } = await res.json();
      setNotecards((prev) => [...prev, notecard]);
      setDialogOpen(false);
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading notecards...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setDialogOpen(true)} className="bg-indigo-600 hover:bg-indigo-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Notecard
        </Button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {COLUMNS.map((col) => (
            <NotecardColumn
              key={col.id}
              id={col.id}
              title={col.title}
              color={col.color}
              cards={getColumnCards(col.id)}
            />
          ))}
        </div>

        <DragOverlay>
          {activeCard ? (
            <NotecardItem card={activeCard} isDragOverlay />
          ) : null}
        </DragOverlay>
      </DndContext>

      <AddNotecardDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        citations={citations}
        onAdd={handleAdd}
      />
    </div>
  );
}
