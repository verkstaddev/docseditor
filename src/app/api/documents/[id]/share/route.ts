import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { getAccess } from "@/lib/access";
import { z } from "zod";
import crypto from "crypto";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser(req.headers.get("cookie"));
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { level, doc } = await getAccess(id, user.id);
  if (level !== "owner" || !doc) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const shares = await prisma.share.findMany({
    where: { documentId: id },
    include: { user: { select: { id: true, email: true, name: true } } },
  });
  return NextResponse.json({
    shareToken: doc.shareToken,
    sharePermission: doc.sharePermission,
    isPublic: doc.isPublic,
    shares: shares.map((s) => ({ id: s.id, user: s.user, permission: s.permission, createdAt: s.createdAt })),
  });
}

const linkSchema = z.object({
  enabled: z.boolean(),
  permission: z.enum(["VIEW", "EDIT"]).optional(),
});

const inviteSchema = z.object({
  email: z.string().email(),
  permission: z.enum(["VIEW", "EDIT"]).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser(req.headers.get("cookie"));
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { level } = await getAccess(id, user.id);
  if (level !== "owner") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = linkSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const data: any = {};
  if (parsed.data.enabled) {
    const existing = await prisma.document.findUnique({ where: { id }, select: { shareToken: true } });
    data.shareToken = existing?.shareToken ?? crypto.randomBytes(16).toString("hex");
    data.sharePermission = (parsed.data.permission ?? "VIEW") as any;
  } else {
    data.shareToken = null;
  }

  const doc = await prisma.document.update({ where: { id }, data });
  return NextResponse.json({ shareToken: doc.shareToken, sharePermission: doc.sharePermission });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser(req.headers.get("cookie"));
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { level } = await getAccess(id, user.id);
  if (level !== "owner") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = inviteSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const invitee = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!invitee) return NextResponse.json({ error: "No user with that email" }, { status: 404 });
  if (invitee.id === user.id) return NextResponse.json({ error: "Cannot share with yourself" }, { status: 400 });

  const share = await prisma.share.upsert({
    where: { documentId_userId: { documentId: id, userId: invitee.id } },
    update: { permission: (parsed.data.permission ?? "VIEW") as any },
    create: { documentId: id, userId: invitee.id, permission: (parsed.data.permission ?? "VIEW") as any },
  });
  return NextResponse.json({ share });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser(req.headers.get("cookie"));
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { level } = await getAccess(id, user.id);
  if (level !== "owner") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const url = new URL(req.url);
  const shareId = url.searchParams.get("shareId");
  const removeToken = url.searchParams.get("token") === "1";
  if (removeToken) {
    await prisma.document.update({ where: { id }, data: { shareToken: null } });
    return NextResponse.json({ ok: true });
  }
  if (shareId) {
    await prisma.share.delete({ where: { id: shareId } });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Missing params" }, { status: 400 });
}
