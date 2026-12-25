"use client";

import { useState } from "react";
import { useProgress } from "@/components/play/useProgress";
import { chapterOf } from "@/core/road/road";
import { HeroForm } from "./HeroForm";
import { TownView } from "./TownView";
import { ageIn } from "./ages";
import { updateRoad } from "./updateRoad";

/** O Road To GM: primeiro a pessoa cria o personagem, depois anda pela cidade. */
export function RoadGame() {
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
  return <TownView road={road} hero={road.hero} onEdit={() => setEditing(true)} />;
}
