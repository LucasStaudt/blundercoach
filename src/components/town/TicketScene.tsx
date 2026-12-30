"use client";

import { useEffect, useRef, useState } from "react";
import { useModal } from "@/components/ui/useModal";
import type { Hero } from "@/core/road/road";
import { CHAPTER_OPENING } from "@/core/road/story";

type Props = {hero:Hero; ticket:boolean; onClose:()=>void; replay?:boolean};

export function TicketScene({hero,ticket,onClose,replay}:Props) {
  const modal = useModal(undefined,onClose);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [run,setRun] = useState({number:0,record:false});
  const [status,setStatus] = useState<"loading"|"playing"|"done"|"failed">("loading");
  const [video,setVideo] = useState("");
  const [format,setFormat] = useState("");
  const [error,setError] = useState(false);
  useEffect(()=>{
    const surface=canvas.current!;
    let cancelled=false, frame=0, url="";
    let dispose:(()=>void)|undefined;
    let recorder:MediaRecorder|undefined;
    let stream:MediaStream|undefined;
    async function start() {
      const {prepareFilm,duration}=await import("./ticketFilm");
      if(cancelled) return;
      const film=await prepareFilm(surface,hero,ticket);
      if(cancelled) return film.dispose();
      dispose=film.dispose;
      const mime=typeof MediaRecorder!=="undefined" && typeof surface.captureStream==="function"
        ? ["video/mp4","video/webm"].find(type=>MediaRecorder.isTypeSupported(type)) : undefined;
      setFormat(mime ?? "");
      if(!run.number && matchMedia("(prefers-reduced-motion: reduce)").matches) {
        film.draw(duration);
        setStatus("done");
        return;
      }
      if(run.record && mime) {
        try {
          stream=surface.captureStream(30);
          recorder=new MediaRecorder(stream,{mimeType:mime});
          const chunks:Blob[]=[];
          recorder.ondataavailable=e=>{if(e.data.size) chunks.push(e.data);};
          recorder.onstop=()=>{
            stream?.getTracks().forEach(track=>track.stop());
            if(cancelled) return;
            if(!chunks.length) return setError(true);
            url=URL.createObjectURL(new Blob(chunks,{type:mime}));
            setVideo(url);
          };
          recorder.onerror=()=>{if(!cancelled) setError(true);};
          recorder.start();
        } catch {setError(true);}
      }
      setStatus("playing");
      const begin=performance.now();
      function tick(now:number) {
        const elapsed=Math.max(0,now-begin);
        film.draw(Math.min(duration,elapsed));
        if(elapsed<duration) frame=requestAnimationFrame(tick);
        else {
          if(recorder?.state==="recording") recorder.stop();
          setStatus("done");
        }
      }
      tick(begin);
    }
    start().catch(()=>{if(!cancelled) setStatus("failed");});
    return ()=>{
      cancelled=true;
      cancelAnimationFrame(frame);
      if(recorder?.state==="recording") recorder.stop();
      stream?.getTracks().forEach(track=>track.stop());
      if(url) URL.revokeObjectURL(url);
      dispose?.();
    };
  },[hero,ticket,run]);

  function play(record:boolean) {
    setError(false);
    setVideo("");
    setStatus("loading");
    setRun({number:run.number+1,record});
  }
  const title=ticket?"Regional champion!":CHAPTER_OPENING[2]![0].title;
  const done=status==="done";
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/85 p-3">
    <section {...modal} aria-label={title} className="max-h-full w-full max-w-3xl overflow-auto rounded-2xl bg-harbor text-white">
      <h2 className="px-5 py-3 font-display text-xl text-amberlight">{title}</h2>
      <canvas ref={canvas} width={960} height={540} aria-hidden="true"
        className={status==="failed"?"hidden":"mx-auto aspect-video max-h-[53dvh] w-full bg-black object-contain"}/>
      <div className="p-4">
        <p className="leading-snug">{ticket
          ? `Nana hands you the gold medal and an open ticket, ${hero.name}. Choose when to leave and which club will host your first Nationals.`
          : "The Park Master has entered you in the Regional at the local harbor club. First prize is a ticket to Nationals."}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button className="action-main" onClick={onClose}>{replay?"Close":ticket?"See results":"Walk to the harbor"}</button>
          {done && <button className="min-h-11 underline" onClick={()=>play(false)}>Replay</button>}
          {done && format && !video && <button className="min-h-11 underline" onClick={()=>play(true)}>Record video</button>}
          {run.record && status==="playing" && <span role="status">Recording… Keep this tab open.</span>}
          {video && <a className="action-quiet" download={`blundercoach-${ticket?"ticket":"invitation"}.${format.split("/")[1]}`} href={video}>Download video</a>}
        </div>
        {error && <p role="alert">Video export is unavailable in this browser.</p>}
      </div>
    </section>
  </div>;
}
