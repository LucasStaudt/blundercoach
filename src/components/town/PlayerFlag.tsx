import Image from "next/image";
import { flagOf } from "./flag";

export function PlayerFlag({country}: {country:string}) {
  const flag = flagOf(country);
  if (!flag) return null;
  const name = new Intl.DisplayNames(["en"], {type:"region"}).of(country) ?? country;
  return <Image unoptimized src={flag} width={20} height={15} alt={name} title={name}
    className="mr-1.5 inline-block align-middle rounded-[2px] ring-1 ring-black/20"/>;
}
