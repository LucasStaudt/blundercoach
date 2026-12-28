"use client";

import Script from "next/script";
import { useEffect, useRef, useSyncExternalStore } from "react";

const slots = {
  sidebar: process.env.NEXT_PUBLIC_ADSENSE_SIDEBAR,
  footer: process.env.NEXT_PUBLIC_ADSENSE_FOOTER,
  "post-game": process.env.NEXT_PUBLIC_ADSENSE_POST_GAME,
};
export type AdPlacement = keyof typeof slots;
const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
const valid = (id?: string) => !!id && /^\d{10}$/.test(id);
const enabled = process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true" &&
  /^ca-pub-\d{16}$/.test(client ?? "") && Object.values(slots).some(valid);
const sizes = {
  sidebar: "hidden h-64 lg:flex",
  footer: "flex h-24",
  "post-game": "flex h-64",
};

// No script, preconnect or ad request until the visitor explicitly opts in.
// This per-tab choice is an extra gate, independent of the publisher's CMP.
const key = "blundercoach.ads-choice";
function subscribe(callback: () => void) {
  window.addEventListener(key,callback);
  return () => window.removeEventListener(key,callback);
}
function choice() {
  try { return sessionStorage.getItem(key); } catch { return null; }
}
function useChoice() {
  return useSyncExternalStore(subscribe, choice, () => null);
}
export function AdPreferences() {
  const current = useChoice();
  if (!enabled || process.env.NODE_ENV !== "production") return null;
  function choose(next: string) {
    try { sessionStorage.setItem(key,next); } catch { return; }
    window.dispatchEvent(new Event(key));
    if (current === "yes" && next !== "yes") location.reload();
  }
  return <details open={!current} className="max-w-xl text-base">
    <summary className="font-bold">Optional ads</summary>
    <p>Adults may opt in to Google AdSense for this tab. Google may use cookies, your IP and device information to deliver and measure ads. You can play either way. Turning ads off reloads the page.</p>
    <div className="mt-2 flex flex-wrap gap-2">
      <button className="border-2 px-3 py-2" aria-pressed={current==="no"} onClick={()=>choose("no")}>No ads</button>
      <button className="border-2 px-3 py-2" aria-pressed={current==="yes"} onClick={()=>choose("yes")}>I’m 18+ and agree</button>
    </div>
  </details>;
}

type AdWindow = Window & { adsbygoogle?: object[] };

function DisplayUnit({ slot, placement }: { slot: string; placement: AdPlacement }) {
  const unit = useRef<HTMLModElement>(null);
  useEffect(()=>{
    const element = unit.current;
    if (!element) return;
    const observer = new ResizeObserver(()=>{
      if (element.offsetWidth < 120 || element.dataset.requested || element.dataset.adsbygoogleStatus) return;
      element.dataset.requested = "1";
      observer.disconnect();
      try { ((window as AdWindow).adsbygoogle ??= []).push({}); }
      catch { element.hidden = true; }
    });
    observer.observe(element);
    return ()=>observer.disconnect();
  },[]);
  return <>
    <Script id="bc-display" strategy="lazyOnload" crossOrigin="anonymous"
      src={"https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client="+client}/>
    <ins ref={unit} className="adsbygoogle" style={{ display:"block",width:"100%",height:placement==="footer"?90:250 }}
      data-ad-client={client} data-ad-slot={slot}/>
  </>;
}

export function AdSlot({ placement }: { placement: AdPlacement }) {
  const consent = useChoice();
  const slot = slots[placement];
  const preview = process.env.NODE_ENV !== "production";
  if (!preview && (!enabled || !valid(slot) || consent !== "yes")) return null;
  return <aside aria-label="Advertisement" data-ad-placement={placement}
    className={sizes[placement]+" w-full items-center justify-center text-center text-sm text-ink-soft "+(preview?"border-2 border-dashed border-ink/40":"")}>
    {preview ? "Ad: "+placement : <DisplayUnit slot={slot!} placement={placement}/>}
  </aside>;
}
