import * as THREE from "three";
import { CHARACTERS, CHOICES, type Look } from "@/core/road/looks";
export { residentArt } from "./residentArt";
import type { Age } from "../ages";
import { hands, heads, rgb } from "./heads";
import data from "./heads.json";
import { footprint, illustration, shadowMap } from "./vale";

/** O pescoço fica na sombra do queixo. */
const shaded = (color:string) => `rgb(${rgb(color).map((c,i)=>Math.round(c*[.78,.7,.67][i])).join(" ")})`;

// Both strides share the same profile. The neutral pose doubles as the passing pose.
export async function wardrobe(look: Look, walking=true) {
  const i=CHOICES.outfit.indexOf(look.outfit);
  const preset=CHARACTERS[i].look;
  const custom=Object.keys(preset).some(k=>k!=="build" && look[k as keyof Look]!==preset[k as keyof Look]);
  const count = walking ? 6 : 3;
  if (!custom) return Promise.all(Array.from({length:count}, (_, j) => illustration("cast/"+i+"-"+j)));

  const kit=["kit0-"+i,"kit1-"+i,"kit2-"+(i*2+1),"kit2-"+(i*2),"kit3-"+i,"kit3-"+(i+8)];
  const [images,[front,rear,profile],tint]=await Promise.all([
    Promise.all(kit.slice(0,count).map(illustration)),heads(look),hands(look),
  ]);
  // As mesmas medidas do elenco pronto (scripts/assemble-cast.mjs).
  const {size}=data.hair[look.hair];
  const neck=new Path2D("M7 4H32L31 29Q20 41 8 29Z");
  return images.map((image,k)=>{
    const canvas=document.createElement("canvas");
    canvas.width=352;canvas.height=344;
    const ctx=canvas.getContext("2d")!;
    const side=k===2||k===3,back=k===1||k===5;
    ctx.drawImage(image.image,0,0);
    tint(ctx,k);
    ctx.save();
    ctx.translate(156,back?82:87);
    ctx.fillStyle=shaded(look.skin);
    ctx.strokeStyle="#391f19";
    ctx.lineWidth=2;
    ctx.fill(neck);ctx.stroke(neck);
    ctx.restore();
    ctx.imageSmoothingQuality="high";
    ctx.drawImage(side?profile:back?rear:front,(side?182:176)-Math.round(size/2),(back?5:10)-(size>130?4:0),size,size);
    image.dispose();
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;
    return texture;
  });
}

export function figure(frames:THREE.Texture[],age:Age,build:Look["build"]="medium") {
  const root=new THREE.Group();
  const height={kid:1.24,teen:1.38,adult:1.5}[age];
  const width={slim:.93,medium:1,broad:1.12}[build];
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:frames[0],alphaTest:.08,depthWrite:false}));
  sprite.center.set(.5,0);
  sprite.renderOrder=3;
  const shade=footprint(shadowMap(),.96,.54);
  shade.position.y=.006;
  root.add(sprite,shade);
  function pose(angle:number,phase:number,moving:boolean,clock:number,talking=false,calm=false) {
    const side=Math.abs(Math.sin(angle))>.67;
    const back=Math.cos(angle)<0;
    const step=moving?Math.sin(phase):0;
    const swing=Math.abs(step)>.68;
    const profile=swing?3:2;
    const index=side?profile:back?(swing?5:1):(swing?4:0);
    const frame=frames[index]??frames[0];
    const flip=frames.length===1?Math.sin(angle)<-.5:side?Math.sin(angle)<0:swing&&step<0;
    // Three.js sprites derive their size from unsigned matrix column lengths.
    frame.repeat.x = flip ? -1 : 1;
    frame.offset.x = flip ? 1 : 0;
    sprite.material.map=frame;
    sprite.material.rotation=talking ? .024*Math.sin(clock*4):0;
    // Keep the contact shadow grounded as the weight shifts between feet.
    // Body rises over the planted foot, then settles as the boots spread.
    // Keep the baseline fixed so the sole never lifts off the ground.
    sprite.position.y = 0;
    const rise = calm ? 0 : moving ? -.026*step*step : talking ? .012*Math.abs(Math.sin(clock*6)) : 0;
    const image = frame.image as HTMLImageElement | HTMLCanvasElement;
    sprite.scale.set(height*width*image.width/image.height,height+rise,1);
  }
  pose(0,0,false,0);
  return {root,pose,height,dispose:()=>frames.forEach(f=>f.dispose())};
}
export type Figure = ReturnType<typeof figure>;
