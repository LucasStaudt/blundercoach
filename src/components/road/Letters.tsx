import { TITLES, type Title } from "@/core/road/titles";

/** As letras do título, na frente do nome. Quem ainda não tem fica só com o nome. */
export function Letters({ letters }: { letters?: Title["letters"] }) {
  if (!letters) return null;
  return (
    <abbr
      title={TITLES.find((title) => title.letters === letters)?.name}
      className="mr-1.5 inline-block border-2 border-ink bg-gold px-1 font-display text-ink text-[0.8em] leading-tight font-normal no-underline"
    >
      {letters}
    </abbr>
  );
}
