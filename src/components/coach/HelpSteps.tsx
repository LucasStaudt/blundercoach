import { ActionButton } from "@/components/board/MatchPanel";

interface HelpStepsProps {
  /** Quantas dicas a pessoa já pediu: a primeira diz o que procurar, a segunda aponta a peça. */
  hints: number;
  onHint: () => void;
  onShow: () => void;
  /** O que a ajuda custa. Aparece antes de a pessoa usar. */
  cost: string;
  helped: boolean;
}

export const MAX_HINTS = 2;

/** A ajuda do treinador, em passos, para ainda sobrar o que pensar. */
export function HelpSteps({ hints, onHint, onShow, cost, helped }: HelpStepsProps) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2 text-base whitespace-nowrap">
        <ActionButton onClick={onHint} disabled={hints >= MAX_HINTS}>
          {hints === 0 ? "Hint" : "Which piece?"}
        </ActionButton>
        <ActionButton onClick={onShow}>Show best move</ActionButton>
      </div>
      {!helped && cost && <p className="mt-2 text-base text-ink-soft">{cost}</p>}
    </>
  );
}
