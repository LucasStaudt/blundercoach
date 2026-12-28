import type { Cell, TownMap } from "./map";

export function citySeed(country: string, land: TownMap["land"]) {
  let seed = 11;
  for (const char of country + "-" + land) seed = (seed * 131 + char.charCodeAt(0)) % 2147483647;
  return seed || 1;
}

export function seededRandom(seed: number) {
  let state = seed;
  return () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
}

// Each lot sits outside the reserved routes, doors and NPC positions of
// every round. Generate collision data and scenery together, never per frame.
export function district(base: TownMap, country: string): TownMap {
  if (base.indoor) return base;
  const random = seededRandom(citySeed(country, base.land));
  const paths = [...base.paths], objects = [...base.objects], trees = [...base.trees];
  const houses = [...base.houses], buildings = [...base.buildings];
  const harbor = base.land === "harbor";
  const winter = base.land === "snow";
  const avenue = 1 + Math.floor(random()*2);
  const lane = 10 + Math.floor(random()*2);
  paths.push([avenue,9,avenue,16], [avenue,lane,6,lane], [avenue,16,5,16]);
  if (!harbor) {
    // The shop and its occupied footprint move as a unit along the promenade.
    const shop = (base.plazaTables ? 4 : 5) + Math.floor(random()*2);
    const index = houses.findIndex(([name]) => name === "mercearia");
    if (index >= 0) {
      houses[index] = ["mercearia",shop,14];
      buildings[index] = [shop-2,13,shop+2,15];
      paths.push([shop,16,11,16]);
    }
    const garden = 18 + Math.floor(random()*3);
    paths.push([garden,9,garden,12], [17,12,garden,12]);
    if (winter && random() < .5) {
      houses[1] = ["mercearia",19,4];
      buildings[1] = [17,3,21,5];
      paths.push([19,6,19,7]);
    }
  }
  const lots: Cell[] = harbor
    ? [[3,11],[7,12],[10,13],[15,14],[18,15],[23,12]]
    : [[3,10],[8,12],[11,5],[14,5],[18,11],[22,12],[23,16]];
  for (const [x,z] of lots) {
    if (base.square && x >= base.square[0] && x <= base.square[2] && z >= base.square[1] && z <= base.square[3]) continue;
    if (paths.some(([a,b,c,d]) => a<=x && x<=c && b<=z && z<=d)) continue;
    const roll = random();
    if (roll < .27) objects.push(["poste",x,z]);
    else if (roll < .54) objects.push(["banco",x,z]);
    else if (roll < .84) trees.push([winter ? "pinheiro" : "arbusto",x,z]);
  }
  // A continuous loop connects the market, station and outdoor chess school.
  paths.push([26,8,39,9], [12,20,13,30], [12,25,33,26], [32,9,33,26],
    [28,7,36,12], [9,24,16,28], [29,23,36,27], [23,19,32,19], [23,9,23,19]);
  const flowers = [...base.flowerBeds];
  const stalls = random() < .5 ? [28,32,36] : [29,33,37];
  for (const x of stalls) {
    objects.push(["barraca",x,7], ["poste",x-1,7]);
  }
  objects.push(["mesa",31,10],["banco",35,11],["placa",26,9],
    ["mesa",10,26],["mesa",13,26],["mesa",16,26],["poste",9,24],["poste",16,24],
    ["banco",10,28],["banco",16,28],["poste",29,23],["poste",36,23],
    ["placa",31,24],["banco",35,26],["banco",29,26],["placa",11,20]);
  houses.push(["mercearia",30,4],["mercearia",36,4],["mercearia",6,23],
    ["mercearia",20,23],["mercearia",36,17],["mercearia",28,17]);
  for (const [x,z] of [[30,4],[36,4],[6,23],[20,23],[36,17],[28,17]]) {
    buildings.push([x-2,z-1,x+2,z+1]);
  }
  const tree = winter ? "pinheiro" : harbor ? "arbusto" : "arvore";
  for (const x of [1,4,7,18,21,24,27,38]) trees.push([tree,x,29], [tree,x,21]);
  for (const z of [2,11,14,20,24,28]) trees.push([tree,38,z], [tree,26,z]);
  if (base.land === "home") flowers.push([9,22,11,22],[14,22,16,22],[28,13,36,13],[29,28,36,28]);
  return {...base, width:40, height:31, paths, objects, trees, houses, buildings, flowerBeds:flowers,
    bunting:[...base.bunting, [[9,24],[16,24]], [[29,23],[36,23]]]};
}
