---
name: criar-adversario
description: Cria ou altera um adversário da campanha RPG, unindo personalidade, diálogos, estilo de jogo e força do bot. Use quando a Anne pedir um novo bot, chefe ou personagem jogável contra.
argument-hint: "[ideia do personagem]"
---

# Criar adversário: $ARGUMENTS

1. **Contexto:** leia `docs/historia.md`, se existir, e os adversários já cadastrados em `src/core`. Veja que lugar da progressão está vago e que lição de xadrez falta.
2. **Personagem:** peça ao agente `roteirista` o conceito e as falas.
3. **Jogo:** peça ao agente `treinador-xadrez` a força, as aberturas e o tipo de erro que combinam com esse personagem.
4. **Ficha:** mostre à Anne e espere o ok antes de gravar.

   | Campo | O que preencher |
   |---|---|
   | Nome e lugar | Quem é e onde joga |
   | O que quer | Motivação em uma frase |
   | Lição | O que o jogador aprende ao vencê-lo |
   | Estilo | Como joga e como erra |
   | Força | Rating pretendido e ajustes da engine |
   | Abertura | De brancas e de pretas |
   | Falas | Antes, vitória do jogador, derrota do jogador |

5. **Cadastro:** use o tipo de adversário existente em `src/core`. Se ele ainda não existe, a campanha não foi construída: grave a ficha em `docs/historia.md` e pare aqui.
6. **Conferência:** o `id` é único e não muda depois de publicado, porque o progresso salvo depende dele. A dificuldade fica entre a do anterior e a do próximo. Rode os testes.
