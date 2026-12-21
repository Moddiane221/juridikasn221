import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { fetchTransaction, verifyWebhook } from "@/lib/payments";

/**
 * UnitechPay callback. Events: payment_completed, payment_failed, payment_expired.
 * Steps: 1) verify signature  2) find our payment by reference  3) re-check the
 * transaction with the UnitechPay API  4) compare the amount  5) confirm.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  const sig = req.headers.get("x-unitechpay-signature") ?? req.headers.get("x-signature");
  if (!verifyWebhook(raw, sig)) return NextResponse.json({ error: "Signature invalide" }, { status: 401 });

  let json: any;
  try { json = JSON.parse(raw); } catch { return NextResponse.json({ error: "JSON invalide" }, { status: 400 }); }
  const ref = json?.reference ? String(json.reference) : "";
  if (!ref) return NextResponse.json({ error: "Payload inattendu" }, { status: 400 });

  const admin = createServiceClient();
  const { data: pay } = await admin.from("payments").select("id, amount_fcfa, status").eq("provider_ref", ref).single();
  if (!pay) return NextResponse.json({ error: "Paiement inconnu" }, { status: 404 });

  const event = String(json.event ?? "");
  if (event === "payment_failed" || event === "payment_expired") {
    if (pay.status === "pending") await admin.from("payments").update({ status: "failed", raw: json }).eq("id", pay.id);
    return NextResponse.json({ ok: true });
  }
  if (event !== "payment_completed" && String(json.status).toLowerCase() !== "completed") {
    return NextResponse.json({ ok: true }); // other events: nothing to do
  }

  // Never trust the webhook alone: ask UnitechPay for the real state of the transaction.
  const tx = await fetchTransaction(ref);
  if (!tx || tx.status !== "completed") {
    await admin.from("audit_log").insert({ action: "payment_unverified", entity: "payment", entity_id: pay.id, meta: json });
    return NextResponse.json({ error: "Transaction non confirmée" }, { status: 409 });
  }
  if (tx.amount !== pay.amount_fcfa) {
    await admin.from("audit_log").insert({ action: "payment_amount_mismatch", entity: "payment", entity_id: pay.id, meta: json });
    return NextResponse.json({ error: "Montant incohérent" }, { status: 422 });
  }

  const receipt = `REC-${new Date().getFullYear()}-${pay.id.slice(0, 8).toUpperCase()}`;
  const { error } = await admin.rpc("confirm_payment", { pref: ref, rcpt: receipt, payload: json });
  if (error) return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
