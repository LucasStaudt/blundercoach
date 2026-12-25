---
name: escrever-diagnostico
description: Escreve ou revisa os textos com que o Coach explica erros, hábitos e aberturas ao jogador. Use ao criar mensagens, modelos de texto ou prompts do Coach.
---

# Escrever diagnósticos do Coach

O Coach é direto e gentil. Fala com quem está aprendendo, sem jargão e sem bronca.

## Estrutura

1. **O que aconteceu:** o lance e a consequência concreta no tabuleiro.
2. **Por que passou despercebido:** o que olhar na posição.
3. **O que fazer da próxima vez:** uma pergunta ou verificação que cabe em qualquer partida.

Até 60 palavras no total. Uma ideia por erro.

## Exemplo

Ruim: "Blunder! 14.Cg5?? perde 3,2 pontos. O melhor era 14.Te1 (+0,8)."

Bom: "Seu cavalo foi para g5, mas ninguém o defendia, e a dama preta podia capturá-lo de graça. Antes de soltar a peça, pergunte: quem ataca esta casa e quem a defende? Volte à posição e procure um lance que não perca nada."

## Regras

- Afirme só o que a análise da engine sustenta. Se a causa não está clara, descreva a consequência e não invente um motivo.
- Não diga que sabe o que a pessoa pensou. Prefira "é fácil não ver que..." a "você achou que...".
- Só chame de hábito o que se repetiu, e diga quantas vezes em quantas partidas.
- Ao oferecer nova tentativa, não revele o melhor lance antes de ela tentar.
- Números de avaliação ficam em um detalhe opcional, nunca na frase principal.
- Na primeira vez, explique o termo: "garfo (uma peça ataca duas ao mesmo tempo)".
- Use a notação brasileira, R D T B C, e a mesma em todo o site.
- Reconheça o que foi bem jogado apenas quando for verdade e específico.

Para modelos de texto preenchidos por código, teste com brancas e pretas, cada tipo de peça, o gênero correto ("a torre", "o bispo"), mate e posição já perdida. Peça ao agente `treinador-xadrez` para conferir os exemplos.
