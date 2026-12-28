// Depois do final: o que cada um diz, para sempre.
import type { PersonId } from "../people";
import type { Lines } from "./types";

export const EPILOGUE_LINES: Partial<Record<PersonId, Lines>> = {
  master: ["All those years, and he came back on a morning when I was watching you play. It was a good game. I'd watch it again.", "It's his move. He's been thinking since Tuesday. Play me while I wait?"],
  overlord: ["Call me Pete. \"Grand Overlord\" was mostly for the mail.", "I let the Professor keep my button. I don't need a clock for this one. Another game? The queens are taking turns now."],
  scout: ["I live at the melon stand now. My job is called \"customer.\"", "I put your roof back. Which way up does it go? Oh. Another game? The Kevins miss you."],
  inspector: ["Invasion closed. Reason: friendship. I had to print a new form.", "You are now number one in the galaxy, {name}. It comes with a certificate. The certificate needs a certificate.", "I'm on vacation, so I'm fixing the forms at your post office. Shall we play again?"],
  bishop: ["Pete showed me the way they flew here. It's one long diagonal across the galaxy. I had to sit down.", "Another game? No hard feelings. There never were."],
  kid: ["I'm not the leader of Earth anymore. It was mostly meetings.", "There's a new kid with three pawns. I'm going to let them win. Once. Race me?"],
  vendor: ["You saved the planet! Free melon for life. One life, one melon."],
  speed: ["I'm playing a slow game with Tom. It's day nine. I looked out of the window. There are birds!", "A quick one, before he moves?"],
  theory: ["My new book is about what happens after move ten. The pages are blank. It's my best one.", "You can write in it. A friendly game?"],
  champion: ["Pete tried on the scarf. It fits around him, the Park Master and the table. All those years, and I didn't know who I was knitting for.", "I've started yours again, dear. A short one. A friendly game?"],
  presto: ["The rabbit left me for Zib. He says the melons are better. I can't argue."],
  penny: ["I gave somebody a pen today. A present! I felt strange for an hour. Then I felt fine."],
  vance: ["They offered me a real statue, and I said no. Have you ever stood still? Nobody talks to you.", "Could I have your autograph? It's for a friend. His name is also Sterling."],
  decimal: ["I'm happy. I didn't measure it."],
  fortuna: ["I stepped on a dark square today, on purpose. Nothing happened. I've been standing on it since lunch."],
  sylvie: ["Somebody bumped into me today, and they said sorry. I said, \"That's fine.\" It just came out!"],
  philidor: ["The pawns were asking about you. Well, Margaret was."],
  anderssen: ["Gwen gave me a cake, so I gave it back, so she gave it back. We've been playing for three days."],
  morphy: ["The book is open, and we can go home whenever we like. But it's such a nice town. One more page."],
  gwen: ["I gave Pete a rook, and he gave me a small moon. I'm not sure which of us is winning."],
  carl: ["I went for a walk today. Outside. No walls at all. My king would have hated it. I loved it."],
  tom: ["The fleet's best player resigned. He had grandchildren to see. So now I'm teaching Blitz to wait."],
  kit: ["I'm playing my own opening now. I checked, and nobody's ever played it. I'm a little scared. It's great."],
  bea: ["I walked forward today, just to try it. You can see where you're going! Did everybody know this?"],
  hugo: ["The elbow says you'll be back for another game. It's been wrong before. But not about you."],
};
