# Modo Tactics

**Ideia:** em um site comum, o problema já avisa que existe um golpe. Aqui não. A pessoa olha a posição, diz se há um golpe de verdade (`real`) ou só um fantasma (`ghost`), e joga. "Ver fantasma" é gíria de enxadrista para a ameaça que não existe.

## Regras

- Só acerta quem diz certo **e** joga certo: o golpe inteiro, ou um lance que não estrague nada. Mais de um mate possível: qualquer um vale.
- Cada sorteio tem 40% de chance de trazer um fantasma. O seletor prioriza posições inéditas de rating próximo e, quando possível, escolhe a mesma quantidade de peças para as duas classes (`src/core/tactics/pick.ts`).
- Rating próprio, que parte do Play. Dica ou resposta mostrada: não muda o rating nem dá pontos.
- A posição na tela fica guardada: recarregar não troca uma difícil por outra.
- "Your eyes" compara, nas últimas 100 respostas sem ajuda, os golpes notados com os fantasmas perseguidos.
- Posições famosas: a pessoa assume quem venceu e joga contra o computador, no nível dela. Só a primeira tentativa vale rating.

## De onde vêm as posições (`public/tactics.json`)

- **Golpes:** banco de problemas do Lichess (CC0), edição de 1/12/2026. Entram os bem avaliados, com mais de mil tentativas. O rating é o do Lichess. Cada um foi conferido de novo com o Stockfish 18: o lance ganha pelo menos 1,5 peão e é bem melhor que o segundo.
- **Fantasmas:** 15 mil partidas do Lichess (CC0, seleção de 20 mil do Kaggle). Uma pessoa tomou uma peça ou deu xeque e se deu mal. O Stockfish 18 confirma, em profundidade 13, que nada ganhava ali (nota entre -2 e +2), que havia pelo menos quatro lances bons e três deles calmos, e que o adversário não tinha acabado de errar.
- **O rating do fantasma é estimativa nossa:** parte do rating de quem caiu e sobe ou desce conforme a isca parece boa à primeira vista. Pesa menos na conta.
- **Famosas:** coleções públicas de partidas, só de antes de 1900 e de jogadores que morreram até 1900. O `edge` de cada uma vem de cerca de 60 partidas entre os nossos próprios adversários.

Os scripts da base original ficam fora do repositório. O complemento de iniciantes fica em `public/beginner-ghosts.json`. Para refazer as 64 variantes, use `node scripts/ghosts.mjs` depois de preparar o motor com `npm run assets`. Ele varia o lance anterior em posições da base e verifica o equilíbrio, pelo menos quatro opções próximas e uma captura tentadora refutada por outra captura com Stockfish 19 Lite em profundidades 5 e 10. A dificuldade é uma estimativa inicial. O campo `fooled` igual a zero identifica os exemplos gerados, sem atribuição a uma pessoa.

## Desafios curtos

- Em `/tactics/daily`, a data UTC define a mesma sequência para todos com a mesma versão do banco. Os cinco resultados ficam no caderno local. Ajuda vale zero e o rating fica intacto. Só o texto do placar, a data e o link entram na cópia.
- Em `/tactics/twins`, cada dupla muda a posição de uma peça. O jogador decide onde a ideia funciona e recebe uma explicação sobre defesa, fuga ou proteção. Os testes conferem as respostas com chess.js.
