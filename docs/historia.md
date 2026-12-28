# Road To GM: a história inteira

> **Onde está o texto que vale:** as falas do jogo ficam em `src/core/road/story.ts`, `src/core/road/people.ts` e `src/core/road/chapters/`. Este documento é o plano da história e não acompanha cada ajuste. Depois das revisões de 25 de dezembro de 2026, mudaram: a explicação dos cinco minutos do Pete (capítulos 5 e 6), as falas de revanche, os fãs depois de cada final, várias dicas, a posição inicial do Blitz e o fim, que agora tem três cartões. Na invasão, a pessoa começa de frente para a nave.

## O que mudou em 27/12/2026

O código vale mais que o plano abaixo. Desde que ele foi escrito, a Anne trocou o visual e parte da história, e uma revisão acertou o texto com isso:

- **O fio da história** é a cadeira: no sonho do começo, "Who saved me a seat?"; no fim, é a pessoa que guarda a cadeira para outra criança.
- **Não há nave.** Os visitantes chegam com bagagem (cem malas perto da fonte, no capítulo 5). Zib se disfarça com um **chapéu muito alto**, por causa das orelhas, no lugar do casaco prateado e do pescoço comprido.
- **Victor Knell** é o rival opcional e muda a cada capítulo (`chapters/victor.ts`): começa com dois cartões, um deles "runner-up", e termina na praça, com um cartão novo e uma cadeira guardada.
- **Depois de cada torneio a festa é na praça:** a tabela final abre sozinha, e quem jogou, o árbitro e os amigos comentam a vitória (`PARTY`, em `residents.ts`).
- **O momento do título de Grande Mestre responde ao sonho** (`titles.ts` e a fala da Kid depois da segunda rodada do mundial).
- **No final**, o Mestre tira a súmula que calçava a mesa, e o Pete entrega o melão, ainda gelado.
- **A pessoa escolhe a sede do nacional** entre cinco clubes do norte.

### O Victor segura a cadeira (escolha da Anne, 27/12/2026)

- **Quando:** depois de vencer o Inspetor e antes do último duelo.
- **A chegada:** ao voltar para a praça, o Inspetor lê o verso da autorização: cadeira vazia entrega o planeta em um minuto. O Victor chega correndo e senta, com o cartão de vice-campeão. Aparece uma vez em cada dificuldade.
- **Na mesa:** falar com o Victor ou com o Soberano abre a mesma conversa. O Victor devolve a cadeira, levanta, e a pessoa senta. Só então o Soberano fala: "He kept that one for you. Nobody ever kept one for me."
- **Se a pessoa deixa para depois ou perde:** ela levanta e o Victor senta de novo. "You got up, so I sat down."
- **No final:** o Mestre diz a mesma coisa ao Pete: "I kept your chair."
- **Onde fica:** `chapters/chair.ts` (falas), `scene/keeper.ts` (o Victor correndo, sentando e levantando).

### Ideias que esperam a escolha da Anne (não estão no jogo)

1. **Uma última corrida com a criança nova**, bem fácil, jogável no epílogo.
2. **A final do mundial na mesa que balança**, ao ar livre, pela regra sete.

## O plano original

Escrita em 25/12/2026. Os capítulos 1 e 2 já estão no jogo. Os capítulos 3 a 6 e o final foram escolhidos pelo roteirista a pedido da Anne, que ainda vai revisar: **tudo daqui em diante é "ideia" até ela aprovar.** As escolhas que ela pode querer mudar estão no fim.

As falas em inglês são finais. Cada bloco `ts` é copiável; os nomes das constantes são sugestões.

## Subida: rating, títulos e Top 100

Pedido da Anne em 25/12/2026: enfrentar gente importante desde cedo, ver o próprio rating e título, e ter um lugar no Top 100 da cidade, da região, do país e do mundo. Isto substitui os ratings da tabela dos 18 duelos, mais abaixo.

- **Onde fica:** `titles.ts` (escada), `rankedPeople.ts` (rating de cada personagem), `strangers.ts` (os nomes inventados), `rankings.ts` (as listas). Nada novo é salvo: tudo sai dos duelos vencidos.
- **Rating depois de cada duelo:** 500, 660, 820 / 1000, 1250, 1600 / 2000, 2200, 2300 / 2400, 2500, 2800 / 2820, 2840, 2860 / 2900, 2950, 3000.
- **Títulos:** Rookie (0), Park player (500), Club player (1000), Expert (2000), NM (2200), FM (2300), IM (2400), GM (2500). Os quatro primeiros são do jogo; os outros existem, com esses ratings usuais. Do capítulo 3 ao GM, cada vitória dá um. IM e GM também pedem três normas, que a história resume em "the last norm".
- **Listas:** cada capítulo sobe uma e termina entrando na seguinte. Cidade no 1, região no 2, país no 3, mundo no 4, e galáxia, por piada, no 6. As lendas não têm rating, porque ele não existia.
- **Sylvie Sol na praça (caps. 1 a 3):** a campeã do mundo joga uma simultânea. Depois da primeira vitória, a pessoa tenta aguentar 15 lances contra ela só com rei e peões (`simul`). É fora da ordem: não trava a história. Ela volta como rival na final do mundial.
- **Sterling Vance no capítulo 2:** o número 1 do país nega o autógrafo porque a pessoa não está no Top 100 do país. No capítulo 3, ela está, e ele assina.
- **A cidade é a capital**, como a Anne imaginou. O teto que sumiu é o do salão nacional, do outro lado da cidade.

## Viagem pelo mundo

Ideia da Anne: escolher o país no mapa-múndi, começar na capital e viajar para os torneios. Os detalhes abaixo são escolhas nossas até ela dizer o que acha.

- **Capítulo 1, em casa:** a praça da capital, com a bandeira do país escolhido.
- **Capítulo 2, o porto:** o regional é em uma cidade de praia, a uma viagem de ônibus. A praça inteira vai junto.
- **Capítulo 3, o norte:** sem teto no salão nacional, o campeonato vai para o único clube que atendeu o telefone, em outro país, por engano. É na Islândia. Para quem joga pela Islândia, é na Finlândia.
- **Capítulo 4, a volta:** o mundial é na cidade da pessoa, porque o patrocinador misterioso exigiu. Daí até o fim, tudo é em casa.
- **O Mestre da Praça** viaja como árbitro: só sai da mesa para ver a pessoa jogar.
- **Onde fica:** `journey.ts` (trajetos), `map.ts` (`HARBOR` e `SNOW`), `scene/lands.ts` (cores e objetos de cada lugar), `TripMap.tsx` e `CountryMap.tsx` (mapas). Nada novo é salvo.
- **Mapa:** `scripts/montar-mapa.mjs` gera `public/world.svg` e `atlas.json` com dados do Natural Earth, de domínio público. Sem fronteiras, para não tomar partido em disputas.
- **Força da Sylvie na simultânea (simulação de 15 lances, 231 partidas):** os bots de quatro níveis aguentaram de 76% a 86% das vezes na primeira tentativa.

## A história em um minuto

Há muito tempo, um sujeito quieto chamado Pete, de casaco prateado e pescoço comprido, jogou uma partida com o Mestre da Praça. Fez um lance, foi comprar um melão, pagou com o botão do próprio relógio de xadrez e disse que voltava em cinco minutos. O Mestre senta naquela mesa todos os dias desde então.

Pete é um alienígena. Os cinco minutos dele duraram 57 anos daqui. Quando volta, já Grande Soberano de uma frota, acha a cadeira vazia: naquela manhã o Mestre estava no clube, vendo a pessoa jogar. Magoado, Pete toma a mesa, a praça e o planeta, que está preso à praça. O Mestre invoca a regra sete, a da mesa que balança, e a Terra ganha três partidas de volta.

A pessoa vence. O recibo do melão prova que o relógio sem botão nunca passou a vez: quem perdeu por tempo foi Pete. O Mestre sempre soube e nunca reclamou. Os dois terminam a partida.

**Tema:** xadrez precisa de alguém na outra cadeira. O Soberano tem três damas que não se ajudam; a pessoa tem um time e uma cidade inteira.

**Tom:** comédia de situação, sem vilão de verdade. A emoção aparece pouco e só no fim.

## Pistas e pagamentos

| Pista | Onde aparece | Onde paga |
| --- | --- | --- |
| Pete e os "cinco minutos" | cap. 1 (troca 2), árbitro no cap. 3, páginas do cap. 5 | cap. 6 e final |
| Botão que brilha | cap. 1 (troca 3), marcador de página no cap. 4, solta as lendas no cap. 5 | cap. 6: o recado das páginas estava dentro dele. Final: era o botão do relógio de Pete |
| O adulto verde que culpou o ônibus | cap. 1 (troca 1) | cap. 6: é Zib, e a frota acha que a Kid Champion lidera a Terra |
| Casaco prateado que compra melões | cap. 2 (troca 4), Tom no cap. 3, patrocinador e Bea no cap. 4, Nana no cap. 5 | cap. 6: Zib na barraca |
| Regra sete, a mesa que balança | já existe no cap. 2; volta no cap. 3 | cap. 6: garante a revanche. Última fala do jogo |
| Recibo velho de Penny | prêmio do cap. 3 | cap. 6: Inspetor lê; final |
| Teto sumido da capital | cap. 3 | cap. 6, vitória sobre Zib, e epílogo |
| Cachecol comprido demais | já existe no cap. 2; cresce nos caps. 3 a 5 | cap. 6 prende a nave; no epílogo serve em Pete |
| Troféu que é "do patrocinador" | cap. 4 | cap. 6, conversa com Zib |
| "Forty years" | já existe nos caps. 1 e 2 | final: "I stopped counting at forty" |
| "Can't reach the pieces" | já existe no cap. 1 | árbitro no fim do cap. 4 |
| O livro até o lance dez | já existe no cap. 2 | epílogo do Professor |

**Piadas recorrentes, com evolução:** Bishop e as diagonais, Carl e o roque, Tom e o tempo, Kit e as cópias, Gwen e os presentes, Blitz e a pressa, as manchetes de Vance. Cada uma ajuda na invasão e muda um pouco no epílogo.

## Trocas nos capítulos 1 e 2

Cinco trocas. O resto fica como está.

**1. `people.ts`, `talkWith`, caso `kid`, antes de vencê-la**
- Atual: `I beat five grown-ups today. One of them said he was sleepy.`
- Nova: `I beat five grown-ups today. One of them was green. He said it was the bus.`

**2. `people.ts`, `talkWith`, caso `master`, antes de vencer Bishop**
- Atual: `I've played at this table every day since before you were born.`
- Nova: `I've sat here every day since before you were born. A fellow called Pete said he'd be back in five minutes.`

**3. `people.ts`, `vendorLine`, caso `kid`**
- Atual: `Looking for a game? The Kid Champion is down the path, by the white fence. She pays me in chocolate coins, so she must win a lot.`
- Nova: `The Kid Champion is down the path, by the white fence. She pays in chocolate coins. My mother once took a glowing button for a melon.`

**4. `people.ts`, `vendorLine`, caso `speed`**
- Atual: `You beat the Park Master, so melon's on me! One slice. The tournament is in the chess club, the yellow house on the west side. Just walk in.`
- Nova: `Melon's on me! One slice. A silver coat bought the rest at midnight. The tournament's in the chess club, the yellow house on the west side.`

**5. `story.ts`, `STORY_END`**
- O texto atual ("Regional champion!" e a mala maior) sai. A mala volta na abertura do capítulo 3, e `STORY_END` passa a ser o final de verdade. A fala da vendedora sem duelo pendente vira a do epílogo.

**Atenção ao construir:** hoje `chapterOf` muda de capítulo assim que o terceiro duelo é vencido. Com o capítulo 3 no ar, as falas de depois da final do regional deixariam de aparecer, como já acontece com as do Mestre no fim do capítulo 1. Sugestão: o capítulo novo só começa quando a pessoa sai do salão (caps. 2 a 4). As falas "depois de 3 rodadas" contam com isso. No cap. 5, a fala do terceiro rival vencido também.

## Os 18 duelos

Rating de história: começa em 400 e só sobe. É separado do rating de verdade do site. O título mundial (2700) abre as lendas.

| # | Cap. | id | Rival | Meta | Ideia de xadrez | Rating depois |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | `kid` | Kid Champion | promote | corrida de peões | 500 |
| 2 | 1 | `bishop` | Bishop | promote | cores das casas, escolta do rei | 620 |
| 3 | 1 | `master` | Park Master | promote | garfos de cavalo | 800 |
| 4 | 2 | `speed` | Blitz | promote | desenvolver contra torres | 950 |
| 5 | 2 | `theory` | The Professor | mate | sair do livro, torres unidas | 1120 |
| 6 | 2 | `champion` | Nana | mate | roque e partida completa | 1400 |
| 7 | 3 | `presto` | Presto | mate | ver a ameaça do rival antes de jogar | 1600 |
| 8 | 3 | `penny` | Penny Pinch | mate | desenvolvimento vale mais que peões | 1800 |
| 9 | 3 | `vance` | Sterling Vance | mate | defender o rei e contra-atacar no centro | 2100 |
| 10 | 4 | `decimal` | Dex Decimal | promote | transformar um peão a mais em peão passado | 2380 |
| 11 | 4 | `fortuna` | Fortuna Bell | mate | casas fracas de uma cor | 2510 |
| 12 | 4 | `sylvie` | Sylvie Sol | mate | não deixar peças sem defesa | 2700 |
| 13 | 5 | `philidor` | Philidor | promote | correntes de peões, bloqueio | 2750 |
| 14 | 5 | `anderssen` | Anderssen | mate | aceitar um sacrifício com o rei seguro | 2800 |
| 15 | 5 | `morphy` | Morphy | mate | todas as peças em jogo, linhas abertas | 2850 |
| 16 | 6 | `scout` | Zib | mate | cavalos no centro, garfos | 2900 |
| 17 | 6 | `inspector` | Inspector Vorm | mate | abrir uma muralha de peões | 2950 |
| 18 | 6 | `overlord` | The Grand Overlord | mate | peças que se ajudam contra damas sozinhas | 3000 |

A ordem das lendas é a cronológica, porque o livro vira página por página.

### Posições iniciais

A pessoa joga sempre de brancas. Todas abrem no `chess.js`. A nota é do Stockfish 19 lite, profundidade 14, em peões a favor da pessoa. Quem fecha os números e a força é o `treinador-xadrez`.

| id | FEN | Nota | O que é | Força pedida |
| --- | --- | --- | --- | --- |
| `presto` | `rnb1k1nr/pppp1ppp/5q2/2b1p3/4P3/2NP4/PPP2PPP/R1BQKBNR w KQkq - 1 4` | +0,4 | Dama preta cedo, ameaçando mate em f2 no próximo lance | Um pouco abaixo de Nana. Vê ataques, esquece a defesa |
| `penny` | `rnbqkbnr/pppp1pp1/7p/8/2B1P3/8/PB3PPP/RN1QK1NR w KQkq - 0 6` | +0,9 | Pretas dois peões à frente e sem nenhuma peça em jogo | Igual a Nana. Captura quase sempre |
| `vance` | `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1` | 0 | Partida normal | Pouco acima de Nana. Gosta de xeques |
| `decimal` | `2r3k1/pp3ppp/2n5/8/8/2N5/PPP2PPP/3R2K1 w - - 0 1` | +2,6 | Final de torre e cavalo, com um peão a mais | Preciso, sem distração |
| `fortuna` | `rnbqk1nr/1p3p1p/p1p1p1p1/3p4/3P4/2N2N2/PPP1PPPP/R1BQKB1R w KQkq - 0 1` | +8,6 | Os oito peões pretos em casas claras; ela não tem o bispo das casas escuras. A pessoa tem dois cavalos em jogo | Acima de Vance |
| `sylvie` | `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1` | 0 | Partida normal | A mais forte sem vantagem inicial. Pune peça solta |
| `philidor` | `4k3/pppppppp/8/8/8/8/PPPPPPPP/1N2K3 w - - 0 1` | +5,2 | Rei e oito peões contra rei, oito peões e um cavalo | Forte |
| `anderssen` | `2bqk2r/pppp1ppp/5n2/2b1p3/4P3/3P4/PPP2PPP/RNBQKBNR w KQk - 0 4` | +7,9 | Ele não tem uma torre nem um cavalo, mas já está atacando | Forte no ataque, sacrifica com gosto |
| `morphy` | `r1bqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2` | +6,4 | Ele joga sem o cavalo da dama | A mais forte das lendas. Desenvolve sempre |
| `scout` | `rnnnknnr/1ppppp2/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1` | +9,3 | Cinco cavalos, duas torres, cinco peões | Média, procura garfos |
| `inspector` | `r1bqkb1r/8/pppppppp/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1` | +10 | Muralha de oito peões, sem cavalos: cavalo fura fila | Forte e paciente |
| `overlord` | `1q1qkq2/2ppppp1/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1` | +4 | Três damas e cinco peões, contra o time completo | A mais forte |

- **Limite dos exércitos estranhos:** o Stockfish 19 cai se houver peças extras sem peões faltando para explicá-las. Três cavalos a mais pedem no máximo cinco peões; duas damas a mais, no máximo seis.
- **Ajuste do chefão:** com quatro peões (`1q1qkq2/2pppp2/...`) a nota sobe para +8,1; com seis (`1q1qkq2/1pppppp1/...`), cai para +2,8.
- O jogo já alivia a cada derrota, então até `vance` e `sylvie` continuam vencíveis.

## Os torneios

A ordem de inscrição desempata quando pontos e soma dos rivais são iguais. Nenhum par se repete, e na última rodada só a pessoa e o rival final têm 2 pontos.

```ts
export const NATIONAL = {
  title: "National championship",
  welcome: "Eight players, three rounds, no roof problems. A win is worth one point, a draw half a point. Win your game to move on to the next round.",
  entrants: ["vance", "penny", "presto", "gwen", "speed", "tom", "kit", "you"],
  rounds: [
    [
      { players: ["you", "presto"], score: 1 },
      { players: ["vance", "kit"], score: 1 },
      { players: ["penny", "tom"], score: 1 },
      { players: ["gwen", "speed"], score: 1 },
    ],
    [
      { players: ["you", "penny"], score: 1 },
      { players: ["vance", "gwen"], score: 1 },
      { players: ["presto", "speed"], score: 1 },
      { players: ["kit", "tom"], score: 0.5 },
    ],
    [
      { players: ["you", "vance"], score: 1 },
      { players: ["gwen", "penny"], score: 1 },
      { players: ["presto", "kit"], score: 0.5 },
      { players: ["tom", "speed"], score: 1 },
    ],
  ],
};

export const WORLD = {
  title: "World championship",
  welcome: "Eight players from around the world, three rounds, one planet. Win your game to move on to the next round. Please don't feed the sponsor.",
  entrants: ["sylvie", "fortuna", "decimal", "bea", "hugo", "kit", "carl", "you"],
  rounds: [
    [
      { players: ["you", "decimal"], score: 1 },
      { players: ["sylvie", "hugo"], score: 1 },
      { players: ["fortuna", "carl"], score: 1 },
      { players: ["bea", "kit"], score: 1 },
    ],
    [
      { players: ["you", "fortuna"], score: 1 },
      { players: ["sylvie", "bea"], score: 1 },
      { players: ["decimal", "carl"], score: 1 },
      { players: ["hugo", "kit"], score: 0.5 },
    ],
    [
      { players: ["you", "sylvie"], score: 1 },
      { players: ["fortuna", "bea"], score: 0.5 },
      { players: ["decimal", "kit"], score: 0.5 },
      { players: ["carl", "hugo"], score: 1 },
    ],
  ],
};
```

**Nacional, tabela conferida** (pontos; soma dos rivais)

- Depois da rodada 1: 1. Vance 1; 2. Penny 1; 3. Gwen 1; 4. você 1; 5. Presto 0; 6. Blitz 0; 7. Tom 0; 8. Kit 0.
- Depois da rodada 2: 1. você 2; 2. Vance 2; 3. Penny 1; 4. Presto 1; 5. Gwen 1; 6. Kit 0,5; 7. Tom 0,5; 8. Blitz 0.
- Depois da rodada 3: 1. você 3 (4,5); 2. Vance 2 (6); 3. Gwen 2 (3); 4. Presto 1,5 (4); 5. Tom 1,5 (2); 6. Penny 1 (6,5); 7. Kit 1 (5); 8. Blitz 0 (5).

**Mundial, tabela conferida** (pontos; soma dos rivais)

- Depois da rodada 1: 1. Sylvie 1; 2. Fortuna 1; 3. Bea 1; 4. você 1; 5. Dex 0; 6. Hugo 0; 7. Kit 0; 8. Carl 0.
- Depois da rodada 2: 1. você 2; 2. Sylvie 2; 3. Bea 1; 4. Fortuna 1; 5. Dex 1; 6. Hugo 0,5; 7. Kit 0,5; 8. Carl 0.
- Depois da rodada 3: 1. você 3 (5); 2. Sylvie 2 (5); 3. Fortuna 1,5 (5,5); 4. Dex 1,5 (5); 5. Bea 1,5 (4,5); 6. Kit 1 (3,5); 7. Carl 1 (3,5); 8. Hugo 0,5 (4).

## Aberturas e final

```ts
export const CHAPTER_OPENING = {
  3: {
    title: "Chapter 3: The missing roof",
    text: "You packed a bigger bag for the national championship, but it never left the house. The hall in the capital lost its roof overnight. The whole roof. Nobody has found it. So the championship moves to the only club that answered the phone: yours.",
  },
  4: {
    title: "Chapter 4: Two letters and a planet",
    text: "More years go by. You stopped growing, but your rating didn't. One more great result and a few points, and you're a Grandmaster. And the world championship is being held in, of all places, your town. A mysterious sponsor is paying for everything, on one condition: it had to be here.",
  },
  5: {
    title: "Chapter 5: The people on the page",
    text: "You're the champion of the world. That night, the Professor falls asleep over a book of old chess games, with the vendor's glowing button as a bookmark. In the morning, three players have stepped off the pages. They're made of ink and old moves, and they only play people with a very high rating. That's you.",
  },
  6: {
    title: "Chapter 6: Five minutes",
    text: "BACK IN FIVE MINUTES. PLEASE DO NOT MOVE THE TABLE. There's only one table in town that never moves. You run outside. A ship is parked on the square, and very polite aliens say that time is up, so the table is theirs. And the square under it. And the planet, since it's attached. The Park Master holds up his badge. \"Rule seven,\" he says. \"That table wobbles. We get a replay.\"",
  },
};

/** Aparece logo depois de vencer o chefão. */
export const STORY_END = {
  title: "Your turn, Pete",
  text: "The Inspector looks up from Penny's old receipt. The Overlord once paid for a melon with the button of his own chess clock. Without it, he could never pass the turn. So it was his time that ran out. By the rules, he lost this game fifty-seven years ago.\n\n\"Fifty-seven?\" says the Park Master. \"I stopped counting at forty.\" He sits down and puts every piece back where it was that day. \"I saw the clock. I never claimed it. You said five minutes, Pete.\"\n\n\"There was a line for the buttons,\" says the Grand Overlord, very quietly.\n\nThe Park Master has had fifty-seven years to think about his move. He pushes one pawn, one square. \"Your turn.\"",
};

/** O cartão seguinte. Depois dele, a cidade fica aberta para sempre. */
export const EPILOGUE = {
  title: "The other chair",
  text: "The ship is still on the square, parked badly. Nobody wants to be the first to say goodbye, so nobody does.\n\nOne morning, the Park Master and Pete go to get a melon. \"Back in five minutes,\" they say. You sit down to keep the table warm. A kid you've never seen walks up, holding three pawns in one hand.\n\n\"Are you waiting for somebody?\"\n\nYou look at the empty chair. \"I think I was,\" you say. \"Sit down. Mind the table, it wobbles.\"",
};

/** Uma linha pequena no capítulo 5, para ninguém tomar as falas por citações. */
export const LEGENDS_NOTE = "The legends' lines are fiction, written for this game. Only the idea that pawns are the soul of chess is Philidor's own.";
```

A última frase do jogo repete a do Mestre no duelo do capítulo 1 ("Mind the table, it wobbles."), então aquela fala precisa ficar como está. O `\n\n` separa parágrafos: o cartão precisa mostrá-los.

## Capítulo 3: duelos

O prêmio agora tem `name` e `text`, no lugar da peça. `PAWN_RULES` é o texto que `master` e `speed` já usam.

```ts
const LOSING_RULE = "A draw counts as a loss. So does running out of pawns.";
const MATE_RULES = ["Give checkmate, like in a normal game.", "A draw counts as a loss."];
const PAWN_RULES = ["Get a pawn to the far end first, or give checkmate.", LOSING_RULE];

export const STORY_3 = {
  presto: {
    rival: "presto",
    title: "Nothing up my sleeve",
    goal: "Round 1: play Presto, at board one",
    challenge: "Watch my left hand. Nothing there! Now watch f2. Actually, no. Don't watch f2.",
    rules: MATE_RULES,
    victory: "You looked at the right hand! Nobody ever looks at the right hand. Here, keep my coin. It always lands on heads.",
    prize: { name: "Two-headed coin", text: "Heads on both sides. Useful for anyone who likes to go first." },
    tips: {
      mated: "Ta-da! After each of my moves, ask what I want to do next. Start with f2: my queen and my bishop both look at it.",
      held: "A draw! My rabbit does that trick too. When you have more pieces, trade pieces, and keep your pawns.",
      resigned: "You left before the end of the trick! When a move scares you, count who attacks that square and who guards it.",
    },
  },
  penny: {
    rival: "penny",
    title: "Free pawns",
    goal: "Round 2: play Penny Pinch, at board one",
    challenge: "You left two pawns lying around, so I took them. Finders keepers. Do you have any more?",
    rules: MATE_RULES,
    victory: "Two pawns up, and I lost. That's bad math. Fine, take this old receipt. I never give things away, so please write that down.",
    prize: { name: "Very old receipt", text: "One melon, paid with one glowing button. Penny bought a whole box of receipts at the market." },
    tips: {
      mated: "I kept the pawns and got the king too! You're behind in pawns, so attack quickly, while my pieces are still at home.",
      held: "A draw, and I kept the change. Put your rooks on the open lines early. If the game goes quiet, my extra pawns win.",
      resigned: "Two pawns down isn't broke! Your bishops already look at my king's side. Bring out the knights, castle, and join them.",
    },
  },
  vance: {
    rival: "vance",
    title: "The national final",
    goal: "Round 3: play Sterling Vance for the title, at board one",
    challenge: "Tomorrow's headline: \"Vance attacks, crowd faints.\" I wrote it last week, so please play along.",
    rules: MATE_RULES,
    victory: "\"Vance loses, hair still perfect.\" Take the trophy. My statue was going to hold it. Now it'll just look surprised.",
    prize: { name: "National trophy", text: "Taller than the last one. It plays a fanfare, and nobody knows how to turn it off." },
    tips: {
      mated: "\"King found alone in the middle!\" Castle early, and leave the pawns in front of your king where they are.",
      held: "\"Vance survives!\" I'll take it. When my attack runs out of steam, my pieces are far from home. Strike back in the middle.",
      resigned: "You can't leave before my big attack! Stop one threat at a time, and trade off the pieces that get near your king.",
    },
  },
};
```

## Capítulo 3: falas

Nas falas de rival, `before` é antes da vez dele, `turn` é na vez dele e `after` é depois de vencido. O número é quantos duelos do capítulo já foram vencidos. O primeiro rival de cada capítulo não tem `before`, porque a vez dele chega junto com o capítulo. `turn` e `after` terminam no botão do duelo. Os moradores também oferecem revanche quando a fala termina em convite; no cap. 6, o Mestre e a Nana não oferecem.

```ts
export const RIVALS_3 = {
  presto: {
    turn: ["Pick a chair. That one? I knew it. I wrote it down this morning.", "My queen comes out early and waves at everybody. It's the best part of the show."],
    after: {
      1: ["You saw the trick! Please don't tell the rabbit. He thinks I'm a real wizard.", "Again, for no points? I have new sleeves."],
      2: ["I made Blitz's queen disappear. He noticed four moves later.", "One more show? Same trick, new hat."],
      3: ["Kit copied my whole act, and we drew. The rabbit clapped for Kit.", "One more show? I need to win him back."],
    },
  },
  penny: {
    before: {
      0: ["Did you know the pens here are free? I have nineteen.", "I'm playing Tom. He gives away so much time, and time is money."],
    },
    turn: ["Tom left a rook out all morning. I took it home, so to speak. One point for me.", "My rule is simple. If it's free, I take it. So, what have you got?"],
    after: {
      2: ["I checked our game again. Every pawn was free, and it still cost me a king.", "Another game? It's free, right?"],
      3: ["Gwen gave me a knight, a rook and her queen. I took them all. Then it was checkmate.", "Another game? I also accept coupons."],
    },
  },
  vance: {
    before: {
      0: ["\"Vance signs autograph for new fan.\" Here you go. You didn't ask, but I could tell.", "My statue goes in the square, by the melons. The pigeons have been informed."],
      1: ["Kit copied my moves and my haircut. I won the game. The haircut was close.", "You have Penny next? Hide your pawns. Hide your pens, too."],
    },
    turn: ["Gwen gave me a rook. \"Vance says thanks, wins anyway.\" So it's you and me.", "I always go for the king. Nobody ever put a quiet move on the front page."],
    after: {
      3: ["\"Second place is the new first!\" Nobody wants to print it.", "Another game? I need a better ending for the sign under my statue."],
    },
  },
};

/** Depois de 0, 1, 2 e 3 rodadas. */
export const PLAYER_LINES_3 = {
  speed: [
    ["Nationals! I ate today's breakfast yesterday, to save time.", "I've got Gwen first. She gives pieces away, and I take them. Four minutes, tops."],
    ["I took everything Gwen gave me. It was a trap. A fast one, at least.", "Presto's next. He says to watch his left hand. I don't have time to watch hands."],
    ["Presto made my queen disappear. I only noticed when I tried to move her.", "Tom's next. He's still on his way from last year."],
    ["Tom beat me! He thought for so long that I gave him a rook, just to see something move.", "Three losses, and I used eleven minutes in total. That has to be a record."],
  ],
  gwen: [
    ["I trained all year. Now I can give up a piece on move one.", "Fine, move two. The rules are very strict."],
    ["Blitz took my bishop before I let go of it. Then his king ran out of squares.", "Now I have Vance. I'm bringing him a rook. It's rude to come with nothing."],
    ["Vance took my rook, kept his king safe and thanked me. The worst kind of person.", "In the final he'll throw everything at your king. Castle, then open up the middle."],
    ["I gave Penny my queen. She looked so happy. It was mate in two.", "Third place! It's my best trophy ever. I'm thinking of giving it away."],
  ],
  tom: [
    ["I left home on Tuesday, so I'm nearly on time.", "Don't tell me my first move. I want it to be a surprise."],
    ["Penny won. Then she charged me for the chair.", "A fellow in a silver coat watched my whole game. Nobody ever stays for the whole game."],
    ["Kit and I drew. Very patient, that Kit.", "The silver coat was back. He ate a melon in the last row. With the skin on."],
    ["I won! I won a game! Give me a minute. Or forty.", "I found the right move and still had time left. Is this how other people live?"],
  ],
  kit: [
    ["I asked the barber for your haircut. He had questions.", "I'm playing Vance. I'll copy him until one of us gets confused."],
    ["Vance checkmated me while I was copying his hair.", "I've got Tom next. How do you copy somebody who doesn't move?"],
    ["I copied Tom. We both sat there for three hours. A draw!", "It was the best nap of my career."],
    ["I learned Presto's tricks by copying them. We drew, and I think I own a rabbit now.", "What are you doing after this? I'm doing that too."],
  ],
};

export const ARBITER_LINES_3 = [
  [
    "Nationals, in my club! They gave me a bigger badge. It's heavy on one side, so now I wobble too.",
    "A win is one point, a draw is half. You start with Presto, at board one.",
    "And rule seven still stands: a wobbly table gets a replay. Want to warm up against my knights?",
  ],
  ["One point! Penny is next, at board one. Count your pieces before you sit down.", "If a fellow called Pete looks for me, I'm in here. Knights while you wait?"],
  ["Two out of two, and Vance has the same. That makes it the final.", "He wants me to announce him with a trumpet. I own a bell. Knights first?"],
  ["National champion! I rang the bell twice. It's a quiet bell.", "I should get back to my table. Somebody might be waiting. One game first, champion?"],
];

export const RESIDENTS_3 = {
  bishop: ["The capital's roof is gone, and nobody saw a thing. They say it went straight up.", "Straight up! What a strange way to travel. Another game?"],
  kid: ["They said I'm too young for nationals. I told them I'm saving my age for later.", "Race me while you wait? I've got three pawns and half a sandwich."],
  theory: ["I'm not playing this year. I'm writing a book about my third place. It's four hundred pages so far.", "You're the villain. A very polite one. A friendly game, for research?"],
  champion: ["Your scarf reaches the door now, dear. I keep thinking it's done, and then it isn't.", "A friendly game? I'll knit with the other hand."],
  vendor: {
    presto: "No roof, no problem! The nationals are at the chess club, the yellow house on the west side. Presto's first. Check your pockets after.",
    penny: "One win! Penny's next, at the club. She bought my mother's old receipts, the whole box, for two coins. Then she asked for change.",
    vance: "The final, at the club! Vance wants his statue right in front of my melons. Please win.",
  },
};
```

## Capítulo 4: duelos

```ts
export const STORY_4 = {
  decimal: {
    rival: "decimal",
    title: "Point three",
    goal: "Round 1: play Dex Decimal, at board one",
    challenge: "You start one pawn ahead. My computer still gives me a 61.4 percent chance. It has never met you.",
    rules: PAWN_RULES,
    victory: "Error. No, wait. That's a feeling. I think it's surprise, 8.7 out of 10. Give me your paper. I'll sign it.",
    prize: { name: "The last norm", text: "The great result you were missing. Now you need 2500 rating points, and the title is yours." },
    tips: {
      outrun: "My pawn needed 3 moves and yours needed 4. Count both races before you run, and use your rook to slow mine down.",
      "no-pawns": "Zero pawns left. I counted twice. Keep your rook active, but don't leave pawns behind without a guard.",
      held: "0.00, a draw. On the left you have three pawns against my two. Push there, trade, and one of yours will run free.",
      mated: "Checkmate, 100 percent. Your king was locked behind his own pawns. Give him a square to step out to.",
      resigned: "You had a chance and used 0 percent of it. Your rook owns the open file. Slide it to the seventh row, where my pawns live.",
    },
  },
  fortuna: {
    rival: "fortuna",
    title: "The unlucky squares",
    goal: "Round 2: play Fortuna Bell, at board one",
    challenge: "Dark squares are bad luck, so my pawns stay off them. I left one bishop at home, too. In a circle of salt.",
    rules: MATE_RULES,
    victory: "I knew it. I put my left shoe on first today. Here, take one of my lucky socks. The luck likes you better.",
    prize: { name: "Grandmaster title", text: "Two letters in front of your name, forever. And one lucky sock. It has been washed. Once." },
    tips: {
      mated: "Checkmate! I touched wood the whole time. My queen walks on every color, so check where she can land before you attack.",
      held: "A draw, the luckiest way of not losing. You have an extra bishop, so trade the other pieces and let him decide the game.",
      resigned: "Don't go, it's bad luck! My pawns only guard light squares. Put your knights and bishop on dark ones, and no pawn can chase them.",
    },
  },
  sylvie: {
    rival: "sylvie",
    title: "The world final",
    goal: "Round 3: play Sylvie Sol for the world title, at board one",
    challenge: "Hi. Sorry. I'm the world champion. I'll try to make it quick. Oh, that sounded mean. Sorry.",
    rules: MATE_RULES,
    victory: "You won! I'm so... no. You know what? I'm not sorry at all. That was the best game I've had in years.",
    prize: { name: "World trophy", text: "A silver globe, and you're the champion of all of it. The sticker underneath says: Property of the sponsor." },
    tips: {
      mated: "Checkmate. Sorry! I always look for pieces that nobody guards. Before each move, check that all of yours have a friend.",
      held: "A draw, so I keep the title. Sorry! When you're ahead, make a pawn that nobody can block, and I'll have to run after it.",
      resigned: "Was it something I did? Sorry! If you lose a piece, don't leave. Put the others on good squares. I make mistakes too.",
    },
  },
};
```

## Capítulo 4: falas

```ts
export const RIVALS_4 = {
  decimal: {
    turn: ["I slept 7.9 hours and chewed each bite 22 times. I am ready.", "I've played this position 4,000 times at home. Never against somebody who blinks."],
    after: {
      1: ["I asked the computer why I lost. It said \"interesting.\" It has never said that before.", "Again? I'd like to check if the feeling comes back."],
      2: ["I beat Carl. He was 100 percent castled.", "A game for no points? I'm 84.2 percent sure I'd enjoy it."],
      3: ["Kit copied me, and I copy the computer. So the computer drew against itself.", "One more? I've stopped counting. I stopped nine minutes ago."],
    },
  },
  fortuna: {
    before: {
      0: ["Never say \"good luck\" in here. Say \"mind the ladder.\" It's safer.", "I'm playing Carl. I brought my lucky coin, my lucky sock and my other lucky sock."],
    },
    turn: ["Carl castled on move four. Four! Terrible number. I had to win with my eyes half closed.", "Round two, board one. Two plus one is three, and three is good. Sit down, left side first."],
    after: {
      2: ["A Grandmaster! I saw it in my tea. I also saw a spaceship, but it was old tea.", "Another game? Walk around the table once, to be safe."],
      3: ["Bea went backwards and I went around the bad squares, so we never met. A draw!", "Third place. Three is my lucky number, since a minute ago. Another game?"],
    },
  },
  sylvie: {
    before: {
      0: ["Sorry, is this your chair? It's everybody's chair? Then sorry, everybody.", "I'm playing Hugo. I wrote him a card that says sorry. It's for later."],
      1: ["I won in nineteen moves and apologized in seventeen of them.", "You have Fortuna next? She's lovely. I once stepped on her lucky shoelace. I still send flowers."],
    },
    turn: ["You have two points and I have two points, so one of us is going to be sad. Sorry.", "Nobody has surprised me in years. I'd really like that. If it's not too much trouble."],
    after: {
      3: ["I'm going to sleep so well tonight. It's lovely, not being the best at something.", "Could we play again? No pressure. Sorry. A little pressure."],
    },
  },
};

export const PLAYER_LINES_4 = {
  kit: [
    ["I copied you for years, and look, it got me into the world championship!", "I'm playing Bea. She does everything backwards. I should have brought a mirror."],
    ["Bea goes backwards, so I went backwards too. She's had more practice.", "How do you win your games? Slowly, please. I'm writing it down."],
    ["Hugo had a hunch, so I had one too. The same one. A draw!", "Dex is next. He copies a computer. Can you copy a copy?"],
    ["I drew with Dex! And in the middle, I made a move of my own. By accident. It was good.", "Please don't tell anybody. I have a reputation."],
  ],
  carl: [
    ["I castled my way to the world championship. Nobody can believe it. Me neither.", "Fortuna's first. I castle on move four. I hope she likes fours."],
    ["She does not like fours.", "My king was very safe. My other fifteen pieces had a hard day."],
    ["Dex said my castling was 100 percent correct. Then he took everything else.", "I have one idea left. It's a bit wild. I can't even say it out loud."],
    ["I castled on the OTHER side! The long way! And I won!", "I'm a new man. My king has a new view."],
  ],
  bea: [
    ["I always step back first. You jump farther that way.", "I walked here backwards, and a man in a silver coat was following me. He waved. With three hands."],
    ["Kit and I backed away from each other for thirty moves. Kit hit the wall first.", "Sylvie's next. I'll take a step back and see what happens."],
    ["Every time I stepped back, Sylvie stepped forward. And said sorry.", "Now I have Fortuna. She avoids half the board. We may never meet."],
    ["We never met. A draw!", "I'm fifth, but if you read the list from the bottom, I'm fourth. I always read from the bottom."],
  ],
  hugo: [
    ["I don't calculate. I get a hunch in my left elbow, and I trust it.", "The elbow says I'll beat the world champion today."],
    ["The elbow was wrong.", "It also says something very big will land on your square. So don't worry about that."],
    ["Kit and I had the same hunch at the same time. A draw, and a little spooky.", "Carl's next. The elbow says he'll castle. Everybody's elbow says that."],
    ["Carl castled on the long side. The elbow never saw it coming.", "Eighth in the whole world! My mother is going to be unbearable."],
  ],
};

export const ARBITER_LINES_4 = [
  [
    "The world championship, in my club! The sponsor chose us himself. Shy fellow. Never takes off his hat.",
    "He asked if my table in the square was taken. I said yes. By me.",
    "You start with Dex, at board one. A win is one point, a draw is half. Knights first?",
  ],
  ["That was your last norm! Now you need 2500 rating points, and one more win does it.", "Fortuna's next, at board one. Don't walk under anything. Knights first?"],
  ["Grandmaster! I'm not crying. The badge is poking me.", "One game left. Sylvie has two points, same as you. It's for the world. Knights first?"],
  ["World champion. And I remember when you couldn't reach the pieces.", "I'd sit down for a minute, but somebody has to keep my table warm. One game, champion?"],
];

export const RESIDENTS_4 = {
  bishop: ["Players from all over the world, and every one of them walks in straight lines. I'm trying to help.", "Another game? If I lose, I'll tell them it was the wind again."],
  kid: ["\"Kid Champion\" is a title, not an age. I checked. I can keep it forever.", "You're in the big final because of me. I want that on the trophy. Race me?"],
  speed: ["I filled in the entry form so fast that I signed up for a baking contest. I came in second.", "A quick game? I've got a cake in the oven."],
  theory: ["I'm writing the official book of this championship. Chapter one is about the chairs.", "The vendor lent me her glowing button. It makes a lovely bookmark. A friendly game?"],
  champion: ["The scarf goes around the club now, dear. Twice.", "The sponsor saw it and said he knows somebody with the neck for it. Such a nice man. A friendly game?"],
  vendor: {
    decimal: "The whole world is in our chess club, the yellow house on the west side! Dex is first. He weighed my melons. Twice.",
    fortuna: "One more win and you're a Grandmaster! Fortuna's at the club. She buys melons in pairs, so none of them feels alone.",
    sylvie: "The world final, at the club! Sylvie paid for a melon, said sorry, and paid again. The sponsor took all the others.",
  },
};
```

## Capítulo 5: duelos

Tudo acontece no salão do clube, sem tabela e sem árbitro. São figuras feitas de tinta: lembram as partidas, não a vida das pessoas. As únicas referências reais usadas são públicas e ligadas ao tabuleiro: a frase de Philidor sobre os peões, os sacrifícios de Anderssen na partida Imortal, e o desenvolvimento rápido e as partidas com vantagem de peça de Morphy.

```ts
export const STORY_5 = {
  philidor: {
    rival: "philidor",
    title: "The soul of the game",
    goal: "Play Philidor, in the chess club",
    challenge: "I'm only ink, but this much stayed on the page: pawns are the soul of chess. I bring nothing else. You may keep a knight.",
    rules: PAWN_RULES,
    victory: "Your pawns went arm in arm. It's all I ask of them. Take my page. Somebody wrote on it, and it wasn't me.",
    prize: { name: "The pawn page", text: "Glowing letters in the margin say: BACK IN FIVE MINUTES." },
    tips: {
      outrun: "My pawn found an open door. When no pawn of yours can stop mine, send your king or your knight at once.",
      "no-pawns": "You spent them like small coins. Place them in a diagonal line, so each one guards the next.",
      held: "The pawns locked arms, and nobody could pass. Before the last door shuts, trade a pawn and keep one road open.",
      mated: "Checkmate, and with so little! Without queens around, the king is a strong piece. Bring him out, but mind where he steps.",
      resigned: "You would leave all eight of them behind? Put your knight right in front of my fastest pawn. It makes a fine doorstop.",
    },
  },
  anderssen: {
    rival: "anderssen",
    title: "A gift for you",
    goal: "Play Anderssen, in the chess club",
    challenge: "I've already given away a rook and a knight, and you haven't even sat down! Let's see what the rest can do.",
    rules: MATE_RULES,
    victory: "You took the gifts and kept your king safe. That's the hard part. One more gift: my page. It glows a little.",
    prize: { name: "The gift page", text: "The glowing letters on this one say: PLEASE DO NOT MOVE." },
    tips: {
      mated: "Checkmate, with what I had left! Before you take a gift, ask which line it opens. And get your king to safety first.",
      held: "You had more pieces, and I had more fun. When you're ahead, trade queens, and my attack goes home.",
      resigned: "But you're winning! You start a rook and a knight ahead. Castle, trade pieces, and be patient with me.",
    },
  },
  morphy: {
    rival: "morphy",
    title: "Everybody out",
    goal: "Play Morphy, in the chess club",
    challenge: "I'll start without one of my knights, as an old courtesy. The others will be out before your tea is cold.",
    rules: MATE_RULES,
    victory: "Every one of your pieces had a job. I couldn't ask for a better last page. I've folded it into a cup for you.",
    prize: { name: "Legends Cup", text: "A trophy made of paper. Unfold it, and the last letters glow: THE TABLE." },
    tips: {
      mated: "Checkmate. In the opening, try not to move the same piece twice. Bring them all out, and then go hunting.",
      held: "A draw, and a good one. When the middle opens up, put a rook on the open line before your rival does.",
      resigned: "Please stay. Find the piece that hasn't moved yet, and move that one. It helps more often than you'd think.",
    },
  },
};
```

## Capítulo 5: falas

```ts
export const RIVALS_5 = {
  philidor: {
    turn: ["The real Philidor lived long ago. I'm just the part that got printed.", "Say hello to the pawns before you sit. Everyone greets the queen. Nobody greets the pawns."],
    after: {
      1: ["I gave your pawns names. The third one is Margaret. She did very well.", "Shall we take the pawns for another walk?"],
      2: ["Anderssen offered me his bishop. I asked if he had any pawns.", "Shall we take the pawns for another walk? Margaret is ready."],
      3: ["\"Back in five minutes\"? No pawn wrote that. A pawn never goes back.", "Shall we take the pawns for another walk?"],
    },
  },
  anderssen: {
    before: {
      0: ["In his most famous game, the real Anderssen gave away both rooks and his queen. And won!", "I'm only his ink, but I do my best. See Philidor first. His page comes before mine."],
    },
    turn: ["A young woman called Gwen asked me to sign a pawn. Then she gave me the pawn.", "I like her very much. Now, what can I give you?"],
    after: {
      2: ["I'd offer you another rook, but you still have the last one.", "One more game? I'll find something to give away."],
      3: ["\"Please do not move\"? What terrible advice for a chess player!", "One more game? I'll find something to give away."],
    },
  },
  morphy: {
    before: {
      0: ["Good morning. I'm a few pages further on, so please take your time.", "My pieces are already dressed. They don't like to wait, but they're polite about it."],
      1: ["Anderssen is before me. He'll give you things. Say thank you, and look behind them.", "I'll be right here. Everyone on my side is up."],
    },
    turn: ["I can't tell you much about the real Morphy. I only know the moves he left us.", "In those, nobody stays in the back row for long. Shall we?"],
    after: {
      3: ["Thank you. For a moment, I felt printed in color.", "Shall we play again? My pieces never sat back down."],
    },
  },
};

export const RESIDENTS_5 = {
  /** Muda depois que a segunda página aparece. */
  master: {
    default: ["Ink people in my club. I read all the rules, and there's nothing against it.", "They're cleaner than Blitz. A game against my knights?"],
    morphy: ["\"Back in five minutes.\" \"Please do not move.\" That handwriting... No. It can't be.", "Never mind. Old eyes. Give me a game, it'll calm me down."],
  },
  bishop: ["I shook hands with a man made of ink, and now I have a stain. It's diagonal! I'm never washing this shirt.", "Another game? I'll wear gloves."],
  kid: ["I raced the pawn man. He tells his pawns \"well done.\" I tell mine \"faster.\"", "Race me? I'm trying \"well done\" today."],
  speed: ["I asked Morphy for a fast game. His whole army was out before I found my chair. I have a hero now.", "A quick one? Everybody out! Go!"],
  theory: ["I've read about these three all my life. They asked me where the bathroom is.", "Nobody move the bookmark. I think it's holding them up. A friendly game?"],
  champion: ["They're so polite, dear, but they don't eat. I gave the cookies to a man in a silver coat.", "Your scarf reached the pond this morning. A friendly game?"],
  vendor: {
    philidor: "Three gentlemen fell out of the Professor's book! They're in the chess club, on the west side. Philidor's first. He bowed to my smallest melon.",
    anderssen: "Anderssen's next, at the club. He bought a melon and gave it to the first person he saw. It was me.",
    morphy: "Morphy's the last one, at the club. Funny weather, by the way. There's a big round shadow on the square, and no cloud.",
  },
};
```

## Capítulo 6: duelos

Tudo acontece na praça: Zib na barraca de melões, o Inspetor ao lado do poste e o Soberano na mesa do Mestre.

```ts
export const STORY_6 = {
  scout: {
    rival: "scout",
    title: "Five horses",
    goal: "Play Zib, by the melon stand",
    challenge: "Greetings, champion! We studied your game, and the horse is the best one. I brought five. They're all called Kevin.",
    rules: MATE_RULES,
    victory: "All five Kevins! I'll put it in my report: humans strong, melons good. Here's your pass. And your roof. Sorry about the roof.",
    prize: { name: "Visitor pass", text: "The Inspector doesn't talk to anyone without one. There's melon on it." },
    tips: {
      mated: "Checkmate by Kevin! In the middle, a horse reaches eight squares. Use your pawns to keep them out of there.",
      held: "A draw! We have no word for that. You have a queen and two bishops, and I don't. Trade some horses and let them work.",
      resigned: "You give up? To horses? They're very flattered. Don't put two big pieces where one horse can jump at both.",
    },
  },
  inspector: {
    rival: "inspector",
    title: "No jumping the line",
    goal: "Show your pass to Inspector Vorm, by the lamp post in the square",
    challenge: "My pawns form a line. Please open it the proper way. I brought no horses, because horses jump the line.",
    rules: MATE_RULES,
    victory: "Line opened. Papers in order. And what is this in your pocket? A receipt? It's old. It's signed. It's beautiful.",
    prize: { name: "Stamped permit", text: "It allows one human to sit at one table, across from the Grand Overlord." },
    tips: {
      mated: "Checkmate, and filed. My pawns take diagonally, so don't park your big pieces one step away from the line.",
      held: "The line held. Trade a pawn, or even give one up, to open a file. Then put your rooks there. Files are my favorite thing.",
      resigned: "To resign, please use Form 88. We're out of Form 88. So go back and attack the pawn with the fewest guards. Twice.",
    },
  },
  overlord: {
    rival: "overlord",
    title: "The Grand Overlord",
    goal: "Take the empty chair at the Park Master's table",
    challenge: "I left this table for five minutes, and nobody waited for me. So now I have three queens, and I don't need anybody.",
    rules: MATE_RULES,
    victory: "Three queens, and not one helped the others. Yours all came together. Wait. Who's that old man, holding my pawn?",
    prize: { name: "Planet Earth", text: "Returned to its owners, lightly used. The Inspector stamped it twice." },
    tips: {
      mated: "Checkmate. Queens see far. Keep your king behind his pawns, and count how many of my queens can reach him.",
      held: "A draw? Then we both keep waiting. A rook for a queen is a good trade for you. I'm only brave with three.",
      resigned: "You're leaving too? Everyone leaves this table. A small piece with a guard can chase a queen, and she has to run. Try that.",
    },
  },
};
```

## Capítulo 6: falas

```ts
export const RIVALS_6 = {
  scout: {
    turn: ["I was here before, in disguise! A normal green man, from the bus. A small human with a sandwich beat me.", "So I told the fleet that she's your leader. That's why we brought more ships."],
    after: {
      1: ["The silver globe? That was a model. I like to put a sticker on things before I collect them.", "Again? The Kevins are rested. One of them is asleep."],
      2: ["The Inspector lost? He has a form for that. He's never had to look for it before.", "Again? The Kevins asked for you."],
    },
  },
  inspector: {
    before: {
      0: ["No pass, no conversation. This isn't a conversation. It's a notice.", "For a pass, see Zib, by the melons. Zib is always by the melons."],
    },
    turn: ["Name? Planet? Reason for resisting the invasion? Please stay inside the box.", "One Tom is playing the fleet's best player. It has been his move since lunch, so the fleet has to wait."],
    after: {
      2: ["One melon, paid with one button. So the clock had no button. So the turn never... Oh. Oh my.", "Please win slowly. I'm still reading. Or play me again. The line is back up."],
    },
  },
  overlord: {
    before: {
      0: ["I am the Grand Overlord, First of the Long Necks, Owner of the Table.", "Zib first, then the Inspector. Then me. I've waited this long. I can wait for lunch."],
      1: ["I left a message inside my button: \"Back in five minutes.\" Did nobody press it?", "Go and see the Inspector. Even I need his stamp to sit here."],
    },
    turn: ["I came back to finish an old game, and the other chair was empty.", "So now I collect planets. It's not the same. Sit down, human."],
  },
};

/** Conforme o duelo pendente. */
export const RESIDENTS_6 = {
  master: {
    scout: ["I only ever leave my table to watch you play. And that's when they come. There's a ship on my square.", "Rule seven gives us three games: Zib, the Inspector, and the tall one at my table. You're our champion."],
    inspector: ["My eyes aren't what they were. The one at my table, is that a silver coat?", "Never mind. The Inspector's by the lamp post. Bring your papers."],
    overlord: ["Silver coat. Long neck. And he taps the table twice before he moves, like somebody I used to know.", "I can't play, I'm the arbiter. Take my chair, kid. And win. I need to ask him something."],
  },
  bishop: ["Their guards only look forward and sideways. I've crossed the square eleven times.", "I brought back tea, a map and somebody's hat. Another game? Quietly."],
  kid: ["The aliens think I'm the leader of Earth. I haven't said no.", "I gave them homework. Race me? That's an order."],
  speed: ["I warned the whole town in four minutes. Then I played nine aliens at once. I lost, but they're exhausted.", "A quick one, while we still have a planet?"],
  theory: ["Their rulebook has four hundred volumes. I've never been so happy in an emergency.", "Volume nine: \"A clock without its button cannot pass the turn.\" I don't know why, but I underlined it."],
  champion: ["The scarf is finished, dear. I tied it to their ship. Nobody leaves without saying goodbye.", "Now go and play. It's a very good knot."],
  vendor: {
    scout: "Aliens, on my street! And what do they want? Melon! Zib's right here at my stand. Please beat him, he's eating my retirement.",
    inspector: "Next is the Inspector, by the lamp post in the square. He wants a receipt for every melon. I told him Penny has the old ones.",
    overlord: "That's their boss, at the Park Master's table. He keeps looking at the other chair. Go on. We're all right behind you.",
  },
};

/** Os amigos que vieram ajudar, na praça e em volta dela. */
export const FRIENDS_6 = {
  presto: ["I tossed the coin to see who plays White. Heads, it's you! It was always going to be you.", "The aliens checked the coin. Theirs have two heads too."],
  penny: ["They said it would only take five minutes, so I'm charging them for parking. By the minute."],
  vance: ["Shh. I'm a statue. I've been spying on them for two hours. \"Vance finally stands still.\""],
  decimal: ["The computer gives us a 0.0 percent chance. So I turned it off. It's very quiet. I like it."],
  fortuna: ["Are you wearing the lucky sock? Good. It's not for luck. It gets cold at that table."],
  sylvie: ["I said sorry to every guard on the north side. Four of them started crying and went home."],
  philidor: ["Their smallest soldiers march in front, and nobody thanks them. So I did. Eleven have changed sides."],
  anderssen: ["Gwen and I gave the guards a cake, two chairs and a bicycle. They've completely lost the initiative."],
  morphy: ["The whole town is out of bed, and everyone has a job. It's the best opening I've ever seen."],
  gwen: ["I gave them your national trophy. It won't stop playing the fanfare. Nobody on that ship has slept."],
  carl: ["I moved all the grandparents to a corner, behind three big guys. It's called castling."],
  tom: ["I'm playing their best player. They can't attack until I move. I'm thinking."],
  kit: ["Blorp. It's me, Kit! I've been copying them since noon. They made me a captain."],
  bea: ["I'm sneaking up on them backwards. They think I'm leaving."],
  hugo: ["My elbow told everybody. Nobody listens to an elbow."],
};
```

## Epílogo: falas

O nome acima da caixa de diálogo do Soberano passa a ser **Pete**. Ele e o Mestre ficam na mesa, um de cada lado. O cachecol fica no pescoço dele.

```ts
export const EPILOGUE_LINES = {
  master: ["All those years, and he came back on a morning when I was watching you play. It was a good game. I'd watch it again.", "It's his move. He's been thinking since Tuesday. Play me while I wait?"],
  overlord: ["Call me Pete. \"Grand Overlord\" was mostly for the mail.", "I let the Professor keep my button. I don't need a clock for this one. Another game? The queens are taking turns now."],
  scout: ["I live at the melon stand now. My job is called \"customer.\"", "I put your roof back. Which way up does it go? Oh. Another game? The Kevins miss you."],
  inspector: ["Invasion closed. Reason: friendship. I had to print a new form.", "I'm on vacation, so I'm fixing the forms at your post office. Shall we play again?"],
  bishop: ["Pete took me up in the ship. Do you know how it flies? Diagonally. I had to sit down.", "Another game? No hard feelings. There never were."],
  kid: ["I'm not the leader of Earth anymore. It was mostly meetings.", "There's a new kid with three pawns. I'm going to let them win. Once. Race me?"],
  vendor: "You saved the planet! Free melon for life. One life, one melon.",
  speed: ["I'm playing a slow game with Tom. It's day nine. I looked out of the window. There are birds!", "A quick one, before he moves?"],
  theory: ["My new book is about what happens after move ten. The pages are blank. It's my best one.", "You can write in it. A friendly game?"],
  champion: ["Pete tried on the scarf, and it fits! All those years, and I didn't know who I was knitting for.", "I've started yours again, dear. A short one. A friendly game?"],
  presto: ["The rabbit left me for Zib. He says the melons are better. I can't argue."],
  penny: ["I gave somebody a pen today. A present! I felt strange for an hour. Then I felt fine."],
  vance: ["They offered me a real statue, and I said no. Have you ever stood still? Nobody talks to you."],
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
```

Os duelos já vencidos continuam disponíveis com quem já oferecia revanche. As lendas ficam porque Pete deixou o botão no livro.

## Personagens novos

Pronomes: Presto, Vance, Dex, Hugo, Zib, Inspetor e Pete, *he*; Penny, Fortuna, Sylvie e Bea, *she*. Kit nunca recebe pronome.

| Quem | O que quer | Como fala |
| --- | --- | --- |
| Presto | aplausos, principalmente do coelho | truques, ordens de palco, "não olhe" |
| Penny Pinch | nada de graça escapar dela | preços, contas, cupons |
| Sterling Vance | uma estátua | manchetes sobre si mesmo |
| Dex Decimal | sentir alguma coisa | casas decimais |
| Fortuna Bell | sorte garantida | regras supersticiosas que ela inventa na hora |
| Sylvie Sol | ser surpreendida | desculpas |
| Backwards Bea | chegar por outro caminho | tudo do fim para o começo |
| Hunch Hugo | que alguém acredite no cotovelo | "the elbow says" |
| Philidor (tinta) | que tratem bem os peões | cortês, apresenta cada peão |
| Anderssen (tinta) | dar alguma coisa | animado, exclama, presenteia |
| Morphy (tinta) | todos de pé e úteis | baixo, educado, breve |
| Zib | levar lembranças | relatório de turista |
| Inspector Vorm | papéis em ordem | avisos e formulários |
| The Grand Overlord, ou Pete | terminar uma partida antiga | pompa que cai no meio da frase |

### Aparência com as partes atuais

Países são só para a bandeira. As falas não brincam com eles, e podem ser trocados à vontade. Os dos caps. 1 a 3 e Kit e Carl usam a mesma bandeira da pessoa.

```ts
export const NEW_PEOPLE = {
  presto: { name: "Presto", age: "teen", look: { outfit: "shadow", hair: "swept", face: "smirk", eyewear: "none", detail: "none", build: "slim", skin: "#d29a68", hairColor: "#1d1a1c", eyeColor: "#3f9d70", accent: "#e0452b" } },
  penny: { name: "Penny Pinch", age: "teen", look: { outfit: "casual", hair: "bun", face: "calm", eyewear: "square", detail: "none", build: "medium", skin: "#74442a", hairColor: "#1d1a1c", eyeColor: "#4a2f1c", accent: "#2fa877" } },
  vance: { name: "Sterling Vance", age: "teen", look: { outfit: "royal", hair: "messy", face: "smirk", eyewear: "none", detail: "none", build: "broad", skin: "#f2c6a0", hairColor: "#e0b050", eyeColor: "#4a86c0", accent: "#f2b632" } },
  decimal: { name: "Dex Decimal", age: "adult", country: "KE", look: { outfit: "cadet", hair: "locs", face: "calm", eyewear: "round", detail: "none", build: "slim", skin: "#553020", hairColor: "#1d1a1c", eyeColor: "#4a2f1c", accent: "#263a5e" } },
  fortuna: { name: "Fortuna Bell", age: "adult", country: "AU", look: { outfit: "star", hair: "curls", face: "bright", eyewear: "none", detail: "hoops", build: "broad", skin: "#e3ab83", hairColor: "#b5552a", eyeColor: "#8a5a2b", accent: "#f2b632" } },
  sylvie: { name: "Sylvie Sol", age: "adult", country: "UY", look: { outfit: "varsity", hair: "ponytail", face: "calm", eyewear: "none", detail: "freckles", build: "medium", skin: "#b87a4b", hairColor: "#3a2418", eyeColor: "#8a5a2b", accent: "#f4ecd8" } },
  bea: { name: "Backwards Bea", age: "adult", country: "PH", look: { outfit: "street", hair: "bob", face: "bright", eyewear: "goggles", detail: "none", build: "medium", skin: "#d29a68", hairColor: "#1d1a1c", eyeColor: "#4a2f1c", accent: "#2fa877" } },
  hugo: { name: "Hunch Hugo", age: "adult", country: "NO", look: { outfit: "casual", hair: "beanie", face: "bright", eyewear: "none", detail: "plaster", build: "broad", skin: "#f9dcc4", hairColor: "#6e432a", eyeColor: "#4a86c0", accent: "#e0452b" } },
};
```

**Quem volta:** Kit fica `teen` no cap. 3 e `adult` a partir do 4; Gwen, Tom e Carl ficam `teen` no 3 e `adult` a partir do 4, com a mesma aparência. Presto, Penny e Vance ficam `adult` no 6. A Kid Champion pode manter o modelo atual o jogo todo: "a title, not an age" cobre isso.

**As lendas:** corpo adulto em creme e tinta escura, como página impressa, com bordas um pouco borradas. Roupa inspirada em cada época, sem buscar retrato fiel.
- **Philidor:** casaca longa do século 18, colete, peruca clara com rabo curto e laço. Um peão no bolso do peito.
- **Anderssen:** casaco escuro de meados do século 19, gravata larga e um pacote de presente debaixo do braço.
- **Morphy:** casaca curta e justa, laço fino, cabelo repartido de lado. Mangas prontas, postura reta.

**Os alienígenas:** formas simples, sem relação com desenhos conhecidos. Todos têm um detalhe prateado.
- **Zib:** um melão com pernas. Corpo esférico verde com listras claras, um olho grande, três bracinhos (dois na frente, um atrás acenando), pés chatos. Casaco prateado aberto e chapéu pequeno demais. Anda quicando.
- **Inspector Vorm:** um arquivo de escritório vivo. Caixa alta azul-acinzentada com três gavetas; a de cima é a boca. Dois olhos em hastes curtas, dois braços finos, carimbo no lugar de uma das mãos. Quando perde, uma gaveta abre sozinha.
- **The Grand Overlord:** corpo de gota pequeno e lilás, dentro de um casaco prateado enorme. Pescoço muito comprido, cabeça redonda pequena, olhos sonolentos e duas orelhinhas. O pescoço fica reto quando ele se gaba e curva quando fica triste. No epílogo, o cachecol da Nana dá várias voltas nele.

**A nave:** um disco prateado com o teto da capital encaixado em cima, estacionado torto, com o cachecol amarrado em uma das pernas.

### Onde cada um fica

- **Caps. 3 e 4:** salão, com a pessoa na mesa 1, como no regional. Bishop e a Kid Champion voltam como plateia na rodada final; Professor e Nana podem ficar perto da porta. Blitz, no cap. 4, fica na rua.
- **Cap. 5:** Philidor, Anderssen e Morphy em três mesas do salão. O Professor ao lado da mesa 1, com o livro aberto e o botão brilhando. O Mestre também fica no salão: é importante que ele não esteja na mesa da praça.
- **Cap. 6:** Zib ao lado da barraca, o Inspetor junto a um poste da praça, o Soberano na mesa. O Mestre em pé perto dele. Os amigos em volta da praça; se pesar no celular, mostrar só os oito primeiros de `FRIENDS_6`.

## Escolhas que a Anne pode querer mudar

1. **O vilão é um amigo atrasado.** O final é uma reconciliação, não a derrota de um monstro.
2. **As lendas são figuras de tinta** saídas de um livro. Isso deixa claro que é ficção, mas elas são mais "personagens" do que retratos.
3. **Philidor, Anderssen e Morphy, nessa ordem**, a cronológica. No produto a ordem escrita é outra.
4. **Os três torneios são no mesmo clube.** Mudou: agora o segundo é no porto e o terceiro na neve. O salão por dentro é sempre o do sonho da abertura: a história chama de volta para ele.
5. **O personagem principal não fala**, só nas duas últimas frases do jogo.
6. **O prêmio do cap. 3 em diante é objeto ou título**, não peça.
7. **A Kid Champion não cresce**, por piada e para poupar um modelo.
8. **Países dos rivais do cap. 4:** Quênia, Austrália, Uruguai, Filipinas e Noruega, só na bandeira.
9. **Nomes:** Pete, Zib, Inspector Vorm e os cinco cavalos chamados Kevin.
