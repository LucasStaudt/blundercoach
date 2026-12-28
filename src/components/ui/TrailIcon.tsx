const paths = {
  "/": "M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10",
  "/play": "M5 16 9 13l3 1-1 4H6m-1 3h14m-1-3c2-6 1-11-5-13l-1-3-3 4-5 5 2 3m4-6h.2",
  "/tactics": "M12 6a7 7 0 1 0 6 6M12 2a10 10 0 1 0 10 10M12 12l8-8m-4 4V5l4-3v2h2l-3 4Z",
  "/coach": "M3 5q4-2 9 1 5-3 9-1v14q-4-2-9 1-5-3-9-1Zm9 1v14M6 9l3 1m6 0 3-1",
  "/powers": "M13 2 4 14h7l-1 8 10-13h-8Z",
  "/road-to-gm": "M4 20 9 9l4 7 3-4 5 8ZM9 9V2l7 2-7 2",
  "/profile": "M12 4a4 4 0 1 0 .01 8A4 4 0 0 0 12 4ZM4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1",
  forward: "M4 12h15m-6-6 6 6-6 6",
  back: "M20 12H5m6-6-6 6 6 6",
  cup: "M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 2v5m-5 2h10",
  players: "M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M9 4a3 3 0 1 0 .01 6A3 3 0 0 0 9 4m7 0a3 3 0 0 1 0 6m1 3q4 1 4 6",
  map: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16",
  travel: "M3 12 21 3l-8 18-2-8Zm8 1L21 3",
};

export function TrailIcon({ name, className = "size-5" }: { name: keyof typeof paths; className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" className={className}><path d={paths[name]} /></svg>;
}

export function KnightMark() {
  return <svg aria-hidden="true" viewBox="0 0 36 36" className="size-9 shrink-0">
    <path fill="#60d5bd" d="M6 27c0-6 4-7 10-10l-2-2-6 3-4-5 9-8 2-5 4 5c9 1 12 10 10 22H17l6-7-12 7Z"/>
    <path fill="#102527" d="m12 10 4-1-2 3Z"/>
    <path fill="#ffc373" d="M5 30h24v3H5zm22-25 3-3 3 3-3 3Z"/>
  </svg>;
}
