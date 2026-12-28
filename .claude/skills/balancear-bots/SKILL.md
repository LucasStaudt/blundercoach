---
name: balancear-bots
description: "Use /balancear-bots. Calibre a força real dos adversários de xadrez e investigue picos de dificuldade."
---

# Calibre a força real dos adversários de xadrez e investigue picos de dificuldade.

1. Leia src/core/road/difficulty.ts, src/core/engine/levels.ts e a definição do duelo. Separe rating narrativo, parâmetros do motor e resultados medidos.

2. Monte um conjunto fixo de aberturas, meios-jogos e finais legais. Inclua uma posição de defesa e uma vantagem a converter. Alterne cores quando o objetivo permitir. Fixe orçamento de busca e registre sementes ou repetições.

3. Compare fácil, médio e difícil com o mesmo adversário de referência e posições. Teste zero e quatro derrotas prévias. Registre vitórias, empates, derrotas, erros graves e tamanho da amostra. Não deduza Elo de poucas partidas.

4. Ajuste uma variável por vez. Preserve a personalidade do bot. Cubra o caso em difficulty.test.ts e confira os duelos especiais em positions.test.ts. Entregue comparação e risco de regressão.
