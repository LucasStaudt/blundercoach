---
name: iniciar-etapa
description: Planeja uma nova etapa ou funcionalidade do BlunderCoach e mostra os arquivos antes do código. Use quando a Anne pedir para começar uma etapa, tela ou modo novo.
argument-hint: "[etapa ou funcionalidade]"
---

# Iniciar etapa: $ARGUMENTS

Não escreva código do produto até a Anne aprovar o plano.

1. Leia `docs/produto.md` e o código atual. Confira com `git status` se há trabalho não salvo.
2. Verifique se o pedido depende de algo em aberto. Se depender, pergunte primeiro, com uma sugestão.
3. Reduza ao menor pedaço que a Anne consiga abrir e testar. Se der mais de uns 10 arquivos, divida em etapas.
4. Se houver tela nova, consulte o agente `designer-ux`. Se `docs/visual.md` não existir, sugira antes a skill `criar-identidade`. Se houver engine ou análise, o `treinador-xadrez`. Se houver dados pessoais ou login, o `seguranca-lgpd`. Só os que se aplicam.
5. Apresente o plano neste formato:

   **O que você vai conseguir fazer:** uma ou duas frases do ponto de vista de quem usa.
   **Arquivos:** árvore com "novo" ou "alterado" e uma linha sobre cada um.
   **Dependências novas:** nome, motivo e licença, ou "nenhuma".
   **Fora desta etapa:** o que fica para depois.
   **Como testar:** passos que a Anne consegue seguir no navegador.

6. Espere o ok. Depois implemente só o que foi aprovado. Se o plano precisar mudar, avise antes.
7. Ao terminar, use a skill `revisar-entrega`.
