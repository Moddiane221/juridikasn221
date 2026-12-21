import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * UnitechPay adapter (Wave and Orange Money, Senegal).
 * Docs: https://unitechpay.com/documentation
 *
 *  - Base URL: https://api.unitech.sn/api?action=...
 *  - Auth: `Authorization: Bearer <API key>` (sk_test_... = sandbox, no real money)
 *  - Webhook: header `X-UnitechPay-Signature` = HMAC-SHA256 of the raw body, secret = the API key
 *
 * Rules enforced here:
 *  - a real transaction is never simulated in production;
 *  - a payment is trusted only after the webhook signature is verified AND the
 *    transaction status is re-checked with the UnitechPay API.
 */

const BASE = process.env.UNITECHPAY_BASE_URL || "https://api.unitech.sn/api";
export type Method = "wave" | "orange_money";
export type Checkout = { providerRef: string; redirectUrl: string };

const apiKey = () => process.env.PAYMENT_API_KEY || "";
export const paymentConfigured = () => process.env.PAYMENT_PROVIDER === "unitechpay" && Boolean(apiKey());
export const isTestKey = () => apiKey().startsWith("sk_test_");

/** Digits only, without the leading + (e.g. 221771234567). */
export function normalizePhone(raw: string) {
  const d = raw.replace(/[^\d]/g, "");
  if (d.length === 9) return `221${d}`; // local Senegalese number
  return d;
}

async function call(action: string, init?: { method?: string; body?: unknown; query?: Record<string, string> }) {
  const qs = new URLSearchParams({ action, ...(init?.query ?? {}) });
  const res = await fetch(`${BASE}?${qs}`, {
    method: init?.method ?? "GET",
    headers: { Authorization: `Bearer ${apiKey()}`, "Content-Type": "application/json" },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) throw new Error("PAYMENT_PROVIDER_ERROR");
  return json.data ?? json;
}

export async function createCheckout(args: {
  caseNumber: string;
  amountFcfa: number;
  method: Method;
  customerNumber: string;
  returnUrl: string;
  cancelUrl: string;
  notifyUrl: string;
}): Promise<Checkout> {
  const production = process.env.NODE_ENV === "production";

  if (!paymentConfigured()) {
    // Local tests with fictitious data only. Never allowed in production.
    if (!production && process.env.PAYMENT_SANDBOX_FAKE === "true") {
      const ref = `FAKE-${Date.now()}`;
      return { providerRef: ref, redirectUrl: `${args.notifyUrl.replace("/webhook", "/sandbox")}?ref=${ref}` };
    }
    throw new Error("PAYMENT_NOT_CONFIGURED");
  }

  const common = {
    amount: args.amountFcfa,
    customer_number: normalizePhone(args.customerNumber),
    description: `123JURISTE dossier ${args.caseNumber}`,
    callback_success: args.returnUrl,
    callback_cancel: args.cancelUrl,
  };
  const data =
    args.method === "wave"
      ? await call("create_wave_payment", { method: "POST", body: common })
      : await call("create_orange_maxit", { method: "POST", body: common });

  if (!data?.reference || !data?.payment_url) throw new Error("PAYMENT_PROVIDER_ERROR");
  return { providerRef: String(data.reference), redirectUrl: String(data.payment_url) };
}

/** Re-checks a transaction directly with UnitechPay (never trust the redirect alone). */
export async function fetchTransaction(reference: string): Promise<{ status: string; amount: number } | null> {
  try {
    const d = await call("transaction", { query: { reference } });
    return { status: String(d.status).toLowerCase(), amount: Number(d.amount) };
  } catch {
    return null;
  }
}

const safeEq = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/**
 * Method 1: HMAC-SHA256(rawBody) == header.
 * Method 2 (behind a CDN that rewrites the body): HMAC-SHA256("event|reference|amount|status|signed_at") == body.signature.
 */
export function verifyWebhook(rawBody: string, headerSignature: string | null) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET || apiKey();
  if (!secret) return false;
  const hmac = (s: string) => createHmac("sha256", secret).update(s).digest("hex");
  if (headerSignature && safeEq(hmac(rawBody), headerSignature.replace(/^sha256=/, ""))) return true;
  try {
    const j = JSON.parse(rawBody);
    if (j?.signature && j.event && j.reference) {
      return safeEq(hmac(`${j.event}|${j.reference}|${j.amount}|${j.status}|${j.signed_at}`), String(j.signature));
    }
  } catch { /* not JSON */ }
  return false;
}
