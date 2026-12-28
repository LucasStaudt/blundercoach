import Link from "next/link";
import { Panel } from "@/components/ui/Panel";

export interface LegalSection {
  title: string;
  text?: string;
  items?: { name: string; text: string }[];
  /** Vem depois da lista. */
  after?: string;
}

interface LegalPageProps {
  title: string;
  updated: string;
  sections: LegalSection[];
  /** A mesma página no outro idioma. */
  other: { href: "/privacy" | "/privacidade" | "/terms" | "/termos"; lang: "en" | "pt-BR"; name: string };
}

/** Uma página de termos ou de privacidade. O site é em inglês, e estas também existem em português. */
export function LegalPage({ title, updated, sections, other }: LegalPageProps) {
  return (
    <Panel className="mx-auto max-w-3xl p-5 sm:p-8">
      <div lang={other.lang === "en" ? "pt-BR" : "en"}>
        <h1 className="font-display text-3xl">{title}</h1>
        <p className="mt-1 text-base text-ink-soft">{updated}</p>
        <Link href={other.href} lang={other.lang} hrefLang={other.lang} className="inline-flex min-h-11 items-center font-bold underline">
          {other.name}
        </Link>
        {sections.map((section) => (
          <section key={section.title} className="mt-6">
            <h2 className="font-display text-xl">{section.title}</h2>
            {section.text && <p className="mt-1">{section.text}</p>}
            {section.items && (
              <ul className="mt-2 flex flex-col gap-2 border-l border-ink/10 pl-4">
                {section.items.map(({ name, text }) => (
                  <li key={name}>
                    <strong>{name}.</strong> {text}
                  </li>
                ))}
              </ul>
            )}
            {section.after && <p className="mt-2">{section.after}</p>}
          </section>
        ))}
      </div>
    </Panel>
  );
}
