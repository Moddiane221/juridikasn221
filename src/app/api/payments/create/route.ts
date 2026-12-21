import { NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { createCheckout, normalizePhone, type Method } from "@/lib/payments";

export async function POST(req: Request) {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Non connecté" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const method: Method | null = body.method === "wave" || body.method === "orange_money" ? body.method : null;
  if (!method || typeof body.caseId !== "string") return NextResponse.json({ error: "Requête invalide" }, { status: 400 });

  const phone = normalizePhone(String(body.phone ?? ""));
  if (phone.length < 9 || phone.length > 15) return NextResponse.json({ error: "Numéro de téléphone invalide." }, { status: 400 });

  // RLS: the user can only read their own case. The amount comes from the database, never from the browser.
  const { data: c } = await supabase.from("cases").select("id, number, amount_fcfa, status, client_id").eq("id", body.caseId).single();
  if (!c || c.client_id !== auth.user.id) return NextResponse.json({ error: "Dossier introuvable" }, { status: 404 });
  if (c.status !== "awaiting_payment" || !c.amount_fcfa) return NextResponse.json({ error: "Ce dossier n'est pas à payer." }, { status: 409 });

  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  try {
    const checkout = await createCheckout({
      caseNumber: c.number, amountFcfa: c.amount_fcfa, method, customerNumber: phone,
      returnUrl: `${origin}/paiement/${c.id}?statut=attente`,
      cancelUrl: `${origin}/paiement/${c.id}?statut=echec`,
      notifyUrl: `${origin}/api/payments/webhook`,
    });
    const admin = createServiceClient();
    const { error } = await admin.from("payments").insert({
      case_id: c.id, provider: process.env.PAYMENT_PROVIDER || "sandbox", method,
      provider_ref: checkout.providerRef, amount_fcfa: c.amount_fcfa, status: "pending",
    });
    if (error) throw error;
    return NextResponse.json({ redirectUrl: checkout.redirectUrl });
  } catch (e: any) {
    const msg = e?.message === "PAYMENT_NOT_CONFIGURED"
      ? "Le paiement en ligne n'est pas encore activé." : "Impossible de lancer le paiement. Réessayez ou écrivez-nous sur WhatsApp.";
    return NextResponse.json({ error: msg }, { status: 503 });
  }
}
