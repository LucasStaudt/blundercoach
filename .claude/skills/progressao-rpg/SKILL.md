---
name: progressao-rpg
description: "Use /progressao-rpg. Desenhe e valide capítulos, viagens, títulos e recompensas da campanha de xadrez."
---

# Desenhe e valide capítulos, viagens, títulos e recompensas da campanha de xadrez.

1. Mapeie os estados em src/core/road, começando por road.ts, journey.ts, tournament.ts e titleMatches.ts. Registre pré-requisito, ação, recompensa e próxima escolha.

2. Simule vitória, derrota, empate, desistência e recarga. Confira que a primeira vitória no torneio libera a passagem uma única vez e que a pessoa escolhe quando viajar e para onde. Preserve caminhos de recuperação.

3. Separe conquistas por dificuldade, títulos da história e classificações reais. Em uma nova campanha, explicite o que permanece. Evite vantagens que contaminem o ranking competitivo.

4. Teste a mudança em save novo e antigo e nos limites entre capítulos. Cubra com os testes de road, tournament e explore. Mostre o percurso mais curto e um caso de recuperação após derrota.
