import { describe, expect, it } from "vitest";
import { DUEL_IDS, DUELS } from "../chess/duel";
import { COUNTRIES, listCountries } from "./countries";
import { CHARACTERS, CHOICES, parseLook, randomLook, type Look } from "./looks";
import { mapOf, TOWN, type Cell } from "./map";
import { peopleIn, talkWith } from "./people";
import { canPlay, chapterOf, CHAPTERS, EMPTY_ROAD, mergeRoad, nextDuel, parseRoad, winDuel, type Hero, type Road } from "./road";
import { STORY } from "./story";
import { createWorld, isBeside, pathToTalk, sameCell, talkAngle } from "./world";

const hero: Hero = { name: "Sam", look: CHARACTERS[0].look, country: "BR" };
const world = createWorld(TOWN, peopleIn("town", EMPTY_ROAD).map(({ cell }) => cell));
/** A história depois de tantos duelos vencidos. */
const roadAfter = (wins: number): Road => ({ hero, won: DUEL_IDS.slice(0, wins) });

describe("cidade", () => {
  it("deixa chegar perto de todo mundo a partir do início", () => {
    for (const wins of [0, 1, 2, 3, 4, 5, 6]) {
      const road = roadAfter(wins);
      const chapter = chapterOf(road);
      for (const place of chapter < 2 ? (["town"] as const) : (["town", "hall"] as const)) {
        const map = mapOf(place, chapter);
        const people = peopleIn(place, road);
        const here = createWorld(map, people.map(({ cell }) => cell));
        expect(here.isFree(map.start)).toBe(true);
        for (const { cell } of people) {
          const path = pathToTalk(here, map.start, cell);
          expect(path && isBeside(path.at(-1)!, cell)).toBe(true);
        }
        for (const { cell, to, arrive } of map.doors) {
          expect(here.findPath(map.start, (end) => sameCell(end, cell))).not.toBeNull();
          // Quem chega não pode cair em cima de outra porta.
          const there = mapOf(to, chapter);
          expect(createWorld(there, peopleIn(to, road).map((person) => person.cell)).isFree(arrive)).toBe(true);
          expect(there.doors.some((door) => sameCell(door.cell, arrive))).toBe(false);
        }
      }
    }
  });

  it("para na primeira casa ao lado de alguém, sem dar a volta", () => {
    expect(pathToTalk(world, [13, 16], [12, 14])).toHaveLength(1);
    expect(pathToTalk(world, [13, 15], [12, 14])).toEqual([]);
  });

  it("gira a câmera só quando um tapa o outro", () => {
    expect(talkAngle([4, 5], [5, 5], 0.6)).toBeCloseTo(0);
    expect(talkAngle([5, 6], [5, 5], 0.6)).toBe(0.6);
    expect(talkAngle([4, 6], [5, 5], 0.6)).toBe(0.6);
    expect(talkAngle([6, 6], [5, 5], 0.6)).toBe(-0.6);
  });

  it("anda na diagonal sem cortar quina nem atravessar nada", () => {
    const path = world.findPath([0, 8], (cell) => sameCell(cell, [25, 9]))!;
    const all: Cell[] = [[0, 8], ...path];
    for (const [index, cell] of path.entries()) {
      const [x, z] = all[index];
      expect(world.canStep([x, z], cell[0] - x, cell[1] - z)).toBe(true);
    }
    // O bispo fica em [19, 8]: dali para a diagonal não dá para passar raspando.
    expect(world.canStep([18, 8], 1, 1)).toBe(false);
  });

  it("não acha caminho para dentro de uma casa nem para fora do mapa", () => {
    expect(world.findPath(TOWN.start, (cell) => sameCell(cell, [4, 4]))).toBeNull();
    expect(world.isFree([-1, 8])).toBe(false);
  });
});

describe("progresso do Road To GM", () => {
  it("guarda cada vitória uma vez e junta dois aparelhos", () => {
    const won = winDuel({ hero, won: [] }, "bishop");
    expect(winDuel(won, "bishop")).toBe(won);
    expect(mergeRoad(EMPTY_ROAD, won)).toEqual(won);
    expect(mergeRoad(won, EMPTY_ROAD)).toEqual(won);
  });

  it("não confia no que está salvo", () => {
    expect(parseRoad(undefined)).toEqual(EMPTY_ROAD);
    expect(parseRoad({ hero: { ...hero, look: "dragon" }, won: ["dragon", "bishop"] })).toEqual({ hero: null, won: ["bishop"] });
    expect(parseRoad({ hero: { ...hero, name: `  ${"a".repeat(40)}`, country: "XX" } }).hero).toEqual({ ...hero, name: "a".repeat(16), country: "" });
  });

  it("libera um duelo por vez, na ordem, e deixa repetir", () => {
    let road: Road = { ...EMPTY_ROAD, hero };
    for (const [index, id] of DUEL_IDS.entries()) {
      expect(nextDuel(road)).toBe(id);
      expect(DUEL_IDS.filter((duel) => canPlay(road, duel))).toEqual(DUEL_IDS.slice(0, index + 1));
      // A conversa com o rival só oferece o duelo quando ele está liberado.
      expect(talkWith(id, road).challenge).toBe(id);
      const locked = DUEL_IDS[index + 1];
      // O rival do capítulo seguinte ainda nem chegou à cidade.
      const here = [...peopleIn("town", road), ...(chapterOf(road) > 1 ? peopleIn("hall", road) : [])];
      if (here.some((person) => person.id === locked)) expect(talkWith(locked, road).challenge).toBeUndefined();
      road = winDuel(road, id);
      expect(talkWith(id, road).challenge).toBe(id);
    }
    expect(nextDuel(road)).toBeNull();
  });
});

describe("capítulos", () => {
  it("cobrem todos os duelos, na ordem, com o rival à espera", () => {
    expect(CHAPTERS.flat()).toEqual(DUEL_IDS);
    let road: Road = { ...EMPTY_ROAD, hero };
    for (const id of DUEL_IDS) {
      expect(CHAPTERS[chapterOf(road) - 1]).toContain(id);
      const place = chapterOf(road) > 1 ? "hall" : "town";
      expect(peopleIn(place, road).map((person) => person.id)).toContain(STORY[id].rival);
      road = winDuel(road, id);
    }
    expect(chapterOf(road)).toBe(CHAPTERS.length);
  });

  it("têm uma dica para cada jeito de perder", () => {
    for (const id of DUEL_IDS) {
      const ways = ["mated", "held", "resigned", ...(DUELS[id].goal === "promote" ? ["outrun", "no-pawns"] : [])];
      expect(Object.keys(STORY[id].tips).sort()).toEqual(ways.sort());
    }
  });
});

describe("aparência", () => {
  it("tem um personagem para cada roupa, só com partes que existem", () => {
    expect(CHARACTERS.map(({ id }) => id)).toEqual(CHOICES.outfit);
    for (const { id, look } of CHARACTERS) {
      expect(look.outfit).toBe(id);
      expect(parseLook(look)).toEqual(look);
    }
  });

  it("mantém quem escolheu uma das quatro primeiras aparências", () => {
    for (const old of ["messy", "puffs", "bun", "neat"]) {
      const look = parseLook(old);
      expect(look).not.toBeNull();
      // Nenhuma parte mudou ao passar pela leitura: todas existem.
      expect(parseLook(look)).toEqual(look);
    }
  });

  it("troca só a parte desconhecida", () => {
    const { look } = CHARACTERS[1];
    expect(parseLook({ ...look, hair: "bun", skin: "#123456" })).toEqual({ ...look, hair: "bun" });
    for (const broken of ["dragon", "constructor", null, 7, {}, { outfit: "dragon" }]) expect(parseLook(broken)).toBeNull();
  });

  it("sorteia misturas válidas", () => {
    for (const random of [0, 0.5, 0.999]) {
      const look: Look = randomLook(() => random);
      expect(parseLook(look)).toEqual(look);
    }
  });
});

describe("países", () => {
  it("tem os 193 da ONU, todos com nome", () => {
    expect(new Set(COUNTRIES).size).toBe(193);
    expect(listCountries().every(({ code, name }) => name !== code)).toBe(true);
  });
});
