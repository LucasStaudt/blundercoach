"use client";

import { useState } from "react";
import { useProgress } from "@/components/play/useProgress";
import { difficultyOf, chapterOf } from "@/core/road/road";
import { hasTravelPass } from "@/core/road/tournament";
import { HeroForm } from "./HeroForm";
import { TownView } from "./TownView";
import { ageIn } from "./ages";
import { updateRoad } from "./updateRoad";

/** O Road To GM: primeiro a pessoa cria o personagem, depois anda pela cidade. */
export function RoadGame({visit}:{visit?:string}) {
  const progress = useProgress();
  const [editing, setEditing] = useState(false);
  if (!progress) return <div className="h-[36rem]" />;
  const { road } = progress;
  if (!road.hero || editing) {
    return (
      <HeroForm
        hero={road.hero}
        age={ageIn(chapterOf(road))}
        onDone={(hero) => {
          updateRoad((current) => ({ ...current, hero }));
          setEditing(false);
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }
  const destination = hasTravelPass(road) ? visit : undefined;
  return <TownView visit={destination} key={JSON.stringify(road.replays?.[difficultyOf(road)]?.switched)+difficultyOf(road)+(destination ?? "")} road={road} hero={road.hero} onEdit={() => setEditing(true)} />;
}
