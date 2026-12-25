---
name: melhorar-codigo
description: Melhora a qualidade do código do BlunderCoach sem mudar o que ele faz, com foco em clareza, organização, tipos, React e desempenho. Use após uma funcionalidade ficar pronta ou quando um arquivo ficar difícil de entender.
argument-hint: "[arquivo ou pasta]"
---

# Melhorar o código: $ARGUMENTS

Sem um alvo indicado, trabalhe só no que mudou desde o último commit.

1. **Rede de segurança:** rode os testes do alvo. Se o comportamento não está coberto, escreva o teste antes de mexer.
2. **Procure, nesta ordem:**
   - **Lugar errado:** regra de xadrez, campanha ou análise dentro de componente. Vai para `src/core`, como função que recebe dados e devolve dados.
   - **Tipos fracos:** `any`, `as` para calar erro, texto livre onde cabe uma lista fechada, vários booleanos que permitem estados impossíveis. Prefira `status: "jogando" | "pensando" | "fim"`.
   - **React:** `useEffect` para calcular algo que sai direto das props ou do estado, estado duplicado, `"use client"` mais alto do que precisa.
   - **Vazamentos:** Web Worker, timer ou evento sem limpeza ao sair da tela. Resposta antiga da engine aplicada a uma posição nova.
   - **Desempenho:** engine na thread principal, Stockfish baixado antes de ser necessário, tabuleiro inteiro redesenhado sem motivo. Meça antes de otimizar.
   - **Clareza:** nome que não diz o que é, função que faz duas coisas, repetição da mesma regra em três lugares, código morto.
3. **Mude em passos pequenos**, com os testes passando entre um e outro.
4. **Conte à Anne**, sem jargão, o que ficou mais simples e se achou algum bug. Bug é relatado à parte, não corrigido em silêncio.

## O que não fazer

- Criar camada, opção ou abstração para um futuro que ninguém pediu. Duas repetições são aceitáveis.
- Trocar biblioteca ou reformatar arquivos fora do alvo.
- Dividir um arquivo só pelo tamanho. Divida quando houver dois assuntos.
- Comentar o que o código já diz. Comente o porquê de uma decisão estranha.

Se o código já está bom, diga isso e não mude nada.
