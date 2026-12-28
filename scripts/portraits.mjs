// Run before portraits.py with Node 22.18+. Read the actual Three.js rigs.
import "./local-models.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { MeshStandardMaterial } from "three";
const { loadHero } = await import("../src/components/town/scene/hero.ts");
const { CHARACTERS } = await import("../src/core/road/looks.ts");
const { personIn } = await import("../src/core/road/people.ts");
const { ageOf } = await import("../src/components/town/ages.ts");
const material = new MeshStandardMaterial();
const poses = {};
async function pose(name,look,age) {
  const actor = await loadHero(look,age,{material});
  actor.getObjectByName("hero_cabeca").rotation.y = .23;
  actor.getObjectByName("hero_bracoD").rotation.x = -.38;
  actor.getObjectByName("hero_bracoE").rotation.x = .2;
  actor.getObjectByName("hero_pernaE").rotation.y = .26;
  actor.rotation.y = -.31;
  actor.updateMatrixWorld();
  poses[name] = [];
  actor.traverse(p=>{
    if (!p.isMesh) return;
    const g=p.geometry.applyMatrix4(p.matrixWorld);
    poses[name].push([Array.from(g.attributes.position.array),Array.from(g.attributes.color.array),Array.from(g.index.array)]);
  });
}
for (const {id,look} of CHARACTERS) await pose("heroes/"+id,look,"kid");
for (const id of ["presto","penny","vance","decimal","fortuna","sylvie","victor","kid","speed","champion","theory"]) {
  const look = personIn(id,1).model;
  if (typeof look !== "string") await pose("people/"+id,look,ageOf(id, id==="victor" ? 1 : id==="speed" ? 2 : 4));
}
for(const chapter of [3,5]) await pose("people/victor"+chapter,personIn("victor",chapter).model,ageOf("victor",chapter));
mkdirSync(".next",{recursive:true});
writeFileSync(join(".next","bc-poses.json"),JSON.stringify(poses));

