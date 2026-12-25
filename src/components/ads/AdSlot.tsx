export type AdPlacement = "sidebar" | "footer" | "post-game";

interface AdSlotProps {
  placement: AdPlacement;
}

const PLACEMENTS: Record<AdPlacement, { label: string; className: string }> = {
  // Só no desktop: no celular a barra lateral ficaria colada aos controles.
  sidebar: { label: "sidebar", className: "hidden h-64 w-full lg:flex" },
  footer: { label: "footer", className: "flex h-24 w-full" },
  "post-game": { label: "after the game", className: "flex h-64 w-full" },
};

/**
 * Espaço reservado para anúncios. Nunca use dentro da área do tabuleiro
 * ou ao lado dos botões de jogada.
 *
 * Em produção não renderiza nada até a integração com o AdSense, que
 * dependerá do consentimento de cookies.
 */
export function AdSlot({ placement }: AdSlotProps) {
  if (process.env.NODE_ENV === "production") return null;

  const { label, className } = PLACEMENTS[placement];

  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={placement}
      className={`${className} items-center justify-center border-2 border-dashed border-ink/40 px-4 text-center text-sm text-ink-soft`}
    >
      Ad: {label}
    </aside>
  );
}
