import type { ReactNode } from "react";

interface PanelProps {
  children: ReactNode;
  className?: string;
  /** Para um link levar direto a este painel. */
  id?: string;
}

export function Panel({ children, className = "", id }: PanelProps) {
  return (
    <div id={id} className={`scroll-mt-20 rounded-xl bg-paper shadow-block ${className}`}>{children}</div>
  );
}
