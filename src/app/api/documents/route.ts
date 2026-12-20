import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req.headers.get("cookie"));
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const docs = await prisma.document.findMany({
    where: { ownerId: user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, updatedAt: true, createdAt: true, isPublic: true, shareToken: true, sharePermission: true },
  });
  return NextResponse.json({ documents: docs });
}

const createSchema = z.object({ title: z.string().max(200).optional() });

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req.headers.get("cookie"));
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const parsed = createSchema.safeParse(body);
  const title = parsed.success && parsed.data.title ? parsed.data.title : "Untitled document";

  const doc = await prisma.document.create({
    data: { title, ownerId: user.id, content: "" },
  });
  return NextResponse.json({ document: doc }, { status: 201 });
}
