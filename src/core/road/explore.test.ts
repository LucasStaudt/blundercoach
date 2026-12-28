import { describe, expect, it } from "vitest";
import { EMPTY_ROAD, selectDifficulty, winDuel } from "./road";
import { hasTravelPass } from "./tournament";
import { COUNTRIES } from "./countries";
import { district } from "./district";
import { localClub, STOPS, visitChapter } from "./explore";
import { CLUB_EXIT, mapOf } from "./map";
import { createWorld, pathToTalk } from "./world";

describe("City trips", () => {
  it("awards unlimited travel only after the regional final in this difficulty", () => {
    const before = winDuel(winDuel(EMPTY_ROAD,"speed"),"theory");
    expect(hasTravelPass(before)).toBe(false);
    expect(hasTravelPass(winDuel(before,"simul"))).toBe(false);
    const winner = winDuel(before,"champion");
    expect(hasTravelPass(winner)).toBe(true);
    const hard = selectDifficulty(winner,"hard",1);
    expect(hasTravelPass(hard)).toBe(false);
    expect(hasTravelPass(selectDifficulty(hard,"medium",2))).toBe(true);
  });

  it("offers three distinct playable levels for each destination", () => {
    for (const country of COUNTRIES) {
      const club = localClub(country);
      expect(new Set(club.map(bot => bot.id)).size).toBe(3);
      expect(club[0].rating).toBeLessThan(club[1].rating);
      expect(club[1].rating).toBeLessThan(club[2].rating);
    }
  });

  it.each(["BR","NO","IN"])("connects all three stops in %s", country => {
    const map = district(mapOf("town", visitChapter(country)),country);
    const cells = Object.values(STOPS).map(stop => stop.cell);
    const world = createWorld(map,[...cells,[11,10],[15,8],[5,7]]);
    for (const cell of cells) {
      expect(createWorld(map,[]).isFree(cell)).toBe(true);
      expect(pathToTalk(world,map.start,cell)).not.toBeNull();
      expect(pathToTalk(world,CLUB_EXIT,cell)).not.toBeNull();
    }
  });
});
