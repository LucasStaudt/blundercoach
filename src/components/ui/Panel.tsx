import type { ReactNode } from "react";

interface PanelProps {
  children: ReactNode;
  className?: string;
}

/** Painel branco de contorno grosso, a forma básica do site. */
export function Panel({ children, className = "" }: PanelProps) {
  return (
    <div className={`border-4 border-ink bg-paper shadow-block ${className}`}>{children}</div>
  );
}
