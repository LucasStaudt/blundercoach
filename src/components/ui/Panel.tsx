import type { ReactNode } from "react";

interface PanelProps {
  children: ReactNode;
  className?: string;
  /** Para um link levar direto a este painel. */
  id?: string;
}

/** Painel branco de contorno grosso, a forma básica do site. */
export function Panel({ children, className = "", id }: PanelProps) {
  return (
    <div id={id} className={`scroll-mt-20 border-4 border-ink bg-paper shadow-block ${className}`}>{children}</div>
  );
}
