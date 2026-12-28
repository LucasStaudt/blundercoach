"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import { CHOICES, type Look } from "@/core/road/looks";
import { HAIR_PICTURES, OUTFIT_PICTURES } from "./pictures";
import type { View } from "./scene/heroStage";

const TABS = ["Skin and face", "Hair", "Outfit", "Extras"] as const;
type Tab = (typeof TABS)[number];
const VIEWS: Record<Tab, View> = { "Skin and face": "head", Hair: "head", Outfit: "body", Extras: "head" };

/** Cores não se leem em voz alta: cada uma tem um nome. */
const COLOR_NAMES: Record<Look["skin" | "hairColor" | "eyeColor" | "accent"], string> = {
  "#f9dcc4": "Porcelain", "#f2c6a0": "Light", "#e3ab83": "Peach", "#d29a68": "Golden",
  "#b87a4b": "Tan", "#94592f": "Brown", "#74442a": "Deep brown", "#553020": "Dark brown",
  "#1d1a1c": "Black", "#3a2418": "Dark brown", "#6e432a": "Brown", "#b5552a": "Ginger", "#9a3324": "Auburn", "#e0b050": "Honey blonde",
  "#efe0b4": "Pale blonde", "#aeb4b3": "Silver", "#e0452b": "Red", "#2fa877": "Green", "#3f7fc4": "Blue",
  "#4a2f1c": "Dark brown", "#8a5a2b": "Hazel", "#e08a2c": "Amber", "#3f9d70": "Green", "#4a86c0": "Blue", "#76838a": "Gray",
  "#f2b632": "Yellow", "#263a5e": "Navy", "#1b2421": "Black", "#f4ecd8": "Cream",
};
const FACE_NAMES: Record<Look["face"], string> = { bright: "Bright", smirk: "Confident", calm: "Calm", fierce: "Fierce" };
const EYEWEAR_NAMES: Record<Look["eyewear"], string> = { none: "None", round: "Round", square: "Square", shades: "Shades", star: "Stars", goggles: "Goggles" };
const DETAIL_NAMES: Record<Look["detail"], string> = { none: "None", freckles: "Freckles", plaster: "Plaster", hoops: "Hoops", hearing: "Hearing aids", mask: "Mask" };
const BUILD_NAMES: Record<Look["build"], string> = { slim: "Slim", medium: "Medium", broad: "Broad" };

const FOCUS = "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink";

interface LookEditorProps {
  look: Look;
  onChange: (look: Look) => void;
  /** A parte do corpo que a pessoa está mudando, para a câmera acompanhar. */
  onView: (view: View) => void;
}

/** Troca cada parte da aparência. */
export function LookEditor({ look, onChange, onView }: LookEditorProps) {
  const [tab, setTab] = useState<Tab>(TABS[0]);
  const change = <Part extends keyof Look>(part: Part) => ({
    part,
    value: look[part],
    onPick: (value: Look[Part]) => {
      onView(part === "build" ? "body" : VIEWS[tab]);
      onChange({ ...look, [part]: value });
    },
  });

  return (
    <div className="mt-2">
      <div role="group" aria-label="Make it yours" className="flex flex-wrap items-center gap-x-1">
        <span className="mr-2 font-bold max-sm:w-full">Make it yours</span>
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === tab}
            onClick={() => {
              setTab(name);
              onView(VIEWS[name]);
            }}
            className={`min-h-11 cursor-pointer border-b-4 px-2 text-base font-bold hover:border-gold ${name === tab ? "border-ink" : "border-transparent text-ink-soft"}`}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="mt-2 lg:h-[clamp(9rem,calc(100dvh-26.5rem),14rem)] lg:overflow-y-auto lg:pr-1">
        {tab === "Skin and face" && (
          <>
            <Colors label="Skin" {...change("skin")} />
            <Colors label="Eyes" {...change("eyeColor")} />
            <Words label="Expression" names={FACE_NAMES} {...change("face")} />
            <Words label="Build" names={BUILD_NAMES} {...change("build")} />
          </>
        )}
        {tab === "Hair" && (
          <>
            <Colors label="Color" {...change("hairColor")} />
            <Pictures label="Style" pictures={HAIR_PICTURES} {...change("hair")} />
          </>
        )}
        {tab === "Outfit" && <Pictures label="Outfit" pictures={OUTFIT_PICTURES} {...change("outfit")} />}
        {tab === "Extras" && (
          <>
            <Words label="Glasses" names={EYEWEAR_NAMES} {...change("eyewear")} />
            <Words label="Detail" names={DETAIL_NAMES} {...change("detail")} />
            <Colors label="Fabric" {...change("accent")} />
            <p className="text-base text-ink-soft">Fabric colors hats, hoods, scarves, masks and hair ties.</p>
          </>
        )}
      </div>
    </div>
  );
}

interface PickerProps<Part extends keyof Look> {
  label: string;
  part: Part;
  value: Look[Part];
  onPick: (value: Look[Part]) => void;
}

function Colors<Part extends "skin" | "hairColor" | "eyeColor" | "accent">({ label, part, value, onPick }: PickerProps<Part>) {
  return (
    <Row label={label}>
      {CHOICES[part].map((color) => (
        <label
          key={color}
          title={COLOR_NAMES[color]}
          className={`size-10 cursor-pointer border-2 border-ink hover:outline-3 hover:outline-gold has-checked:outline-4 has-checked:outline-offset-2 has-checked:outline-ink ${FOCUS}`}
          style={{ background: color }}
        >
          <Radio part={part} checked={color === value} onPick={() => onPick(color)} />
          <span className="sr-only">{COLOR_NAMES[color]}</span>
        </label>
      ))}
    </Row>
  );
}

function Words<Part extends "face" | "build" | "eyewear" | "detail">({
  label,
  part,
  value,
  onPick,
  names,
}: PickerProps<Part> & { names: Record<Look[Part], string> }) {
  return (
    <Row label={label}>
      {CHOICES[part].map((option) => (
        <label
          key={option}
          className={`grid min-h-10 cursor-pointer place-content-center border-2 border-ink px-2.5 text-base font-bold hover:bg-board-light has-checked:bg-gold ${FOCUS}`}
        >
          <Radio part={part} checked={option === value} onPick={() => onPick(option)} />
          {names[option]}
        </label>
      ))}
    </Row>
  );
}

function Pictures<Part extends "hair" | "outfit">({
  label,
  part,
  value,
  onPick,
  pictures,
}: PickerProps<Part> & { pictures: Record<Look[Part], { image: StaticImageData; label: string }> }) {
  return (
    <fieldset className="mt-2">
      <legend className="sr-only">{label}</legend>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(3.6rem,1fr))] gap-2 p-1">
        {CHOICES[part].map((option) => (
          <label
            key={option}
            title={pictures[option].label}
            className={`cursor-pointer border-2 border-ink bg-board-light hover:bg-gold has-checked:bg-gold has-checked:outline-3 has-checked:outline-ink ${FOCUS}`}
          >
            <Radio part={part} checked={option === value} onPick={() => onPick(option)} />
            <Image src={pictures[option].image} alt={pictures[option].label} sizes="80px" className="mx-auto w-full" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset className="mb-2 sm:flex sm:items-center">
      <legend className="float-left font-bold sm:w-24 sm:shrink-0">{label}</legend>
      <div className="clear-left flex flex-wrap gap-2 p-1 sm:clear-none">{children}</div>
    </fieldset>
  );
}

function Radio({ part, checked, onPick }: { part: string; checked: boolean; onPick: () => void }) {
  return <input type="radio" name={part} className="sr-only" checked={checked} onChange={onPick} />;
}
