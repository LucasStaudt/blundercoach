import { createClient } from "@supabase/supabase-js";
import { serverSupabase } from "@/lib/supabase/server";
import { supabaseEnv } from "@/lib/supabase/env";
import { CHARACTERS } from "@/core/road/looks";
import { advance, invite, type Action, type Lobby, type Match } from "@/core/road/live";
import type { Member } from "@/core/road/visitors";

type Profile = Omit<Member,"online"|"mine"> & {id:string;seen:number};
type Sandbox = {players:Map<string,Profile>; matches:Map<string,Match>};
const runtimeState = globalThis as typeof globalThis & { townDev?:Sandbox };
const fail=(message:string,status=409)=>Response.json({message},{status,headers:{"Cache-Control":"private, no-store"}});
const busy=(m:Match)=>m.status==="invite"||m.status==="playing";

// Club actions are small. Enforce the limit even for chunked requests.
const MAX_BYTES = 4096;
async function readAction(request:Request):Promise<Action | Response> {
  const reader=request.body?.getReader();
  if(!reader) return fail("Invalid request",400);
  const bytes=new Uint8Array(MAX_BYTES);
  let size=0;
  try {
    for(;;){
      const {done,value}=await reader.read();
      if(done) break;
      if(value.length>MAX_BYTES-size){
        void reader.cancel().catch(()=>{});
        return fail("Request too large",413);
      }
      bytes.set(value,size);
      size+=value.length;
    }
    const body=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes.subarray(0,size)));
    if(typeof body?.action!=="string" || !["join","leave","poll","invite","accept","cancel","resign","move"].includes(body.action))
      return fail("Invalid action",400);
    if(body.action==="invite" && (typeof body.opponent!=="string" || !/^[a-zA-Z0-9_-]{3,16}$/.test(body.opponent)))
      return fail("Invalid opponent",400);
    if(body.action==="move" && body.move?.promotion!==undefined && !["q","r","b","n"].includes(body.move.promotion))
      return fail("Invalid promotion",400);
    return body;
  } catch { return fail("Invalid request",400); }
  finally { reader.releaseLock(); }
}

export async function POST(request:Request) {
  const url=new URL(request.url);
  if(request.headers.get("origin")!==url.origin || request.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json") return fail("Invalid request",403);
  const body=await readAction(request);
  if(body instanceof Response) return body;
  const local=process.env.NODE_ENV==="development" && !supabaseEnv && ["localhost","127.0.0.1","[::1]"].includes(url.hostname);
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!local && (!supabaseEnv || !key)) return fail("Online play is not configured on this server.",503);
  const uid=local ? request.headers.get("x-dev-player") : (await (await serverSupabase())?.auth.getUser())?.data.user?.id;
  if(!uid || !/^[0-9a-f-]{36}$/.test(uid)) return fail("Sign in from your profile to play online.",401);
  const db=local ? null : createClient(supabaseEnv!.url,key!,{auth:{persistSession:false,autoRefreshToken:false}});
  const memory=runtimeState.townDev ??= {players:new Map(),matches:new Map()};
  const now=Date.now();
  const people=memory.players;
  const rooms=memory.matches;
  const recent=(id:string)=>[...rooms.values()].filter(m=>m.expires>now && (m.white===id||m.black===id))
    .sort((a,b)=>Number(busy(b))-Number(busy(a)) || b.expires-a.expires)[0];
  try {
    if(local) for(const [id,m] of rooms) if(m.expires<=now) rooms.delete(id);
    const lookup=async(id:string):Promise<Match|undefined>=>db ? (await db.from("live_matches").select("*")
      .or("white.eq."+id+",black.eq."+id).gt("expires",now).order("expires",{ascending:false}).limit(4).throwOnError()).data
      .sort((a,b)=>Number(busy(b))-Number(busy(a)))[0] : recent(id);
    const current=await lookup(uid);
    if(body.action==="join"){
      const {nickname,outfit}=body;
      const costume=CHARACTERS.find(c=>c.id===outfit);
      if(typeof nickname!=="string" || !/^[a-zA-Z0-9_-]{3,16}$/.test(nickname) || !costume) return fail("Choose 3–16 letters, numbers, underscores or dashes.");
      if(db) {
        const {error}=await db.from("ladder_members").upsert({id:uid,nickname,outfit,seen:now});
        if(error) return fail(error.code==="23505"?"Nickname taken.":"Could not register player.");
      } else {
        if([...people.values()].some(p=>p.id!==uid && p.nickname.toLowerCase()===nickname.toLowerCase())) return fail("Nickname taken.");
        people.set(uid,{rating:1200,games:0,play:null,place:null,...people.get(uid),id:uid,nickname,outfit:costume.id,seen:now});
      }
    } else if(body.action==="leave"){
      if(current && busy(current)) return fail("Finish or cancel your game first.");
      if(db) await db.from("ladder_members").delete().eq("id",uid).throwOnError();
      else { people.delete(uid); for(const [id,m] of rooms) if(m.white===uid || m.black===uid) rooms.delete(id); }
    } else if(body.action==="invite"){
      if(current && busy(current)) return fail("Already playing.");
      const other:Profile|undefined=db ? (await db.from("ladder_members").select("*").eq("nickname",body.opponent).maybeSingle().throwOnError()).data
        : [...people.values()].find(p=>p.nickname===body.opponent);
      if(!other || other.id===uid || other.seen<now-30000) return fail("Player unavailable.");
      const room=invite(uid,other.id,now);
      if(db) {
        const {error}=await db.from("live_matches").insert(room);
        if(error) return fail("Player unavailable. Try another opponent.");
      } else {
        const existing=recent(other.id);
        if(!people.has(uid) || (existing && busy(existing))) return fail("Player unavailable.");
        rooms.set(room.id,room);
      }
    } else if(body.action!=="poll"){
      const next=current && advance(current,uid,body,now);
      if(!current || !next) return fail("Game changed. Refresh and try again.");
      if(db) {
        const {data}=await db.from("live_matches").update(next).eq("id",current.id).eq("revision",current.revision).select("id").throwOnError();
        if(!data.length) return fail("Game changed.");
      } else {
        rooms.set(next.id,next);
        if(current.status==="playing" && !busy(next)){
          const a=people.get(next.white)!, b=people.get(next.black)!;
          const delta=Math.round(32*((next.status==="white"?1:next.status==="black"?0:.5)-1/(1+10**((b.rating-a.rating)/400))));
          a.rating+=delta; b.rating-=delta; a.games++; b.games++;
        }
      }
    }
    if(db) await db.from("ladder_members").update({seen:now}).eq("id",uid).lt("seen",now-10000).throwOnError();
    else { const me=people.get(uid); if(me) me.seen=now; }
    const room=body.action==="poll"?current:await lookup(uid);
    const profiles:Profile[]=db ? (await db.from("player_scores").select("*").order("place",{nullsFirst:false}).order("seen",{ascending:false}).limit(100).throwOnError()).data : [...people.values()];
    const opponent=room && (room.white===uid?room.black:room.white);
    if(db){
      // Give unranked and lower-rated online members a way to find a game too.
      if(profiles.length===100){
        const {data:available}=await db.from("player_scores").select("*").gte("seen",now-30000).order("seen",{ascending:false}).limit(100).throwOnError();
        profiles.push(...available.filter(p=>!profiles.some(other=>other.id===p.id)));
      }
      const missing=[uid,...(opponent?[opponent]:[])].filter(id=>!profiles.some(p=>p.id===id));
      if(missing.length) profiles.push(...(await db.from("player_scores").select("*").in("id",missing).throwOnError()).data);
    } else {
      for(const p of profiles) p.place=p.games?1+profiles.filter(o=>o.games && o.rating>p.rating).length:null;
      profiles.sort((a,b)=>(a.place??Infinity)-(b.place??Infinity));
    }
    const rival=profiles.find(p=>p.id===opponent);
    const result:Lobby={
      local,
      members:profiles.map(({nickname,outfit,rating,place,play,games,id,seen})=>({nickname,outfit,rating,place,play,games,mine:id===uid,online:seen>=now-30000})),
      match:room && rival ? {id:room.id,status:room.status,game:room.game,revision:room.revision,expires:room.expires,opponent:rival.nickname,side:room.white===uid?"white":"black"} : null,
    };
    return Response.json(result,{headers:{"Cache-Control":"no-store"}});
  } catch { return fail("Player service unavailable. Check the ladder migration and server settings.",503); }
}
