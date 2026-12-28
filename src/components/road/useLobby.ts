"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type {Action,Lobby} from "@/core/road/live";
import { useAccount } from "../account/useAccount";

const empty:Lobby = {members:[],match:null,local:false};
export function useLobby(fast=false) {
  const account=useAccount();
  const owner=account.status==="signed-in"?account.id:account.status;
  const [response,setResponse]=useState<{owner:string;data:Lobby}|null>(null);
  const [error,setError]=useState("");
  const [pending,setPending]=useState(false);
  const lock=useRef(false);
  const data=response?.owner===owner?response.data:empty;
  const send=useCallback(async(action:Action)=>{
    if(lock.current && action.action==="poll") return;
    const poll=action.action==="poll";
    if(!poll){lock.current=true;setPending(true);}
    try{
      const headers:Record<string,string>={"Content-Type":"application/json"};
      if(process.env.NODE_ENV==="development"){
        const id=sessionStorage.getItem("bc-dev-player")??crypto.randomUUID();
        sessionStorage.setItem("bc-dev-player",id);
        headers["x-dev-player"]=id;
      }
      const res=await fetch("/api/players",{method:"POST",headers,body:JSON.stringify(action),signal:AbortSignal.timeout(12000)});
      const value=await res.json();
      if(!res.ok) throw new Error(value.message);
      if(poll && lock.current) return;
      setResponse(old=>old?.owner===owner && JSON.stringify(old.data)===JSON.stringify(value)?old:{owner,data:value});
      if(!poll) setError("");
      return true;
    }catch(e){setError(e instanceof Error ? e.message : "Unable to connect.");}
    finally{if(!poll){lock.current=false;setPending(false);}}
  },[owner]);
  const hasGame=!!data.match;
  useEffect(()=>{
    if(owner==="loading" || (process.env.NODE_ENV!=="development" && account.status!=="signed-in")) return;
    const refresh=()=>{if(!document.hidden) void send({action:"poll"});};
    refresh();
    const timer=setInterval(refresh,fast?(hasGame?1800:5000):12000);
    document.addEventListener("visibilitychange",refresh);
    return ()=>{clearInterval(timer);document.removeEventListener("visibilitychange",refresh);};
  },[owner,send,fast,hasGame,account.status]);
  return {...data,send,pending,error,loaded:response?.owner===owner,account:account.status};
}
