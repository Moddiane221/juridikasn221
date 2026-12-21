import { NextResponse, type NextRequest } from "next/server";
import { createClient, hasSupabase } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  if (hasSupabase()) await createClient().auth.signOut();
  return NextResponse.redirect(new URL("/", req.url), { status: 303 });
}
