"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GameBoard } from "@/components/board/GameBoard";
import { GameReview } from "@/components/board/GameReview";
import { MoveList } from "@/components/board/MatchPanel";
import { GameShell } from "@/components/layout/GameShell";
import { Panel } from "@/components/ui/Panel";
import { formatTime, timeLeft } from "@/core/chess/clock";
import { checkedKing, legalMoves, turnOf } from "@/core/chess/game";
import type { Command, View } from "@/core/chess/online";

type Message = { table?:View; waiting?:string; notice?:string; idle?:boolean };
const session = "blundercoach.casual";

export default function OnlinePlay() {
  const socket = useRef<WebSocket | null>(null);
  const [attempt, retry] = useState(0);
  const [status,setStatus] = useState("Connecting…");
  const [invite,setInvite] = useState("");
  const [state,setState] = useState<Message>({});
  const [copied,setCopied] = useState(false);
  useEffect(() => {
    let stopped=false, failures=0, reconnect=0;
    let key=crypto.randomUUID() as string;
    try {
      key=sessionStorage.getItem(session) || key;
      sessionStorage.setItem(session,key);
    } catch { /* A blocked storage area only disables reload recovery. */ }
    function connect() {
      if (stopped) return;
      const endpoint = new URL("/api/live", location.href);
      endpoint.protocol=location.protocol==="https:" ? "wss:" : "ws:";
      const ws=new WebSocket(endpoint);
      socket.current=ws;
      ws.onopen=()=>ws.send(JSON.stringify({action:"hello",key}));
      ws.onmessage=e=>{
        if (stopped) return;
        const message:Message=JSON.parse(e.data);
        failures=0;
        setStatus("");
        setState(message);
        setInvite(location.hash.slice(1));
        if (message.table && location.hash) history.replaceState(history.state,"",location.pathname);
      };
      ws.onclose=e=>{
        if (stopped) return;
        if (e.code===4001) { setStatus("This game is open in another tab."); return; }
        if (++failures>3) { setStatus("Live server unavailable. Try again or play a bot."); return; }
        setStatus("Reconnecting…");
        reconnect=window.setTimeout(connect,failures*1300);
      };
    }
    connect();
    const pulse=window.setInterval(()=>{
      if (socket.current?.readyState===WebSocket.OPEN) socket.current.send('{"action":"ping"}');
    },15000);
    return ()=>{stopped=true; clearTimeout(reconnect); clearInterval(pulse); socket.current?.close();};
  },[attempt]);

  const {table, waiting, notice}=state;
  function send(action:string,move?:Command["move"]) {
    if (socket.current?.readyState===WebSocket.OPEN)
      socket.current.send(JSON.stringify({action,move,id:table?.id,revision:table?.revision,code:invite}));
  }
  const connection=status && <div role="status" className="my-3 rounded-lg bg-amber-50 p-3 text-amber-950">
    {status}
    {status.startsWith("Live server") && <button className="ml-2 font-bold underline" onClick={()=>{setStatus("Connecting…");retry(attempt+1);}}>Retry</button>}
  </div>;
  if (table) return <OnlineBoard key={table.id} table={table} send={send} connection={connection}/>;
  const url=waiting && waiting!=="public" ? location.origin+location.pathname+"#"+waiting : "";
  return <div className="mx-auto max-w-2xl">
    <Panel className="overflow-hidden">
      <header className="bg-linear-to-br from-harbor to-[#423183] p-6 text-white">
        <p className="text-sm font-bold text-amberlight">5 + 0 · Casual</p>
        <h1 className="mt-1 font-display text-3xl">Play online</h1>
        <p className="mt-2 text-slate-200">Five minutes each. Real players only. No account or rating required.</p>
      </header>
      <div className="p-5">
        {connection}
        {notice && <p role="status" className="note mb-3">{notice}</p>}
        {!status && (waiting ? <>
          <h2 role="status" className="font-display text-xl">{url ? "Your private table is ready" : "Looking for a player…"}</h2>
          <p className="my-2">Keep this tab open. The clock starts when someone joins.</p>
          {url && <>
            <input aria-label="Private invitation link" className="w-full rounded-lg bg-slate-100 p-3" value={url} readOnly onFocus={e=>e.target.select()}/>
            <button className="action-main mt-3 w-full" onClick={async()=>{
              try {await navigator.clipboard.writeText(url); setCopied(true);}
              catch {window.prompt("Copy this link",url);}
            }}>{copied ? "Link copied" : "Copy invite link"}</button>
          </>}
          <button className="action-quiet mt-3 w-full" onClick={()=>send("cancel")}>Cancel</button>
        </> : invite ? <>
          <button className="action-main w-full" onClick={()=>send("join")}>Join private game</button>
          <button className="text-link" onClick={()=>{history.replaceState(history.state,"",location.pathname);setInvite("");}}>Other ways to play</button>
        </> : <>
          <button className="action-main w-full" onClick={()=>send("queue")}>Find a player</button>
          <button className="action-quiet mt-3 w-full" onClick={()=>{setCopied(false);send("host");}}>Invite a friend</button>
        </>)}
        <p className="mt-4 text-sm text-ink-soft">Each player has 45 seconds for their first move. Moves and clocks are processed on the server. <Link className="underline" href="/privacy">Privacy</Link></p>
        <Link className="text-link mt-2" href="/play">Play a bot instead</Link>
      </div>
    </Panel>
  </div>;
}

function Clocks({table}:{table:View}) {
  const [elapsed,setElapsed]=useState(0);
  useEffect(()=>{
    if (!table.clock.running) return;
    const from=performance.now();
    const timer=setInterval(()=>setElapsed(performance.now()-from),200);
    return ()=>clearInterval(timer);
  },[table]);
  const now=table.now+elapsed;
  return <div className="flex gap-2">
    {(["white","black"] as const).map(side=><div key={side} className={`flex flex-1 flex-wrap items-center justify-between gap-1 rounded-lg px-3 py-2 tabular-nums ${table.clock.running===side?"bg-harbor text-white":"bg-slate-100 text-ink"}`}>
      <span className="text-sm capitalize">{side}{table.side===side?" (you)":""}</span>
      <strong>{formatTime(timeLeft(table.clock,side,now))}</strong>
    </div>)}
  </div>;
}

function OnlineBoard({table,send,connection}:{table:View;send:(action:string,move?:Command["move"])=>void;connection:React.ReactNode}) {
  const [confirm,setConfirm]=useState(false);
  const {game,side,status,offer,rematch,connected}=table;
  const live=status==="playing";
  const turn=turnOf(game)===side;
  const early=game.moves.length<2;
  const result=status==="closed"?"Game cancelled":status==="draw"?"Draw":status===side?"You won!":"You lost";
  return <GameShell finished={!live}
    strip={<Clocks key={table.now} table={table}/>}
    board={<GameBoard fen={game.fen} orientation={side} checkedSquare={checkedKing(game)}
      lastMove={game.moves.at(-1)} moves={live && turn && !connection ? legalMoves(game):[]}
      onMove={move=>send("move",move)}/>}
    panel={<Panel className="p-4">
      <div className="hidden md:block"><Clocks key={table.now} table={table}/></div>
      <h1 aria-live="polite" className="mt-3 font-display text-2xl">{live ? turn?"Your move":"Opponent’s move" : result}</h1>
      {connection}
      <p className="my-2 text-sm text-ink-soft">{live ? early?"First move within 45 seconds · 5 + 0":"Casual · 5 + 0" : table.reason}</p>
      {!connected && <p className="note">Opponent disconnected.{live && " The clock keeps running."}</p>}
      <fieldset disabled={!!connection} className="mt-3 grid gap-2">
        {live ? <>
          <button className="action-quiet" disabled={offer===side} onClick={()=>send("draw")}>{offer===side?"Draw offered":offer?"Accept draw":"Offer draw"}</button>
          {offer && offer!==side && <button className="action-quiet" onClick={()=>send("decline")}>Decline draw</button>}
          {confirm ? <>
            <button className="action-main" onClick={()=>send(early?"abort":"resign")}>{early?"Confirm cancellation":"Confirm resignation"}</button>
            <button className="action-quiet" onClick={()=>setConfirm(false)}>Keep playing</button>
          </> : <button className="action-quiet" onClick={()=>setConfirm(true)}>{early?"Cancel game":"Resign"}</button>}
        </> : <>
          <button disabled={!connected || rematch===side} className="action-main" onClick={()=>send("rematch")}>{rematch===side?"Waiting for opponent…":rematch?"Accept rematch":"Rematch · swap colors"}</button>
          <button className="action-quiet" onClick={()=>send("leave")}>Back to lobby</button>
        </>}
      </fieldset>
      <MoveList game={game}/>
      {!live && <GameReview game={game} player={side}/>}
    </Panel>}/>;
}
