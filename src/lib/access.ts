import { prisma } from "@/lib/db";

export type AccessLevel = "none" | "view" | "edit" | "owner";

export async function getAccess(
  docId: string,
  userId: string | null,
  token?: string | null
): Promise<{ level: AccessLevel; doc: any }> {
  const doc = await prisma.document.findUnique({
    where: { id: docId },
    include: { shares: true },
  });
  if (!doc) return { level: "none", doc: null };

  if (userId && doc.ownerId === userId) return { level: "owner", doc };

  if (userId) {
    const share = doc.shares.find((s) => s.userId === userId);
    if (share) {
      return { level: share.permission === "EDIT" ? "edit" : "view", doc };
    }
  }

  if (token && doc.shareToken && doc.shareToken === token) {
    return { level: doc.sharePermission === "EDIT" ? "edit" : "view", doc };
  }

  if (doc.isPublic) return { level: "view", doc };

  return { level: "none", doc };
}

export function canEdit(level: AccessLevel) {
  return level === "owner" || level === "edit";
}
