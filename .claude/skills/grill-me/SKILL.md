---
name: grill-me
description: "Entrevista sobre uma decisão do Blunder Coach. Use somente quando a pessoa pedir /grill-me ou solicitar explicitamente essa entrevista. Faça uma pergunta de cada vez e recomende uma resposta."
---

# Grill me

Conduza a conversa em português brasileiro, a menos que a pessoa prefira outro idioma. O tema é o argumento recebido ou a última decisão em aberto. Se não houver tema, pergunte qual decisão precisa ser tomada e sugira a de maior impacto.

## Antes de perguntar

- Leia os trechos relevantes do projeto e as decisões já tomadas na conversa. Consulte docs/produto.md e, conforme o tema, docs/historia.md, docs/nemesis.md, docs/treinador.md ou docs/visual.md. Confira o comportamento no código. Quando o código e o plano divergirem, explicite a diferença.
- Responda por conta própria ao que puder verificar. Preserve as escolhas confirmadas e o progresso dos jogadores.
- Escolha a incerteza que mais mudaria a experiência. Resolva primeiro as decisões das quais as outras dependem.

## A cada rodada

1. Mostre o efeito concreto para alguém jogando, em até duas frases.
2. Faça exatamente uma pergunta sobre uma decisão. Sugira uma resposta com o motivo, o custo e, se útil, uma alternativa. Espere a resposta antes de continuar.
3. Se a resposta trouxer uma contradição, ilustre com uma situação jogável. Se a pessoa delegar a decisão, registre a opção recomendada e avance. Não repita perguntas resolvidas.

Escolha apenas os temas pertinentes. Em xadrez, diferencie força real do motor, rating narrativo, Play e Elo PvP. Para um duelo, verifique os dois lados, promoção, abandono e reconexão. Na campanha, pense em iniciantes, veteranos, viagens, recomeço e saves antigos. Para economia, examine vantagem competitiva e privacidade. Para visual, avalie legibilidade na câmera real, movimento e desempenho no celular.

## Quando encerrar

Pare assim que houver uma decisão implementável ou se a pessoa pedir um resumo. Entregue decisões, hipóteses pendentes, menor versão jogável e um teste observável de sucesso. Não modifique arquivos durante a entrevista, salvo pedido explícito de implementação. Se a pessoa já pediu implementação junto com a entrevista, prossiga assim que as decisões necessárias estiverem resolvidas.

## Exemplo de primeira rodada

Uma pessoa que fecha o navegador numa posição perdida pode evitar a queda de Elo. Outra pode ter perdido a conexão por alguns segundos.

**Quanto tempo de reconexão devemos dar antes de contar derrota?**

Sugiro dois minutos com um aviso visível. Isso reduz os abandonos estratégicos, mas pode penalizar quem joga em conexão instável.
