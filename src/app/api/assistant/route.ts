import { NextResponse } from "next/server";
import { analyse } from "@/lib/assistant";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.slice(0, 2000) : "";
  if (text.trim().length < 5) return NextResponse.json({ error: "Texte trop court" }, { status: 400 });
  const a = analyse(text);
  return NextResponse.json({
    ...a,
    category: a.category && { slug: a.category.slug, name: a.category.name, icon: a.category.icon },
  });
}
