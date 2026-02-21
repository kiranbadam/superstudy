"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

interface Citation {
  id: string;
  title: string;
  type: string;
}

interface AddNotecardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  citations: Citation[];
  onAdd: (data: {
    content: string;
    tags: string[];
    column: string;
    citationId?: string;
  }) => Promise<void>;
}

export function AddNotecardDialog({
  open,
  onOpenChange,
  citations,
  onAdd,
}: AddNotecardDialogProps) {
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [column, setColumn] = useState("unsorted");
  const [citationId, setCitationId] = useState("none");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    await onAdd({
      content: content.trim(),
      tags,
      column,
      citationId: citationId !== "none" ? citationId : undefined,
    });

    setContent("");
    setTagsInput("");
    setColumn("unsorted");
    setCitationId("none");
    setLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Notecard</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Note</Label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Type your note or quote here..."
              rows={4}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Tags (comma-separated)</Label>
            <Input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g., key idea, evidence, quote"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Column</Label>
              <Select value={column} onValueChange={setColumn}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unsorted">Unsorted</SelectItem>
                  <SelectItem value="intro">Introduction</SelectItem>
                  <SelectItem value="body1">Body 1</SelectItem>
                  <SelectItem value="body2">Body 2</SelectItem>
                  <SelectItem value="body3">Body 3</SelectItem>
                  <SelectItem value="conclusion">Conclusion</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Source</Label>
              <Select value={citationId} onValueChange={setCitationId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No source</SelectItem>
                  {citations.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700"
            disabled={loading || !content.trim()}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Notecard
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
