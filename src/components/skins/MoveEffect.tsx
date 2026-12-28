import type { Color } from "@/core/chess/game";
import type { BoardId } from "@/core/skins/boards";
import styles from "./MoveEffect.module.css";

export function MoveEffect({id,to,side}: {id:BoardId;to:string;side:Color}) {
  const file = to.charCodeAt(0)-97;
  const row = 8-Number(to[1]);
  const offset = (n:number) => (side==="white" ? n : 7-n)*12.5+"%";
  return <span aria-hidden="true" className={styles.effect+" "+styles[id]} style={{left:offset(file),top:offset(row)}}/>;
}
