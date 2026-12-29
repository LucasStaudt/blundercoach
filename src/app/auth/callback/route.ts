import { NextResponse, type NextRequest } from "next/server";
import { serverSupabase } from "@/lib/supabase/server";

/** O Google devolve a pessoa aqui, com um código que vale uma vez só. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const codes = params.getAll("code");
  let success = false;
  if (!params.has("error") && codes.length === 1 && codes[0].trim() && codes[0].length <= 2048) {
    try {
      const client = await serverSupabase();
      if (client) {
        const { data, error } = await client.auth.exchangeCodeForSession(codes[0]);
        success = !error && !!data.session;
      }
    } catch {
      // Never log the authorization code or provider error body.
    }
  }
  return new NextResponse(null, {
    status: 303,
    headers: {
      Location: success ? "/profile#account" : "/profile?signin=failed#account",
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
