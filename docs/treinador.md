# O treinador que aprende com a pessoa

Tudo aqui é escolha nossa, que a Anne pode mudar. Nada usa serviço pago: só o Stockfish no navegador, as partidas da pessoa e textos escritos.

## De onde ele aprende

- Toda partida do Play sem ajuda, toda partida-treino e as partidas que a pessoa traz.
- Os erros por partida (até três, sem posição) vão no progresso, como antes. As posições, as aberturas, os testes e as respostas ficam no caderno, só no navegador.
- **Ponto fraco:** tipo de erro nas últimas 20 partidas, com as novas pesando mais. É palpite até haver 3 partidas e o erro aparecer em 2. Passar nos testes tira o assunto da frente. "Quiet moves that hurt" nunca é testado, porque é vago demais.

## A partida contra ele (`/coach/game`)

- Nunca vale rating: é aula.
- **Abertura:** se a pessoa tem 4 partidas ou mais numa resposta e vence menos que os outros ali, ele joga essa resposta e avisa. Senão, sorteia entre os lances comuns.
- **Depois:** entre os lances que aceitaria, procura o que dá mais chance de a pessoa cometer o erro dela. Quem diz essa chance é o mesmo modelo de gente dos adversários (`core/coach/steer.ts`). Só chamamos de teste quando a chance passa de 20%.
- **Quando para:** no ponto fraco (10% da chance de vencer), em erro muito grande (30%), ou em erro sério (15%) se já passaram 3 lances da última parada. No máximo 8 vezes, e nunca por algo que só se vê calculando fundo.
- **Na parada:** mostra a resposta que castiga, explica, pergunta o que a pessoa pensou, volta o lance e deixa tentar de novo. Ela também pode manter o lance.

Medido com jogadores simulados, em 506 lances: a chance do erro escolhido vai de 2,1% para 4,6% em peças soltas e de 0,6% para 2,8% em peças de graça. Em garfos e mates quase não muda, porque são raros. Falta medir com gente.

## Desafio do dia (`/coach/today`)

Até três posições do caderno. Acertar de primeira faz a posição voltar em 3, 7, 21 e 60 dias; errar ou pedir ajuda, no dia seguinte. O rating do treinador só muda na primeira resposta a cada posição, como já era. Faltar um dia não tira nada.
