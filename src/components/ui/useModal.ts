import { useEffect, useRef, type KeyboardEvent } from "react";

/**
 * Um cartão que cobre a cena: ganha o foco a cada `page` e não deixa o Tab fugir para o que está
 * atrás. `onEscape` fecha com a tecla Esc.
 */
export function useModal(page?: unknown, onEscape?: () => void) {
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    box.current?.focus({ preventScroll: true });
  }, [page]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") return onEscape?.();
    if (event.key !== "Tab") return;
    const stops = [...box.current!.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), [tabindex="0"]')];
    const edge = event.shiftKey ? stops[0] : stops.at(-1);
    // O foco no próprio cartão conta como estar antes da primeira parada.
    if (document.activeElement !== edge && !(event.shiftKey && document.activeElement === box.current)) return;
    event.preventDefault();
    (event.shiftKey ? stops.at(-1) : stops[0])?.focus();
  }

  return { ref: box, role: "dialog", "aria-modal": true, tabIndex: -1, onKeyDown } as const;
}
