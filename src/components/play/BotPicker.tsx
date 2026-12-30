import Image, { type StaticImageData } from "next/image";
import kid from "@/assets/people/kid.webp";
import penny from "@/assets/people/penny.webp";
import bishop from "@/assets/people/bishop.webp";
import blitz from "@/assets/people/speed.webp";
import master from "@/assets/people/master.webp";
import professor from "@/assets/people/theory.webp";
import nana from "@/assets/people/champion.webp";
import presto from "@/assets/people/presto.webp";
import vance from "@/assets/people/vance.webp";
import decimal from "@/assets/people/decimal.webp";
import sylvie from "@/assets/people/sylvie.webp";
import fortuna from "@/assets/people/fortuna.webp";
import { PLAY_BOTS } from "@/core/engine/playBots";
import type { Level, LevelId } from "@/core/engine/levels";
import type { Progress } from "@/core/progress/progress";
import { Marks } from "./Marks";

const portraits: Record<LevelId, StaticImageData> = {
  beginner: kid, penny, learner: bishop, blitz, casual: master, professor,
  club: nana, trapster: presto, tournament: vance, decimal, expert: sylvie, fortuna,
};
const groups = ["Rookies", "Club", "Experts"];

export function BotPicker({ level, marks, onLevel }: {
  level: Level;
  marks?: Progress["marks"];
  onLevel: (level: Level) => void;
}) {
  const earned = PLAY_BOTS.reduce((sum, bot) => sum + (marks?.[bot.id] ?? 0), 0);
  const group = Math.floor(PLAY_BOTS.findIndex(bot => bot.id === level.id) / 4);
  return <fieldset className="mt-3 min-w-0 @container">
    <legend className="flex w-full items-center justify-between gap-2 font-bold">
      Choose a bot
      <span className="text-sm text-lagoon">{earned}/{PLAY_BOTS.length * 3} pawns</span>
    </legend>
    <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-stone-100 p-1">
      {groups.map((name, index) => <button key={name} type="button" aria-pressed={group === index}
        className="min-h-10 rounded-md text-sm font-semibold aria-pressed:bg-harbor aria-pressed:text-white"
        onClick={() => {
          if (index === group) return;
          const bots = PLAY_BOTS.slice(index * 4, index * 4 + 4);
          onLevel(bots.find(bot => !marks?.[bot.id]) ?? bots[0]);
        }}>{name}</button>)}
    </div>
    <div className="mt-2 grid grid-cols-2 gap-2 @min-[360px]:grid-cols-4">
      {PLAY_BOTS.slice(group * 4, group * 4 + 4).map(bot =>
        <label key={bot.id} className="option flex min-w-0 flex-col items-center p-2 text-center">
          <input className="sr-only" type="radio" name="opponent" checked={level.id === bot.id}
            onChange={() => onLevel(bot)} />
          <span className="relative block size-12 overflow-hidden rounded-full bg-[#e3def6]">
            <Image src={portraits[bot.id]} alt="" fill sizes="56px" className="object-cover object-top" />
          </span>
          <strong className="mt-1 text-sm leading-tight">{bot.name}</strong>
          <span className="mt-auto flex flex-wrap items-center justify-center gap-x-1 text-sm tabular-nums">
            <span><span className="sr-only">Estimated rating </span>{bot.rating}</span>
            <Marks count={marks?.[bot.id]} />
          </span>
        </label>)}
    </div>
    <details className="mt-2 text-sm text-ink-soft">
      <summary className="cursor-pointer py-1 font-semibold text-lagoon">How to earn pawns</summary>
      <p className="mt-1">Win for one pawn. Without hints or takebacks, win with one or two serious mistakes for two pawns, or none for three. Your best result stays on each bot.</p>
      <p className="mt-1">Ratings estimate bot strength in Play. Campaign ratings are separate.</p>
    </details>
  </fieldset>;
}
