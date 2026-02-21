import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod/v4";
import { formatMla } from "@/lib/citations";
import { grantXp } from "@/lib/gamification";
import type { Author } from "@/lib/citations";

const authorSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
});

const createCitationSchema = z.object({
  type: z.enum(["website", "book", "journal", "video"]),
  title: z.string().min(1),
  authors: z.array(authorSchema).default([]),
  publisher: z.string().optional(),
  publishDate: z.string().optional(),
  url: z.string().optional(),
  accessDate: z.string().optional(),
  volume: z.string().optional(),
  issue: z.string().optional(),
  pages: z.string().optional(),
  edition: z.string().optional(),
  city: z.string().optional(),
  containerTitle: z.string().optional(),
});

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;

  const project = await db.project.findFirst({
    where: { id: projectId, userId: session.user.id },
  });

  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const citations = await db.citation.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(citations);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;

  const project = await db.project.findFirst({
    where: { id: projectId, userId: session.user.id },
  });

  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = createCitationSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const formattedMla = formatMla({
    ...data,
    authors: data.authors as Author[],
  });

  const citation = await db.citation.create({
    data: {
      type: data.type,
      title: data.title,
      authors: JSON.stringify(data.authors),
      publisher: data.publisher,
      publishDate: data.publishDate,
      url: data.url,
      accessDate: data.accessDate,
      volume: data.volume,
      issue: data.issue,
      pages: data.pages,
      edition: data.edition,
      city: data.city,
      containerTitle: data.containerTitle,
      formattedMla,
      projectId,
    },
  });

  const xpResult = await grantXp(session.user.id, 15, "Added a citation");

  return NextResponse.json({ citation, xp: xpResult }, { status: 201 });
}
