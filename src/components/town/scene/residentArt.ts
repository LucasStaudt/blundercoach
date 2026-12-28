import type { PersonId } from "@/core/road/people";
import { EPILOGUE_CHAPTER } from "@/core/road/road";

const figures: Partial<Record<PersonId,string>> = {
  gwen:"guild7",carl:"cast/6-0",tom:"cast/7-0",kit:"cast/0-0",bea:"cast/5-0",hugo:"cast/4-0",
  vance:"guild3",decimal:"guild4",penny:"guild5",presto:"guild6",
};
export function residentArt(id:PersonId,chapter:number) {
  if(id==="victor") return chapter>=5?"guild2":chapter>=3?"guild1":"guild0";
  if(id==="overlord" && chapter>=EPILOGUE_CHAPTER) return "pete";
  return figures[id] ?? id;
}

