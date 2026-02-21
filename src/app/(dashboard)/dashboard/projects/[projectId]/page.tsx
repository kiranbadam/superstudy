import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { CitationList } from "@/components/citations/citation-list";
import { AddCitationForm } from "@/components/citations/add-citation-form";
import { BibliographyPreview } from "@/components/citations/bibliography-preview";
import { NotecardBoard } from "@/components/notecards/notecard-board";
import { OutlineTree } from "@/components/outline/outline-tree";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { projectId } = await params;

  const project = await db.project.findFirst({
    where: { id: projectId, userId: session.user.id },
    include: {
      citations: { orderBy: { createdAt: "desc" } },
      _count: { select: { citations: true, notecards: true } },
    },
  });

  if (!project) notFound();

  const citationsForBoard = project.citations.map((c) => ({
    id: c.id,
    title: c.title,
    type: c.type,
  }));

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: project.color }}
          />
          <h1 className="text-2xl font-bold text-gray-900">{project.title}</h1>
        </div>
        <div className="flex items-center gap-2 ml-7">
          {project.subject && (
            <Badge variant="secondary">{project.subject}</Badge>
          )}
          <Badge variant="outline">{project.format}</Badge>
          <span className="text-sm text-gray-500">
            {project._count.citations} citations &middot;{" "}
            {project._count.notecards} notecards
          </span>
        </div>
      </div>

      <Tabs defaultValue="citations">
        <TabsList>
          <TabsTrigger value="citations">Citations</TabsTrigger>
          <TabsTrigger value="notecards">Notecards</TabsTrigger>
          <TabsTrigger value="outline">Outline</TabsTrigger>
          <TabsTrigger value="bibliography">Bibliography</TabsTrigger>
        </TabsList>
        <TabsContent value="citations" className="space-y-6 mt-6">
          <AddCitationForm projectId={project.id} />
          <CitationList citations={project.citations} />
        </TabsContent>
        <TabsContent value="notecards" className="mt-6">
          <NotecardBoard projectId={project.id} citations={citationsForBoard} />
        </TabsContent>
        <TabsContent value="outline" className="mt-6">
          <OutlineTree projectId={project.id} />
        </TabsContent>
        <TabsContent value="bibliography" className="mt-6">
          <BibliographyPreview citations={project.citations} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
