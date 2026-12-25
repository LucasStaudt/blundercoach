/** A ideia de cada família de aberturas, em uma ou duas frases simples. */
const IDEAS: Record<string, string> = {
  "King's Pawn Game": "Both sides want the center. Bring out knights and bishops, then castle.",
  "Sicilian Defense": "Black uses the c-pawn to fight for d4, so the two sides end up with different pawns and different plans.",
  "French Defense": "Black plans d5 next. The center gets solid, but Black's bishop on c8 can feel shut in.",
  "Caro-Kann Defense": "Black prepares d5 and keeps a way out for the bishop on c8. It's solid and hard to break.",
  "Scandinavian Defense": "Black hits the e-pawn at once. If the queen takes back on d5, White can often attack her with Nc3.",
  "Pirc Defense": "Black lets White build a center, then attacks it with pieces and pawns.",
  "Modern Defense": "Black puts a bishop on g7 and waits to strike at White's center.",
  "Alekhine Defense": "The knight invites White's pawns to chase it. Later, Black attacks those pawns.",
  "Nimzowitsch Defense": "The knight comes out first and eyes d4 and e5.",
  "Philidor Defense": "Black guards e5 with a pawn. It's sturdy, but a little cramped.",
  "Petrov's Defense": "Instead of guarding e5, Black attacks the pawn on e4.",
  "Italian Game": "The bishop on c4 looks at f7, the square only Black's king defends.",
  "Ruy Lopez": "The bishop on b5 bothers the knight that guards e5.",
  "Scotch Game": "White opens the center right away with d4.",
  "Vienna Game": "White brings out the queenside knight first and can still push the f-pawn.",
  "Four Knights Game": "All the knights come out, and both sides stay balanced.",
  "King's Gambit": "White offers the f-pawn to pull Black's e-pawn out of the center.",
  "King's Gambit Accepted": "Black took the f-pawn. White gets open lines, and a looser king.",
  "King's Gambit Declined": "Black leaves the f-pawn alone and keeps the center.",
  "Queen's Pawn Game": "The pawn on d4 is guarded by the queen, so the center is steady from the start.",
  "Queen's Gambit": "White offers the c-pawn to pull Black's d-pawn out of the center.",
  "Queen's Gambit Declined": "Black holds d5 with another pawn. The position is firm, and plans build slowly.",
  "Queen's Gambit Accepted": "Black took on c4. That pawn is hard to keep, so White usually wins it back.",
  "Slav Defense": "Black holds d5 with the c-pawn, which leaves the bishop on c8 free.",
  "Semi-Slav Defense": "Black guards d5 twice, with pawns on c6 and e6.",
  "Indian Defense": "Black starts with the knight and stops e4 without placing a center pawn yet.",
  "King's Indian Defense": "Black puts a bishop on g7, castles, and lets White take the center to attack it later.",
  "Nimzo-Indian Defense": "The bishop on b4 pins the knight that helps White play e4.",
  "Queen's Indian Defense": "Black's bishop goes to b7 or a6 and watches the light squares.",
  "Grünfeld Defense": "Black lets White have a big center, then attacks it from g7 and c5.",
  "Benoni Defense": "Black's c-pawn challenges d4 from the side. If White pushes to d5, the center locks.",
  "Dutch Defense": "The f-pawn takes control of e4, but it leaves Black's king a bit more open.",
  "Englund Gambit": "Black gives up a pawn for quick play. If White defends calmly, White stays ahead.",
  "English Opening": "White fights for d5 from the side with the c-pawn.",
  "Réti Opening": "White holds back the center pawns and attacks Black's d-pawn from the side.",
  "Zukertort Opening": "The knight stops e5 and leaves White's pawn plans open.",
};

/** "Sicilian Defense: Najdorf Variation" pertence à família "Sicilian Defense". */
export function familyOf(name: string) {
  return name.split(/[:,]/)[0];
}

export function ideaOf(name: string): string | null {
  return IDEAS[familyOf(name)] ?? null;
}

export const FAMILIES_WITH_IDEAS = Object.keys(IDEAS);
