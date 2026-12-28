# Visual do BlunderCoach

O BlunderCoach usa um cavalo com um losango âmbar como assinatura. A navegação em verde-petróleo enquadra os painéis claros e o tabuleiro. A cidade 3D aparece no Road To GM.

O visual nunca:

- usa tema de uma região (nada de cordel, cacto ou chapéu de couro);
- enche a tela: cada cena tem um foco e o resto fica calmo;
- atrapalha a leitura do tabuleiro para ficar mais bonito.

## Cores

As variáveis ficam em `src/app/globals.css`.

| Variável | Cor | Uso |
| --- | --- | --- |
| `ink` | `#0b1f19` | texto, contornos e sombras |
| `ink-soft` | `#536258` | texto secundário sobre branco |
| `paper` | `#ffffff` | painéis |
| `harbor` | `#102527` | menu e rodapé |
| `lagoon` | `#07685e` | ação principal com texto branco |
| `mint` | `#80e1cb` | navegação ativa sobre fundo escuro |
| `amberlight` | `#ffc373` | troféu, prêmio, etiqueta, losango e indicador de aba |
| `mist` | `#e4f3ef` | o que está escolhido, a vez da pessoa e o que deu certo |
| `ground` | `#0b7a53` | destaques no jogo |
| `sun` | `#ff5b3a` | falhas, tempo acabando e erros no tabuleiro |
| `gold` | `#ffc24b` | destaques no tabuleiro e foco |
| `board-light` | `#e9f8ea` | casa clara |
| `board-dark` | `#3f9d70` | casa escura |

- Texto sobre `sun` e `gold` é sempre `ink`. Branco sobre `sun` não tem contraste suficiente (3,1).
- Texto sobre `ground` é branco (5,4).
- `sun` direto sobre `ground` quase some (1,7): sempre com contorno `ink`.
- Nas setas do tabuleiro, `sun` marca o erro e `gold` o melhor lance. No jogo, `gold` marca a peça escolhida e, mais claro, o último lance. `sun` marca o rei em xeque. Ponto `ink` mostra casa possível, e contorno `ink`, captura. O premove usa casa `ground` com contorno `gold`. Ponto `gold` com contorno `ink` mostra uma casa vazia em que dá para soltar o poder.
- No modo Powers, `sun` é o fogo e há cinco cores só dele: `water`, `stone`, `air`, `ice` e `bolt`. Cada elemento tem também um desenho próprio, na barra e no chão, para ninguém depender da cor. Fogo e pedra nunca ficam embaixo de uma peça. Avisos têm moldura tracejada e a contagem de rodadas. Cada cenário tem as suas cores de casa, no lugar das que a pessoa escolheu.

## Fontes

Use a fonte sem serifa do sistema em 16 px. Títulos têm peso 700 e espaçamento levemente reduzido. Use algarismos tabulares nos ratings.

## Formas

- Painel branco com raio de 12 px e sombra suave (`shadow-block`). Separe linhas com divisórias finas.
- Nada de contorno grosso preto: a borda é fina (`border-ink/15`) e só aparece quando separa algo do branco. Dentro do tabuleiro os contornos continuam.
- Aplique `action-main` à ação principal e `action-quiet` às opções secundárias. Em torneios, destaque o nome da próxima rodada e mantenha a volta à cidade logo abaixo.
- Botões com pelo menos 44 px de altura.

Classes prontas em `src/app/globals.css`, para as telas não inventarem cada uma a sua:

| Classe | Quando usar |
| --- | --- |
| `action-main` | a ação principal, uma por painel |
| `action-quiet` | as outras ações |
| `option` | uma escolha entre várias, em caixa (adversário, treinador, tabuleiro). A escolhida fica `mist` com borda `lagoon` |
| `segments` | poucas escolhas curtas lado a lado (cor das peças, relógio, dificuldade) |
| `note` | aviso, fala ou resumo no meio do painel |
| `tag` | etiqueta curta: rating, novidade, prêmio |
| `meter` | barra de progresso |
| `text-link` | link que é uma ação secundária, com altura para o dedo |

`mist` marca também a linha da própria pessoa nas tabelas, a vez dela e o que deu certo.

## Estrutura

- Computador: menu fixo à esquerda. Celular: barra com os mesmos itens embaixo.
- A página inicial serve para escolher o modo.
- Páginas de jogo usam `GameShell`: tabuleiro grande e painel ao lado, ou embaixo no celular.

## O mundo do Road To GM

Um diorama visto de cima, ao entardecer. O chão é 3D e tudo o que fica em pé é um desenho de `public/town/vale/`, sempre de frente para a câmera. As artes da Anne dão o estilo: contorno escuro, cor quente, luz vinda do alto à esquerda e detalhes dourados.

- **Praça:** mármore verde e marfim, grama, casas com hera. É o centro de todos os capítulos, menos do salão.
- **Porto (capítulo 2):** areia, espuma na beira do mar, píer de madeira, coqueiros, guarda-sóis, barcos e farol. No píer, a câmera olha para o mar.
- **Neve (capítulo 3):** as mesmas casas e pinheiros com neve em cima, pedras cobertas, lago congelado e dois bonecos de neve com uma torre no lugar da cartola.
- **Salão do torneio (capítulos 2 a 5):** é o salão do sonho que abre a história. As paredes saíram de `dream-hall.webp`. No capítulo 5 a tabela dá lugar às janelas com a lua, e o livro das lendas fica na mesa.

Onde mexer: `scene/vale.ts` monta a praça, `scene/lands.ts` o porto e a neve, `scene/hall.ts` o salão. Um desenho novo precisa ter fundo transparente, sem sombra no chão, porque a sombra é feita no jogo.

## Movimento

Só o que ajuda a entender ou dá vida à cidade. Tudo para quando a pessoa pede menos movimento no aparelho.

## Conjuntos de peças

Todos desenhados para o site, em `src/components/skins/art/`. Os nomes e as regras de como ganhar ficam em `src/core/skins/skins.ts`.

- O conjunto escolhido aparece nos tabuleiros de jogo. Ícones, diagramas e menus usam sempre o do clube.
- Peça branca tem o corpo claro e contorno escuro. Peça preta tem o corpo escuro. A cor de detalhe nunca decide de que lado a peça é, para quem não distingue cores.
- Cada peça se reconhece pela silhueta clássica: cruz, pontas, torre, corte do bispo, cavalo e peão pequeno. Confira a 40 px, nas duas casas.
- Um conjunto novo é outra ideia, nunca outra cor de um que já existe.
- Só se ganha jogando, e a regra precisa olhar algo que nunca diminui.

## Badges

A página `/achievements`. Regras e textos em `src/core/badges/badges.ts`, desenhos em `src/components/badges/art/`.

- Cada grupo tem uma forma: hexágono no Road To GM, escudo no Play, losango nas táticas, selo no treinador e nos poderes, círculo no tempo de casa.
- Cada badge é uma cena com uma piada ou um objeto próprio, só com as cores do tema. O que falta usa o mesmo desenho em tons de verde apagado.
- Só se ganha jogando. Um badge que vem com um conjunto de peças usa a regra do conjunto.
- A data é a do dia em que foi ganho. O que é de antes de o site guardar a data diz isso, sem inventar uma.

No modo Powers, cada poder e cada acontecimento do tabuleiro tem um efeito de até um segundo, em um canvas por cima das peças. As partículas saem voando da casa, para a posição não ficar escondida, e nada faz a tela inteira piscar. O botão de efeitos calmos tira o tremor e a maior parte das partículas. Quem pede menos movimento ao aparelho vê o tabuleiro mudar sem os efeitos.
