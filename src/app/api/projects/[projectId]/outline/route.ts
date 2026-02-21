import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod/v4";

const createNodeSchema = z.object({
  content: z.string().min(1),
  level: z.number().min(0).max(4).default(0),
  parentId: z.string().nullable().default(null),
  position: z.number().optional(),
});

const updateNodeSchema = z.object({
  id: z.string(),
  content: z.string().optional(),
  level: z.number().min(0).max(4).optional(),
  parentId: z.string().nullable().optional(),
  position: z.number().optional(),
});

const reorderSchema = z.object({
  nodes: z.array(z.object({
    id: z.string(),
    position: z.number(),
    level: z.number(),
  })),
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

  const nodes = await db.outlineNode.findMany({
    where: { projectId },
    orderBy: { position: "asc" },
  });

  return NextResponse.json(nodes);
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
  const parsed = createNodeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.issues }, { status: 400 });
  }

  const maxPos = await db.outlineNode.aggregate({
    where: { projectId },
    _max: { position: true },
  });

  const node = await db.outlineNode.create({
    data: {
      content: parsed.data.content,
      level: parsed.data.level,
      parentId: parsed.data.parentId,
      position: parsed.data.position ?? (maxPos._max.position ?? -1) + 1,
      projectId,
    },
  });

  return NextResponse.json(node, { status: 201 });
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

  // Bulk reorder
  const reorder = reorderSchema.safeParse(body);
  if (reorder.success) {
    await db.$transaction(
      reorder.data.nodes.map((n) =>
        db.outlineNode.update({
          where: { id: n.id },
          data: { position: n.position, level: n.level },
        })
      )
    );
    return NextResponse.json({ success: true });
  }

  // Single update
  const update = updateNodeSchema.safeParse(body);
  if (!update.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { id, ...data } = update.data;
  const node = await db.outlineNode.update({
    where: { id },
    data,
  });

  return NextResponse.json(node);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;
  const { searchParams } = new URL(req.url);
  const nodeId = searchParams.get("nodeId");

  if (!nodeId) {
    return NextResponse.json({ error: "nodeId required" }, { status: 400 });
  }

  const project = await db.project.findFirst({
    where: { id: projectId, userId: session.user.id },
  });
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.outlineNode.delete({ where: { id: nodeId } });

  return NextResponse.json({ success: true });
}
