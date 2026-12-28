import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Land, TownMap } from "@/core/road/map";
import { cellsOf, pavedCells } from "@/core/road/world";
import { createGrass, createGround, createRim, createWater } from "./ground";
import { addLand, fileOf, LAND_ART, LANDS, onPier } from "./lands";
import type { Random, Time } from "./scenery";

const path = "/town/vale/";
export async function illustration(name: string) {
  const texture = await new THREE.TextureLoader().loadAsync(path + name + ".webp");
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export async function villageArt(map: TownMap) {
  if (map.indoor) return;
  const names = ["cobbles", "jade", "ivory", "clube", "mercearia", "barraca", "poste", "banco", "placa", "mesa", ...LAND_ART[map.land]];
  return Object.fromEntries(await Promise.all(names.map(async name => [name, await illustration(fileOf(name, map.land))] as const)));
}

function gradient(glow: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const pen = canvas.getContext("2d")!;
  const g = pen.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,glow ? "#ffdc85" : "#180f08e6");
  g.addColorStop(.45,glow ? "#ffad4136" : "#19100791");
  g.addColorStop(1,glow ? "#ff8c2000" : "#16100900");
  pen.fillStyle = g;
  pen.fillRect(0,0,128,128);
  return new THREE.CanvasTexture(canvas);
}

export function footprint(texture: THREE.Texture, width: number, depth: number) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({map:texture, transparent:true, depthWrite:false, opacity:.82}));
  mesh.renderOrder = 1;
  return mesh;
}
export const shadowMap = () => gradient(false);

/** O que já está pintado em `public/town/vale`, de frente para a câmera, com a sombra no chão. */
export function cutouts(scene: THREE.Scene, color: THREE.ColorRepresentation) {
  const shade = shadowMap();
  const cover: THREE.Sprite[] = [];
  return {
    /** Com `fade`, fica transparente quando quem joga passa por trás. */
    put(map: THREE.Texture, x: number, z: number, width: number, height: number, fade = false) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, alphaTest: .12, depthWrite: false }));
      sprite.center.set(.5, 0);
      sprite.position.set(x, .051, z);
      sprite.scale.set(width, height, 1);
      sprite.renderOrder = 3;
      scene.add(sprite);
      if (width < 1.13 && !fade) return sprite;
      const shadow = footprint(shade, width * 1.38, width * .58);
      shadow.position.set(x + .07 * width, .049, z - .06 * width);
      scene.add(shadow);
      if (fade) cover.push(sprite);
      return sprite;
    },
    update(hero: THREE.Vector3) {
      for (const item of cover) {
        const p = item.position, dz = p.z - hero.z;
        const hidden = dz > .32 && dz * .67 < item.scale.y + .17 && Math.abs(p.x - hero.x) < item.scale.x * .51 + .16;
        item.material.opacity = hidden ? .28 : 1;
      }
    },
  };
}

/** Uma luz quente que se espalha no chão. */
export function pool(fire: THREE.Texture, x: number, z: number, width: number, depth: number, opacity = .49) {
  const light = footprint(fire, width, depth);
  light.material.blending = THREE.AdditiveBlending;
  light.material.opacity = opacity;
  light.position.set(x, .054, z);
  return light;
}
export const fireMap = () => gradient(true);

/** O desenho do chão, quantas casas ele cobre e a cor da luz sobre ele. */
const GROUND: Record<Land, readonly [name: string, size: number, color: string]> = {
  home: ["grass", 3.23, "#c1d3bb"],
  harbor: ["areia", 6.2, "#ffffff"],
  snow: ["neve-chao", 7, "#fffdf6"],
};

// Fine brass inlay follows the original marble joints. Merge the strips into
// one mesh so the ornament costs a single draw call on phones.
function gildSquare(scene: THREE.Scene, [left,top,right,bottom]: NonNullable<TownMap["square"]>) {
  const strips: THREE.BufferGeometry[] = [];
  const cx = (left+right)/2, cz = (top+bottom)/2;
  const strip = (x:number,z:number,length:number,width:number,angle:number) => {
    strips.push(new THREE.PlaneGeometry(length,width).rotateX(-Math.PI/2)
      .rotateY(angle).translate(x,.056,z));
  };
  for (const sign of [-1,1]) {
    for (const [inset,width] of [[.035,.045],[.125,.016]]) {
      strip(cx,cz+sign*(cz-top+.5-inset),right-left+1-2*inset,width,0);
      strip(cx+sign*(cx-left+.5-inset),cz,bottom-top+1-2*inset,width,Math.PI/2);
    }
    for (const side of [-1,1]) {
      const x=cx+sign*(cx-left+.18), z=cz+side*(cz-top+.18);
      strip(x,z,.23,.23,Math.PI/4);
      strip(cx+sign*.19,cz+side*.19,.54,.04,sign*side*Math.PI/4);
    }
  }
  const trim = new THREE.Mesh(mergeGeometries(strips),
    new THREE.MeshStandardMaterial({color:0xe6b55e,roughness:.48,metalness:.3,emissive:0x402407}));
  trim.receiveShadow = true;
  scene.add(trim);
}

export function addVale(scene: THREE.Scene, map: TownMap, art: Record<string,THREE.Texture>, time: Time, random: Random, touch: boolean, chapter = 1) {
  const fire = fireMap();
  const props = cutouts(scene, LANDS[map.land].tint);
  const mat = (name: string) => new THREE.MeshStandardMaterial({ map:art[name],roughness:1, side:THREE.DoubleSide });
  if (map.pond) {
    const [name,size,color] = GROUND[map.land];
    scene.add(createGround(map.pond,art[name],size,color),createWater(map.pond,time,art.gelo));
    if (map.land !== "harbor") scene.add(createRim(map.pond,random));
    if (map.land === "home") put("fonte",20,15.45,2.66,2.76);
  }
  // Keep UVs continuous across the stone streets. Each marble square has its own carved edge.
  const streets = new Set(map.paths.flatMap(cellsOf).map(c=>c.join()));
  const tiles: Record<string,THREE.BufferGeometry[]> = {cobbles:[],jade:[],ivory:[]};
  const square = new Set(map.square ? cellsOf(map.square).map(c=>c.join()) : []);
  // Carry roads through the forest beyond the walkable edge.
  for (let offset=1;offset<=9;offset++) {
    for (const x of [12,13]) {
      if(map.land!=="harbor") streets.add([x,-offset].join());
      streets.add([x,map.height-1+offset].join());
    }
    for (const z of [8,9]) {
      streets.add([-offset,z].join());
      streets.add([map.width-1+offset,z].join());
    }
  }
  art.cobbles.wrapS = art.cobbles.wrapT = THREE.MirroredRepeatWrapping;
  for (const key of new Set([...streets,...square])) {
    const [x,z] = key.split(",").map(Number);
    if (onPier(map,z)) continue;
    const tile = new THREE.PlaneGeometry(1,1,8,8).rotateX(-Math.PI/2);
    if (square.has(key)) {
      tile.rotateY(Math.floor(random()*4)*Math.PI/2);
      tiles[(x+z)%2 ? "ivory":"jade"].push(tile.translate(x,.042,z));
    } else {
      const uv = tile.attributes.uv;
      const pos=tile.attributes.position;
      for (let i=0;i<uv.count;i++) {
        const dx=pos.getX(i), dz=pos.getZ(i);
        const a=x+dx,b=z+dz;
        const outer = (cx:number,cz:number)=>!streets.has([cx,cz].join())&&!square.has([cx,cz].join());
        if (Math.abs(dx)===.5 && outer(x+dx*2,z)) pos.setX(i,dx+.054*Math.sin(b*9)+.032*Math.cos(b*15));
        if (Math.abs(dz)===.5 && outer(x,z+dz*2)) pos.setZ(i,dz+.047*Math.cos(a*8)+.034*Math.sin(a*13));
        uv.setXY(i,(a+.056*Math.sin(b*3))/2.65,(b+.065*Math.cos(a*2))/2.65);
      }
      tiles.cobbles.push(tile.translate(x,.016,z));
    }
  }
  for (const [key,parts] of Object.entries(tiles)) {
    if (!parts.length) continue;
    const pavement = new THREE.Mesh(mergeGeometries(parts), mat(key));
    pavement.receiveShadow = true;
    scene.add(pavement);
  }
  if (chapter >= 4 && map.square) gildSquare(scene,map.square);
  function put(name:string,x:number,z:number,width:number,height:number,fade=false) {
    return props.put(art[name],x,z,width,height,fade);
  }
  function lamp(x:number,z:number) {
    const flare = new THREE.Sprite(new THREE.SpriteMaterial({map:fire,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.78}));
    flare.position.set(x,1.98,z);
    flare.scale.setScalar(1.14);
    flare.renderOrder = 4;
    scene.add(flare,pool(fire,x,z,3.18,2.9));
  }
  for (const [name,x,z] of map.houses) {
    if (!art[name]) continue;
    const shop = name==="mercearia";
    const edge = z + (shop ? 1.46 : name==="clube" ? 1.94 : 2.46);
    put(name,x,edge,shop ? 5.1 : 7.05,shop ? 3.7 : 5.15,true);
    for (const sign of [-1,1]) scene.add(pool(fire,x+sign,edge+.13,2.8,2.6));
  }
  const sizes: Record<string,[number,number]> = {fonte:[2.05,2.12],poste:[.84,2.31],banco:[1.38,.86],placa:[.77,1.22],barraca:[2.35,2.05],mesa:[1.45,1.04]};
  for (const [key,x,z] of map.objects) {
    if (!sizes[key]) continue;
    put(key,x,z+.26,...sizes[key],true);
    if (key==="poste") lamp(x-.14,z+.26);
  }
  // Small lights gather above the water after the world championship.
  const lights = new THREE.Group();
  if (chapter >= 5) {
    const spark = new THREE.SpriteMaterial({map:fire, blending:THREE.AdditiveBlending, depthWrite:false});
    for (const x of [10,15,20]) {
      for (let i=0;i<8;i++) {
        const mote = new THREE.Sprite(spark);
        mote.position.set(x+Math.sin(i*2.4)*.95,.55+i*.17,(x===20?15:4)+Math.cos(i*2.4)*.65);
        mote.scale.setScalar(.11+.03*(i%3));
        mote.renderOrder = 4;
        lights.add(mote);
      }
    }
    scene.add(lights);
  }
  const tree = (key:string,x:number,z:number) => {
    const h = key==="arbusto" ? .84 : 3.15+random()*1.2;
    put(key,x,z+.21,h*(key==="pinheiro" ? .74 : 1.02),h,true);
  };
  for (const [key,x,z] of map.trees) tree(key,x,z);
  for (const [x,z] of map.flowerBeds.flatMap(cellsOf)) put("flores",x,z+.35,.95,.77);
  const leafy = map.land === "snow" ? "pinheiro" : "arvore";
  if (map.land !== "harbor") {
    for (const x of [-1,5,19,26]) {
      const shop = random() < .6;
      put(shop ? "mercearia" : "igreja", x+random()-.5, -2-random()*2, shop?5:6, shop?3.8:4.9);
    }
    for (let i=-3;i<map.width+3;i+=2) {
      if (Math.abs(i-12.5)>2) tree(random()<.54?leafy:"pinheiro",i,-.8-random()*2);
    }
    for (let i=0;i<map.height;i+=2.2) if (Math.abs(i-8.5)>2) {
      tree(leafy,-1.6,i);
      tree("pinheiro",map.width+.68,i);
    }
  }
  if (map.land==="home") {
    const paved = pavedCells(map);
    for (let i=0;i<130;i++) {
      const x=random()*map.width,z=random()*map.height;
      if (paved.has([Math.round(x),Math.round(z)].join())) continue;
      const w=.38+random()*.73;
      put(i%4?"arbusto":"flores",x,z,w,w*.64);
    }
  }
  const grass = map.land==="home" ? createGrass(map,time,random,touch?9:16) : null;
  if (grass) scene.add(grass);
  const move = addLand({scene,map,art,random,put,glow:fire});
  return {grass, update(hero: THREE.Vector3) {
    move(time.value);
    lights.position.y = .14*Math.sin(time.value*1.3);
    lights.position.x = .12*Math.cos(time.value*.8);
    props.update(hero);
  }};
}
