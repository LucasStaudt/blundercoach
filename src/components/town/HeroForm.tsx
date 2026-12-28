"use client";

import Image from "next/image";
import { DifficultyPicker } from "@/components/road/DifficultyPicker";
import { useState, type FormEvent } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import { PieceIcon } from "@/components/board/PieceIcon";
import { Federation } from "@/components/road/ChessAtlas";
import { CountryMap } from "@/components/road/CountryMap";
import { Panel } from "@/components/ui/Panel";
import { listCountries, NO_COUNTRY } from "@/core/road/countries";
import { CHARACTERS, randomLook, sameLook } from "@/core/road/looks";
import { cleanName, MAX_NAME, type Hero } from "@/core/road/road";
import type { Age } from "./ages";
import { flagOf } from "./flag";
import { HeroPreview } from "./HeroPreview";
import { LookEditor } from "./LookEditor";

import type { View } from "./scene/heroStage";

interface HeroFormProps {
  /** O personagem que já existe, quando a pessoa quer mudar alguma coisa. */
  hero: Hero | null;
  age: Age;
  onDone: (hero: Hero) => void;
  onCancel: () => void;
}

/** Quem vai virar Grande Mestre: um personagem do elenco, do jeito que a pessoa quiser, com nome e país. */
export function HeroForm({ hero, age, onDone, onCancel }: HeroFormProps) {
  const [name, setName] = useState(hero?.name ?? "");
  const [look, setLook] = useState(hero?.look ?? CHARACTERS[0].look);
  const [country, setCountry] = useState(hero?.country ?? NO_COUNTRY);
  const [view, setView] = useState<View>("body");
  const [nameless, setNameless] = useState(false);
  const [countries] = useState(listCountries);
  const flag = flagOf(country);
  const character = CHARACTERS.find((option) => sameLook(option.look, look));

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!cleanName(name)) {
      setNameless(true);
      const field = document.getElementById("hero-nickname");
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: "center" });
      return;
    }
    onDone({ name: cleanName(name), look, country });
  }

  return (
    <Panel className="p-4 sm:p-5">
      <form onSubmit={submit} className="grid gap-x-6 gap-y-3 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <div className="contents lg:flex lg:flex-col">
          <h1 className="font-display text-2xl">Who are you going to be?</h1>
          {/* No celular, o personagem fica à vista enquanto a pessoa muda as partes dele. */}
          <div className="sticky top-0 z-2 h-[34dvh] min-h-52 bg-paper pt-2 lg:static lg:h-auto lg:min-h-80 lg:flex-1">
            <HeroPreview look={look} view={view} start={age} />
          </div>
          <p aria-live="polite" className="leading-tight lg:mt-2 lg:min-h-11">
            <strong className="block font-display font-normal">{character?.title ?? "One of a kind"}</strong>
            {character?.line ?? "Nobody else plays like this."}
          </p>
        </div>
        <div className="min-w-0">
          <fieldset>
            <legend className="float-left font-bold">Pick a character</legend>
            <button
              type="button"
              onClick={() => {
                setLook(randomLook(Math.random));
                setView("body");
              }}
              className="float-right cursor-pointer px-2 text-base font-bold underline hover:bg-gold"
            >
              Surprise me
            </button>
            <div className="clear-both grid grid-cols-4 gap-2 pt-1 sm:grid-cols-8">
              {CHARACTERS.map((option, index) => (
                <label
                  key={option.id}
                  title={option.title}
                  className="cursor-pointer border-2 border-ink bg-board-light hover:bg-gold has-checked:bg-gold has-checked:outline-3 has-checked:outline-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
                >
                  <input
                    type="radio"
                    name="character"
                    className="sr-only"
                    checked={option === character}
                    onChange={() => {
                      setLook(option.look);
                      setView("body");
                    }}
                  />
                  <Image src={"/town/vale/cast/"+index+"-0.webp"} width={352} height={344} unoptimized alt={option.title} className="mx-auto aspect-[4/5] w-full object-cover" />
                </label>
              ))}
            </div>
          </fieldset>
          <LookEditor look={look} onChange={setLook} onView={setView} />
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="font-bold">Your name</span>{" "}
              <span aria-live="polite" id="hero-name-note" className={`text-base ${nameless ? "font-bold" : "text-ink-soft"}`}>
                {nameless ? "Type a name to continue." : "(a nickname is fine)"}
              </span>
              <input
                id="hero-nickname"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setNameless(false);
                }}
                maxLength={MAX_NAME}
                aria-invalid={nameless}
                aria-describedby="hero-name-note"
                autoComplete="off"
                className="mt-1 block min-h-12 w-full border-2 border-ink px-3"
              />
            </label>
            <div className="flex items-end gap-2">
              <label className="block min-w-0 flex-1">
                <span className="font-bold">The country you play for</span>
                <select
                  value={country}
                  onChange={(event) => setCountry(event.target.value)}
                  className="mt-1 block min-h-12 w-full border-2 border-ink bg-paper px-3"
                >
                  <option value={NO_COUNTRY}>No country</option>
                  {countries.map(({ code, name: label }) => (
                    <option key={code} value={code}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              {flag ? (
                // eslint-disable-next-line @next/next/no-img-element -- o SVG já vem pronto em public
                <img src={flag} alt="" className="h-12 w-16 shrink-0 border-2 border-ink object-cover" />
              ) : (
                <span className="grid h-12 w-16 shrink-0 place-items-center border-2 border-ink bg-gold">
                  <PieceIcon piece="p" className="size-9" />
                </span>
              )}
            </div>
          </div>
          <CountryMap country={country} onChoose={setCountry} />
          <p className="mt-1 text-base text-ink-soft">Touch the map to pick a country. Your story starts in its capital.</p>
          <Federation country={country}/>
          {!hero && <DifficultyPicker />}
          <div className="sticky bottom-17 z-3 -mx-4 -mb-4 mt-4 border-t-2 border-ink bg-paper px-4 pb-4 sm:-mx-5 sm:-mb-5 sm:px-5 lg:static lg:mx-0 lg:mt-0 lg:mb-0 lg:border-0 lg:p-0">
            <div className={hero ? "grid grid-cols-2 gap-3" : ""}>
              {hero && <ActionButton onClick={onCancel}>Cancel</ActionButton>}
              <ActionButton type="submit" main>
                {hero ? "Save" : "Enter the town"}
              </ActionButton>
            </div>
          </div>
        </div>
      </form>
    </Panel>
  );
}
