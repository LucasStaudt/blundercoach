"use client";

import { chooseEffects, useEffects } from "./effectSettings";

/** Som ligado ou não, e quanto efeito aparece. */
export function EffectChoices() {
  const { show, sound } = useEffects();
  return (
    <div className="mt-3 flex flex-wrap gap-x-5 text-base">
      <Choice on={sound} onChange={(on) => chooseEffects({ sound: on })}>
        Sound
      </Choice>
      <Choice on={show === "full"} onChange={(on) => chooseEffects({ show: on ? "full" : "calm" })}>
        Full effects
      </Choice>
    </div>
  );
}

function Choice({ on, onChange, children }: { on: boolean; onChange: (on: boolean) => void; children: string }) {
  return (
    <label className="flex min-h-11 items-center gap-2">
      <input type="checkbox" checked={on} onChange={({ target }) => onChange(target.checked)} className="size-5 accent-lagoon" />
      {children}
    </label>
  );
}
