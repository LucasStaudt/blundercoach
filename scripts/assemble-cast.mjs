// Package the three view atlases with the game's seven existing poses.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const dest = "public/town/vale/cast";
await mkdir(dest,{recursive:true});
const bodies = ["kit0-", "kit1-", "kit2-", "kit2-", "kit3-", "kit3-", "passing"];
const view = [0,1,2,2,0,1,2];
const skin = ["#c37b51","#da966e","#df9969","#bd7049","#86482d","#ce8152","#784025","#dc9664"];
for(let i=0;i<8;i++){
  const file = !i ? "local-heads" : i<5 ? "guild-heads-a" : "guild-heads-b";
  const row = i ? (i-1)%4 : 0;
  const source = sharp("public/town/"+file+".webp");
  const {width} = await source.metadata();
  const cell=width/3;
  const frames=[i,i,2*i+1,2*i,i,i+8,i];
  for(const [j,body] of bodies.entries()){
    const side=view[j]===2, back=view[j]===1;
    const size = i ? 122 : 137;
    const head=await source.clone().extract({left:view[j]*cell,top:row*cell,width:cell,height:cell})
      .resize(size,size).png().toBuffer();
    const neck=Buffer.from(`<svg width="40" height="44"><path d="M7 4H32L31 29Q20 41 8 29Z" stroke="#391f19" stroke-width="2" fill="${skin[i]}"/></svg>`);
    const center=side?182:176;
    const y = i ? (back?5:10) : (back?1:6);
    await sharp("public/town/vale/"+body+frames[j]+".webp").composite([
      {input:neck,left:156,top:back?82:87},
      {input:head,left:center-Math.round(size/2),top:y}
    ]).webp({quality:94}).toFile(dest+"/"+i+"-"+j+".webp");
  }
}
