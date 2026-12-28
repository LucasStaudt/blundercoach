import type { ReactNode } from "react";

/**
 * A ação principal de um painel comprido, sempre à vista. No celular, fica acima da barra de baixo.
 * Precisa ser o último item de um `Panel` com `p-5`.
 */
export function StickyAction({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-17 z-1 -mx-5 -mb-5 mt-4 rounded-b-xl border-t border-ink/10 bg-paper px-5 pb-4 lg:bottom-0">
      {children}
    </div>
  );
}
