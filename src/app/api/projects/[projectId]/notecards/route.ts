import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod/v4";
import { grantXp } from "@/lib/gamification";

const createNotecardSchema = z.object({
  content: z.string().min(1),
  tags: z.array(z.string()).default([]),
  column: z.string().default("unsorted"),
  citationId: z.string().optional(),
});

const reorderSchema = z.object({
  notecardId: z.string(),
  column: z.string(),
  position: z.number(),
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

  const notecards = await db.notecard.findMany({
    where: { projectId },
    orderBy: { position: "asc" },
    include: { citation: { select: { id: true, title: true, type: true } } },
  });

  return NextResponse.json(notecards);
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
  const parsed = createNotecardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.issues }, { status: 400 });
  }

  const maxPos = await db.notecard.aggregate({
    where: { projectId, column: parsed.data.column },
    _max: { position: true },
  });

  const notecard = await db.notecard.create({
    data: {
      content: parsed.data.content,
      tags: JSON.stringify(parsed.data.tags),
      column: parsed.data.column,
      position: (maxPos._max.position ?? -1) + 1,
      citationId: parsed.data.citationId || null,
      projectId,
    },
    include: { citation: { select: { id: true, title: true, type: true } } },
  });

  const xpResult = await grantXp(session.user.id, 10, "Created a notecard");

  return NextResponse.json({ notecard, xp: xpResult }, { status: 201 });
}

export async function PATCH(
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
  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  await db.notecard.update({
    where: { id: parsed.data.notecardId },
    data: {
      column: parsed.data.column,
      position: parsed.data.position,
    },
  });

  return NextResponse.json({ success: true });
}
