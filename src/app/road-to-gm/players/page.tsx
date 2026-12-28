"use client";
import Link from "next/link";
import {useState} from "react";
import {useLobby} from "@/components/road/useLobby";
import {CHARACTERS} from "@/core/road/looks";
import {checkedKing,legalMoves,turnOf} from "@/core/chess/game";
import {GameBoard} from "@/components/board/GameBoard";
import {Panel} from "@/components/ui/Panel";

const button="action-main disabled:opacity-50";
const field="min-h-12 rounded-lg border border-ink/20 bg-white px-3";
export default function Players(){
  const {members,match,local,send,pending,error,account,loaded}=useLobby(true);
  const [nickname,name]=useState("");
  const [outfit,dress]=useState("street");
  const [confirm,ask]=useState("");
  const [sort,order]=useState("live");
  const me=members.find(p=>p.mine);
  const active=match?.status==="playing";
  const invited=match?.status==="invite";
  const mine=match && turnOf(match.game)===match.side;
  const rows=[...members].sort((a,b)=>sort==="play"?(b.play??-1)-(a.play??-1):sort==="online"?Number(b.online)-Number(a.online):(a.place??Infinity)-(b.place??Infinity));
  return <Panel className="mx-auto max-w-4xl space-y-4 p-5 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="font-display text-3xl">Players’ club</h1>
      <Link href="/road-to-gm/town" className="text-link">Back to town</Link></div>
    {local && <p className="note">Local test club · Open a second tab for another player. Profiles reset when the dev server restarts.</p>}
    {error && <p role="alert" className="font-bold text-red-800">{error}</p>}
    {!loaded && (account==="signed-out" || account==="off"
      ?<div className="note"><p>Meet people here: join with a nickname, challenge whoever is online and climb the ranking.</p>
        {account==="off"?<p className="mt-2 font-bold">The club opens as soon as sign-in does.</p>
          :<Link className="action-main mt-3" href="/profile">Sign in to join the club</Link>}</div>
      :<p>Connecting…</p>)}
    {loaded && !me && <form className="space-y-3 border-y border-ink/10 py-4" onSubmit={e=>{e.preventDefault();void send({action:"join",nickname,outfit});}}>
      <h2 className="font-display text-xl">Choose a public nickname</h2>
      <p>Other members can see your nickname, avatar, ratings, games played and online status. Your avatar may visit town while you’re offline. Leave the club to remove your entry.</p>
      <div className="flex flex-wrap gap-2">
        <input aria-label="Nickname" required pattern="[a-zA-Z0-9_\-]{3,16}" maxLength={16} value={nickname} onChange={e=>name(e.target.value)} className={"w-48 "+field} placeholder="Nickname"/>
        <select className={field} aria-label="Avatar" value={outfit} onChange={e=>dress(e.target.value)}>{CHARACTERS.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select>
        <button className={button} disabled={pending}>Join club</button>
      </div><p className="text-sm">3–16 letters, digits, dashes or underscores. Avoid real names.</p>
    </form>}
    {match && <section className="space-y-3 rounded-lg bg-harbor p-4 text-stone-100">
      <h2 className="font-display text-xl">{invited?(match.side==="black"?"Invitation from ":"Waiting for "):"Game with "}{match.opponent}</h2>
      {invited && <div className="flex flex-wrap items-center gap-3"><p>Rated · Invitation lasts one minute.</p>
        {match.side==="black" && <button className={button} disabled={pending} onClick={()=>send({...match,action:"accept"})}>Accept duel</button>}
        <button disabled={pending} className="underline" onClick={()=>send({...match,action:"cancel"})}>{match.side==="black"?"Decline":"Cancel"}</button>
      </div>}
      {!invited && <div className="grid items-start gap-4 sm:grid-cols-[2fr_1fr]">
        <div className="min-w-0"><GameBoard key={match.id} fen={match.game.fen} orientation={match.side}
          lastMove={match.game.moves.at(-1)} checkedSquare={checkedKing(match.game)}
          moves={active && mine && !pending?legalMoves(match.game):[]}
          onMove={move=>void send({action:"move",id:match.id,revision:match.revision,move})}/></div>
        <div className="space-y-3">
          <strong aria-live="polite">{active?mine?"Your move":"Opponent’s move":match.status==="draw"?"Draw":match.status===match.side?"You won!":"You lost"}</strong>
          <p>You play {match.side} · {me?.rating} Elo</p>
          {active && <p className="text-sm">Return here to resume. After 15 minutes without a move the game expires unrated.</p>}
          <p className="max-h-44 overflow-auto">{match.game.moves.slice(-20).map(m=>m.notation).join(" ")}</p>
          {active && <button disabled={pending} className="underline" onClick={()=>confirm===match.id?send({action:"resign",id:match.id,revision:match.revision}):ask(match.id)}>{confirm===match.id?"Confirm resignation":"Resign"}</button>}
        </div>
      </div>}
    </section>}
    {members.length>0 && <>
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-2xl">Player rankings</h2>
      <select aria-label="Sort players" className={field} value={sort} onChange={e=>order(e.target.value)}>
        <option value="live">PvP Elo</option><option value="online">Online first</option><option value="play">Play rating</option>
      </select></div>
    <p className="text-sm">PvP starts at 1200. Finish a duel to rank. Play ratings come from games against bots and are self-synced. NPCs are excluded.</p>
    <div className="overflow-x-auto"><table className="w-full whitespace-nowrap text-left">
      <thead className="border-b border-ink/15 text-base text-ink-soft"><tr>{["PvP #","Player","Elo","Games","Play",""].map(s=><th className="p-2" key={s}>{s}</th>)}</tr></thead>
      <tbody>{rows.map(p=><tr key={p.nickname} className={p.mine?"border-b border-ink/10 bg-mist":"border-b border-ink/10"}>
        <td className="p-2">{p.place??"—"}</td><td className="p-2"><strong>{p.nickname}{p.mine?" (you)":""}</strong>
        <small className={"block "+(p.online?"text-green-800":"text-stone-600")}>{p.online?"● Online":"Offline"} · {CHARACTERS.find(c=>c.id===p.outfit)?.title}</small></td>
        <td className="p-2 font-bold">{p.rating}</td><td className="p-2">{p.games}</td><td className="p-2">{p.play??"—"}</td>
        <td>{me && !p.mine && p.online && !active && !invited && <button disabled={pending} className={button} onClick={()=>send({action:"invite",opponent:p.nickname})}>Challenge</button>}</td>
      </tr>)}</tbody>
    </table></div>
    </>}
    {loaded && !members.length && <p>No players yet. Join to open the first table.</p>}
    {me && !active && !invited && <button type="button" className="min-h-11 underline" disabled={pending} onClick={()=>{if(confirm==="exit"){ask("");void send({action:"leave"});}else ask("exit");}}>{confirm==="exit"?"Confirm removal of my public profile and PvP score":"Leave club"}</button>}
  </Panel>;
}
