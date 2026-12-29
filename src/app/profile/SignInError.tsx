"use client";

import { useSearchParams } from "next/navigation";
import { supabaseEnv } from "@/lib/supabase/env";

export function SignInError() {
  const params = useSearchParams();
  if (!supabaseEnv || params.get("signin") !== "failed") return null;
  return (
    <p role="alert" className="mt-4 rounded-xl bg-sun p-3 font-bold">
      Google sign-in did not finish. Your progress is safe, so please try again.
    </p>
  );
}
