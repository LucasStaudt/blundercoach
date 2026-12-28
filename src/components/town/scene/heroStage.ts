import type { Look } from "@/core/road/looks";
import type { Age } from "../ages";
import { wardrobe } from "./adventurer";

export type View = "body" | "head";
export type HeroStage = ReturnType<typeof createHeroStage>;

export function createHeroStage(container: HTMLElement) {
  const canvas = document.createElement("canvas");
  canvas.className = "absolute inset-0 size-full cursor-grab touch-pan-y";
  canvas.setAttribute("role","img");
  canvas.setAttribute("aria-label","Your character");
  container.prepend(canvas);
  const pen = canvas.getContext("2d")!;
  let angle = 0, request = 0;
  let view: View = "body";
  let art: Awaited<ReturnType<typeof wardrobe>> = [];
  let size = 1, build = 1;
  function draw() {
    if (!art.length) return;
    const w = canvas.width, h = canvas.height;
    const backdrop=pen.createRadialGradient(w/2,h*.44,0,w/2,h*.44,Math.max(w,h)*.63);
    backdrop.addColorStop(0,"#ffefbe");
    backdrop.addColorStop(1,"#7c6748");
    pen.fillStyle=backdrop;
    pen.fillRect(0,0,w,h);
    const index = ((Math.round(angle/(Math.PI/2)) % 4)+4)%4;
    const image = art[[0,2,1,2][index]].image as HTMLImageElement | HTMLCanvasElement;
    // De perto, o rosto inteiro cabe na largura do quadro, também de perfil.
    const near = Math.min(h*1.98,w*2.55);
    const height = view==="head"? near : h*.73*size;
    const width = height*image.width/image.height*build;
    const foot = view==="head"?height+h*.42-near*.192:h*.765;
    pen.save();
    pen.translate(w/2,foot);
    if(index===3)pen.scale(-1,1);
    pen.fillStyle="#231d1766";
    pen.beginPath();pen.ellipse(0,0,height*.24,height*.036,0,0,2*Math.PI);pen.fill();
    pen.drawImage(image,-width/2,-height,width,height);
    pen.restore();
  }
  const observer = new ResizeObserver(()=>{
    const ratio=Math.min(devicePixelRatio,2);
    canvas.width=container.clientWidth*ratio;
    canvas.height=container.clientHeight*ratio;
    draw();
  });
  observer.observe(container);
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove=e=>{
    if(canvas.hasPointerCapture(e.pointerId)){angle+=e.movementX*.021;draw();}
  };
  return {
    async show(look:Look,age:Age){
      const mine=++request;
      const next=await wardrobe(look,false);
      if(mine!==request){next.forEach(t=>t.dispose());return;}
      art.forEach(t=>t.dispose());
      art=next;
      size=age==="kid" ? .89 : age==="teen" ? .96 : 1;
      build={slim:.93,medium:1,broad:1.12}[look.build];
      draw();
    },
    turn(by:number){angle+=by;draw();},
    frame(next:View){view=next;draw();},
    dispose(){request++;observer.disconnect();art.forEach(t=>t.dispose());canvas.remove();},
  };
}
