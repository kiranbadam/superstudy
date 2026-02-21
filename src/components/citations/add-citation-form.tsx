"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Loader2, Trash2 } from "lucide-react";
import { formatMla, type Author, type CitationType } from "@/lib/citations";

interface AddCitationFormProps {
  projectId: string;
}

export function AddCitationForm({ projectId }: AddCitationFormProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<CitationType>("website");
  const [title, setTitle] = useState("");
  const [authors, setAuthors] = useState<Author[]>([
    { firstName: "", lastName: "" },
  ]);
  const [publisher, setPublisher] = useState("");
  const [publishDate, setPublishDate] = useState("");
  const [url, setUrl] = useState("");
  const [accessDate, setAccessDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [containerTitle, setContainerTitle] = useState("");
  const [volume, setVolume] = useState("");
  const [issue, setIssue] = useState("");
  const [pages, setPages] = useState("");
  const [edition, setEdition] = useState("");
  const [xpGained, setXpGained] = useState<number | null>(null);

  function reset() {
    setStep(1);
    setType("website");
    setTitle("");
    setAuthors([{ firstName: "", lastName: "" }]);
    setPublisher("");
    setPublishDate("");
    setUrl("");
    setAccessDate(new Date().toISOString().split("T")[0]);
    setContainerTitle("");
    setVolume("");
    setIssue("");
    setPages("");
    setEdition("");
    setXpGained(null);
  }

  function addAuthor() {
    setAuthors([...authors, { firstName: "", lastName: "" }]);
  }

  function removeAuthor(index: number) {
    setAuthors(authors.filter((_, i) => i !== index));
  }

  function updateAuthor(index: number, field: keyof Author, value: string) {
    const updated = [...authors];
    updated[index] = { ...updated[index], [field]: value };
    setAuthors(updated);
  }

  function getPreview() {
    const validAuthors = authors.filter((a) => a.lastName || a.firstName);
    return formatMla({
      type,
      title,
      authors: validAuthors,
      publisher: publisher || undefined,
      publishDate: publishDate || undefined,
      url: url || undefined,
      accessDate: accessDate || undefined,
      containerTitle: containerTitle || undefined,
      volume: volume || undefined,
      issue: issue || undefined,
      pages: pages || undefined,
      edition: edition || undefined,
    });
  }

  async function handleSubmit() {
    setLoading(true);
    const validAuthors = authors.filter((a) => a.lastName || a.firstName);

    const res = await fetch(`/api/projects/${projectId}/citations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        title,
        authors: validAuthors,
        publisher: publisher || undefined,
        publishDate: publishDate || undefined,
        url: url || undefined,
        accessDate: accessDate || undefined,
        containerTitle: containerTitle || undefined,
        volume: volume || undefined,
        issue: issue || undefined,
        pages: pages || undefined,
        edition: edition || undefined,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setXpGained(data.xp?.newXp ? 15 : null);
      setOpen(false);
      reset();
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <>
      {xpGained !== null && (
        <div className="fixed top-4 right-4 z-50 animate-bounce">
          <Card className="border-amber-200 bg-amber-50 shadow-lg">
            <CardContent className="p-3 flex items-center gap-2">
              <span className="text-amber-600 font-bold">+15 XP</span>
              <span className="text-sm text-amber-700">Citation added!</span>
            </CardContent>
          </Card>
        </div>
      )}
      <Dialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) reset();
        }}
      >
        <DialogTrigger asChild>
          <Button className="bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Citation
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {step === 1
                ? "Choose Source Type"
                : step === 2
                ? "Enter Details"
                : "Preview Citation"}
            </DialogTitle>
          </DialogHeader>

          {step === 1 && (
            <div className="grid grid-cols-2 gap-3 py-4">
              {(
                [
                  { value: "website", label: "Website", emoji: "🌐" },
                  { value: "book", label: "Book", emoji: "📚" },
                  { value: "journal", label: "Journal Article", emoji: "📄" },
                  { value: "video", label: "Video", emoji: "🎬" },
                ] as const
              ).map((sourceType) => (
                <button
                  key={sourceType.value}
                  onClick={() => {
                    setType(sourceType.value);
                    setStep(2);
                  }}
                  className={`p-4 rounded-xl border-2 text-center hover:border-indigo-300 hover:bg-indigo-50 transition-colors ${
                    type === sourceType.value
                      ? "border-indigo-600 bg-indigo-50"
                      : "border-gray-200"
                  }`}
                >
                  <span className="text-2xl block mb-1">
                    {sourceType.emoji}
                  </span>
                  <span className="text-sm font-medium">
                    {sourceType.label}
                  </span>
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    type === "book"
                      ? "Book title"
                      : type === "journal"
                      ? "Article title"
                      : type === "video"
                      ? "Video title"
                      : "Page title"
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Authors</Label>
                {authors.map((author, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <Input
                      placeholder="First name"
                      value={author.firstName}
                      onChange={(e) =>
                        updateAuthor(i, "firstName", e.target.value)
                      }
                    />
                    <Input
                      placeholder="Last name"
                      value={author.lastName}
                      onChange={(e) =>
                        updateAuthor(i, "lastName", e.target.value)
                      }
                    />
                    {authors.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeAuthor(i)}
                        type="button"
                      >
                        <Trash2 className="w-4 h-4 text-gray-400" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addAuthor}
                  type="button"
                >
                  + Add Author
                </Button>
              </div>

              {(type === "website" || type === "journal" || type === "video") && (
                <div className="space-y-2">
                  <Label>
                    {type === "website"
                      ? "Website Name"
                      : type === "journal"
                      ? "Journal Name"
                      : "Platform"}
                  </Label>
                  <Input
                    value={containerTitle}
                    onChange={(e) => setContainerTitle(e.target.value)}
                    placeholder={
                      type === "website"
                        ? "e.g., CNN, Wikipedia"
                        : type === "journal"
                        ? "e.g., Nature, Science"
                        : "e.g., YouTube, TED"
                    }
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Publisher</Label>
                <Input
                  value={publisher}
                  onChange={(e) => setPublisher(e.target.value)}
                  placeholder="Publisher name"
                />
              </div>

              <div className="space-y-2">
                <Label>Publication Date</Label>
                <Input
                  type="date"
                  value={publishDate}
                  onChange={(e) => setPublishDate(e.target.value)}
                />
              </div>

              {(type === "website" || type === "journal" || type === "video") && (
                <div className="space-y-2">
                  <Label>URL</Label>
                  <Input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://..."
                  />
                </div>
              )}

              {type === "website" && (
                <div className="space-y-2">
                  <Label>Access Date</Label>
                  <Input
                    type="date"
                    value={accessDate}
                    onChange={(e) => setAccessDate(e.target.value)}
                  />
                </div>
              )}

              {type === "journal" && (
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-2">
                    <Label>Volume</Label>
                    <Input
                      value={volume}
                      onChange={(e) => setVolume(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Issue</Label>
                    <Input
                      value={issue}
                      onChange={(e) => setIssue(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Pages</Label>
                    <Input
                      value={pages}
                      onChange={(e) => setPages(e.target.value)}
                      placeholder="1-10"
                    />
                  </div>
                </div>
              )}

              {type === "book" && (
                <div className="space-y-2">
                  <Label>Edition</Label>
                  <Input
                    value={edition}
                    onChange={(e) => setEdition(e.target.value)}
                    placeholder="e.g., 3rd"
                  />
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                  disabled={!title}
                >
                  Preview
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 py-4">
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm leading-relaxed font-serif italic">
                    {getPreview()}
                  </p>
                </CardContent>
              </Card>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(2)}>
                  Edit
                </Button>
                <Button
                  onClick={handleSubmit}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                  disabled={loading}
                >
                  {loading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Save Citation
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
