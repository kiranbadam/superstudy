import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Globe, FileText, Video } from "lucide-react";

interface Citation {
  id: string;
  type: string;
  title: string;
  authors: string;
  formattedMla: string | null;
  url: string | null;
  createdAt: Date;
}

const typeIcons: Record<string, typeof BookOpen> = {
  book: BookOpen,
  website: Globe,
  journal: FileText,
  video: Video,
};

const typeLabels: Record<string, string> = {
  book: "Book",
  website: "Website",
  journal: "Journal",
  video: "Video",
};

export function CitationList({ citations }: { citations: Citation[] }) {
  if (citations.length === 0) {
    return (
      <Card className="border-dashed border-2">
        <CardContent className="py-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-gray-400 mb-3" />
          <h3 className="font-semibold text-gray-900 mb-1">
            No citations yet
          </h3>
          <p className="text-sm text-gray-500">
            Add your first source to start building your bibliography.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {citations.map((citation) => {
        const Icon = typeIcons[citation.type] || Globe;
        return (
          <Card key={citation.id} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-gray-900 truncate">
                      {citation.title}
                    </h4>
                    <Badge variant="secondary" className="text-xs shrink-0">
                      {typeLabels[citation.type] || citation.type}
                    </Badge>
                  </div>
                  {citation.formattedMla && (
                    <p className="text-sm text-gray-600 font-serif leading-relaxed">
                      {citation.formattedMla}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
