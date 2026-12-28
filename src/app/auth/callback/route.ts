import { NextResponse, type NextRequest } from "next/server";
import { serverSupabase } from "@/lib/supabase/server";

/** O Google devolve a pessoa aqui, com um código que vale uma vez só. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const supabase = await serverSupabase();
  const failed = !code || !supabase || (await supabase.auth.exchangeCodeForSession(code)).error;
  const response = NextResponse.redirect(new URL(failed ? "/profile?signin=failed" : "/profile", request.url));
  // A resposta leva a sessão nos cookies, então nenhum servidor no caminho pode guardar uma cópia.
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
