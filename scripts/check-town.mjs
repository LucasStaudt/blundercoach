import "./local-models.mjs";
import assert from "node:assert/strict";
import { Box3, MeshStandardMaterial, Scene, Texture, TextureLoader, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { readFileSync } from "node:fs";
import { resolveObjectURL } from "node:buffer";
import sharp from "sharp";
const { wardrobe, residentArt, figure } = await import("../src/components/town/scene/adventurer.ts");
const { addVale, villageArt } = await import("../src/components/town/scene/vale.ts");
const { peopleIn } = await import("../src/core/road/residents.ts");
const { loadModels } = await import("../src/components/town/scene/models.ts");
const { addHall, hallArt } = await import("../src/components/town/scene/hall.ts");
const { createView } = await import("../src/components/town/scene/view.ts");
const { mapOf } = await import("../src/core/road/map.ts");
const { CHARACTERS, CHOICES } = await import("../src/core/road/looks.ts");
const material = new MeshStandardMaterial();
// Validate model loading, texture dimensions and pose selection without a GPU.
const sizes = new Map();
TextureLoader.prototype.loadAsync = async url => {
  if (!sizes.has(url)) sizes.set(url,await sharp("public"+url).metadata());
  return new Texture(sizes.get(url));
};
const context = {
  save(){},restore(){},translate(){},rotate(){},clip(){},arc(){},quadraticCurveTo(){},scale(){},
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){},strokeRect(){},drawImage(){},
  getImageData:()=>({data:[]}),putImageData(){},beginPath(){},moveTo(){},
  lineTo(){},ellipse(){},fill(){},stroke(){},roundRect(){},closePath(){},
};
globalThis.ImageData=class { constructor(width,height){Object.assign(this,{width,height,data:[]});} };
globalThis.Path2D=class { addPath(){} moveTo(){} quadraticCurveTo(){} lineTo(){} arc(){} closePath(){} ellipse(){} roundRect(){} };
globalThis.document={createElement:()=> {
  const canvas = {getContext:()=>pen};
  const pen = {...context,canvas};
  return canvas;
}};
const looks = CHARACTERS.map(c=>c.look);
for (const [part,options] of Object.entries(CHOICES)) {
  for (const choice of options) looks.push({...looks[0],[part]:choice});
}
for (const look of looks) {
  const frames = await wardrobe(look);
  assert.equal(frames.length,6);
  for (const age of ["kid","teen","adult"]) {
    const actor = figure(frames,age,look.build);
    for(const angle of [0,Math.PI/2,-Math.PI/2,Math.PI]) {
      const sprite=actor.root.children[0];
      const side=Math.abs(angle)===Math.PI/2;
      for(const calm of [true,false]) {
        for(const sign of [1,-1]){
          actor.pose(angle,sign*Math.PI/2,true,1,false,calm);
          assert(Number.isFinite(sprite.scale.x));
          assert.equal(sprite.material.map,frames[side?3:angle===0?4:5]);
          assert.equal(sprite.material.map.repeat.x,side?Math.sign(angle):sign);
          assert.equal(sprite.position.y,0);
          assert.equal(sprite.scale.y < actor.height,!calm);
        }
        actor.pose(angle,1,false,1,false,calm);
        assert.equal(sprite.material.map,frames[side?2:angle===0?0:1]);
        assert.equal(sprite.position.y,0);
      }
    }
    actor.dispose();
  }
}
for (let chapter=1;chapter<=6;chapter++) {
  for (const place of ["town","hall"]) {
    if (place==="hall" && (chapter===1||chapter===6)) continue;
    const map = mapOf(place,chapter);
    const view=createView(map);
    for(const [w,h] of [[280,540],[382,690],[1024,720]]) {
      view.resize(w,h);
      for(const x of [0,map.width-1]) for(const z of [0,map.height-1]) {
        const walker={x,z};
        view.jumpTo(walker);
        view.follow(walker,null,.05);
        const point=view.onScreen([x,z],1);
        assert(point.x>24 && point.x<w-24 && point.y>0 && point.y<h,JSON.stringify({point,x,z,w,h}));
      }
    }
    const models = await loadModels(chapter,place,material,()=>{});
    const scene = new Scene();
    const art = await villageArt(map);
    if (art) {
      addVale(scene,map,art,{value:0},Math.random,true,chapter);
      for(const [name] of map.houses) if(!art[name]) scene.add(models.copy(name));
    } else addHall(scene,map,await hallArt(),{rows:null,font:"sans-serif",world:chapter===4});
    const residents=peopleIn(place,{won:[]},chapter);
    for(const id of ["victor",...residents.map(r=>r.id)]) {
      await new TextureLoader().loadAsync("/town/vale/"+residentArt(id,chapter)+".webp");
    }
    if (map.indoor && chapter===4) scene.add(models.copy("arena"));
    assert(Number.isFinite(new Box3().setFromObject(scene).max.y));
  }
}
console.log(looks.length*3,"sprite checks and 10 chapter scenes passed");

// Exercise the shipped skeletons, including the rival's asymmetric resting pose.
const {player}=await import("../src/components/town/scene/rig.ts");
globalThis.self=globalThis;
const localFetch=globalThis.fetch;
globalThis.fetch=async url=>String(url).startsWith("blob:")
  ? new Response(resolveObjectURL(String(url))) : localFetch(url);
globalThis.createImageBitmap=async blob=>sharp(Buffer.from(await blob.arrayBuffer())).metadata();
for(const name of ["traveler","local","victor"]){
  const bytes=new Uint8Array(readFileSync("public/town/"+name+".glb"));
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer,"");
  const pose=player(scene,name==="victor"?1:-1);
  for(let frame=-1;frame<32;frame++){
    const phase=frame*Math.PI/16;
    pose(frame/30,phase,frame<0?0:1,0);
    scene.updateMatrixWorld(true);
    for(const side of ["L","R"]){
      const elbow=scene.getObjectByName("Elbow"+side);
      const wrist=elbow.localToWorld(new Vector3(0,-22,4));
      const ankle=scene.getObjectByName("Foot"+side).getWorldPosition(new Vector3());
      assert(Number.isFinite(wrist.length()));
      if(frame===-1 && !(name==="victor" && side==="L")){
        assert(Math.abs(wrist.x)>30,name+" wrist hidden by torso");
      }
      if(frame===8 || frame===24) assert(wrist.z*ankle.z<0,name+" arm swing");
    }
  }
  console.log(name,"idle and full walk cycle passed");
}

