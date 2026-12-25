import type { ReactNode } from "react";
import { ActionButton } from "./MatchPanel";

interface AskBoxProps {
  children: ReactNode;
  yes: string;
  onYes: () => void;
  onNo: () => void;
}

/** Confirma, dentro do painel, algo que não dá para desfazer. */
export function AskBox({ children, yes, onYes, onNo }: AskBoxProps) {
  return (
    <div role="alertdialog" aria-label={yes} className="mt-4 border-2 border-ink bg-board-light p-3">
      <p>{children}</p>
      <div className="grid grid-cols-2 gap-3">
        <ActionButton onClick={onYes}>{yes}</ActionButton>
        <ActionButton onClick={onNo} autoFocus>
          Keep playing
        </ActionButton>
      </div>
    </div>
  );
}
