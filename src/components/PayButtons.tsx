"use client";
import { useState } from "react";

const METHODS = [
  ["wave", "Wave", "#1DC8FF"],
  ["orange_money", "Orange Money", "#FF7900"],
] as const;

export default function PayButtons({ caseId, sandbox, testMode, defaultPhone }: { caseId: string; sandbox: boolean; testMode: boolean; defaultPhone: string }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [phone, setPhone] = useState(defaultPhone);

  async function pay(method: string) {
    setBusy(method); setError("");
    try {
      const r = await fetch("/api/payments/create", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ caseId, method, phone }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Paiement impossible.");
      window.location.href = j.redirectUrl;
    } catch (e: any) { setError(e.message); setBusy(""); }
  }

  return (
    <div className="mt-4 space-y-3">
      {(sandbox || testMode) && <p className="rounded-lg bg-gold-100 p-3 text-xs font-semibold">MODE TEST : aucun argent réel n&apos;est débité.</p>}
      <div>
        <label className="label" htmlFor="pay-phone">Numéro Wave / Orange Money qui paie</label>
        <input id="pay-phone" className="input" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="77 123 45 67" autoComplete="tel" />
      </div>
      {METHODS.map(([k, label, color]) => (
        <button key={k} onClick={() => pay(k)} disabled={!!busy} className="flex min-h-[56px] w-full items-center justify-center rounded-xl text-lg font-bold text-white disabled:opacity-60" style={{ background: color }}>
          {busy === k ? "Redirection…" : `Payer avec ${label}`}
        </button>
      ))}
      {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
    </div>
  );
}
