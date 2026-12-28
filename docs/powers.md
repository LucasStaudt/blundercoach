# Modo Powers

Xadrez em um tabuleiro vivo. Cada lado domina um elemento, e o tabuleiro também muda sozinho. As regras ficam em `src/core/elements`, a tela em `src/components/powers`.

## Elementos

Usar o poder gasta a vez. O elemento do adversário é sorteado e aparece antes de a pessoa escolher o dela.

| Elemento | Usos | O que faz |
| --- | --- | --- |
| Fogo | 4 | Acende uma casa das quatro fileiras do meio. Depois da resposta do outro lado, o que ficou ali queima, e a casa segue em chamas por 2 rodadas. |
| Água | 3 | Empurra uma peça do outro lado uma casa, em qualquer direção. |
| Terra | 4 | Levanta uma pedra em uma casa vazia por 4 rodadas. Tapa até um xeque. |
| Ar | 2 | Leva um cavalo, bispo, torre ou dama até duas casas, por cima de tudo. |

Os usos vêm de partidas do computador contra ele mesmo, até nenhum elemento ganhar bem mais do que os outros. O fogo não pega nas duas fileiras de cada lado porque, no começo, a dama não teria para onde fugir.

## O que o tabuleiro faz

A cada 4 rodadas começa um acontecimento novo, avisado 2 rodadas antes. Os quatro aparecem antes de algum se repetir. Tudo fica nas quatro fileiras do meio e é espelhado entre os dois lados.

- **Vulcão:** queima duas casas e, 2 rodadas depois, as vizinhas.
- **Rio:** cobre as fileiras 4 e 5. Duas ondas levam cada peça uma casa para o lado.
- **Terremoto:** levanta pedras em casas vazias, duas vezes.
- **Redemoinhos:** quem chega em um sai no outro, se ele estiver vazio.

## Regras que valem para tudo

- Ninguém para em fogo ou pedra nem desliza por cima. O cavalo e quem voa passam.
- Nada queima nem move um rei. Um fogo que começa embaixo dele se apaga.
- Não se pode deixar o próprio rei em xeque, contando o que o tabuleiro vai fazer logo depois do lance. Se todos os lances deixam, é mate.
- O mapa sai de uma semente sorteada, guardada com a partida. A mesma semente dá sempre o mesmo mapa.

## Adversário

O Stockfish não joga em um tabuleiro que muda. Este modo tem uma busca própria, em um Worker, que entrega notas no mesmo formato. O jeito de jogar de cada nível é o mesmo do Play. A força neste modo não foi medida contra pessoas.

## Rating

Fica em `progress.elements`. O antigo `progress.powers` era de outro jogo e é ignorado. Os pontos de nível já ganhos continuam.
