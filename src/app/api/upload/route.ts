import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import mammoth from "mammoth";

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req.headers.get("cookie"));
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }

  const name = file.name || "Untitled";
  const ext = name.toLowerCase().split(".").pop() || "";
  const buf = Buffer.from(await file.arrayBuffer());

  let title = name.replace(/\.[^.]+$/, "") || "Untitled document";
  let html = "";

  try {
    if (ext === "txt" || ext === "md") {
      const content = buf.toString("utf-8");
      html = `<p>${content.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>")}</p>`;
    } else if (ext === "html" || ext === "htm") {
      html = buf.toString("utf-8");
      const m = html.match(/<title[^>]*>(.*?)<\/title>/i);
      if (m) title = m[1];
    } else if (ext === "docx") {
      const result = await mammoth.convertToHtml({ buffer: buf });
      html = result.value;
    } else {
      return NextResponse.json({ error: "Unsupported file type" }, { status: 415 });
    }
  } catch (e) {
    return NextResponse.json({ error: "Failed to parse file" }, { status: 400 });
  }

  if (!html) html = "<p></p>";

  const doc = await prisma.document.create({
    data: { title, ownerId: user.id, content: html },
  });
  return NextResponse.json({ document: doc }, { status: 201 });
}
