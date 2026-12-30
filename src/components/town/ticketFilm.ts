import type { Hero } from "@/core/road/road";
import { wardrobe } from "./scene/adventurer";

export const duration = 10500;
const load = async (src:string) => {
  const image = new Image();
  image.src = "/town/" + src + ".webp";
  await image.decode();
  return image;
};

function ease(t:number) {
  const x = Math.min(1,Math.max(0,t));
  return x*x*(3-2*x);
}

// Draw the same frames for live playback, reduced motion and video export.
export async function prepareFilm(canvas:HTMLCanvasElement, hero:Hero, ticket:boolean) {
  const c = canvas.getContext("2d")!;
  const [backdrop, presenter] = await Promise.all([
    load(ticket ? "dream-hall" : "dream-dawn"),
    load(ticket ? "vale/champion" : "vale/master"),
  ]);
  const frames = await wardrobe(hero.look);
  const width = {slim:.93,medium:1,broad:1.12}[hero.look.build];
  const captions = ticket ? [
    "First place. The crowd is still cheering.",
    "Nana slides a ticket out from under the trophy.",
    "“I left the date blank. You pick the day.”",
    "Choose your destination when you’re ready.",
  ] : [
    "The next morning, back in the square…",
    "“I put your name down for the Regional.”",
    "“The harbor club? That’s two streets away!”",
    "Finish first to win a ticket to Nationals.",
  ];

  function actor(image:HTMLImageElement | HTMLCanvasElement,x:number,h:number,scale=1) {
    const w=h*image.width/image.height*scale;
    c.fillStyle="#180f0cdc";
    c.beginPath(); c.ellipse(x,428,78,12,0,0,Math.PI*2); c.fill();
    c.drawImage(image,x-w/2,428-h,w,h);
  }
  function text(label:string, y:number, font:string, color:string, max=870) {
    c.fillStyle=color;
    c.font=font;
    c.textAlign="center";
    c.fillText(label,0,y,max);
  }
  function paper(t:number) {
    const pass=ease((t-2600)/1800), close=ease((t-5300)/1450);
    const scale=.18+.82*close;
    c.save();
    const start=ticket?515:570;
    c.translate((start+(386-start)*pass)*(1-close)+480*close,302+(ticket?110*(1-pass):0)-40*Math.sin(pass*Math.PI)-64*close);
    c.rotate((.13-.25*pass)*(1-close));
    c.scale(scale,scale);
    c.shadowColor="#150e09aa"; c.shadowBlur=24; c.shadowOffsetY=12;
    c.fillStyle=ticket?"#ffdfa1":"#fff2ce";
    c.beginPath(); c.roundRect(-316,-128,632,256,14); c.fill();
    c.shadowColor="transparent";
    c.strokeStyle="#ac793c"; c.lineWidth=2;
    c.strokeRect(-304,-116,608,232);
    c.fillStyle=ticket?"#16473d":"#473441";
    c.fillRect(-304,-116,608,57);
    text(ticket?"REGIONAL CHAMPION":"REGIONAL TOURNAMENT",-77,"bold 25px system-ui","#fff0cf");
    text(hero.name,4,"bold 47px Georgia","#36251c",548);
    c.setLineDash([6,6]);
    c.beginPath(); c.moveTo(-280,26); c.lineTo(280,26); c.stroke();
    c.setLineDash([]);
    text(ticket?"Open ticket · National championship":"Board 1 · Harbor Chess Club",66,"bold 27px system-ui","#47321f",555);
    text(ticket?"Any date · Return included":"Local entry · Three rounds",98,"22px system-ui","#704721");
    c.restore();
  }
  function trophy() {
    c.save();
    c.translate(515,408);
    const gold=c.createLinearGradient(-38,0,38,0);
    ["#92531b","#ffe292","#fff9cf","#d49027","#ffe49a"].forEach((color,i)=>gold.addColorStop(i/4,color));
    c.lineWidth=6; c.strokeStyle=gold;
    for(const side of [-1,1]) {
      c.beginPath(); c.ellipse(30*side,-80,18,22,0,0,Math.PI*2); c.stroke();
    }
    c.fillStyle=gold;
    c.beginPath(); c.moveTo(-36,-108); c.lineTo(36,-108);
    c.bezierCurveTo(34,-26,-34,-26,-36,-108); c.fill();
    c.fillRect(-5,-51,10,30); c.fillRect(-21,-26,42,8);
    c.fillStyle="#422322"; c.fillRect(-32,-18,64,18);
    c.fillStyle=gold; c.fillRect(-19,-14,38,10);
    c.restore();
  }
  function draw(t:number) {
    const walk=ease(t/2100), close=ease((t-5300)/1450);
    const zoom=1+.07*ease(t/duration);
    c.save();
    c.translate(480,270); c.scale(zoom,zoom);
    c.drawImage(backdrop,-480,-270,960,540);
    c.restore();
    const shade=c.createLinearGradient(0,0,0,540);
    shade.addColorStop(0,"#120e1980"); shade.addColorStop(.45,"#120e1920"); shade.addColorStop(1,"#100d18ed");
    c.fillStyle=shade; c.fillRect(0,0,960,540);
    actor(presenter,647,300);
    const step=Math.sin(walk*10*Math.PI);
    const frame=t>4450?0:Math.abs(step)>.68?3:2;
    actor(frames[frame].image,95+217*walk,298-5*step*step,width);
    if(ticket) {
      const award=ease((t-2100)/550);
      c.save(); c.translate(312,284-55*(1-award)); c.globalAlpha=award;
      c.strokeStyle="#af3f37"; c.lineWidth=10;
      c.beginPath(); c.moveTo(-26,-30); c.lineTo(0,10); c.lineTo(26,-30); c.stroke();
      c.fillStyle="#ffd47a"; c.beginPath(); c.arc(0,12,20,0,Math.PI*2); c.fill();
      text("1",20,"bold 23px Georgia","#6e3a19"); c.restore();
      for(let i=0;i<44;i++){
        const y=(i*71+t*.063)%540;
        c.fillStyle=i%2?"#ffe195":"#e69b68";
        c.fillRect((i*173)%960+12*Math.sin(y*.033),y,5,7*Math.cos(y*.055));
      }
    }
    if(ticket && t>=4400) trophy();
    c.fillStyle="rgba(10,8,20,"+close*.6+")"; c.fillRect(0,0,960,540);
    if(t>=2100) paper(t);
    if(ticket && t<4400) trophy();
    c.fillStyle="#100e19eb"; c.fillRect(0,454,960,86);
    c.save(); c.translate(480,0);
    text(captions[t<2400?0:t<5300?1:t<7950?2:3],508,"600 32px system-ui","#fff3d8");
    c.restore();
  }
  return {draw, dispose:()=>frames.forEach(frame=>frame.dispose())};
}
