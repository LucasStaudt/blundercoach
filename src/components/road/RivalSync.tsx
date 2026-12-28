"use client";

import { useEffect, useMemo } from "react";
import { readNotebook, useNotebook } from "@/components/coach/notebookStore";
import { readProgress, updateProgress, useProgress } from "@/components/play/useProgress";
import { mergeRivals, summaries, withRivals } from "@/core/coach/rivalSync";

export function RivalSync() {
  const book = useNotebook();
  const rivals = useProgress()?.rivals;
  useEffect(()=>{
    if (!book || !rivals || book !== readNotebook() || rivals !== readProgress().rivals) return;
    const merged = mergeRivals(rivals,summaries(book));
    if (JSON.stringify(merged) !== JSON.stringify(rivals)) updateProgress(p=>({...p,rivals:merged}));
  },[book,rivals]);
  return null;
}

export function useRivalBook() {
  const book = useNotebook();
  const rivals = useProgress()?.rivals;
  return useMemo(()=>book && rivals ? withRivals(book,rivals) : null,[book,rivals]);
}
