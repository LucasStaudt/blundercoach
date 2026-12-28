"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { DuelId } from "@/core/chess/duel";
import { Letters } from "@/components/road/Letters";
import type { PersonId, Talk } from "@/core/road/people";
import type { Title } from "@/core/road/titles";

interface Speaker {
  name: string;
  portrait: string;
  letters?: Title["letters"];
  /** O rating e o lugar na lista, de quem tem. */
  standing: string | null;
}

interface DialogueProps {
  person: PersonId;
  introduce: (person: PersonId) => Speaker;
  talk: Talk;
  /** Em uma conversa com mais gente, quem tem a palavra agora. */
  onSpeaker?: (person: PersonId) => void;
  /** O último botão, quando não há duelo. */
  farewell?: string;
  /** Quem já foi vencido joga de novo, em vez de lançar um desafio. */
  beaten: (duel: DuelId) => boolean;
  onAccept: (duel: DuelId) => void;
  onClose: () => void;
  onRival?: () => void;
}

/** A conversa com alguém da cidade, uma fala por vez. */
export function Dialogue({ person, introduce, talk, onSpeaker, farewell = "Bye!", beaten, onAccept, onClose, onRival }: DialogueProps) {
  const [page, setPage] = useState(0);
  const main = useRef<HTMLButtonElement>(null);
  const last = page >= talk.lines.length - 1;
  const challenge = last ? talk.challenge : undefined;
  const speaker = talk.cast?.[page] ?? person;
  const { portrait, name, letters, standing } = introduce(speaker);

  // Assim dá para seguir a conversa inteira pelo teclado.
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
  }, [page]);

  const scripted = Boolean(talk.cast);
  const announce = useEffectEvent(() => onSpeaker?.(speaker));
  useEffect(() => {
    if (scripted) announce();
  }, [scripted, page]);

  return (
    <section
      role="dialog"
      aria-label={name}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="absolute inset-x-2 bottom-2 z-10 mx-auto max-h-[90%] max-w-2xl overflow-auto rounded-md border-2 border-[#cfaa63] bg-[#211b16]/95 p-3 text-[#fff3d5] shadow-xl sm:p-5"
    >
      <div className="flex gap-3">
        <div className="size-16 shrink-0 overflow-hidden rounded-full border-2 border-[#c79546] bg-[#ac844b] sm:size-24">
          <Image unoptimized alt="" width={180} height={180} src={"/town/vale/"+portrait+".webp"}
            className="size-full origin-top scale-[1.7] object-contain object-top"/>
        </div>
        <div>
      <h2 className="font-display text-lg text-[#ffdc90]">
        <Letters letters={letters} />
        {name}
      </h2>
      {standing && <p className="mb-1 text-sm text-[#e9cf9c]">{standing}</p>}
      <p aria-live="polite" className="text-base leading-snug sm:text-xl">
        {talk.lines[page]}
      </p>
      </div></div>
      <div className="mt-3 flex flex-wrap justify-end gap-2 text-ink max-sm:[&>button]:px-2 max-sm:[&>button]:text-sm">
        {page < talk.lines.length - 2 && (talk.challenge || talk.cast || onRival) && (
          <button type="button" onClick={() => setPage(talk.lines.length - 1)} className="mr-auto min-h-11 px-2 font-bold text-paper underline">Skip</button>
        )}
        {(challenge || (last && onRival)) && (
          <button type="button" onClick={onClose} className={`${BUTTON} bg-paper hover:bg-board-light`}>
            Not now
          </button>
        )}
        <button
          ref={main}
          type="button"
          onClick={challenge ? () => onAccept(challenge) : last ? onRival ?? onClose : () => setPage(page + 1)}
          className={`${BUTTON} bg-[#ffda87] hover:bg-gold`}
        >
          {challenge ? (beaten(challenge) ? "Play again" : "Accept the duel") : last ? onRival ? "Face Victor" : farewell : "Next"}
        </button>
      </div>
    </section>
  );
}

const BUTTON = "min-h-12 border-2 border-ink px-4 font-display";
