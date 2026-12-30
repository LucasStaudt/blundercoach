// node --import ./scripts/local-models.mjs scripts/test-online.mjs
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import worker, { ChessLobby } from "../worker/live.mjs";
import { expireTable } from "../src/core/chess/online.ts";

const db = new DatabaseSync(":memory:");
const sockets = [];
const ctx = {
  getWebSockets: () => sockets,
  storage: {
    sql: {exec:(sql,...args)=>db.prepare(sql).all(...args)},
    setAlarm: time=>{ctx.due=time;},
  },
};
let lobby = new ChessLobby(ctx);
function connect(key=crypto.randomUUID()) {
  const ws = {
    readyState:1, attachment:{}, key,
    deserializeAttachment(){return structuredClone(this.attachment);},
    serializeAttachment(data){this.attachment=structuredClone(data);},
    close(){this.readyState=3;},
    send(text){this.data=JSON.parse(text);},
    act(action,extra={}) {
      const {id,revision}=this.data?.table ?? {};
      lobby.webSocketMessage(this,JSON.stringify({action,id,revision,...extra}));
    },
    move(from,to){this.act("move",{move:{from,to}});},
  };
  sockets.push(ws);
  ws.act("hello",{key});
  return ws;
}
assert.equal(worker.fetch(new Request("https://example.test/api/live"),{}).status,403);
const host=connect(), guest=connect(), a=connect(), b=connect();
host.act("host");
const code=host.data.waiting;
guest.act("join",{code:"public"});
assert(guest.data.idle);
a.act("queue");
b.act("queue");
guest.act("join",{code});
assert.notEqual(host.data.table.id,a.data.table.id);
assert.equal(guest.data.table.id,host.data.table.id);
assert(!JSON.stringify(host.data).includes(guest.key));
assert(!JSON.stringify(host.data).includes(host.key));
assert.equal(expireTable(lobby.get(host.key),host.data.table.expires).status,"closed");
host.act("draw");
guest.act("draw");
assert.equal(host.data.table.status,"draw");
host.act("leave");
assert(!lobby.get(host.key));
let [w,bk]=a.data.table.side==="white"?[a,b]:[b,a];
bk.move("e7","e5");
w.move("a1","a8");
assert.equal(bk.data.table.revision,0);
w.move("f2","f3");
bk.act("move",{revision:0,move:{from:"e7",to:"e5"}});
assert.equal(bk.data.table.revision,1);
bk.move("e7","e5");
w.close();
lobby.webSocketClose(w);
assert.equal(bk.data.table.connected,false);
lobby=new ChessLobby(ctx);
w=connect(w.key);
assert.equal(w.data.table.game.moves.length,2);
assert.equal(bk.data.table.connected,true);
const game=lobby.get(w.key);
assert.equal(expireTable(game,game.expires).status,"black");
w.move("g2","g4");
bk.move("d8","h4");
assert.equal(w.data.table.status,"black");
assert.equal(bk.data.table.reason,"Checkmate");
w.act("rematch");
bk.act("rematch");
assert.equal(w.data.table.side,"black");
assert.equal(w.data.table.game.moves.length,0);
bk.act("resign");
assert.equal(w.data.table.status,"black");
db.exec("UPDATE games SET due=0");
lobby.alarm();
assert(!lobby.get(w.key));
console.log("Online lobby, invitations, moves, clocks, reconnect, results, rematch and expiry passed.");
