import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Gives a short-lived signed URL, only if RLS lets the user read the document row. */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  const { data: doc } = await supabase.from("case_documents").select("storage_path, case_id").eq("id", params.id).single();
  if (!doc) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  const { data } = await supabase.storage.from("case-documents").createSignedUrl(doc.storage_path, 60);
  if (!data) return NextResponse.json({ error: "Indisponible" }, { status: 404 });
  await supabase.from("audit_log").insert({ actor: auth.user.id, action: "download", entity: "document", entity_id: params.id }).then(() => {});
  return NextResponse.redirect(data.signedUrl);
}
