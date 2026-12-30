import * as THREE from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { personIn, type PersonId } from "@/core/road/people";
import type { Look } from "@/core/road/looks";
import type { Resident } from "@/core/road/residents";
import { seasonOf, peakOf, replayOf, type Road } from "@/core/road/road";
import { TITLES, titleAt } from "@/core/road/titles";
import { ageOf, type Age } from "../ages";
import { figure, residentArt, type Figure } from "./adventurer";
import { illustration } from "./vale";
import { player } from "./rig";

const dyes = ["#439da5","#bb5436","#8655ae","#324c85","#ba842f","#557748","#893350","#55362a"];
const elders = ["master","theory","champion","philidor","anderssen"];
const hats = ["bishop","vendor","penny","presto","carl","philidor","tom"];

function accessory(parent: THREE.Object3D, geometry: THREE.BufferGeometry, color: string, x:number,y:number,z:number) {
  const piece = new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,roughness:.84}));
  parent.add(piece);
  piece.position.set(x,y,z);
  return piece;
}

// Tint cloth and hair in bind space, leaving the painted face and boots intact.
function costume(model: THREE.Object3D, color: string, hair?: string, skin?:string) {
  model.traverse(part=>{
    if (!(part instanceof THREE.SkinnedMesh)) return;
    if (!hair && part.material.name !== "Paint") return;
    const edge = part.material.onBeforeCompile;
    const mat: THREE.MeshStandardMaterial = part.material = part.material.clone();
    mat.customProgramCacheKey = () => "town-dye";
    mat.onBeforeCompile = (shader,renderer) => {
      edge.call(mat,shader,renderer);
      shader.uniforms.cloak = {value:new THREE.Color(color)};
      shader.uniforms.locks = {value:new THREE.Color(hair ?? "#ffffff")};
      shader.uniforms.skinTone = {value:new THREE.Color(skin ?? "#ffffff")};
      shader.vertexShader = "varying vec3 bindPoint;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nbindPoint=position;");
      shader.fragmentShader = "varying vec3 bindPoint; uniform vec3 cloak,locks,skinTone;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
        #include <map_fragment>
        float h=bindPoint.y;
        vec3 c=diffuseColor.rgb;
        float value=max(c.r,max(c.g,c.b));
        if(h>130.0) {
          if(h>167.0 || bindPoint.z<0.0 || (h>153.0 && value<0.16 && abs(bindPoint.x)>17.0))
            diffuseColor.rgb=mix(c,locks*(0.27+value*1.7),float(locks.g<0.99));
          else diffuseColor.rgb*=skinTone;
        } else if (abs(bindPoint.x)>24.0 && h>55.0 && h<73.0 && bindPoint.z>-3.0) {
          diffuseColor.rgb *= skinTone;
        } else if(h>52.0 && (bindPoint.z < -9.0 || c.g>c.r*1.03 || c.r>c.g*1.8 || c.b>c.r*1.1)) {
          diffuseColor.rgb=mix(c,cloak*(value*2.1+0.05),0.9);
        }
      `);
    };
  });
}

export function regalia(model:THREE.Group,road:Road,look:Look) {
  const skin = new THREE.Color(look.skin);
  // The portrait already has the default complexion painted into the texture.
  const base = new THREE.Color("#e3ab83");
  const tint = new THREE.Color(skin.r/base.r,skin.g/base.g,skin.b/base.b);
  model.traverse(part=>{
    if (!(part instanceof THREE.SkinnedMesh)) return;
    const mat:THREE.MeshStandardMaterial = part.material;
    if (mat.name==="Hair" || mat.name==="Locks") {
      mat.color.set(look.hairColor).multiplyScalar(mat.name==="Locks" ? 1.55 : .9);
    }
    if (mat.name==="Warm skin") mat.color.copy(skin);
    if (mat.name==="Portrait") mat.color.copy(tint);
  });
  const veteran = replayOf(road)?.active;
  const rank = veteran ? 7 : TITLES.indexOf(titleAt(peakOf(road)));
  if (rank<2 && look.accent!=="#2fa877") costume(model,look.accent);
  const saffron=seasonOf(road).equipped.includes("coat");
  if (saffron) costume(model,"#ecac3a");
  if (!rank) return;
  const chest = model.getObjectByName("Chest")!;
  const metal = rank<2?"#c17746":rank<4?"#cadfe5":"#ffcf53";
  if(rank>=2 && !saffron) costume(model,["","","#285481","#387062","#814431","#483697","#1d496b","#83263f"][rank]);
  const badge = new THREE.Shape();
  const points = veteran ? 5 : rank+3;
  for(let i=0;i<points*2;i++){
    const a=i*Math.PI/points, r=i%2 ? 3 : 6;
    if(i===0) badge.moveTo(0,r); else badge.lineTo(Math.sin(a)*r,Math.cos(a)*r);
  }
  badge.closePath();
  accessory(chest,new THREE.ExtrudeGeometry(badge,{depth:1,bevelThickness:.45,bevelSize:.35}),metal,-16,24,22);
  for(let i=0;i<rank-3;i++) accessory(chest,new THREE.TorusGeometry(1.45,.65,5,10),metal,-20+i*4,17,22);
}

function inhabitant(model:THREE.Group,id:PersonId,chapter:number,age:Age):Figure {
  const look = personIn(id,chapter).model;
  const index = Array.from(id).reduce((n,c)=>n*31+c.charCodeAt(0),0)%dyes.length;
  const height = {kid:1.03,teen:1.19,adult:1.28}[age];
  const root = new THREE.Group();
  root.add(model);
  model.scale.setScalar(height/(.74*191));
  model.scale.x *= typeof look==="string" ? (elders.includes(id)?1.09:1) : {slim:.92,medium:1,broad:1.1}[look.build];
  const pose = player(model,id==="victor" || id==="speed" || id==="presto" ? 1:-1);
  const head = model.getObjectByName("Head")!;
  const arm = model.getObjectByName("ArmR")!;
  const color = dyes[index];
  if(id!=="victor") {
    const hair = elders.includes(id)?"#c9bfb1":typeof look==="string"?["#583629","#a5572a","#31262b"][index%3]:look.hairColor;
    costume(model,color,hair,typeof look==="string"?"#fff3e5":look.skin);
    if(hats.includes(id)){
      const tall = id==="presto" || id==="bishop";
      accessory(head,new THREE.CylinderGeometry(tall?21:14,28,tall?27:16,24),color,0,tall?57:51,-1);
      accessory(head,new THREE.CylinderGeometry(34,35,2,32),"#563526",0,45,0);
      accessory(head,new THREE.CylinderGeometry(28,29,3,24),"#dbac54",0,48,0);
    }
    if(elders.includes(id) || id==="decimal"){
      for(const x of [-10,10]) accessory(head,new THREE.TorusGeometry(8,.95,6,24),"#533520",x,20,21);
      accessory(head,new THREE.CylinderGeometry(.8,.8,5,8),"#533520",0,20,21).rotation.z=Math.PI/2;
    }
    if(id==="kid" || id==="champion" || id==="sylvie"){
      for(const x of id==="kid"?[-22,22]:[0]){
        accessory(head,new THREE.SphereGeometry(13,16,12),hair,x,45,-19);
        accessory(head,new THREE.TorusGeometry(11,2,6,20),color,x,43,-14);
      }
    }
  }
  let yaw:number|undefined;
  return {root,height,dispose(){},pose(angle,phase,moving,time,talking){
    yaw ??= angle;
    yaw += Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw))*.3;
    const clock = time*(.82+index*.05)+index;
    pose(clock,phase*2,moving?1:0,yaw);
    if(!moving){
      head.rotation.x += elders.includes(id)?.14:0;
      head.rotation.z += talking ? .08*Math.sin(time*5) : (index-4)*.014;
      if(talking) arm.rotation.x -= .33+.18*Math.sin(time*4);
    }
  }};
}

export async function loadCast(residents: (Resident & {stop?:string})[],chapter:number,model:boolean) {
  if(model) {
    const loader = new GLTFLoader();
    const [local,victor] = await Promise.all(["local","victor"].map(name=>loader.loadAsync("/town/"+name+".glb?v=club4")));
    return residents.map(({id,stop})=>{
      const base = ["victor","presto","speed","decimal","sylvie","gwen","overlord","tom","kit"].includes(id)?victor:local;
      return inhabitant(clone(base.scene) as THREE.Group,id,chapter,stop?"adult":ageOf(id,chapter));
    });
  }
  return Promise.all(residents.map(async ({id,stop})=>figure([await illustration(residentArt(id,chapter))],stop?"adult":ageOf(id,chapter))));
}
