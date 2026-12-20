import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req.headers.get("cookie"));
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const shares = await prisma.share.findMany({
    where: { userId: user.id },
    include: { document: { select: { id: true, title: true, updatedAt: true, createdAt: true, ownerId: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({
    documents: shares.map((s) => ({
      ...s.document,
      permission: s.permission,
      sharedAt: s.createdAt,
    })),
  });
}
