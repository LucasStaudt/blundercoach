# Modo Powers

Xadrez com um poder. Cada lado tem um elemento e uma barra que carrega com os lances. Com a barra cheia, a pessoa escolhe uma casa, solta o poder e ainda faz o seu lance. As regras ficam em `src/core/elements`, a tela em `src/components/powers`.

## Barra

Começa vazia. Cada lance vale 1, e uma captura vale 2. Ela para no custo do elemento e fica cheia até o poder ser usado. O poder vale uma vez por carga, antes do lance, e dá para desfazer enquanto o lance não foi feito.

## Elementos

| Elemento | Poder | Custo |
| --- | --- | --- |
| Fogo | Acende a casa e as duas ao lado, nas quatro filas do meio. Depois da resposta, o que ficou ali queima, e as casas seguem em chamas por 2 rodadas. | 5 |
| Água | Empurra uma casa para longe cada inimigo em volta e apaga o fogo. | 9 |
| Gelo | Para uma peça inimiga por duas respostas. | 4 |
| Raio | Acerta uma peça e pula para até mais duas, a até 2 casas uma da outra. Elas param por uma resposta. | 4 |

Uma peça parada não anda, não protege e não dá xeque. Nada atravessa fogo ou pedra, só o pulo do cavalo. Os reis são imunes. A água não pode abrir um xeque no outro rei.

Os custos foram ajustados com partidas do computador contra ele mesmo. Com eles, cada elemento fez entre 45% e 59% dos pontos em 74 partidas. É uma amostra pequena, sem pessoas.

## Cenários

Cada um faz uma coisa só, a cada quatro rodadas, com aviso uma rodada antes: a lava queima quatro casas, a maré leva duas filas para o lado, os icebergs fecham quatro casas e a tempestade atordoa em quatro casas.

## Elementos a ganhar

A pessoa começa com fogo e água. Uma vitória sem ajuda dá o gelo, e a seguinte, o raio. O elemento escolhido fica em `progress.arsenal`. O progresso salvo da versão anterior, com exército, abre com fogo. Uma partida que estava aberta na versão anterior não continua.

## Efeitos e som

Cada poder e cada acontecimento tem um efeito curto em um canvas e um som feito no navegador. O som e os efeitos completos podem ser desligados. Quem pede menos movimento ao aparelho não vê os efeitos.

## Rating

Fica em `progress.elements`. O antigo `progress.powers` era de outro jogo e é ignorado. Os pontos de nível já ganhos continuam. Partidas pela metade ficam em `blundercoach.armies`; as das regras antigas são descartadas.
