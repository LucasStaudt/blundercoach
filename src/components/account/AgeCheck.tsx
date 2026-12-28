"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { isOldEnough } from "@/core/account/age";
import { signIn } from "./useAccount";

/** Lembra, só nesta visita, que a resposta não serviu. Assim não adianta trocar a data e tentar de novo. */
const BLOCKED_KEY = "blundercoach.too-young";
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const FIELD = "mt-1 block min-h-11 w-full border-2 border-ink bg-paper px-3";

type Step = "asking" | "too-young" | "opening" | "failed";

/** Pergunta mês e ano de nascimento antes de abrir o Google. A resposta não sai do navegador. */
export function AgeCheck() {
  const [step, setStep] = useState<Step>("asking");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const allowed = isOldEnough(Number(form.get("year")), Number(form.get("month")), new Date());
    if (!allowed) sessionStorage.setItem(BLOCKED_KEY, "1");
    if (sessionStorage.getItem(BLOCKED_KEY)) return setStep("too-young");
    setStep("opening");
    signIn().catch(() => setStep("failed"));
  }

  if (step === "too-young") {
    return (
      <p role="status" className="mt-3 border-2 border-ink bg-board-light p-3">
        We can&apos;t create an account for you. You can still play everything, and your progress
        stays on this device.
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="mt-3">
      <p>When were you born? We use this once and don&apos;t save it.</p>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <label className="font-bold">
          Month
          <select name="month" required defaultValue="" className={FIELD}>
            <option value="" disabled />
            {MONTHS.map((name, index) => (
              <option key={name} value={index + 1}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="font-bold">
          Year
          <input name="year" type="number" inputMode="numeric" required min={1900} max={2100} className={FIELD} />
        </label>
      </div>
      <button
        type="submit"
        disabled={step === "opening"}
        className="mt-4 min-h-14 w-full border-4 border-ink bg-sun px-4 font-display text-xl hover:bg-gold"
      >
        {step === "opening" ? "Opening Google…" : "Continue with Google"}
      </button>
      <p className="mt-2 text-base text-ink-soft">
        Google gives us your name, email and picture. We store them with your progress in the United States. By
        continuing, you accept the{" "}
        <Link href="/terms" className="underline">
          Terms
        </Link>
        . The{" "}
        <Link href="/privacy" className="underline">
          Privacy page
        </Link>{" "}
        explains how we use your data.
      </p>
      {step === "failed" && (
        <p role="alert" className="mt-2 font-bold">
          Google sign-in did not open. Please try again.
        </p>
      )}
    </form>
  );
}

