import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

/** LOCAL TESTS ONLY (fictitious data). Disabled in production and unless explicitly enabled. */
export async function GET(req: Request) {
  if (process.env.NODE_ENV === "production" || process.env.PAYMENT_SANDBOX_FAKE !== "true") {
    return NextResponse.json({ error: "Non disponible" }, { status: 404 });
  }
  const url = new URL(req.url);
  const ref = url.searchParams.get("ref") ?? "";
  if (!ref.startsWith("FAKE-")) return NextResponse.json({ error: "Référence invalide" }, { status: 400 });
  const admin = createServiceClient();
  const { data: pay } = await admin.from("payments").select("id, case_id").eq("provider_ref", ref).single();
  if (!pay) return NextResponse.json({ error: "Inconnu" }, { status: 404 });
  await admin.rpc("confirm_payment", { pref: ref, rcpt: `TEST-${pay.id.slice(0, 8).toUpperCase()}`, payload: { sandbox: true } });
  return NextResponse.redirect(new URL(`/suivi/${pay.case_id}`, req.url));
}
