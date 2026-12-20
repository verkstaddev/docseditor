import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { getAccess, canEdit } from "@/lib/access";
import { z } from "zod";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser(req.headers.get("cookie"));
  const url = new URL(req.url);
  const token = url.searchParams.get("t");
  const { level, doc } = await getAccess(id, user?.id ?? null, token);
  if (level === "none" || !doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ document: doc, access: level });
}

const updateSchema = z.object({
  title: z.string().max(200).optional(),
  content: z.string().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser(req.headers.get("cookie"));
  const url = new URL(req.url);
  const token = url.searchParams.get("t");
  const { level } = await getAccess(id, user?.id ?? null, token);
  if (!canEdit(level)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const data: any = {};
  if (parsed.data.title !== undefined) data.title = parsed.data.title;
  if (parsed.data.content !== undefined) data.content = parsed.data.content;

  const doc = await prisma.document.update({ where: { id }, data });
  return NextResponse.json({ document: doc });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser(req.headers.get("cookie"));
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const doc = await prisma.document.findUnique({ where: { id } });
  if (!doc || doc.ownerId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await prisma.document.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
