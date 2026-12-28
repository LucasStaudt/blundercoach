import type { Climb, Scope } from "@/core/road/rankings";

const LISTS: Record<Scope, string> = { city: "City", region: "Region", country: "Country", world: "World", galaxy: "Galaxy" };

/** O que a vitória mudou no rating e nas listas. */
export function ClimbResult({ climb: { from, to, moves } }: { climb: Climb }) {
  return (
    <dl className="mt-3 border-2 border-ink bg-paper leading-tight max-md:-order-2 max-md:mt-0 max-md:mb-3">
      <Row name="Rating" from={String(from)} to={String(to)} />
      {moves.map(({ scope, before, after }) => (
        <Row key={scope} name={`${LISTS[scope]} Top 100`} from={before ? `No. ${before}` : "new"} to={`No. ${after}`} />
      ))}
    </dl>
  );
}

function Row({ name, from, to }: { name: string; from: string; to: string }) {
  return (
    <div className="flex items-center justify-between gap-2 px-3 py-1.5 not-first:border-t not-first:border-ink/25">
      <dt className="text-base">{name}</dt>
      <dd className="flex items-center gap-2 whitespace-nowrap tabular-nums">
        <span className="text-base text-ink-soft">{from}</span>
        <span className="sr-only">, now </span>
        <svg viewBox="0 0 16 12" aria-hidden="true" className="w-4 fill-ink">
          <path d="M0 4h8V0l8 6-8 6V8H0z" />
        </svg>
        <strong className="font-display text-lg font-normal">{to}</strong>
      </dd>
    </div>
  );
}
