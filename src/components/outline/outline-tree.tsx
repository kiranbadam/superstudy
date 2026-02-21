"use client";

import { useState, useEffect, useCallback } from "react";
import { OutlineNode } from "./outline-node";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface OutlineNodeData {
  id: string;
  content: string;
  level: number;
  position: number;
  parentId: string | null;
}

export function OutlineTree({ projectId }: { projectId: string }) {
  const [nodes, setNodes] = useState<OutlineNodeData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNodes = useCallback(async () => {
    const res = await fetch(`/api/projects/${projectId}/outline`);
    if (res.ok) {
      setNodes(await res.json());
    }
    setLoading(false);
  }, [projectId]);

  useEffect(() => {
    fetchNodes();
  }, [fetchNodes]);

  async function addNode() {
    const res = await fetch(`/api/projects/${projectId}/outline`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: "", level: 0 }),
    });
    if (res.ok) {
      const node = await res.json();
      setNodes((prev) => [...prev, node]);
    }
  }

  async function updateNode(id: string, content: string) {
    setNodes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, content } : n))
    );
    await fetch(`/api/projects/${projectId}/outline`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, content }),
    });
  }

  async function indentNode(id: string) {
    const node = nodes.find((n) => n.id === id);
    if (!node || node.level >= 4) return;

    const newLevel = node.level + 1;
    setNodes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, level: newLevel } : n))
    );
    await fetch(`/api/projects/${projectId}/outline`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, level: newLevel }),
    });
  }

  async function outdentNode(id: string) {
    const node = nodes.find((n) => n.id === id);
    if (!node || node.level <= 0) return;

    const newLevel = node.level - 1;
    setNodes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, level: newLevel } : n))
    );
    await fetch(`/api/projects/${projectId}/outline`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, level: newLevel }),
    });
  }

  async function deleteNode(id: string) {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    await fetch(`/api/projects/${projectId}/outline?nodeId=${id}`, {
      method: "DELETE",
    });
  }

  async function moveNode(id: string, direction: "up" | "down") {
    const sorted = [...nodes].sort((a, b) => a.position - b.position);
    const idx = sorted.findIndex((n) => n.id === id);
    if (idx < 0) return;
    if (direction === "up" && idx === 0) return;
    if (direction === "down" && idx === sorted.length - 1) return;

    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    const newNodes = [...sorted];
    [newNodes[idx], newNodes[swapIdx]] = [newNodes[swapIdx], newNodes[idx]];

    const reindexed = newNodes.map((n, i) => ({ ...n, position: i }));
    setNodes(reindexed);

    await fetch(`/api/projects/${projectId}/outline`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nodes: reindexed.map((n) => ({ id: n.id, position: n.position, level: n.level })),
      }),
    });
  }

  function getLabel(index: number, level: number): string {
    // Count how many nodes at this level have appeared before this index
    const sorted = [...nodes].sort((a, b) => a.position - b.position);
    let count = 0;
    for (let i = 0; i <= index; i++) {
      if (sorted[i].level === level) {
        // Reset counter if a parent-level node appeared
        if (level > 0) {
          const hasParentReset = sorted
            .slice(0, i)
            .some((n, j) => n.level < level && j > sorted.slice(0, i).findLastIndex((x) => x.level < level && sorted.slice(j + 1, i).every((y) => y.level >= level)));
        }
        count++;
      }
      // Reset count when we hit a higher-level heading
      if (i < index && sorted[i].level < level) {
        count = 0;
        // Re-count from this point
        for (let j = i + 1; j <= index; j++) {
          if (sorted[j].level === level) count++;
          if (sorted[j].level < level) { count = 0; }
        }
        break;
      }
    }
    if (count === 0) count = 1;

    switch (level) {
      case 0:
        return toRoman(count) + ".";
      case 1:
        return String.fromCharCode(64 + count) + ".";
      case 2:
        return count + ".";
      case 3:
        return String.fromCharCode(96 + count) + ".";
      case 4:
        return "(" + count + ")";
      default:
        return count + ".";
    }
  }

  function getSimpleLabel(nodeId: string, level: number): string {
    const sorted = [...nodes].sort((a, b) => a.position - b.position);
    const idx = sorted.findIndex((n) => n.id === nodeId);

    // Count items at this level within the current parent scope
    let count = 0;
    for (let i = 0; i <= idx; i++) {
      if (sorted[i].level === level) count++;
      if (i < idx && sorted[i].level < level) count = 0;
    }
    if (count === 0) count = 1;

    switch (level) {
      case 0: return toRoman(count) + ".";
      case 1: return String.fromCharCode(64 + Math.min(count, 26)) + ".";
      case 2: return count + ".";
      case 3: return String.fromCharCode(96 + Math.min(count, 26)) + ".";
      case 4: return "(" + count + ")";
      default: return count + ".";
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading outline...</div>;
  }

  const sorted = [...nodes].sort((a, b) => a.position - b.position);

  return (
    <div className="space-y-1">
      {sorted.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <p className="font-medium mb-1">Start your outline</p>
          <p className="text-sm">Add items and use Tab/Shift+Tab to indent</p>
        </div>
      )}
      {sorted.map((node) => (
        <OutlineNode
          key={node.id}
          node={node}
          label={getSimpleLabel(node.id, node.level)}
          onUpdate={updateNode}
          onIndent={indentNode}
          onOutdent={outdentNode}
          onDelete={deleteNode}
          onMove={moveNode}
          onAddAfter={async () => {
            const res = await fetch(`/api/projects/${projectId}/outline`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                content: "",
                level: node.level,
                position: node.position + 0.5,
              }),
            });
            if (res.ok) {
              await fetchNodes();
            }
          }}
        />
      ))}
      <Button
        variant="outline"
        size="sm"
        onClick={addNode}
        className="mt-3"
      >
        <Plus className="w-4 h-4 mr-1" />
        Add Item
      </Button>
    </div>
  );
}

function toRoman(num: number): string {
  const vals = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
  const syms = ["M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"];
  let result = "";
  for (let i = 0; i < vals.length; i++) {
    while (num >= vals[i]) {
      result += syms[i];
      num -= vals[i];
    }
  }
  return result;
}
