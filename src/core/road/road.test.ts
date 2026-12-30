import { describe, expect, it } from "vitest";
import { DUEL_IDS, DUELS } from "../chess/duel";
import { COUNTRIES, listCountries } from "./countries";
import { CHARACTERS, CHOICES, parseLook, randomLook, type Look } from "./looks";
import { countryAt, destinations, spotOf, tripTo, WORLD_SIZE } from "./journey";
import { district } from "./district";
import { CHAIR, chairIsKept, EMPTY_CHAIR, KEPT_AGAIN, KEPT_CHAIR } from "./chapters/chair";
import { PLAZA_TABLES, CLUB_EXIT, mapOf, placeIn, TOWN, type Cell, type PlaceId } from "./map";
import { play, talkWith } from "./people";
import { returnLine } from "./encounters";
import { peopleIn, type Resident } from "./residents";
import { canPlay, chapterOf, chapterOfDuel, EMPTY_ROAD, EPILOGUE_CHAPTER, mergeRoad, nextDuel, parseRoad, ratingOf, winDuel, type Hero, type Road } from "./road";
import { STORY } from "./story";
import { titleAt } from "./titles";
import { createWorld, isBeside, pathToTalk, sameCell, talkAngle } from "./world";

const hero: Hero = { name: "Sam", look: CHARACTERS[0].look, country: "BR" };
const world = createWorld(mapOf("town", 1), peopleIn("town", EMPTY_ROAD, 1).map(({ cell }) => cell));
/** A história depois de tantos duelos vencidos. */
const roadAfter = (wins: number): Road => ({ hero, won: DUEL_IDS.slice(0, wins) });

describe("Memórias da campanha", () => {
  it("lembra a simultânea na final apenas para quem ganhou o autógrafo", () => {
    const road = roadAfter(DUEL_IDS.indexOf("sylvie"));
    const signed = winDuel(roadAfter(1), "simul");
    const reunion = talkWith("sylvie", { ...road, won: [...signed.won, ...road.won.slice(1)] }, 4);
    expect(reunion.challenge).toBe("sylvie");
    expect(reunion.lines.join(" ")).toContain("pawn I signed");
    expect(talkWith("sylvie", road, 4).lines.join(" ")).not.toContain("pawn I signed");
  });

  it("chama a pessoa pelo nome e pelo país, sem passar do tamanho da caixa", () => {
    const traveler = { ...hero, name: "W".repeat(16) };
    const named = (country: string): Road => ({ hero: { ...traveler, country }, won: DUEL_IDS.slice(0, 11) });
    expect(talkWith("kid", named("BR"), 4).lines[0]).toContain(traveler.name);
    for (const country of ["", ...COUNTRIES]) {
      const { lines } = talkWith("vance", { ...named(country), won: DUEL_IDS.slice(0, 9) }, 3);
      expect(lines[0]).toMatch(country ? /^"(?!Nation ).+ Has New Champion/ : /^"Nation Has New Champion/);
      expect(lines[0].length).toBeLessThanOrEqual(170);
    }
    for (const { road, chapter, people } of SCENES) {
      for (const { id } of people) expect(talkWith(id, road, chapter).lines.join(" ")).not.toMatch(/[{}]/);
    }
  });

  it("faz a festa na praça depois de cada torneio, com o árbitro e sem falas repetidas", () => {
    for (const chapter of [2, 3, 4]) {
      const before = peopleIn("town", roadAfter(chapter * 3 - 3), chapter).map(({ id }) => id);
      const party = peopleIn("town", roadAfter(chapter * 3), chapter).map(({ id }) => id);
      expect(party).toEqual(expect.arrayContaining(["master", "champion", "bishop", "kid"]));
      expect(party.length).toBeGreaterThan(before.length);
      const lines = party.map((id) => talkWith(id, roadAfter(chapter * 3), chapter).lines[0]);
      expect(new Set(lines).size).toBe(lines.length);
    }
  });

  it("dá ao Victor uma conversa nova em cada capítulo, até depois do final", () => {
    const first = Array.from({ length: EPILOGUE_CHAPTER }, (_, index) => talkWith("victor", roadAfter(index * 3), index + 1).lines);
    expect(new Set(first.map(([line]) => line)).size).toBe(EPILOGUE_CHAPTER);
    for (const line of [...first, talkWith("victor", roadAfter(6), 2).lines].flat()) expect(line.length).toBeLessThanOrEqual(170);
  });

  it("separa as provocações na praça das dicas no tabuleiro", () => {
    for (const id of DUEL_IDS) {
      expect(returnLine(id, "town")).not.toEqual(returnLine(id, "duel"));
      expect(returnLine(id, "town").length).toBeLessThanOrEqual(170);
    }
  });
});

interface Scene {
  road: Road;
  chapter: number;
  place: PlaceId;
  people: Resident[];
}

/** Tudo o que a pessoa pode ver do começo ao fim, com o salão ainda aberto logo depois da última rodada. */
const SCENES: Scene[] = Array.from({ length: DUEL_IDS.length + 1 }, (_, wins) => roadAfter(wins)).flatMap((road) => {
  const chapter = chapterOf(road);
  const places: [PlaceId, number][] = [["town", chapter]];
  for (const near of [chapter - 1, chapter]) {
    const justEnded = near < chapter && road.won.length % 3 === 0;
    if ((near === chapter || justEnded) && near > 0 && placeIn(near, "hall") === "hall") places.push(["hall", near]);
  }
  return places.map(([place, seen]) => ({ road, chapter: seen, place, people: peopleIn(place, road, seen) }));
});

describe("cidade", () => {
  it("mantém as sedes distintas e estáveis ao voltar", () => {
    const hosts = new Set([...destinations("BR"), ...destinations("IS")]);
    const base = mapOf("town", 3);
    const cities = new Set<string>();
    for (const host of hosts) {
      const map = district(base, host);
      expect(district(base, host)).toEqual(map);
      cities.add(JSON.stringify(map));
    }
    expect(cities.size).toBe(hosts.size);
  });

  it("deixa o campeão sair do clube, conversar e viajar em cada sede", () => {
    for (const chapter of [2, 3, 4]) {
      const road = roadAfter(chapter * 3);
      const people = peopleIn("town", road, chapter);
      const hosts = chapter === 3 ? new Set([...destinations("BR"), ...destinations("IS")]) : ["BR"];
      for (const host of hosts) {
        const map = district(mapOf("town", chapter), host);
        const street = createWorld(map, people.map(p => p.cell));
        expect(street.isFree(CLUB_EXIT)).toBe(true);
        expect(street.findPath(CLUB_EXIT, cell => sameCell(cell, map.start))).not.toBeNull();
        for (const person of people) {
          expect(pathToTalk(street, CLUB_EXIT, person.cell)).not.toBeNull();
          expect(talkWith(person.id, road, chapter).lines.length).toBeGreaterThan(0);
        }
      }
    }
  });
  it("deixa chegar perto de todo mundo a partir do início", () => {
    for (const { road, chapter, place, people } of SCENES) {
      const map = mapOf(place, chapter);
      const here = createWorld(map, people.map(({ cell }) => cell));
      expect(here.isFree(map.start)).toBe(true);
      expect(new Set(people.map(({ cell }) => cell.join())).size).toBe(people.length);
      const things = createWorld(map, []);
      for (const { id, cell } of people) {
        expect(things.isFree(cell), `${id} no capítulo ${chapter}`).toBe(true);
        const path = here.findPath(map.start, (end) => isBeside(end, cell));
        expect(path, `${id} no capítulo ${chapter}`).not.toBeNull();
      }
      for (const { cell, to, arrive } of map.doors) {
        expect(here.findPath(map.start, (end) => sameCell(end, cell))).not.toBeNull();
        // Quem chega não pode cair em cima de outra porta, nem quando o capítulo muda na saída.
        const there = mapOf(to, chapterOf(road));
        expect(createWorld(there, peopleIn(to, road, chapterOf(road)).map((person) => person.cell)).isFree(arrive)).toBe(true);
        expect(there.doors.some((door) => sameCell(door.cell, arrive))).toBe(false);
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
    expect(world.canStep([16, 8], 1, 1)).toBe(false);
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

  it("offers five reachable tables and qualifies in either order", () => {
    const map = district(mapOf("town", 1), "BR");
    const hosts = peopleIn("town", EMPTY_ROAD, 1);
    const street = createWorld(map, hosts.map(p => p.cell));
    expect(PLAZA_TABLES).toHaveLength(5);
    for (const { host, board, side } of PLAZA_TABLES) {
      expect(map.objects).toContainEqual(["mesa", ...board]);
      const person = hosts.find(p => p.id === host)!;
      expect(person.cell).toEqual([board[0] + side, board[1]]);
      expect(pathToTalk(street, map.start, person.cell)).not.toBeNull();
    }
    expect(talkWith("bishop", EMPTY_ROAD, 1).challenge).toBe("bishop");
    const first = winDuel(EMPTY_ROAD, "bishop");
    expect(talkWith("master", first, 1).challenge).toBeUndefined();
    expect(canPlay(first, "master")).toBe(false);
    expect(ratingOf(first)).toBe(ratingOf(roadAfter(1)));
    expect(canPlay(first, "simul")).toBe(true);
    const both = winDuel(winDuel(first, "simul"), "kid");
    expect(nextDuel(both)).toBe("master");
    expect(chapterOf(winDuel(both, "master"))).toBe(2);
  });

  it("keeps tournament order and permits rematches", () => {
    let road: Road = { ...EMPTY_ROAD, hero };
    for (const [index, id] of DUEL_IDS.entries()) {
      expect(nextDuel(road)).toBe(id);
      expect(DUEL_IDS.filter((duel) => canPlay(road, duel))).toEqual(DUEL_IDS.slice(0, Math.max(2, index + 1)));
      expect(talkWith(id, road, chapterOfDuel(id)).challenge).toBe(id);
      const locked = DUEL_IDS[index + 1];
      if (index > 0 && locked && chapterOfDuel(locked) === chapterOfDuel(id)) {
        expect(talkWith(locked, road, chapterOfDuel(id)).challenge).toBeUndefined();
      }
      road = winDuel(road, id);
      expect(talkWith(id, road, chapterOf(road) > EPILOGUE_CHAPTER - 1 ? EPILOGUE_CHAPTER : chapterOfDuel(id)).challenge).toBe(id);
    }
    expect(nextDuel(road)).toBeNull();
  });
});

describe("capítulos", () => {
  it("cobrem todos os duelos, na ordem, com o rival à espera", () => {
    let road: Road = { ...EMPTY_ROAD, hero };
    for (const id of DUEL_IDS) {
      const chapter = chapterOf(road);
      expect(chapter).toBe(chapterOfDuel(id));
      const places = [...new Set([placeIn(chapter, "hall"), "town" as const])];
      const found = places.flatMap((place) => peopleIn(place, road, chapter)).filter((person) => person.id === STORY[id].rival);
      expect(found, id).toHaveLength(1);
      road = winDuel(road, id);
    }
    expect(chapterOf(road)).toBe(EPILOGUE_CHAPTER);
  });

  it("dão a todos o que dizer, sem ninguém em dois lugares", () => {
    for (const { road, chapter, place, people } of SCENES) {
      for (const { id } of people) {
        const { lines } = talkWith(id, road, chapter);
        expect(lines.length, `${id} no capítulo ${chapter}`).toBeGreaterThan(0);
        // Cabe na caixa de diálogo do celular.
        for (const line of lines) expect(line.length).toBeLessThanOrEqual(170);
      }
      const elsewhere = place === "hall" && chapter === chapterOf(road) ? peopleIn("town", road, chapter) : [];
      expect(elsewhere.filter(({ id }) => people.some((person) => person.id === id))).toEqual([]);
    }
  });

  it("põem o Victor na cadeira só entre o Inspetor e o último duelo", () => {
    for (let wins = 0; wins <= DUEL_IDS.length; wins++) {
      const road = roadAfter(wins);
      const chapter = chapterOf(road);
      const kept = nextDuel(road) === "overlord";
      const seated = peopleIn("town", road, chapter).filter(({ cell }) => sameCell(cell, CHAIR)).map(({ id }) => id);
      expect(chairIsKept(road, chapter)).toBe(kept);
      expect(seated.includes("victor"), `${wins} vitórias`).toBe(kept);
    }
  });

  it("devolvem a cadeira antes de o Soberano falar, com quem quer que a conversa comece", () => {
    const road = roadAfter(DUEL_IDS.indexOf("overlord"));
    const talk = talkWith("victor", road, 6);
    expect(talkWith("overlord", road, 6)).toEqual(talk);
    expect(talk.challenge).toBe("overlord");
    expect(talk.cast).toHaveLength(talk.lines.length);
    expect([talk.cast?.[0], talk.cast?.at(-1)]).toEqual(["victor", "overlord"]);
    const arrival = play(EMPTY_CHAIR, road);
    expect(arrival.lines.at(-1)).toContain(hero.name);
    for (const line of [...arrival.lines, ...talk.lines, KEPT_AGAIN]) {
      expect(line.length).toBeLessThanOrEqual(170);
      expect(line).not.toMatch(/[{}]/);
    }
    // Quem fala tem que estar na praça.
    const present = peopleIn("town", road, 6).map(({ id }) => id);
    for (const [who] of [...EMPTY_CHAIR, ...KEPT_CHAIR]) expect(present).toContain(who);
  });

  it("levam o rating da história de 400 a 3000, com o título de Grande Mestre no caminho", () => {
    const ratings = Array.from({ length: DUEL_IDS.length + 1 }, (_, wins) => ratingOf(roadAfter(wins)));
    expect([ratings[0], ratings.at(-1)]).toEqual([400, 3000]);
    expect(ratings).toEqual([...ratings].sort((a, b) => a - b));
    expect(ratings.findIndex((rating) => rating >= 2500)).toBe(DUEL_IDS.findIndex((id) => id === "fortuna") + 1);
    expect(titleAt(ratings[10]).letters).toBe("IM");
    expect(titleAt(ratings[11]).letters).toBe("GM");
  });

  it("têm uma dica para cada jeito de perder", () => {
    for (const id of DUEL_IDS) {
      const { goal, start } = DUELS[id];
      // Sem peões, o rival não tem como coroar primeiro.
      const race = goal === "promote" ? ["no-pawns", ...(start.split(" ")[0].includes("p") ? ["outrun"] : [])] : [];
      const ways = ["mated", "held", "resigned", ...race];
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

describe("viagem", () => {
  it("sabe onde fica cada país e acha o mais perto de um toque", () => {
    for (const code of COUNTRIES) {
      const [x, y] = spotOf(code)!;
      expect(x > 0 && x < WORLD_SIZE.width && y > 0 && y < WORLD_SIZE.height, code).toBe(true);
      expect(countryAt([x, y])).toBe(code);
    }
  });

  it("offers five foreign hosts and remembers the return route", () => {
    for (const home of ["BR","IS","FI","NO","CA","DK","SE"]) {
      const options = destinations(home);
      expect(options).toHaveLength(5);
      expect(options).not.toContain(home);
      for (const host of options) {
        expect(tripTo(3,home,host)).toMatchObject({host,to:spotOf(host)});
        expect(tripTo(4,home,host)).toMatchObject({host:home,from:spotOf(host)});
      }
    }
  });

  it("fica na cidade até o título regional, depois viaja e volta para casa", () => {
    expect([1, 5, 6, 7].map((chapter) => tripTo(chapter, "BR"))).toEqual([null, null, null, null]);
    expect(tripTo(2, "BR")).toBeNull();
    expect(tripTo(2, "BR", "NO")).toBeNull();
    expect(tripTo(3, "BR")).toMatchObject({ host: "IS" });
    expect(tripTo(3, "IS")).toMatchObject({ host: "FI" });
    expect(tripTo(4, "BR")).toMatchObject({ to: spotOf("BR"), host: "BR" });
    expect(tripTo(3, "")).toBeNull();
    expect([2, 3, 4].map((chapter) => mapOf("town", chapter).land)).toEqual(["harbor", "snow", "home"]);
  });
});
