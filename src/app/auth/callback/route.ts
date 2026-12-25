import { NextResponse, type NextRequest } from "next/server";
import { serverSupabase } from "@/lib/supabase/server";

/** O Google devolve a pessoa aqui, com um código que vale uma vez só. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const supabase = await serverSupabase();
  const failed = !code || !supabase || (await supabase.auth.exchangeCodeForSession(code)).error;
  return NextResponse.redirect(new URL(failed ? "/profile?signin=failed" : "/profile", request.url));
}
