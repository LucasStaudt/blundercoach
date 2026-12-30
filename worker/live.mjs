import { expireTable, startTable, updateTable, viewOf } from "../src/core/chess/online.ts";

const worker = {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/live") return env.ASSETS.fetch(request);
    if (request.method !== "GET" || request.headers.get("Origin") !== url.origin ||
        request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
      return new Response("WebSocket required", {status:403});
    return env.TABLES.get(env.TABLES.idFromName("casual-5")).fetch(request);
  }
};
export default worker;

const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const send = (ws, data) => {
  if (ws.readyState === 1) ws.send(JSON.stringify(data));
};

// Queue entries exist only on connected sockets. SQLite keeps active boards
// across hibernation and brief disconnects. No identity is sent to the peer.
export class ChessLobby {
  constructor(ctx) {
    this.ctx = ctx;
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS games (id TEXT PRIMARY KEY, w TEXT, b TEXT, due INTEGER, state TEXT)");
    for (const column of ["w","b","due"])
      this.sql.exec(`CREATE INDEX IF NOT EXISTS by_${column} ON games(${column})`);
  }
  async fetch() {
    if (this.ctx.getWebSockets().length >= 400) return new Response("Full",{status:503});
    const [client,server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({last:Date.now()});
    await this.schedule();
    return new Response(null,{status:101,webSocket:client});
  }
  peers() {
    return this.ctx.getWebSockets().filter(ws=>ws.readyState===1)
      .map(ws=>({ws,...ws.deserializeAttachment()}));
  }
  get(key) {
    const [row] = this.sql.exec("SELECT state FROM games WHERE w=? OR b=?",key,key);
    return row && JSON.parse(row.state);
  }
  save(t) {
    this.sql.exec("INSERT OR REPLACE INTO games VALUES(?,?,?,?,?)",t.id,t.white,t.black,t.expires,JSON.stringify(t));
  }
  broadcast(t, now, except) {
    const peers = this.peers().filter(p=>p.ws!==except);
    for (const side of ["white","black"]) {
      const own = peers.find(p=>p.key===t[side]);
      const other = peers.find(p=>p.key===t[side==="white"?"black":"white"]);
      if (own) send(own.ws,{table:viewOf(t,side,!!other,now)});
    }
  }
  schedule() {
    const [row] = this.sql.exec("SELECT min(due) AS due FROM games");
    const idle = this.ctx.getWebSockets().length ? Date.now()+60000 : Infinity;
    const due = Math.min(row.due ?? Infinity,idle);
    if (Number.isFinite(due)) return this.ctx.storage.setAlarm(due);
  }
  alarm() {
    const now = Date.now();
    for (const p of this.peers()) if (now-p.last>90000) p.ws.close(1000,"Idle");
    for (const row of [...this.sql.exec("SELECT state FROM games WHERE due<=?",now)]) {
      const t = JSON.parse(row.state);
      if (t.status==="playing") {
        const ended = expireTable(t,now);
        this.save(ended);
        this.broadcast(ended,now);
      } else {
        this.sql.exec("DELETE FROM games WHERE id=?",t.id);
        for (const p of this.peers()) if (p.key===t.white || p.key===t.black) send(p.ws,{idle:true});
      }
    }
    return this.schedule();
  }
  webSocketClose(ws) {
    const key = ws.deserializeAttachment()?.key;
    const t = key && this.get(key);
    if (t) this.broadcast(t,Date.now(),ws);
  }
  webSocketMessage(ws, raw) {
    if (typeof raw!=="string" || raw.length>512) return ws.close(1008,"Invalid message");
    let cmd;
    try { cmd=JSON.parse(raw); } catch { return ws.close(1008,"Invalid JSON"); }
    if (typeof cmd?.action!=="string") return;
    const now=Date.now(), meta=ws.deserializeAttachment();
    if (now-(meta.window ?? 0)>=1000) { meta.window=now; meta.count=0; }
    if (++meta.count>12) return ws.close(1008,"Slow down");
    meta.last=now;
    if (!meta.key) {
      if (cmd.action!=="hello" || typeof cmd.key!=="string" || !uuid.test(cmd.key)) return ws.close(1008,"Invalid session");
      for (const p of this.peers()) if (p.key===cmd.key) p.ws.close(4001,"Reconnected");
      meta.key=cmd.key;
    }
    ws.serializeAttachment(meta);
    const {key}=meta;
    const current=this.get(key);
    if (current) {
      if (current.status!=="playing" && cmd.action==="leave") {
        this.sql.exec("DELETE FROM games WHERE id=?",current.id);
        send(ws,{idle:true});
        for (const p of this.peers()) if (p.key===current.white || p.key===current.black)
          if (p.ws!==ws) send(p.ws,{idle:true,notice:"Your opponent left the table."});
        return;
      }
      const t=updateTable(expireTable(current,now),key,cmd,now);
      if (t.id!==current.id) this.sql.exec("DELETE FROM games WHERE id=?",current.id);
      if (t!==current) this.save(t);
      if (t!==current || cmd.action==="hello") this.broadcast(t,now);
      else {
        const side=current.white===key?"white":"black";
        send(ws,{table:viewOf(t,side,this.peers().some(p=>p.key===t[side==="white"?"black":"white"]),now)});
      }
      if (t!==current) return this.schedule();
      return;
    }
    if (cmd.action==="ping" && meta.wait) return send(ws,{waiting:meta.wait});
    if (!["queue","host","join"].includes(cmd.action)) {
      ws.serializeAttachment({...meta,wait:null});
      return send(ws,{idle:true});
    }
    const target=cmd.action==="queue" ? "public" : cmd.action==="join" &&
      typeof cmd.code==="string" && uuid.test(cmd.code) ? cmd.code : null;
    const peer=target && this.peers().find(p=>p.key && p.key!==key && p.wait===target && now-p.last<35000);
    if (!peer) {
      if (cmd.action==="join") return send(ws,{idle:true,notice:"Invite unavailable. Ask the host for a new link."});
      meta.wait=target || crypto.randomUUID();
      ws.serializeAttachment(meta);
      return send(ws,{waiting:meta.wait});
    }
    const t=crypto.getRandomValues(new Uint8Array(1))[0]%2
      ? startTable(key,peer.key,now) : startTable(peer.key,key,now);
    this.save(t);
    for (const socket of [ws,peer.ws]) socket.serializeAttachment({...socket.deserializeAttachment(),wait:null});
    this.broadcast(t,now);
    return this.schedule();
  }
}
