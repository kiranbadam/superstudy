import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Citation {
  id: string;
  formattedMla: string | null;
  title: string;
}

export function BibliographyPreview({
  citations,
}: {
  citations: Citation[];
}) {
  const sorted = [...citations]
    .filter((c) => c.formattedMla)
    .sort((a, b) =>
      (a.formattedMla || "").localeCompare(b.formattedMla || "")
    );

  if (sorted.length === 0) {
    return (
      <Card className="border-dashed border-2">
        <CardContent className="py-12 text-center text-gray-500">
          <p className="font-medium">No citations to display</p>
          <p className="text-sm">Add citations to see your bibliography here.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg font-serif">Works Cited</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 font-serif text-sm leading-relaxed">
          {sorted.map((citation) => (
            <p
              key={citation.id}
              className="pl-8 -indent-8"
            >
              {citation.formattedMla}
            </p>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
