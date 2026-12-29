import { ActionButton } from "@/components/board/MatchPanel";
import { useModal } from "@/components/ui/useModal";
import { titleAfter, type Title } from "@/core/road/titles";
import { Letters } from "./Letters";
import styles from "./TitleCard.module.css";

/** O momento em que a pessoa ganha um título. Cobre a página até ela fechar. */
export function TitleCard({ title, hero, onClose }: { title: Title; hero: string; onClose: () => void }) {
  const modal = useModal(undefined, onClose);
  const next = titleAfter(title);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4">
      <section
        {...modal}
        aria-label={`New title: ${title.name}`}
        className="flex max-h-full w-full max-w-md flex-col overflow-hidden rounded-xl bg-paper text-center shadow-none! outline-none!"
      >
        <div className="min-h-0 overflow-y-auto">
          <div className="overflow-hidden bg-amberlight px-5 py-8">
            <p className="font-bold">Your new title</p>
            <p className={`mt-2 font-display leading-none ${title.letters ? "text-8xl" : "text-5xl"} ${styles.stamp}`}>
              {title.letters ?? title.name}
            </p>
          </div>
          <div className="p-5">
            <h2 className="font-display text-2xl leading-tight">
              <Letters letters={title.letters} />
              {hero}
              {title.letters && <span className="block text-lg">{title.name}</span>}
            </h2>
            <p className="mt-2 leading-snug">{title.text}</p>
            {next && (
              <p className="mt-3 text-base text-ink-soft">
                {title.letters ? 'Next up: the '+title.letters+' cup. Win the qualifier and all three games to earn '+next.letters+'.' : 'Next title: '+next.name+', at '+next.from+'.'}
              </p>
            )}
          </div>
        </div>
        <div className="shrink-0 border-t border-ink/10 px-5 pb-4">
          <ActionButton onClick={onClose} main>
            Shake hands
          </ActionButton>
        </div>
      </section>
    </div>
  );
}
