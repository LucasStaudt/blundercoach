import { TITLES, type Title } from "@/core/road/titles";

/** As letras do título, na frente do nome. Quem ainda não tem fica só com o nome. */
export function Letters({ letters }: { letters?: Title["letters"] }) {
  if (!letters) return null;
  return (
    <abbr
      title={TITLES.find((title) => title.letters === letters)?.name}
      className="mr-1.5 inline-block rounded bg-[#a64038] px-1 py-0.5 text-[0.75em] leading-tight font-bold text-white no-underline"
    >
      {letters}
    </abbr>
  );
}
