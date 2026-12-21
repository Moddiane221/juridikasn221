import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const esc = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // neutralise spreadsheet formulas
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  const { data: me } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();
  if (me?.role !== "admin") return NextResponse.json({ error: "Interdit" }, { status: 403 });

  const type = new URL(req.url).searchParams.get("type") === "payments" ? "payments" : "cases";
  const { data } = type === "cases"
    ? await supabase.from("cases").select("number, service_name, category_slug, status, amount_fcfa, urgent, created_at")
    : await supabase.from("payments").select("receipt_no, provider, method, amount_fcfa, status, created_at, confirmed_at");
  const rows = data ?? [];
  const head = rows[0] ? Object.keys(rows[0]) : [];
  const csv = [head.join(","), ...rows.map((r: any) => head.map((h) => esc(r[h])).join(","))].join("\n");
  return new NextResponse("\uFEFF" + csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="123juriste-${type}.csv"` },
  });
}
