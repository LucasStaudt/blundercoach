import * as THREE from "three";
import { cityVisitors, type Visitor, type Member } from "@/core/road/visitors";
import { STOPS, stopKeys, type Stop } from "@/core/road/explore";
import { citySeed, district, seededRandom } from "@/core/road/district";
import { CHAIR, chairIsKept } from "@/core/road/chapters/chair";
import { mapOf, type Cell, type Door, type PlaceId } from "@/core/road/map";
import { personIn, type PersonId } from "@/core/road/people";
import { seedFor } from "@/core/road/field";
import { standingOf } from "@/core/road/rankings";
import { FEWER_FRIENDS, peopleIn, type Resident } from "@/core/road/residents";
import { chapterOf, type Hero, type Road } from "@/core/road/road";
import { lostTournament, roundsPlayed, TOURNAMENTS } from "@/core/road/tournament";
import { createWorld, isBeside, pathToTalk, sameCell } from "@/core/road/world";
import { ageIn } from "../ages";
import { rowsAfter } from "../standings";
import { createWalker } from "./walker";
import { loadCast } from "./cast";
import { type Figure } from "./adventurer";
import { listenToKeys } from "./controls";
import { ASIDE, createKeeper } from "./keeper";
import { addHall, HALL_NIGHT, hallArt } from "./hall";
import { addVale, villageArt } from "./vale";
import { createBunting, createFlagpole } from "./landmarks";
import { LANDS } from "./lands";
import { addLights } from "./scenery";
import { createSigns, type Tip } from "./signs";
import { createView } from "./view";

const { clamp } = THREE.MathUtils;

const FACING = { south: 0, east: Math.PI / 2, north: Math.PI, west: -Math.PI / 2 };

/** Quão perto de alguém, em pixels, um toque ainda conta como falar com a pessoa. */
const TOUCH_REACH = 44;
/** O mesmo para uma porta. Menor, porque a rua passa bem na frente dela. */
const DOOR_REACH = 30;
/** Quem não é da turma de amigos e aparece sempre, na invasão. */
const CROWD = 7;
/** Altura do alto da cabeça de quem está em pé. */
const HEAD = 1.55;
/** O que a câmera mostra na cena da cadeira: os dois lados da mesa. */
const TABLE = { here: CHAIR, there: [9, 10] as Cell };
/** Média de milissegundos por quadro a partir da qual o aparelho é considerado lento. */
const SLOW_FRAME = 26;

export interface TownOptions {
  victor: boolean;
  /** A cadeira do último duelo está vazia: o Victor ainda vai chegar. */
  chairEmpty: boolean;
  /** Onde a cidade é desenhada. Precisa ter tamanho. */
  container: HTMLElement;
  /** O botão que segue quem está por perto. O texto dele vai no filho com `data-label`. */
  tip: HTMLElement;
  /** O rating e o título, em cima da cabeça do personagem. */
  tag: HTMLElement;
  /** A exclamação do próximo rival. Longe dele, para na borda da cena, do lado certo. */
  marker: HTMLElement;
  place: PlaceId;
  outside: boolean;
  country: string;
  /** O capítulo que a pessoa está vendo. No salão, ele só termina quando ela sai. */
  chapter: number;
  road: Road;
  hero: Hero;
  useModel: boolean;
  members:Member[];
  onVisitor:(guest:Visitor)=>void;
  flagUrl: string | null;
  start: Cell;
  /** Quem ganha a exclamação em cima da cabeça. */
  rival: PersonId | null;
  visiting: boolean;
  onStop: (stop:Stop) => void;
  onTalk: (person: PersonId) => void;
  onScoreboard: () => void;
  /** Pisou numa porta. */
  onLeave: (door: Door) => void;
  onMove: (cell: Cell) => void;
  /** O navegador tomou a placa de vídeo de volta, o que acontece em aparelhos com pouca memória. */
  onLost: () => void;
  signal: AbortSignal;
}

export interface Town {
  /** Fala com quem está ao lado. */
  talk: () => void;
  walkTo: (stop:Stop | "square") => void;
  walkToTable: (host: PersonId) => boolean;
  followObjective: () => void;
  /** Em uma cena com mais gente, passa a palavra. Na mesa, cada um toma o seu lugar. */
  speak: (person: PersonId) => void;
  endTalk: () => void;
  dispose: () => void;
}

export async function createTown(options: TownOptions): Promise<Town> {
  const { container, tip, tag, marker, place, chapter, road, signal } = options;
  const touch = matchMedia("(pointer: coarse)").matches;
  const venue = district(mapOf(place, chapter), options.country);
  const map = options.outside ? { ...venue, doors: [] } : venue;
  const residents: (Resident & {stop?:Stop; guest?:Visitor})[] = options.visiting ? [] : peopleIn(place, road, chapter).slice(0, touch ? CROWD + FEWER_FRIENDS : undefined);
  if (!map.indoor) {
    for (const stop of stopKeys) {
      const {id,cell} = STOPS[stop];
      residents.push({id,cell,facing:"south",stop});
    }
    if (options.useModel) {
      const available = createWorld(map,residents.map(r=>r.cell));
      const guests: (Resident & {stop:Stop})[] = [
        {id:"gwen",cell:[30,10],facing:"east",stop:"market"},
        {id:"kit",cell:[14,26],facing:"west",stop:"school"},
        {id:"tom",cell:[17,9],facing:"west",stop:"market"},
        {id:"bea",cell:[13,18],facing:"north",stop:"school"},
      ];
      residents.push(...guests.filter(g=>available.isFree(g.cell) && !sameCell(g.cell,options.start)));
      residents.find(r=>r.id==="bea" && r.cell[0]===32)!.facing="west";
      residents.find(r=>r.id==="hugo" && r.stop==="school")!.facing="east";
    }
    if (options.visiting) residents.push(
      {id:"kit",cell:[11,10],facing:"west",stop:"school"},
      {id:"gwen",cell:[15,8],facing:"south",stop:"market"},
      {id:"tom",cell:[5,7],facing:"south",stop:"station"},
    );
  }
  if (options.victor && place === "town" && !residents.some(({ id }) => id === "victor")) {
    const world = createWorld(map, residents.map(r => r.cell));
    const spots: Cell[] = [[9,10],[14,12], [13,10], [10,11]];
    const cell = spots.find(c => world.isFree(c) && !sameCell(c, options.start) && !sameCell(c, map.start));
    if (cell) residents.push({ id: "victor", cell, facing: cell[0]===9?"east":"south" });
  }
  if(!map.indoor){
    const paths=createWorld(map,residents.map(r=>r.cell));
    const styles:PersonId[]=["kit","tom","gwen","carl","bea","hugo","vendor","bishop"];
    for(const guest of cityVisitors(options.country,chapter,options.members,touch)){
      if(!paths.isFree(guest.cell) || sameCell(guest.cell,options.start) || map.doors.some(d=>sameCell(d.cell,guest.cell))) continue;
      residents.push({guest,id:styles[["street","punk","royal","shadow","star","cadet","varsity","casual"].indexOf(guest.outfit)],cell:guest.cell,facing:guest.cell[0]%2?"south":"east"});
    }
  }
  // A missing actor asset should never leave a single sprite among 3D actors.
  const characters = (model:boolean) => Promise.all([
    createWalker(options.hero.look, ageIn(options.visiting ? chapterOf(road) : chapter), model, road),
    loadCast(residents,chapter,model),
  ]);
  const [[hero, cast], art, hall] = await Promise.all([
    options.useModel ? characters(true).catch(error=>{
      signal.throwIfAborted();
      console.warn("Using illustrated characters for this scene",error);
      return characters(false);
    }) : characters(false),
    villageArt(map),
    map.indoor ? hallArt() : undefined,
  ]);
  signal.throwIfAborted();
  const people: Neighbor[] = [];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", `Isometric ${place === "hall" ? "tournament hall" : "town"}. Use the arrow keys to walk and the space bar to talk.`);
  canvas.className = "block size-full cursor-pointer outline-none";
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = !map.indoor && chapter > 5;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(map.indoor ? HALL_NIGHT : LANDS[map.land].sky);
  const view = createView(map);
  const signs = createSigns(view, tip, tag, marker);
  const tables = options.visiting ? [] : map.plazaTables ?? [];
  const plaques = tables.map(({ board, duel }, i) => {
    const badge = document.createElement("span");
    badge.setAttribute("aria-hidden", "true");
    badge.className = "pointer-events-none absolute left-0 top-0 grid size-5 place-items-center rounded-full border border-[#f7cf80] bg-[#322517] text-xs font-bold text-[#ffdc91] shadow-md group-data-covered/town:invisible";
    badge.textContent = duel && road.won.includes(duel) ? "\u2713" : String(i + 1);
    container.appendChild(badge);
    return { badge, board };
  });
  const time = { value: 0 };
  const sun = addLights(scene, touch, map);
  const seed = citySeed(options.country, map.land);
  const random = seededRandom(seed);
  if (!map.indoor) {
    const tones = map.land === "snow" ? [0xffdbbd,0xdbeaff,0xffc4b5,0xffebc9] : [0xffdfb4,0xffe6c2,0xffd7ab,0xffebcc];
    sun.color.setHex(tones[seed % tones.length]);
  }
  const vale = art && addVale(scene,map,art,time,random,touch,chapter);
  const grass = vale?.grass;
  const tournament = TOURNAMENTS[chapter];
  const room = hall && addHall(scene, map, hall, {
    rows: tournament ? rowsAfter(tournament, lostTournament(tournament, road) ? tournament.rounds.length : roundsPlayed(tournament, road), road, options.hero) : null,
    font: getComputedStyle(container).getPropertyValue("--font-display"),
    world: chapter === 4,
  });
  const landmarks = [
    ...(map.flagpole ? [createFlagpole(map.flagpole, options.flagUrl)] : []),
    ...map.bunting.map(([from, to]) => createBunting(from, to)),
  ];
  // Se o rival está em outro lugar, ou o capítulo já acabou, a exclamação aponta para a porta.
  const rivalHere = residents.find(({ id,guest }) => !guest && id === options.rival)?.cell;
  const rivalCell = options.rival && (rivalHere ?? map.doors[0]?.cell);
  let world = createWorld(map, residents.map(({ cell }) => cell));

  // O lugar pode ter mudado desde que a pessoa parou nele, e deixado a casa dela ocupada ou cercada.
  const reachable = world.findPath(map.start, (cell) => sameCell(cell, options.start)) !== null;
  let here: Cell = reachable ? options.start : map.start;
  let next: Cell | null = null;
  let progress = 0;
  let route: Cell[] = [];
  /** Com quem falar quando o caminho acabar. */
  let goal: Neighbor | null = null;
  let talking: Neighbor | null = null;
  /** Passou por uma porta: o outro lugar já está abrindo. */
  let left = false;
  /** Pediu para conversar enquanto andava. */
  let eager = false;
  let facing = 0;
  const heroTop = hero.height / .74 + .14;
  hero.root.position.set(here[0],.064,here[1]);
  scene.add(...landmarks.map(({ object }) => object), hero.root);
  residents.forEach((resident,i)=>{
    const actor=cast[i];
    actor.root.position.set(resident.cell[0],.065,resident.cell[1]);
    people.push({ ...resident, actor });
    scene.add(actor.root);
  });
  // Reserve both ends during a crossing. Never reroute the player to make room for a passer-by.
  const walkers = people.filter(p=>p.stop && (p.id==="tom" && p.cell[0]===17 || p.id==="bea" && p.cell[1]===18))
    .map(person=>({person, origin:person.cell, sign:1, wait:person.id==="tom"?1:3, progress:0, phase:0, target:null as Cell|null}));
  const refreshWorld = () => {
    world = createWorld(map,[...people.map(p=>p.cell),...walkers.flatMap(w=>w.target?[w.target]:[])]);
  };
  function stroll(dt:number) {
    if(calm || talking || left) return;
    for(const w of walkers) {
      if(!w.target) {
        w.wait-=dt;
        if(w.wait>0 || next || route.length || goal || isBeside(here,w.person.cell)) continue;
        const [x,z] = w.person.cell;
        const vertical = w.person.id==="bea";
        const dest:Cell = vertical?[x,z-w.sign]:[x-w.sign,z];
        if(!world.isFree(dest) || sameCell(here,dest) || isBeside(here,dest) || sameCell(map.start,dest) ||
            Math.hypot(dest[0]-w.origin[0],dest[1]-w.origin[1])>3) {
          w.sign*=-1; w.wait=2; continue;
        }
        w.target=dest;
        refreshWorld();
      }
      const [x,z]=w.person.cell;
      const dx=w.target[0]-x, dz=w.target[1]-z;
      const step=Math.min(1-w.progress,dt*1.35);
      w.progress+=step;
      w.phase+=step*Math.PI;
      w.person.actor.root.position.set(x+dx*w.progress,.065,z+dz*w.progress);
      w.person.actor.pose(Math.atan2(dx,dz),w.phase,true,time.value);
      if(w.progress>=1){
        w.person.cell=w.target;
        w.person.facing=dx>0?"east":dx<0?"west":dz>0?"south":"north";
        w.target=null; w.progress=0;
        refreshWorld();
        if(goal===w.person) route=pathToTalk(world,next??here,goal.cell)??[];
      }
    }
  }
  const victor = people.find(({ id }) => id === "victor");
  const keeper = victor && chairIsKept(road, chapter) ? createKeeper(victor.actor, CHAIR, options.chairEmpty, calm) : null;
  /** A cadeira continua vazia até o Victor entrar na conversa. */
  let vacant = options.chairEmpty;
  /** A conversa é uma cena: a câmera mostra a mesa. */
  let staged = false;
  /** O caminho até a cadeira, com a conversa ainda aberta, e de onde a pessoa saiu. */
  let seating: Cell[] = [];
  let stood: Cell | null = null;
  /** Deixou o duelo para depois e está voltando para onde estava. */
  let returning = false;

  const keys = listenToKeys(canvas, {
    onTalk() {
      // No meio de um passo, a conversa espera o pé chegar ao chão.
      if (next) eager = true;
      else if (!talking) greet();
    },
    onWalk() {
      eager = false;
      route = [];
      goal = null;
    },
  });

  /** Quem está ao lado, de preferência na direção em que a pessoa olha. */
  function nearby() {
    const beside = people.filter(({ cell }) => isBeside(cell, here));
    return beside.find(({ cell }) => Math.cos(facing - angleTo(here, cell)) > 0.9) ?? beside[0];
  }

  function greet() {
    const person = nearby();
    if (person) talkTo(person);
    else if (atScoreboard()) options.onScoreboard();
  }

  function atScoreboard() {
    return map.scoreboard !== null && (sameCell(map.scoreboard, here) || isBeside(map.scoreboard, here));
  }

  function talkTo(person: Neighbor) {
    talking = person;
    route = [];
    facing = angleTo(here, person.cell);
    if(person.guest) options.onVisitor(person.guest);
    else if (person.stop) options.onStop(person.stop);
    else options.onTalk(person.id);
  }

  function walkToTable(id: PersonId) {
    if (talking || left) return false;
    const host = people.find(p => !p.guest && !p.stop && p.id === id);
    if (!host) return false;
    const path = pathToTalk(world, next ?? here, host.cell);
    if (!path) return false;
    canvas.focus({ preventScroll: true });
    eager = false;
    goal = host;
    route = path;
    return true;
  }

  function click(event: MouseEvent) {
    canvas.focus({ preventScroll: true });
    if (talking) return;
    const { left, top } = canvas.getBoundingClientRect();
    const [x, y] = [event.clientX - left, event.clientY - top];
    const from = next ?? here;
    // Pode não haver ninguém ainda, porque as pessoas chegam conforme baixam.
    const [touched] = people
      .map((person) => ({ person, distance: distanceTo(person.cell, x, y) }))
      .sort((a, b) => a.distance - b.distance);
    if (tables.length) {
      const table = tables.find(({ board }) => distanceTo(board, x, y) < Math.min(30, touched?.distance ?? Infinity));
      if (table && walkToTable(table.host)) return;
    }
    if (touched?.distance < TOUCH_REACH) {
      goal = touched.person;
      route = pathToTalk(world, from, goal.cell) ?? [];
      return;
    }
    const door = map.doors.find(({ cell }) => distanceTo(cell, x, y) < DOOR_REACH);
    if (door) {
      goal = null;
      route = world.findPath(from, (cell) => sameCell(cell, door.cell)) ?? [];
      return;
    }
    const target = view.cellAt(x, y);
    if (!target) return;
    goal = null;
    route =
      world.findPath(from, (cell) => sameCell(cell, target)) ??
      world.findPath(from, (cell) => isBeside(cell, target)) ??
      [];
  }

  /** Do ponto tocado até a pessoa, contando dos pés à cabeça. */
  function distanceTo(cell: Cell, x: number, y: number) {
    const [feet, head] = [view.onScreen(cell, 0.2), view.onScreen(cell, HEAD)];
    return Math.hypot((feet.x + head.x) / 2 - x, y - clamp(y, head.y, feet.y));
  }

  /** Decide a próxima casa, pelas teclas ou pelo caminho do clique. */
  function chooseStep(dt: number) {
    const pressed = keys.direction(dt);
    if (pressed) {
      const [dx, dz] = pressed;
      if (!dx && !dz) return;
      facing = Math.atan2(dx, dz);
      // Encostou em uma parede na diagonal: desliza pelo lado livre.
      const options: Cell[] = dx && dz ? [[dx, dz], [dx, 0], [0, dz]] : [[dx, dz]];
      const free = options.find(([x, z]) => world.canStep(here, x, z));
      if (free) step([here[0] + free[0], here[1] + free[1]]);
    } else if (route.length > 0) {
      step(route.shift()!);
    } else if (goal) {
      const person = goal;
      goal = null;
      if (isBeside(person.cell, here)) talkTo(person);
    }
  }

  function step(cell: Cell) {
    facing = angleTo(here, cell);
    next = cell;
  }

  let quality = 1;


  function update(dt: number) {
    if (!calm) time.value += dt;
    if (!next && seating.length > 0) step(seating.shift()!);
    else if (!next && !talking && !left) chooseStep(dt);
    let distance = 0;
    if (next) {
      const length = Math.hypot(next[0] - here[0], next[1] - here[1]);
      distance = Math.min(dt * hero.speed, (1-progress)*length);
      progress += (dt * hero.speed) / length;
      if (progress >= 1) {
        here = next;
        next = null;
        progress = 0;
        const door = map.doors.find(({ cell }) => sameCell(cell, here));
        if (door) {
          left = true;
          options.onLeave(door);
        } else if (stood && talking) {
          // Sentar não conta como lugar onde a pessoa parou: a cadeira volta a ser do Victor.
          if (sameCell(here, CHAIR)) facing = angleTo(CHAIR, talking.cell);
        } else {
          options.onMove(here);
          // De volta ao lugar, ela continua de frente para a mesa, e a próxima conversa é com quem está nela.
          if (returning && route.length === 0) {
            facing = angleTo(here, CHAIR);
            returning = false;
          }
          if (eager) greet();
        }
        eager = false;
      }
    }


    const [toX, toZ] = next ?? here;
    hero.root.position.set(
      here[0] + (toX - here[0]) * progress,
      0.064,
      here[1] + (toZ - here[1]) * progress,
    );
    hero.pose(facing, distance, dt, time.value, calm);
    vale?.update(hero.root.position);
    room?.update(hero.root.position);
    // Se a pessoa desistiu do duelo, ele volta a guardar o lugar assim que ela sai da cadeira.
    if (keeper && !vacant && !talking && ![here, next].some((cell) => cell && sameCell(cell, CHAIR))) keeper.goTo(CHAIR);
    stroll(dt);
    for (const person of people) {
      if(person.guest || person.stop){
        person.actor.root.visible=Math.abs(person.cell[0]-here[0])<12 && Math.abs(person.cell[1]-here[1])<10;
        if(!person.actor.root.visible) continue;
      }
      if(walkers.some(w=>w.person===person && w.target)) continue;
      if (person === victor && keeper?.walk(dt, time.value)) continue;
      const spoken = person === talking;
      const [x,z] = person.cell;
      const atBoard = map.objects.some(([name,bx,bz])=>name==="mesa" && bz===z && Math.abs(bx-x)===1);
      const turn = atBoard && !calm && (time.value + (person.facing==="west"?3:0))%6 < 1.3;
      person.actor.pose(spoken ? angleTo(person.cell, here) : FACING[person.facing],0,false,time.value,spoken || turn);
    }
    for (const landmark of landmarks) landmark.update(time.value);

    const { look } = view;
    view.follow(hero.root.position, talking && (staged ? TABLE : { here, there: talking.cell }), dt);
    sun.target.position.set(look.x, 0, look.z - 1);
    sun.position.set(look.x - 13, 16, look.z + 8);
    showSigns();
  }

  /** O botão oferece conversar com quem está ao lado ou ver o placar. Perto do rival, ele dispensa a exclamação. */
  function showSigns() {
    const free = !talking && !next && !left;
    const person = free ? nearby() : undefined;
    let shown: Tip = null;
    if(person?.guest) shown={cell:person.cell,height:2.14,label:person.guest.nickname+" · "+(person.guest.kind==="npc"?"NPC":"Player")+" · "+person.guest.rating};
    else if (person?.stop) shown = {cell:person.cell,height:2.14,label:STOPS[person.stop].action};
    else if (person) {
      const player = seedFor(tournament,person.id,options.hero.country);
      const name = player?.name ?? personIn(person.id,chapter).name;
      const title = player ? player.letters : standingOf(person.id,chapter)?.letters;
      shown = { cell:person.cell, height:2.14, label:"Talk to " + [title,name].filter(Boolean).join(" ") };
    }
    else if (free && map.scoreboard && atScoreboard()) shown = { cell: map.scoreboard, height: 1, label: "See the standings" };
    for (const { badge, board } of plaques) {
      const { x, y } = view.onScreen(board, 0.12);
      badge.style.visibility = talking || left ? "hidden" : "";
      badge.style.transform = "translate(" + Math.round(x - 10) + "px," + Math.round(y - 10) + "px)";
    }
    signs.showTip(shown);
    // Com alguém por perto, a etiqueta taparia o rosto de quem está atrás.
    signs.showTag(shown || talking || left ? null : hero.root.position, heroTop);
    const met = talking !== null || (!person?.guest && person?.id === options.rival);
    signs.showMarker(rivalCell && !met ? { cell: rivalCell, atDoor: !rivalHere } : null);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    view.resize(width, height);
    const pixelRatio = Math.min(devicePixelRatio, touch ? 1.5 : 1.75) * quality;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);

  }

  let last = performance.now();
  let slowness = 0;
  let frames = 0;
  function draw(now: number) {
    const elapsed = now - last;
    last = now;
    update(clamp(elapsed / 1000, 0, 0.05));
    renderer.render(scene, view.camera);
    // Mais que isso é a aba que ficou parada, não o aparelho.
    if (elapsed > 250) return;
    slowness += elapsed;
    if (++frames < 60) return;
    if (slowness / frames > SLOW_FRAME && quality > 0.75) {
      quality = Math.max(.75, quality * .85);
      if (grass) grass.count = Math.floor(grass.count * 0.7);
      sun.shadow.mapSize.setScalar(Math.max(1024, sun.shadow.mapSize.x / 2));
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
      resize();
    }
    slowness = frames = 0;
  }

  container.prepend(canvas);
  canvas.addEventListener("click", click);
  canvas.addEventListener("webglcontextlost", options.onLost);
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  view.jumpTo(hero.root.position);
  // A placa de vídeo prepara os materiais sem travar a página.
  await renderer.compileAsync(scene, view.camera);
  const town: Town = {
    walkToTable,
    talk() {
      if (!talking && !next) greet();
    },
    walkTo(stop) {
      if (left) return;
      canvas.focus({preventScroll:true});
      eager = false;
      goal = stop === "square" ? null : people.find(p=>p.stop === stop) ?? null;
      const from = next ?? here;
      route = (goal ? pathToTalk(world,from,goal.cell) : world.findPath(from,c=>sameCell(c,map.start))) ?? [];
    },
    followObjective() {
      if (!rivalCell || talking || left) return;
      canvas.focus({ preventScroll: true });
      const from = next ?? here;
      eager = false;
      goal = people.find(person => !person.guest && person.id === options.rival) ?? null;
      route = (goal ? pathToTalk(world, from, goal.cell)
        : world.findPath(from, cell => sameCell(cell, rivalCell))) ?? [];
    },
    speak(id) {
      const speaker = people.find((person) => person.id === id);
      if (!speaker) return;
      talking = speaker;
      staged = keeper !== null;
      if (!keeper) return;
      if (id === "victor") {
        vacant = false;
        keeper.goTo(CHAIR);
      } else if (id === "overlord" && keeper.isAt(CHAIR)) {
        keeper.goTo(ASIDE.find((cell) => world.isFree(cell) && !sameCell(cell, here)) ?? here);
        stood = here;
        seating = [...(world.findPath(here, (cell) => isBeside(cell, CHAIR)) ?? []), CHAIR];
      }
    },
    endTalk() {
      talking = null;
      staged = false;
      vacant = false;
      seating = [];
      if (stood) {
        const back = stood;
        stood = null;
        returning = true;
        route = world.findPath(next ?? here, (cell) => sameCell(cell, back)) ?? [];
      }
      canvas.focus({ preventScroll: true });
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", options.onLost);
      renderer.setAnimationLoop(null);
      observer.disconnect();
      keys.dispose();
      plaques.forEach(({ badge }) => badge.remove());

      hero.dispose();
      disposeAll(scene);
      renderer.dispose();
      // Sem isto o navegador segura a placa de vídeo até limpar a memória.
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
  if (signal.aborted) {
    town.dispose();
    signal.throwIfAborted();
  }
  canvas.focus({ preventScroll: true });
  last = performance.now();
  renderer.setAnimationLoop(draw);
  return town;
}

interface Neighbor extends Resident {
  stop?: Stop;
  guest?: Visitor;
  actor: Figure;
}

function angleTo(from: Cell, to: Cell) {
  return Math.atan2(to[0] - from[0], to[1] - from[1]);
}

function disposeAll(scene: THREE.Scene) {
  scene.traverse((part) => {
    if (part instanceof THREE.Sprite) { part.material.map?.dispose(); part.material.dispose(); }
    if (part instanceof THREE.SkinnedMesh) part.skeleton.dispose();
    if (part instanceof THREE.InstancedMesh) part.dispose();
    if (!(part instanceof THREE.Mesh || part instanceof THREE.Points)) return;
    part.geometry.dispose();
    const materials: THREE.Material[] = Array.isArray(part.material) ? part.material : [part.material];
    for (const material of materials) {
      if ("map" in material && material.map instanceof THREE.Texture) material.map.dispose();
      material.dispose();
    }
  });
}
