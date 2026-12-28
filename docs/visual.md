# Visual do BlunderCoach

**Ideia:** um site de xadrez direto, com painéis brancos de contorno grosso sobre verde. O 3D aparece só no modo Road To GM.

O visual nunca:

- usa tema de uma região (nada de cordel, cacto ou chapéu de couro);
- enche a tela: cada cena tem um foco e o resto fica calmo;
- atrapalha a leitura do tabuleiro para ficar mais bonito.

## Cores

As variáveis ficam em `src/app/globals.css`.

| Variável | Cor | Uso |
| --- | --- | --- |
| `ink` | `#0b1f19` | texto, contornos e sombras |
| `ink-soft` | `#3d544c` | texto secundário sobre branco |
| `paper` | `#ffffff` | painéis |
| `ground` | `#0b7a53` | fundo da página |
| `sun` | `#ff5b3a` | ação principal |
| `gold` | `#ffc24b` | nomes, etiquetas e foco |
| `board-light` | `#e9f8ea` | casa clara |
| `board-dark` | `#3f9d70` | casa escura |

- Texto sobre `sun` e `gold` é sempre `ink`. Branco sobre `sun` não tem contraste suficiente (3,1).
- Texto sobre `ground` é branco (5,4).
- `sun` direto sobre `ground` quase some (1,7): sempre com contorno `ink`.
- Nas setas do tabuleiro, `sun` marca o erro e `gold` o melhor lance. No jogo, `gold` marca a peça escolhida e, mais claro, o último lance. `sun` marca o rei em xeque. Ponto `ink` mostra casa possível, e contorno `ink`, captura. O premove usa casa `ground` com contorno `gold`. Ponto `gold` com contorno `ink` mostra um lance que gasta um poder.
- No modo Powers, `sun` é o fogo e há três cores só dele: `water`, `stone` e `air`. Cada coisa no chão tem também um desenho próprio, para ninguém depender da cor. Fogo e pedra nunca ficam embaixo de uma peça. Avisos têm moldura tracejada e a contagem de rodadas.

## Fontes

Alfa Slab One nos títulos, etiquetas e botões. Zilla Slab no texto, com 18 px. As duas vêm do Google Fonts, com licença aberta (OFL), e servem para inglês e português.

## Formas

- Painel branco, borda `ink` de 4 px, cantos retos e sombra dura (`shadow-block`).
- Etiqueta com o nome encaixada na borda de cima do painel.
- Botões com pelo menos 44 px de altura.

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

No modo Powers, cada poder e cada acontecimento do tabuleiro tem um efeito de menos de um segundo, em um canvas por cima das peças. As partículas saem voando da casa, para a posição não ficar escondida. Quem pede menos movimento vê o tabuleiro mudar sem os efeitos.
