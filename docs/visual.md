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
- Nas setas do tabuleiro, `sun` marca o erro e `gold` o melhor lance. No jogo, `gold` marca a peça escolhida e, mais claro, o último lance. `sun` marca o rei em xeque. Ponto `ink` mostra casa possível, e contorno `ink`, captura. O premove usa casa `ground` com contorno `gold`.

## Fontes

Alfa Slab One nos títulos, etiquetas e botões. Zilla Slab no texto, com 18 px. As duas vêm do Google Fonts, com licença aberta (OFL), e servem para inglês e português.

## Formas

- Painel branco, borda `ink` de 4 px, cantos retos e sombra dura (`shadow-block`).
- Etiqueta com o nome encaixada na borda de cima do painel.
- Botões com pelo menos 44 px de altura.

## Estrutura

- Computador: menu fixo à esquerda. Celular: barra com os mesmos itens embaixo.
- A página inicial serve para escolher o modo. Modo que ainda não existe leva a etiqueta "Em breve".
- Páginas de jogo usam `GameShell`: tabuleiro grande e painel ao lado, ou embaixo no celular.

## Cidade 3D (só no Road To GM)

- Maquete vista de cima, luz de fim de tarde e bordas da tela desfocadas.
- Personagens cabeçudos. Construções coloridas. Chão com pouco contraste.
- A sugestão, ainda não decidida, é manter o tabuleiro da partida em 2D.
- Teste: https://claude.ai/artifact/TW9hF82KPr84bzupw7HoiX

## Movimento

Só o que ajuda a entender ou dá vida à cidade. Tudo para quando a pessoa pede menos movimento no aparelho.
